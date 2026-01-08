import { CommonModule, UpperCasePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconButton } from '@angular/material/button';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ActivatedRoute, Data, Router } from '@angular/router';
import { INITIAL_PAGE_INDEX, INITIAL_PAGE_SIZE } from '@models/application-metrics/application-metrics.model';
import { ClinicalDashboardRequest, ClinicalDashboardSummaryResponse, ClinicalDashboardDetailsResponse, TransactionDetails } from '@models/application-metrics/clinical-dashboard.model';
import { NgSelectModule } from '@ng-select/ng-select';
import { ClinicalDashboardService } from '@services/application-metrics/clinical-dashboard.service';
import { ComboChartWidgetComponent } from '@shared/dashboard-widgets/combo-chart-widget/combo-chart-widget.component';
import { DashboardFiltersComponent } from '@shared/dashboard-widgets/dashboard-filters/dashboard-filters.component';
import { PieChartWidgetComponent } from '@shared/dashboard-widgets/pie-chart-widget/pie-chart-widget.component';
import { StatCardWidgetComponent } from '@shared/dashboard-widgets/stat-card-widget/stat-card-widget.component';
import { TableWidgetComponent } from '@shared/dashboard-widgets/table-widget/table-widget.component';
import { FilterEvent, PaginationOptions, TableOptions, Widget, WidgetGroup, WidgetType, WidgetValueType } from '@shared/dashboard-widgets/widget.model';
import { LoaderComponent } from '@shared/loader/loader.component';
import { TitleBarComponent } from '@shared/title-bar/title-bar.component';
import { APM_TIME_RANGE_FILTERS, DATE_TIME_FORMAT, ICON_SEARCH_MAGNIFYING_GLASS, NOT_FOUND_MAGNIFYING_GLASS } from '@util/app.constants';
import { formatDate } from '@util/formatting';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { BehaviorSubject, forkJoin, Observable, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs/operators';
import { MetricsDashboardBase } from '../metrics-dashboard-base';
import { DashboardLabelPipe } from '@shared/pipes/dashboard-label.pipe';

@Component({
    selector: 'app-clinical-transformation',
    templateUrl: './clinical-transformation.component.html',
    styleUrls: ['./clinical-transformation.component.scss', '../application-metrics.shared.css'],
    imports: [
        DashboardFiltersComponent,
        NgSelectModule,
        FormsModule,
        StatCardWidgetComponent,
        AccordionModule,
        TableWidgetComponent,
        LoaderComponent,
        MatIconButton,
        TitleBarComponent,
        CommonModule,
        PieChartWidgetComponent,
        ComboChartWidgetComponent,
        DashboardLabelPipe
    ],
    providers: [
        UpperCasePipe
    ]
})
export class ClinicalTransformationComponent extends MetricsDashboardBase implements OnInit, OnDestroy {
  notFoundImage = NOT_FOUND_MAGNIFYING_GLASS;
  iconSearchMagnifying = ICON_SEARCH_MAGNIFYING_GLASS
  WidgetValueType = WidgetValueType;
  WidgetType = WidgetType;
  request: ClinicalDashboardRequest;
  timeInterval: string = '1d';
  pageTitle: string = '';
  subscriptions: Subscription[] = [];
  showNoData: boolean = false;
  summaryWidgets: Array<WidgetGroup> = [];
  visualizationWidgets: Array<WidgetGroup> = [];
  transactionDetailsWidget!: Widget;
  colorMap = {
    SUCCESS: '#099A76',
    FAILURE: '#FF3F6F',
  };
  tableOptions: TableOptions;
  @ViewChild('statusTemplate', { static: true })
  statusTemplate!: TemplateRef<any>;
  @ViewChild('detailsTemplate', { static: true })
  detailsTemplate!: TemplateRef<any>;
  @ViewChild('rowDetails', { static: true })
  rowDetails!: TemplateRef<any>;
  showClearButton = false;
  searchText = '';
  searchDecouncer$: BehaviorSubject<string> = new BehaviorSubject('');
  STATUS_MAP = {
    Success: 'SUCCESS',
    Failure: 'FAILURE',
  } as const;
  private readonly multiChartTypes = new Set<WidgetType>([
    WidgetType.BarChart,
    WidgetType.LineChart,
    WidgetType.BarLineCombo,
  ]);
  constructor(private _dashboardService: ClinicalDashboardService, private _route: ActivatedRoute, private _router: Router, private _upperCase: UpperCasePipe, public _dialog: MatDialog) {
    super();
    const currentTimeFilter = APM_TIME_RANGE_FILTERS[this.timeInterval];
    this.request = ClinicalDashboardRequest.createNew(currentTimeFilter[0].format(DATE_TIME_FORMAT), currentTimeFilter[1].format(DATE_TIME_FORMAT));
    this.tableOptions = new TableOptions();
    this.tableOptions.paginationOptions = {
      pageIndex: INITIAL_PAGE_INDEX,
      pageSize: INITIAL_PAGE_SIZE,
      totalRows: 0
    }
  }

  ngOnInit(): void {
    this.initializeDashboardConfig('clinical-transformation')
    this.initializeDashboard();
    this.loadClinicalDashboardData();
  }

  initializeDashboard(): void {
    // Page Title
    this.subscriptions.push(this._route.data.subscribe((data: Data) => {
      this.pageTitle = data['title'] || 'Clinical Transformation';
    }));
    this.initSearch();
    // Define table columns for transaction details
    this.tableOptions.columns = [
      {
        name: this.getLabel('table:col.filename'),
        columnDef: 'FileName',
        filterKey: 'FileName',
      },
      {
        name: this.getLabel('table:col.ingestedAt'),
        columnDef: 'IngestedAt',
        filterKey: 'IngestedAt',
        cellRenderer: (date) => formatDate(date)
      },
      {
        name: this.getLabel('table:col.processedAt'),
        columnDef: 'ProcessedAt',
        filterKey: 'ProcessedAt',
        cellRenderer: (date) => formatDate(date)
      },
      {
        name: this.getLabel('table:col.format'),
        columnDef: 'Format',
        filterKey: 'Format',
        cellRenderer: (format) => this._upperCase.transform(format) || 'N/A'
      },
      {
        name: this.getLabel('table:col.documentCategory'),
        columnDef: 'DocumentCategory',
        filterKey: 'DocumentCategory',
      },
      {
        name: this.getLabel('table:col.fhirResourceCount'),
        columnDef: 'FhiResourceCount',
        filterKey: 'FhiResourceCount',
      },
      {
        name: this.getLabel('table:col.status'),
        columnDef: 'TransformationStatus',
        filterKey: 'TransformationStatus',
        template: this.statusTemplate,
      },
      {
        name: '',
        columnDef: 'Actions',
        filterKey: 'Actions',
        template: this.detailsTemplate,
      },
    ];
  }

  /**
   * Loads the clinical dashboard data by fetching summary and charts,
   * as well as clinical transaction details.
   */
  loadClinicalDashboardData(): void {
    const clinicalSummary$: Observable<ClinicalDashboardSummaryResponse> = this._dashboardService.getSummaryAndCharts(this.request);
    const clinicalTransactions$: Observable<ClinicalDashboardDetailsResponse> = this._dashboardService.getClinicalTransactionDetails(this.request);
    this.subscriptions.push(forkJoin({
      summary: clinicalSummary$,
      transactions: clinicalTransactions$
    }).subscribe({
      next: ({ summary, transactions }) => {
        this.setSummaryWidgets(summary);
        this.setTransactionWidgets(transactions);
      },
      error: (err) => {
        console.error('Error fetching dashboard data:', err);
        this.showNoData = true;
      }
    }));
  }


  private setSummaryWidgets(summary: ClinicalDashboardSummaryResponse): void {
    this.summaryWidgets = [
      this._dashboardService.buildSummaryWidgets(summary.SiClinicalSummary, this.getLabel.bind(this))
    ];
    this.visualizationWidgets = [
      this._dashboardService.buildChartsWidgets(summary.Charts, this.getLabel.bind(this))
    ];
  }

  private setTransactionWidgets(transactions: ClinicalDashboardDetailsResponse): void {
    this.transactionDetailsWidget = this._dashboardService.buildTransactionDetailsWidget(transactions.Data, this.getLabel.bind(this));
    this.tableOptions.paginationOptions = {
      pageIndex: transactions.PageIndex,
      pageSize: transactions.PageSize,
      totalRows: transactions.TotalCount
    };
  }

  onBackClick() {
    this._router.navigate(['si', 'home']);
  }

  onSelectTimeFrame(filterOptions: FilterEvent) {
    this.request = ClinicalDashboardRequest.createNew(filterOptions.startTs.format(DATE_TIME_FORMAT), filterOptions.endTs.format(DATE_TIME_FORMAT));
    this.timeInterval = filterOptions.selectedTimeFilter as string;
    this.loadClinicalDashboardData();
  }

  getStatColor(widget: Widget) {
    if (widget.valueType == WidgetValueType.Percent) {
      if (widget.data < 70) {
        return '#dc172a';
      } else if (widget.data >= 80 && widget.data < 90) {
        return '#BF2520';
      } else {
        return '#208230';
      }
    }
    return '';
  }

  onChartClick(eventData:  { selectedValue: string }, widget: Widget): void {
    if (!widget.colRef || eventData.selectedValue === undefined) {
      return; // Ensure colRef is defined and selectedValue is present
    }
    this.request.key = widget.colRef;
    this.request.value = eventData['selectedValue'];
    this.request.pageIndex = INITIAL_PAGE_INDEX; // Reset to first page on new filter
    this.showClearButton = true;
    this.fetchTransactions();
  }

  fetchTransactions(): void {
    this.subscriptions.push(this._dashboardService.getClinicalTransactionDetails(this.request).subscribe(
      (transactions: ClinicalDashboardDetailsResponse) => {
        this.setTransactionWidgets(transactions);
      },
      () => {
        console.error('Error fetching clinical transactions:');
      }
    ));
  }

  onPageChange(event: PaginationOptions): void {
    if (event.pageIndex == this.request.pageIndex) return;
    this.request.pageIndex = event.pageIndex;
    this.fetchTransactions();
  }

  onPageSizeChange(event: PaginationOptions): void {
    this.request.pageIndex = INITIAL_PAGE_INDEX;
    this.request.pageSize = event.pageSize;
    this.fetchTransactions();
  }

  clearFilter() {
    const currentTimeFilter = APM_TIME_RANGE_FILTERS[this.timeInterval];
    this.request = ClinicalDashboardRequest.createNew(currentTimeFilter[0].format(DATE_TIME_FORMAT), currentTimeFilter[1].format(DATE_TIME_FORMAT));
    this.showClearButton = false;
    this.fetchTransactions();
    this.searchText = '';
  }

  searchByFileName(searchText: string): void {
    if (!searchText || searchText.trim() === '') {
      this.clearFilter();
      return;
    }
    this.showClearButton = true;
    this.request.key = 'file_name'; // Assuming we are searching by FileName
    this.request.value = searchText.trim();
    this.request.pageIndex = INITIAL_PAGE_INDEX; // Reset to first page on new search
    this.fetchTransactions();
  }

  initSearch() {
    this.subscriptions.push(this.searchDecouncer$
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        filter(value => value != null && value.trim() !== '') // only search for non-empty strings
      )
      .subscribe((value: string) => {
        this.searchByFileName(value);
      }, () => {
        this.clearFilter();
      }));
  }

  onSearchInput(searchData: string) {
    if(searchData?.trim() === '') {
      this.clearFilter();
    }
    this.searchDecouncer$.next(searchData);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub?.unsubscribe());
    this.subscriptions = [];
  }

  openModal(rowData: TransactionDetails) {
    const hiddenKeys = ['ErrorMessage'];
    const keys = Object.entries(rowData)
      .filter(([key, value]) => value !== null && !hiddenKeys.includes(key))
      .map(([key]) => key);
    const config: MatDialogConfig = {
      hasBackdrop: true,
      disableClose: true,
      ariaLabel: 'More details',
      data: {
        keys,
        rowData,
        title: 'Transaction Details',
      },
      width: '90%',
      minWidth: 500,
    };
    this._dialog.open(this.rowDetails, config);
  }

  closeModal() {
    this._dialog.closeAll();
  }

  trackByError(index: number): number {
    return index;
  }

  trackByWidgetGroup(index: number, group: WidgetGroup): string | number {
    return group?.id || index;
  }

  isMultiSeriesChart(widget: { type: WidgetType }): boolean {
    return this.multiChartTypes.has(widget.type);
  }
}

