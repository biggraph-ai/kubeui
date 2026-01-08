import { DatePipe, AsyncPipe, CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ModuleDashboardService } from '@services/application-metrics/module-dashboard.service';
import { AfterViewInit, Component, inject, OnInit, TemplateRef, ViewChild } from '@angular/core';
import dayjs, { Dayjs } from 'dayjs';
import {
  DEFAULT_PAGINATION_OPTIONS,
  TableOptions,
  Widget,
  WidgetGroup,
  WidgetType,
  WidgetValueType,
} from '@shared/dashboard-widgets/widget.model';
import {
  ModuleDataResponse,
  ModuleRequest,
  ModuleRequests,
  ModuleResponses,
  ModuleSummaryResponse,
  TransactionKeyResponse,
  ModuleErrors,
  EMPTY_SUMMARY_RESPONSE,
} from '@models/application-metrics/module-dashboard.model';
import {
  INITIAL_PAGE_INDEX,
  INITIAL_PAGE_SIZE,
  MODULE_MAP,
} from '@models/application-metrics/application-metrics.model';
import { APM_TIME_RANGE_FILTERS, DATE_TIME_FORMAT } from '@util/app.constants';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { MatIconButton } from '@angular/material/button';
import { LoaderComponent } from '@shared/loader/loader.component';
import { TableWidgetComponent } from '@shared/dashboard-widgets/table-widget/table-widget.component';
import { DoughnutChartWidgetComponent } from '@shared/dashboard-widgets/doughnut-chart-widget/doughnut-chart-widget.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { StatCardWidgetComponent } from '@shared/dashboard-widgets/stat-card-widget/stat-card-widget.component';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { DashboardFiltersComponent } from '@shared/dashboard-widgets/dashboard-filters/dashboard-filters.component';
import { MetricsDashboardBase } from '../metrics-dashboard-base';
import { ToastrService } from 'ngx-toastr';
import { FilterOption } from '@services/application-metrics/dashboard-configuration.service';
import { DashboardLabelPipe } from '@shared/pipes/dashboard-label.pipe';

