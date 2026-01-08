import {
  INITIAL_PAGE_SIZE,
  INITIAL_PAGE_INDEX,
} from '@models/application-metrics/application-metrics.model';
import {
  MetricsCharts,
  MetricsSummary,
  MftDataResponse,
  MftSummaryResponse,
} from '@models/application-metrics/mft.model';
import {
  createWidget,
  createWidgetGroup,
  FilterEvent,
  PaginationOptions,
  SearchEvent,
  TableColumn,
} from '@shared/dashboard-widgets/widget.model';
import { DatePipe, NgClass } from '@angular/common';
import { Component, OnInit, signal, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { MatSortable } from '@angular/material/sort';
import { Router } from '@angular/router';
import { formatDecimal } from '@util/formatting';
import { BehaviorSubject, Observable, forkJoin } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MftRequest } from '@models/application-metrics/mft.model';
import { MftDashboardService } from '@services/application-metrics/mft-dashboard.service';
import {
  Widget,
  WidgetGroup,
  WidgetType,
  WidgetValueType,
} from '@shared/dashboard-widgets/widget.model';
import { FrequencyPipe } from '@shared/pipes/frequency.pipe';
import { APM_TIME_RANGE_FILTERS, DATE_TIME_FORMAT } from '@util/app.constants';
import { LoaderComponent } from '@shared/loader/loader.component';
import { MatIconButton } from '@angular/material/button';
import { TableWidgetComponent } from '@shared/dashboard-widgets/table-widget/table-widget.component';
import { FormsModule } from '@angular/forms';
import { DoughnutChartWidgetComponent } from '@shared/dashboard-widgets/doughnut-chart-widget/doughnut-chart-widget.component';
import { StatCardWidgetComponent } from '@shared/dashboard-widgets/stat-card-widget/stat-card-widget.component';
import { DashboardFiltersComponent } from '@shared/dashboard-widgets/dashboard-filters/dashboard-filters.component';
import { DashboardLabelPipe } from '@shared/pipes/dashboard-label.pipe';
import { MetricsDashboardBase } from '../metrics-dashboard-base';
import { NgSelectModule } from '@ng-select/ng-select';
import { FilterOption } from '@services/application-metrics/dashboard-configuration.service';

@Component({
    selector: 'gwt-mft-dashboard',
    templateUrl: './mft-dashboard.component.html',
    styleUrls: ['./mft-dashboard.component.scss', '../application-metrics.shared.css'],
    imports: [
        DashboardFiltersComponent,
        StatCardWidgetComponent,
        DoughnutChartWidgetComponent,
        FormsModule,
        TableWidgetComponent,
        NgClass,
        MatIconButton,
        LoaderComponent,
        DashboardLabelPipe,
        NgSelectModule,
    ]
})
export class MftDashboardComponent extends MetricsDashboardBase implements OnInit {
  @ViewChild(TableWidgetComponent) tableWidget!: TableWidgetComponent<any>;
  @ViewChild('statusTemplate', { static: true })
  statusTemplate!: TemplateRef<any>;
  @ViewChild('fileNameTemplate', { static: true })
  fileNameTemplate!: TemplateRef<any>;
  @ViewChild('rowDetails', { static: true }) rowDetails!: TemplateRef<any>;
  colorMap: Record<string, string> = {};
  widgetValueType = WidgetValueType;
  widgetType = WidgetType;
  mftDashboardSummaryData: WidgetGroup[] = [];
  mftDashboardDetails!: Widget;
  tableHeight = '44rem';
  showNoData = false;
  tableFilters: any;
  mftTableSettings: Array<TableColumn> = [];
  filterDictionary = new Map<string, string>();
  searchText = '';
  selectTimeFilter = 'Last 1 Day';
  public defaultSorting = <MatSortable>{
    id: 'create_ts',
    start: 'desc',
  };

  public paginationOptions: PaginationOptions = {
    pageIndex: 1,
    pageSize: 10,
    totalRows: 0,
  };
  mftRequest: MftRequest;
  private searchDecouncer$: BehaviorSubject<string> = new BehaviorSubject('');
  searchCol = 'filename';
  showClearButton: boolean = false;
  moduleOptions: FilterOption[] = [];
  selectedModule: string = 'All';
  allowedModules: string[] = [];

