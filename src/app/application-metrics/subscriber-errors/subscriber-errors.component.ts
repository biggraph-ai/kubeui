import {
  SubscriberErrorsDetailsResponse,
  SubscriberErrorsKeys,
  SubscriberErrorsRequest,
} from '@models/application-metrics/subscriber-errors.model';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AfterViewInit,
  Component,
  inject,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { APM_TIME_RANGE_FILTERS, DATE_TIME_FORMAT } from '@util/app.constants';
import {
  INITIAL_PAGE_INDEX,
  INITIAL_PAGE_SIZE,
} from '@models/application-metrics/application-metrics.model';
import { SubscriberErrorService } from '@services/application-metrics/subscriber-error.service';
import {
  DEFAULT_PAGINATION_OPTIONS,
  FilterEvent,
  TableOptions,
  Widget,
  WidgetGroup,
  WidgetType,
  WidgetValueType,
} from '@shared/dashboard-widgets/widget.model';
import { DatePipe, DecimalPipe, NgClass, NgTemplateOutlet } from '@angular/common';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { MatIconButton } from '@angular/material/button';
import { TableWidgetComponent } from '../../shared/dashboard-widgets/table-widget/table-widget.component';
import { StatCardWidgetComponent } from '../../shared/dashboard-widgets/stat-card-widget/stat-card-widget.component';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { DashboardFiltersComponent } from '../../shared/dashboard-widgets/dashboard-filters/dashboard-filters.component';
import { LoaderComponent } from '../../shared/loader/loader.component';
import dayjs from 'dayjs';
import { MetricsDashboardBase } from '../metrics-dashboard-base';
import { ToastrService } from 'ngx-toastr';
import { FilterOption } from '@services/application-metrics/dashboard-configuration.service';
@Component({
    selector: 'app-subscriber-errors',
    templateUrl: './subscriber-errors.component.html',
    styleUrls: ['./subscriber-errors.component.scss', '../application-metrics.shared.css'],
    imports: [
        LoaderComponent,
        DashboardFiltersComponent,
        NgSelectModule,
        FormsModule,
        StatCardWidgetComponent,
        TableWidgetComponent,
        NgClass,
        MatIconButton,
        NgTemplateOutlet,
        DatePipe,
    ]
})
export class SubscriberErrorsComponent
  extends MetricsDashboardBase
  implements OnInit, OnDestroy, AfterViewInit
{
  _toastr = inject(ToastrService);
  @ViewChild('errorTemplate', { static: true })
  errorTemplate!: TemplateRef<any>;
  @ViewChild('statusTemplate', { static: true })
  statusTemplate!: TemplateRef<any>;
  @ViewChild('rowDetails', { static: true }) rowDetails!: TemplateRef<any>;

  selectedTransaction: any;
  widgetType = WidgetType;
  widgetValueType = WidgetValueType;
  subscriptions: Subscription[] = [];
  pageTitle: string = '';
  currentModule!: string;
  subscriberErrorsRequest: SubscriberErrorsRequest;
  selectedBusinessFlow: string;
  tableOptions = new TableOptions();
  transactionKeysResponse: SubscriberErrorsKeys[] = [];
  subscriberErrorSummary: any;
  subscriberErrorDetails: any;
  selectedErrorTransaction: any;
  siTransactionKeys: SubscriberErrorsKeys[] = [];
  siErrorTransactionKeys: SubscriberErrorsKeys[] = [];
  businessFlows: any = [];
  selectedTimeFilter = 'Last 1 Day';
  topSummary: WidgetGroup[] = [];
  errorDetails!: Widget;
  moduleName: any;
  constructor(
    private _router: Router,
    private _route: ActivatedRoute,
    private _metrics: SubscriberErrorService,
    public dialog: MatDialog
  ) {
    super();
    this.subscriberErrorsRequest = new SubscriberErrorsRequest('', '');
    this.selectedBusinessFlow = 'All';
  }

  ngAfterViewInit(): void {
    this.getDashboardData();
  }

  ngOnInit(): void {
    this.initializeDashboardConfig('subscriber-errors-dashboard');
    this.moduleName = this.config?.module || '';
    this.currentModule = this.config?.moduleCode || '';
    this.pageTitle = this.config?.title || 'Subscriber Errors Dashboard';

    if (!this.currentModule) {
      console.warn(`[WARNING] Missing Module Code`);
      this._toastr.error('Unable to initialize dashboard. Try again after some time.', 'Error');
      return;
    }
    this.initializeComponent();
  }

  initializeFilters() {
    const businessFlows: FilterOption[] =
      this.config?.filters.find(x => x.key === 'businessFlows')?.options || [];
    if (businessFlows.length) {
      this.businessFlows = [...businessFlows];
    }
  }

  initializeComponent() {
    this.initRequestObject();
    this.initializeFilters();
    this.tableOptions.columns = [
      {
        name: this.getLabel('table:col.siTransactionKey'),
        columnDef: 'siTransactionKey',
      },
      {
        name: this.getLabel('table:col.errorTransactionKey'),
        columnDef: 'siErrorTransactionKey',
      },
      {
        name: this.getLabel('table:col.businessFlow'),
        columnDef: 'businessFlow',
      },
      {
        name: this.getLabel('table:col.timestamp'),
        columnDef: 'createTs',
        cellRenderer: (value: string) => this.transformDate(value),
      },
      {
        name: this.getLabel('table:col.subscriberSystem'),
        columnDef: 'subscriberSystem',
      },
      {
        name:this.getLabel('table:col.status'),
        columnDef: 'errStatus',
        template: this.statusTemplate,
      },
      {
        name: this.getLabel('table:col.error'),
        columnDef: 'error',
        template: this.errorTemplate,
      },
    ];
  }

  transformDate(date: string): string {
    const utcDate = dayjs.utc(date);
    return date && utcDate.isValid()
      ? utcDate.format('MMMM D, YYYY [at] HH:mm:ss.SSS')
      : '';
  }

  initRequestObject() {
    const currentTimeFilter = APM_TIME_RANGE_FILTERS['Last 1 Day'];
    this.subscriberErrorsRequest.startDateTime =
      currentTimeFilter[0].format(DATE_TIME_FORMAT);
    this.subscriberErrorsRequest.endDateTime =
      currentTimeFilter[1].format(DATE_TIME_FORMAT);
    this.tableOptions.paginationOptions.pageIndex =
      this.subscriberErrorsRequest.pageIndex = INITIAL_PAGE_INDEX;
    this.tableOptions.paginationOptions.pageSize =
      this.subscriberErrorsRequest.pageSize = INITIAL_PAGE_SIZE;
  }

  onBackClick() {
    this._router.navigate(['si', 'home']);
  }

  ngOnDestroy(): void {
    if (this.subscriptions) {
      this.subscriptions.forEach((subscription: Subscription) =>
        subscription.unsubscribe()
      );
    }
  }

  onApplyDashboardFilter(filterOptions: FilterEvent) {
    this.clearFilter(true);
    this.selectedBusinessFlow = 'All';
    this.subscriberErrorsRequest = new SubscriberErrorsRequest(
      filterOptions.startTs.format(DATE_TIME_FORMAT),
      filterOptions.endTs.format(DATE_TIME_FORMAT),
      this.selectedBusinessFlow,
      INITIAL_PAGE_INDEX,
      INITIAL_PAGE_SIZE
    );
    this.selectedTimeFilter = filterOptions.selectedTimeFilter || '';
    this.getDashboardData();
  }

  getDashboardData() {
    const errorSummary$ = this._metrics.getSubscriberErrorsSummary(
      this.currentModule,
      this.subscriberErrorsRequest
    );

    const prevErrorSummary$ = this.getPreviousSummaryRecord();

    const errorDetails$ = this.getSubscriberErrorDetails(
      this.subscriberErrorsRequest
    );

    const errorKeys$ = this._metrics.getSubscriberErrorsTransanctionIds(
      this.currentModule,
      this.subscriberErrorsRequest
    );

    this.subscriptions.push(
      forkJoin([errorSummary$, prevErrorSummary$, errorDetails$, errorKeys$]).subscribe(
        ([...responses]: any) => {
          const [errorSummary, prevErrorSummary, errorDetails, errorKeys] = responses;

          this.topSummary = [];
          this.topSummary.push(
            this._metrics.buildSummaryWidgets(
              errorSummary.summary,
              prevErrorSummary.summary,
              this.getLabel.bind(this)
            )
          );

          this.tableOptions.paginationOptions = {
            ...this.tableOptions.paginationOptions,
            pageIndex: INITIAL_PAGE_INDEX,
            pageSize: INITIAL_PAGE_SIZE,
            totalRows: (errorDetails as SubscriberErrorsDetailsResponse).totalCount,
          };

          this.errorDetails = this._metrics.buildErrorDetailsWidget(
            (errorDetails as SubscriberErrorsDetailsResponse).data,
            this.getLabel.bind(this)
          );

          this.transactionKeysResponse = errorKeys;
          this.siTransactionKeys = [
            ...new Map(
              this.transactionKeysResponse.map(item => [item.siTransactionKey, item])
            ).values(),
          ];
          this.siErrorTransactionKeys = [
            ...new Map(
              this.transactionKeysResponse.map(item => [item.siErrorTransactionKey, item])
            ).values(),
          ];
        }
      )
    );
  }

  onPaginationAction(event: any) {
    let paginationRequest = { ...this.subscriberErrorsRequest };
    paginationRequest.pageIndex =
      event.pageSize != this.subscriberErrorsRequest.pageSize
        ? INITIAL_PAGE_INDEX
        : event.pageIndex;
    paginationRequest.pageSize = event.pageSize;
    this.tableOptions.paginationOptions.pageIndex = paginationRequest.pageIndex as number;
    this.tableOptions.paginationOptions.pageSize = event.pageSize;
    this.getSubscriberErrorDetails(paginationRequest).subscribe(
      (errorDetails: SubscriberErrorsDetailsResponse) => {
        this.tableOptions.paginationOptions = {
          ...this.tableOptions.paginationOptions,
          totalRows: (errorDetails as SubscriberErrorsDetailsResponse).totalCount,
        };
        // Use service method
        this.errorDetails = this._metrics.buildErrorDetailsWidget(errorDetails.data, this.getLabel.bind(this));
      }
    );
    this.subscriberErrorsRequest = { ...paginationRequest };
  }

  getPreviousSummaryRecord(): Observable<any> {
    const mftRequest = new SubscriberErrorsRequest();
    const previousFilterLabel = this.selectedTimeFilter.replace(
      'Last',
      'Previous'
    );
    const previousTimeFilter = APM_TIME_RANGE_FILTERS[previousFilterLabel];
    mftRequest.startDateTime = previousTimeFilter[0].format(DATE_TIME_FORMAT);
    mftRequest.endDateTime = previousTimeFilter[1].format(DATE_TIME_FORMAT);
    return this._metrics.getSubscriberErrorsSummary(
      this.currentModule,
      mftRequest
    );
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

  getSubscriberErrorDetails(errorRequest: SubscriberErrorsRequest) {
    return this._metrics.getSubscriberErrorDetails(
      this.currentModule,
      errorRequest
    );
  }

  onTableAction(row: any, title: string = '') {
    const keys = Object.keys(row).filter((key) =>
      [
        'siErrorTransactionKey',
        'modTransactionKey',
        'errorStatus',
        'errorTimestamp',
        'errors',
        'hostname',
        'application',
        'version',
      ].includes(key)
    );
    let rowData: any = {};
    keys.forEach((key) => {
      if (key === 'errors') {
        rowData[key] = JSON.parse(row[key]);
      } else {
        rowData[key] = row[key];
      }
    });
    const config: MatDialogConfig = {
      hasBackdrop: true,
      disableClose: true,
      ariaLabel: this.getLabel('modal:title'),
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

  onTransactionKeyChange(event: any, key?: string) {
    let filterRequest = { ...this.subscriberErrorsRequest };
    filterRequest.pageIndex = INITIAL_PAGE_INDEX;
    filterRequest.pageSize = INITIAL_PAGE_SIZE;
    if(event){
      key === 'orig_si_txn_key' ? this.selectedErrorTransaction = undefined : this.selectedTransaction = undefined;
      filterRequest.key = key;
      filterRequest.value = key === 'orig_si_txn_key' ? this.selectedTransaction : this.selectedErrorTransaction;
    } else {
      filterRequest.key = undefined;
      filterRequest.value = undefined;
    }
    this.subscriberErrorsRequest = {...filterRequest}
    this.getSubscriberErrorDetails(filterRequest).subscribe(
      (errorDetails: SubscriberErrorsDetailsResponse) => {
        this.tableOptions.paginationOptions = {
          ...this.tableOptions.paginationOptions,
          pageIndex: INITIAL_PAGE_INDEX,
          pageSize: INITIAL_PAGE_SIZE,
          totalRows: (errorDetails as SubscriberErrorsDetailsResponse)
            .totalCount,
        };
        this.errorDetails = this._metrics.buildErrorDetailsWidget(errorDetails.data,this.getLabel.bind(this));
        this.subscriberErrorsRequest = { ...filterRequest };
      }
    );
  }

  onChangeBusinessFlow(event: any) {
    this.subscriberErrorsRequest.businessFlow = this.selectedBusinessFlow;
    this.selectedTransaction = undefined;
    this.selectedErrorTransaction = undefined;
    this.subscriberErrorsRequest.key = '';
    this.subscriberErrorsRequest.value = '';
    this.subscriberErrorsRequest.pageIndex = INITIAL_PAGE_INDEX;
    this.subscriberErrorsRequest.pageSize = INITIAL_PAGE_SIZE;
    this.tableOptions.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
    this.getDashboardData();
  }

  onCardClickFilter(event: any, key: string, colRef: any){
    let filterRequest = { ...this.subscriberErrorsRequest };
    if(event){
      filterRequest.key = key;
      filterRequest.value = colRef;
    } else {
      filterRequest.key = undefined;
      filterRequest.value = undefined;
    }
    this.getSubscriberErrorDetails(filterRequest).subscribe(
      (errorDetails: SubscriberErrorsDetailsResponse) => {
        this.tableOptions.paginationOptions = {
          ...this.tableOptions.paginationOptions,
          pageIndex: INITIAL_PAGE_INDEX,
          pageSize: INITIAL_PAGE_SIZE,
          totalRows: (errorDetails as SubscriberErrorsDetailsResponse)
            .totalCount,
        };
        this.errorDetails = this._metrics.buildErrorDetailsWidget(errorDetails.data, this.getLabel.bind(this));
      }
    );
    this.subscriberErrorsRequest = {...filterRequest};
  }

  clearFilter(skip = false){
    this.selectedBusinessFlow = 'All';
    this.selectedTransaction = undefined;
    this.selectedErrorTransaction = undefined;
    this.subscriberErrorsRequest.key = '';
    this.subscriberErrorsRequest.value = '';
    this.subscriberErrorsRequest.businessFlow = 'All';
    this.subscriberErrorsRequest.pageIndex = INITIAL_PAGE_INDEX;
    this.subscriberErrorsRequest.pageSize = INITIAL_PAGE_SIZE;
    this.tableOptions.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
    if(!skip) {
      this.getDashboardData();
    }
  }
}