@Component({
    selector: 'gwt-module-details-dashboard',
    templateUrl: './module-detail-dashboard.component.html',
    styleUrls: [
        './module-detail-dashboard.component.scss',
        '../application-metrics.shared.css',
    ],
    imports: [
        DashboardFiltersComponent,
        NgSelectModule,
        FormsModule,
        StatCardWidgetComponent,
        AccordionModule,
        DoughnutChartWidgetComponent,
        TableWidgetComponent,
        LoaderComponent,
        MatIconButton,
        AsyncPipe,
        CommonModule,
        DashboardLabelPipe
    ],
    providers: [DatePipe]
})
export class ModuleDetailsDashboardComponent
  extends MetricsDashboardBase
  implements OnInit, AfterViewInit
{
  // === DI ===
  _route = inject(ActivatedRoute);
  _router = inject(Router);
  _metrics = inject(ModuleDashboardService);
  dialog = inject(MatDialog);
  _toastr = inject(ToastrService);

  // === UI State & Display ===
  showNoData: boolean = false;
  disableSectionFilter = false;
  pageTitle: string = '';
  moduleName = '';

  // === Widget Configuration ===
  widgetType = WidgetType;
  widgetValueType = WidgetValueType;
  topSummaryAndCharts: WidgetGroup[] = [];

  // === Template References ===
  @ViewChild('transactionKeyTemp', { static: true })
  transactionKeyTemp!: TemplateRef<any>;
  @ViewChild('errorTemp', { static: true })
  errorTemp!: TemplateRef<any>;
  @ViewChild('rowDetails', { static: true }) rowDetails!: TemplateRef<any>;

  // === Widget Data ===
  requestDetails!: Widget;
  responseDetails!: Widget;
  errorDetails!: Widget;

  // === Table Configuration ===
  requestTableSettings = new TableOptions();
  responseTableSettings = new TableOptions();
  errorTableSettings = new TableOptions();

  // === Request/Filter State ===
  moduleRequest: ModuleRequest;
  selectedBusinessFlow: string = 'All';
  selectedTransaction: any;
  sectionFilter: Record<string, any> = {
    req: {},
    res: {},
    err: {},
  };

  // === Module & Business Flow Data ===
  currentModule: string = '';
  businessFlows: FilterOption[] = [
    {
      id: 'All',
      name: 'All',
    },
  ];
  targetSystemOptions: string[] = [];

  // === Observables & Subscriptions ===
  transactionKey$!: Observable<TransactionKeyResponse[]>;
  subscriptions: Subscription[] = [];

  constructor() {
    super();
    this.moduleRequest = new ModuleRequest();
    this.initRequestObject();
  }

  ngAfterViewInit(): void {
    this.getDashboardData();
  }

  initRequestObject() {
    const currentTimeFilter = APM_TIME_RANGE_FILTERS['1d'];
    this.moduleRequest.startDateTime =
      currentTimeFilter[0].format(DATE_TIME_FORMAT);
    this.moduleRequest.endDateTime =
      currentTimeFilter[1].format(DATE_TIME_FORMAT);
    this.targetSystemOptions = Object.keys(MODULE_MAP);
  }

  ngOnInit(): void {
    this.initializeDashboardConfig('module-dashboard');
    this.moduleName = this.config?.module || '';
    this.currentModule = this.config?.moduleCode || ''; // Consider module code defined in the configuration.
    this.pageTitle = this.config?.title || 'Details Dashboard';

    if (!this.currentModule) {
      console.warn(`[WARNING] Missing Module Code`);
      this._toastr.error('Unable to initialize dashboard. Try again after some time.', 'Error');
      return;
    }
    this.initializeComponent();
  }

  initializeComponent() {
    this.initializeFilters();
    this.initTableSettings();
  }

  initializeFilters() {
    const businessFlows: FilterOption[] =
      this.config?.filters.find(x => x.key === 'businessFlows')?.options || [];
    if (businessFlows.length) {
      this.businessFlows = [...businessFlows];
    }
    const targetSystems = this.config?.filters.find(x => x.key === 'targetSystems')?.options || [];
    if (targetSystems.length) {
      this.targetSystemOptions = targetSystems.map(x => x.name);
    }
  }

  initTableSettings() {
    this.requestTableSettings.columns = [
      {
        name: this.getLabel('table:col.siTransactionKey', 'SI Transaction Key'),
        columnDef: 'siTransactionKey',
        filterKey: 'siTransactionKey',
        template: this.transactionKeyTemp,
      },
      {
        name: this.getLabel('table:col.businessFlow', 'Business Flow'),
        columnDef: 'businessFlow',
        filterKey: 'businessFlow',
      },
      {
        name: this.getLabel('table:col.timestamp', 'Create Ts'),
        columnDef: 'createTs',
        filterKey: 'createTs',
        cellRenderer: (data: string) => this.transformDate(data),
      },
      {
        name: this.getLabel('table:col.reqSystem', 'Requestor System'),
        columnDef: 'requestorSystem',
        filterKey: 'requestorSystem',
      },
      {
        name: this.getLabel('table:col.exchangeMethod', 'Exchange Method'),
        columnDef: 'exchangeMethod',
        filterKey: 'exchangeMethod',
      },
    ];
    this.responseTableSettings.columns = [
      {
        name: this.getLabel('table:col.siTransactionKey', 'SI Transaction Key'),
        columnDef: 'siTransactionKey',
        filterKey: 'siTransactionKey',
        template: this.transactionKeyTemp,
      },
      {
        name: this.getLabel('table:col.businessFlow', 'Business Flow'),
        columnDef: 'businessFlow',
        filterKey: 'businessFlow',
      },
      {
        name: this.getLabel('table:col.timestamp', 'Create Ts'),
        columnDef: 'createTs',
        filterKey: 'createTs',
        cellRenderer: (data: string) => this.transformDate(data),
      },
      {
        name: this.getLabel('table:col.reqSystem', 'Requestor System'),
        columnDef: 'requestorSystem',
        filterKey: 'requestorSystem',
      },
      {
        name: this.getLabel('table:col.targetSystem', 'Target System'),
        columnDef: 'targetSystem',
        filterKey: 'targetSystem',
      },
      {
        name: this.getLabel('table:col.exchangeMethod', 'Exchange Method'),
        columnDef: 'exchangeMethod',
        filterKey: 'exchangeMethod',
      },
    ];
    this.errorTableSettings.columns = [
      {
        name: this.getLabel('table:col.siTransactionKey', 'SI Transaction Key'),
        columnDef: 'siTransactionKey',
        filterKey: 'siTransactionKey',
      },
      {
        name: this.getLabel('table:col.businessFlow', 'Business Flow'),
        columnDef: 'businessFlow',
        filterKey: 'businessFlow',
      },
      {
        name: this.getLabel('table:col.timestamp', 'Create Ts'),
        columnDef: 'createTs',
        filterKey: 'createTs',
        cellRenderer: (data: string) => this.transformDate(data),
      },
      {
        name: this.getLabel('table:col.reqSystem', 'Requestor System'),
        columnDef: 'requestorSystem',
        filterKey: 'requestorSystem',
      },
      {
        name: this.getLabel('table:col.exchangeMethod', 'Exchange Method'),
        columnDef: 'exchangeMethod',
        filterKey: 'exchangeMethod',
      },
      {
        name: this.getLabel('table:col.errors', 'Errors'),
        columnDef: 'error',
        filterKey: 'error',
        template: this.errorTemp,
      },
    ];
  }

  onApplyDashboardFilter(filterOptions: {
    startTs: Dayjs;
    endTs: Dayjs;
    filters?: any;
  }) {
    this.resetDashboard();
    this.moduleRequest = new ModuleRequest();
    this.moduleRequest.startDateTime =
      filterOptions.startTs.format(DATE_TIME_FORMAT);
    this.moduleRequest.endDateTime =
      filterOptions.endTs.format(DATE_TIME_FORMAT);
    this.selectedBusinessFlow = 'All';
    this.selectedTransaction = null;
    this.clearSectionFilters();
    this.getDashboardData();
  }

  /* istanbul ignore next */
  getDashboardData(fetchKeys = true) {
    if(fetchKeys){
      this.transactionKey$ = this._metrics
      .getModuleTransactionKeys(this.currentModule, this.moduleRequest)
      .pipe(shareReplay(1));
    }

    const logTypes = ['REQ', 'RES', 'ERR'];
    const logRequests$ = logTypes.map((logType) => {
      const request = { ...this.moduleRequest, logType };
      return this._metrics.getModuleTransactionDetails(
        this.currentModule,
        request as ModuleRequest
      );
    });

    const summaryAndWidgets$ = this._metrics.getModuleSummaryAndWidgets(
      this.currentModule,
      this.moduleRequest
    );

    forkJoin([summaryAndWidgets$, ...logRequests$]).subscribe({
      next: ([summaryAndWidget, ...logResponses]: any) => {
        if (summaryAndWidget) {
          this.setSummaryAndChartWidgets(summaryAndWidget);
        }

        const [requestLogs, responseLogs, errorLogs] = logResponses;

        if (requestLogs) {
          this.requestTableSettings.paginationOptions = {
            ...this.requestTableSettings.paginationOptions,
            totalRows: requestLogs.totalCount,
          };
          this.setRequestDetailsWidget(requestLogs.data);
        }

        if (responseLogs) {
          this.responseTableSettings.paginationOptions = {
            ...this.responseTableSettings.paginationOptions,
            totalRows: responseLogs.totalCount,
          };
          this.setResponseDetailsWidget(responseLogs.data);
        }

        if (errorLogs) {
          this.errorTableSettings.paginationOptions = {
            ...this.errorTableSettings.paginationOptions,
            totalRows: errorLogs.totalCount,
          };
          this.setErrorDetailsWidget(errorLogs.data);
        }
      },
      error: error => {
        console.error(error);
        this.setErrorDetailsWidget([]);
        this.setResponseDetailsWidget([]);
        this.setRequestDetailsWidget([]);
        this.setSummaryAndChartWidgets(EMPTY_SUMMARY_RESPONSE);
      },
    });
  }
  /* istanbul ignore next */
  getModuleTransactionDetails(moduleRequest: ModuleRequest) {
    this._metrics
      .getModuleTransactionDetails(this.currentModule, moduleRequest)
      .subscribe((res: ModuleDataResponse) => {
        switch (moduleRequest.logType) {
          case 'REQ':
            this.requestTableSettings.paginationOptions = {
              ...this.requestTableSettings.paginationOptions,
              pageIndex: moduleRequest.pageIndex,
              pageSize: moduleRequest.pageSize,
              totalRows: res.totalCount,
            };
            this.setRequestDetailsWidget(res.data);
            break;
          case 'RES':
            this.responseTableSettings.paginationOptions = {
              ...this.responseTableSettings.paginationOptions,
              pageIndex: moduleRequest.pageIndex,
              pageSize: moduleRequest.pageSize,
              totalRows: res.totalCount,
            };
            this.setResponseDetailsWidget(res.data);
            break;
          case 'ERR':
            this.errorTableSettings.paginationOptions = {
              ...this.errorTableSettings.paginationOptions,
              pageIndex: moduleRequest.pageIndex,
              pageSize: moduleRequest.pageSize,
              totalRows: res.totalCount,
            };
            this.setErrorDetailsWidget(res.data);
            break;
          default:
            console.log('No data');
        }
      });
  }

  onBackClick() {
    this._router.navigate(['si', 'home']);
  }

  getStatColor(widget: Widget) {
    if (widget.valueType == WidgetValueType.Percent) {
      if (widget.data < 70) {
        return '#dc172a';
      } else if (widget.data >= 70 && widget.data <= 90) {
        return '#BF2520';
      } else {
        return '#208230';
      }
    }
    return '';
  }

  onPaginationAction(event: any, logType: 'REQ' | 'RES' | 'ERR') {
    let paginationRequest = { ...this.moduleRequest };
    paginationRequest.pageIndex = event.pageIndex;
    paginationRequest.pageSize = event.pageSize;
    paginationRequest.logType = logType;
    const logTypeKey = logType.toLocaleLowerCase();
    const requestFilterKey = this.moduleRequest.key;

    if (this.sectionFilter[logTypeKey] && requestFilterKey && this.sectionFilter[logTypeKey].hasOwnProperty(requestFilterKey)) {
      paginationRequest.key = requestFilterKey;
      paginationRequest.value = this.sectionFilter[logTypeKey][requestFilterKey];
    } else {
      paginationRequest.key = '';
      paginationRequest.value = '';
    }
    this.getModuleTransactionDetails(paginationRequest);
  }

  onChartClick(
    data: { selectedValue: string },
    colRef: any,
    logType: 'REQ' | 'RES' | 'ERR'
  ) {
    switch (logType) {
      case 'REQ':
        this.requestTableSettings.paginationOptions =
          DEFAULT_PAGINATION_OPTIONS;
        break;
      case 'RES':
        this.responseTableSettings.paginationOptions =
          DEFAULT_PAGINATION_OPTIONS;
        break;
      case 'ERR':
        this.errorTableSettings.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
        break;
    }
    let chartFilterRequest = { ...this.moduleRequest };
    chartFilterRequest.logType = logType;
    chartFilterRequest.pageIndex = INITIAL_PAGE_INDEX;
    chartFilterRequest.pageSize = INITIAL_PAGE_SIZE;
    chartFilterRequest.key = colRef;
    chartFilterRequest.value = data.selectedValue;
    this.sectionFilter[logType.toLowerCase()][colRef] = data.selectedValue;
    this.moduleRequest = {...chartFilterRequest};
    this.getModuleTransactionDetails(chartFilterRequest);
  }

  onTransactionKeyChange(event: any) {
    this.clearSectionFilters();
    this.moduleRequest.transactionKey = this.selectedTransaction;
    this.sectionFilter['req'].si_txn_key = this.selectedTransaction;
    this.sectionFilter['res'].si_txn_key = this.selectedTransaction;
    this.sectionFilter['err'].si_txn_key = this.selectedTransaction;
    this.disableSectionFilter = !!event && !!this.selectedTransaction;
    this.getDashboardData(false);
  }

  onChangeBusinessFlow(event: any) {
    this.clearSectionFilters();
    this.moduleRequest = {...this.moduleRequest, pageIndex : INITIAL_PAGE_INDEX, pageSize: INITIAL_PAGE_SIZE };
    this.moduleRequest.businessFlow = this.selectedBusinessFlow;
    this.requestTableSettings.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
    this.responseTableSettings.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
    this.errorTableSettings.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
    this.selectedTransaction = undefined;
    this.getDashboardData();
  }

  onSectionFilterChange(
    event?: string | undefined,
    key?: string,
    section?: 'req' | 'res' | 'err'
  ) {
    let sectionFilterRequest = { ...this.moduleRequest };
    if (event) {
      sectionFilterRequest.key = key;
      sectionFilterRequest.value = this.sectionFilter[section!][key!];
    } else {
      sectionFilterRequest.key = undefined;
      sectionFilterRequest.value = undefined;
    }
    switch (section) {
      case 'req':
        this.requestTableSettings.paginationOptions =
          DEFAULT_PAGINATION_OPTIONS;
        sectionFilterRequest.logType = "REQ";
        break;
      case 'res':
        this.responseTableSettings.paginationOptions =
          DEFAULT_PAGINATION_OPTIONS;
        sectionFilterRequest.logType = "RES";
        break;
      case 'err':
        this.errorTableSettings.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
        sectionFilterRequest.logType = "ERR";
        break;
    }
    this.moduleRequest = {...sectionFilterRequest};
    this.getModuleTransactionDetails(sectionFilterRequest);
  }

  viewMoreDetails(rowData: any, title: string = '') {
    const allowedKeys = new Set([
      'modTxnId',
      'requestorSystem',
      'publisherSystem',
      'exchangeMethod',
      'errors',
      'createTs',
      'siTransactionKey',
      'version',
      'hostname',
      'application',
      'errorType',
    ]);

    const keys = Object.entries(rowData)
      .filter(([key, value]) => value !== null && allowedKeys.has(key))
      .map(([key]) => key);
    const config: MatDialogConfig = {
      hasBackdrop: true,
      disableClose: true,
      ariaLabel: this.getLabel('modal:title', 'Details'),
      data: {
        keys,
        rowData,
        title: title,
      },
      width: '90%',
      minWidth: 600,
    };
    this.dialog.open(this.rowDetails, config);
  }

  closeModal() {
    this.dialog.closeAll();
  }

  clearFilter(section: 'req' | 'res' | 'err') {
    if(this.disableSectionFilter) {
      return;
    }
    this.sectionFilter[section] = {};
    this.onSectionFilterChange(undefined, '', section);
  }

  clearGlobalFilter(){
    this.resetDashboard();
    this.getDashboardData();
  }

  /**
   * Resets the dashboard to its initial state by clearing all filters and selections.
   */
  resetDashboard(){
    this.selectedBusinessFlow = 'All';
    this.selectedTransaction = undefined;
    this.moduleRequest.transactionKey = this.selectedTransaction;
    this.moduleRequest.businessFlow = this.selectedBusinessFlow;
    this.requestTableSettings.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
    this.responseTableSettings.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
    this.errorTableSettings.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
    this.disableSectionFilter = false;
    this.moduleRequest.key = '';
    this.moduleRequest.value = '';
    this.clearSectionFilters();
  }

  clearSectionFilters(){
    ["req", "res", "err"].forEach((section)=> {
      this.sectionFilter[section] = {};
    });
  }

  onPageSizeChange(event: any, logType: 'REQ' | 'RES' | 'ERR') {
    let paginationRequest = { ...this.moduleRequest };
    paginationRequest.pageIndex = INITIAL_PAGE_INDEX;
    paginationRequest.pageSize = event.pageSize;
    paginationRequest.logType = logType;
    const logTypeKey = logType.toLocaleLowerCase();
    const requestFilterKey = this.moduleRequest.key;

    if (this.sectionFilter[logTypeKey] && requestFilterKey && this.sectionFilter[logTypeKey].hasOwnProperty(requestFilterKey)) {
      paginationRequest.key = requestFilterKey;
      paginationRequest.value = this.sectionFilter[logTypeKey][requestFilterKey];
    } else {
      paginationRequest.key = '';
      paginationRequest.value = ''
    }
    this.moduleRequest = {...paginationRequest};
    this.getModuleTransactionDetails(paginationRequest);
  };

  transformDate(date: string): string {
    const utcDate = dayjs.utc(date);
    return date && utcDate.isValid() ? utcDate.format('MMMM D, YYYY [at] HH:mm:ss.SSS') : '';
  }

  private setSummaryAndChartWidgets(data: ModuleSummaryResponse) {
    const widgets = this._metrics.buildSummaryAndChartWidgets(
      data,
      this.moduleName,
      this.currentModule,
      this.getLabel.bind(this)
    );
    this.topSummaryAndCharts = widgets;
  }

  setRequestDetailsWidget(requestData: ModuleRequests[]) {
    const widget = this._metrics.buildRequestDetailsWidget(requestData, this.getLabel.bind(this));
    this.requestDetails = widget;
  }

  setResponseDetailsWidget(responseData: ModuleResponses[]) {
    const widget = this._metrics.buildResponseDetailsWidget(responseData, this.getLabel.bind(this));
    this.responseDetails = widget;
  }

  setErrorDetailsWidget(errorData: ModuleErrors[]) {
    const widget = this._metrics.buildErrorDetailsWidget(errorData, this.getLabel.bind(this));
    this.errorDetails = widget;
  }

  /* istanbul ignore next */
  getLabelTestHelper(key: string, fallback? : string){
    return this.getLabel(key, fallback)
  }
}