  constructor(
    private _metrics: MftDashboardService,
    private frequencyPipe: FrequencyPipe,
    private datePipe: DatePipe,
    private _router: Router,
    public dialog: MatDialog
  ) {
    super();
    this.mftRequest = new MftRequest();
    this.initRequestObject();
  }

  ngOnInit(): void {
    this.initializeDashboardConfig('mft-dashboard');
    this.initializeComponent();
  }

  initializeComponent() {
    this.setupSearch();
    this.initTableSettings();
    this.initializeFilters();
    this.getDashboardData();
  }

  initTableSettings() {
    this.mftTableSettings = [
      {
        name: this.getLabel('table:col.srcModule', 'Source Module'),
        columnDef: 'srcModule',
        filterKey: 'src_module',
      },
      {
        name: this.getLabel('table:col.dstModule', 'Destination Module'),
        columnDef: 'dstModule',
        filterKey: 'dst_module',
      },
      {
        name: this.getLabel('table:col.filename', 'File Name'),
        columnDef: 'filename',
        filterKey: 'filename',
        template: this.fileNameTemplate,
      },
      {
        name: this.getLabel('table:col.frequency', 'Frequency'),
        columnDef: 'frequency',
        filterKey: 'frequency',
        cellRenderer: (data: string) => {
          return this.frequencyPipe.transform(data);
        },
      },
      {
        name: this.getLabel('table:col.timestamp', 'File Timestamp'),
        columnDef: 'createTs',
        filterKey: 'create_ts',
        cellRenderer: (data: string) => {
          return `${this.datePipe.transform(data, 'MMMM d, y')} at ${this.datePipe.transform(
            data,
            'HH:mm:ss'
          )}`;
        },
      },
      {
        name: this.getLabel('table:col.status', 'Status'),
        columnDef: 'status',
        filterKey: 'status',
        template: this.statusTemplate,
      },
    ];
  }

  initializeFilters() {
    const options: FilterOption[] =
      this.config?.filters?.find(x => x.key === 'siModules')?.options || [];
    if (options.length) {
      const allowedModules = this._metrics.allowedModules();
      this.moduleOptions = options.filter(
        module => allowedModules.includes(module.id.toLocaleLowerCase()) || module.id === 'All'
      );
      this.selectedModule = 'All';
      this.allowedModules = this.moduleOptions.map(module => module.id);
    }
  }

  initRequestObject() {
    const currentTimeFilter = APM_TIME_RANGE_FILTERS[this.selectTimeFilter];
    this.mftRequest.startDateTime = currentTimeFilter[0].format(DATE_TIME_FORMAT);
    this.mftRequest.endDateTime = currentTimeFilter[1].format(DATE_TIME_FORMAT);
    this.paginationOptions.pageIndex = this.mftRequest.pageIndex = INITIAL_PAGE_INDEX;
    this.paginationOptions.pageSize = this.mftRequest.pageSize = INITIAL_PAGE_SIZE;
    this.colorMap = {
      Success: '#099A76',
      Failure: '#FF3F6F',
    };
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

  onPaginationAction(event: any) {
    if (
      this.mftRequest.pageIndex != event.pageIndex ||
      this.mftRequest.pageSize != event.pageSize
    ) {
      this.mftRequest.pageIndex = event.pageIndex;
      this.mftRequest.pageSize = event.pageSize;
      this.getMftMetricsTransferDetails(this.mftRequest);
    }
  }

  onApplyDashboardFilter(filterOptions: FilterEvent) {
    this.mftRequest = new MftRequest();
    this.mftRequest.startDateTime = filterOptions.startTs.format(DATE_TIME_FORMAT);
    this.mftRequest.endDateTime = filterOptions.endTs.format(DATE_TIME_FORMAT);
    this.selectTimeFilter = filterOptions?.selectedTimeFilter || '';
    this.getDashboardData();
  }

  getPreviousSummaryRecord(): Observable<any> {
    const mftRequest = new MftRequest();
    const previousFilterLabel = this.selectTimeFilter.replace('Last', 'Previous');
    const previousTimeFilter = APM_TIME_RANGE_FILTERS[previousFilterLabel];
    mftRequest.startDateTime = previousTimeFilter[0].format(DATE_TIME_FORMAT);
    mftRequest.endDateTime = previousTimeFilter[1].format(DATE_TIME_FORMAT);
    return this._metrics.getMftSummaryAndWidgets(mftRequest, this.allowedModules);
  }

  getMftMetricsTransferDetails(mftRequest: MftRequest) {
    this._metrics
      .getMftRawMetrics(mftRequest, this.allowedModules)
      .subscribe((data: MftDataResponse) => {
        if (data) {
          this.paginationOptions = {
            ...this.paginationOptions,
            totalRows: data.totalCount,
            pageIndex: this.mftRequest.pageIndex,
            pageSize: this.mftRequest.pageSize,
          };
          this.mftDashboardDetails = {...this.createWidgetTransferDetails(data)};
        }
      });
  }

  getMftMetricSummaryAndCharts(mftRequest: MftRequest) {
    this._metrics.getMftSummaryAndWidgets(mftRequest).subscribe((data: MftSummaryResponse) => {
      this.mftDashboardSummaryData = [];
      if (data) {
        this.mftDashboardSummaryData.push(this.createTopLevelSummary(data.siMFTSummary));
        this.mftDashboardSummaryData.push(this.createWidgetsSummary(data.charts));
      }
    });
  }

  getPrevMftMetricsTransferDetails(mftRequest: MftRequest) {
    this._metrics.getMftRawMetrics(mftRequest).subscribe((data: MftDataResponse) => {
      if (data) {
        this.paginationOptions = {
          totalRows: data.totalCount,
          pageIndex: this.mftRequest.pageIndex,
          pageSize: this.mftRequest.pageSize,
        };
        this.mftDashboardDetails = this.createWidgetTransferDetails(data);
      }
    });
  }

  onChartClick(data: { selectedValue: string }, colRef: any) {
    this.mftRequest.key = colRef;
    this.mftRequest.value = data.selectedValue;
    this.mftRequest.pageIndex = INITIAL_PAGE_INDEX;
    this.showClearButton = true;
    this.getMftMetricsTransferDetails(this.mftRequest);
  }

  createTopLevelSummary(
    summaryData: MetricsSummary,
    prevSummaryData?: MetricsSummary
  ): WidgetGroup {
    let widgets: Widget[] = [];
    widgets.push({
      ...createWidget(this.getLabel('summary:filesReceived'), summaryData.filesReceived || 0),
      subText: prevSummaryData?.filesReceived || 0,
    });
    widgets.push({
      ...createWidget(this.getLabel('summary:success'), summaryData.successCount || 0),
      subText: prevSummaryData?.successCount || 0,
    });
    widgets.push({
      ...createWidget(this.getLabel('summary:failures'), summaryData.failureCount || 0),
      subText: prevSummaryData?.failureCount || 0,
    });
    const successRate = formatDecimal(summaryData.successRate);
    const prevSuccessRate = formatDecimal(prevSummaryData?.successRate);
    widgets.push({
      ...createWidget(
        this.getLabel('summary:successRate'),
        successRate || 0,
        WidgetType.Card,
        WidgetValueType.Percent
      ),
      subText: Number(prevSuccessRate) || 0,
    });
    return createWidgetGroup(this.getLabel('sections:summary'), WidgetType.Card, widgets);
  }

  createWidgetsSummary(chartsData: MetricsCharts) {
    let widgets: Widget[] = [];
    widgets.push(
      createWidget(
        this.getLabel('chart:srcModule'),
        chartsData.src_module.filter(x => x.value != 0),
        WidgetType.Doughnut,
        WidgetValueType.KeyValuePairs,
        'src_module'
      )
    );
    widgets.push(
      createWidget(
        this.getLabel('chart:dstModule'),
        chartsData.dst_module.filter(x => x.value != 0),
        WidgetType.Doughnut,
        WidgetValueType.KeyValuePairs,
        'dst_module'
      )
    );
    widgets.push(
      createWidget(
        this.getLabel('chart:frequency'),
        chartsData.frequency.filter(x => x.value != 0),
        WidgetType.Doughnut,
        WidgetValueType.KeyValuePairs,
        'frequency'
      )
    );
    const statusCharts = createWidget(
      this.getLabel('chart:status'),
      chartsData.status.filter(x => x.value != 0),
      WidgetType.Doughnut,
      WidgetValueType.KeyValuePairs,
      'status'
    );
    statusCharts.colorMap = this.colorMap;
    widgets.push(statusCharts);
    return createWidgetGroup(
      this.getLabel('sections:fileMoveStatus'),
      WidgetType.Doughnut,
      widgets
    );
  }

  onBackClick() {
    this._router.navigate(['si', 'home']);
  }

  createWidgetTransferDetails(tableData: MftDataResponse) {
    if (tableData && tableData.data) {
      return createWidget(
        this.getLabel('sections:details'),
        tableData.data,
        WidgetType.Table,
        WidgetValueType.Grid
      );
    }
    return createWidget(
      this.getLabel('sections:details'),
      [],
      WidgetType.Table,
      WidgetValueType.Grid
    );
  }

  getDashboardData() {
    const prevSummary$ = this.getPreviousSummaryRecord();
    const currentSummary$ = this._metrics.getMftSummaryAndWidgets(
      this.mftRequest,
      this.allowedModules
    );
    const rawMetrics$ = this._metrics.getMftRawMetrics(this.mftRequest, this.allowedModules);

    forkJoin([currentSummary$, prevSummary$, rawMetrics$]).subscribe(
      ([currentSummary, prevSummary, rawMetrics]: any) => {
        if (currentSummary) {
          this.mftDashboardSummaryData = [];
          this.mftDashboardSummaryData.push(
            this.createTopLevelSummary(currentSummary.siMFTSummary, prevSummary.siMFTSummary)
          );
          this.mftDashboardSummaryData.push(this.createWidgetsSummary(currentSummary.charts));
        }
        if (rawMetrics as MftDataResponse) {
          this.paginationOptions = {
            totalRows: rawMetrics.totalCount,
            pageIndex: INITIAL_PAGE_INDEX,
            pageSize: INITIAL_PAGE_SIZE,
          };
          this.mftDashboardDetails = this.createWidgetTransferDetails(rawMetrics);
        }
      }
    );
  }

  onSearchAction(searchEvent: SearchEvent) {
    this.mftRequest = {
      ...this.mftRequest,
      pageIndex: INITIAL_PAGE_INDEX
    }
    this.mftRequest.key = searchEvent.field.trim();
    this.mftRequest.value = searchEvent.text.trim();
    this.searchText = searchEvent.text.trim();
    this.getMftMetricsTransferDetails(this.mftRequest);
  }

  onSearchModelChange(searchData: any) {
    this.searchDecouncer$.next(searchData);
  }

  setupSearch() {
    if (this.searchCol && this.searchCol.trim()) {
      this.searchDecouncer$
        .pipe(debounceTime(500))
        .subscribe((value: string) => {
          if (value.trim()) {
            this.onSearchAction({ text: this.searchText, field: this.searchCol });
          } else if (this.showClearButton) {
            this.clearFilter();
          }
          this.showClearButton = !!value.trim();
        });
    }
  }

  clearFilter() {
    this.showClearButton = false;
    this.searchText = '';
    // Reset pagination to initial values
    this.mftRequest.pageIndex = INITIAL_PAGE_INDEX;

    // Update pagination options to reflect the reset
    this.paginationOptions = {
      ...this.paginationOptions,
      pageIndex: INITIAL_PAGE_INDEX,
    };

    this.onSearchAction({ text: '', field: '' });
  }

  viewMoreDetails(rowData: any, title: string = '') {
    if (rowData) {
      const keys = Object.keys(rowData);
      const config: MatDialogConfig = {
        hasBackdrop: true,
        disableClose: true,
        ariaLabel: this.getLabel('modal:title', 'More details'),
        data: {
          keys,
          rowData,
          title: title,
        },
        width: '90%',
        minWidth: 500,
      };
      this.dialog.open(this.rowDetails, config);
    }
  }

  closeModal() {
    this.dialog.closeAll();
  }

  public getDashboardIdForTesting(): string {
    return this.dashboardId();
  }

  public getLabelForTesting(key: string, fallback?: string) {
    return this.getLabel(key, fallback);
  }

  selectModule(module: FilterOption) {
    if (module) {
      this.allowedModules =
        module.id === 'All'
          ? this.moduleOptions.filter(m => m.id !== 'All').map(m => m.id)
          : [module.id];
      this.getDashboardData();
    }
  }

  clearModule() {
    this.selectedModule = 'All';
    this.allowedModules = this.moduleOptions.filter(m => m.id !== 'All').map(m => m.id);
    this.getDashboardData();
  }
}
