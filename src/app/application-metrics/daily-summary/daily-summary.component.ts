import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SubscriberErrorService } from '@services/application-metrics/subscriber-error.service';
import { MetricsRequestBase } from '@models/application-metrics/application-metrics.model';
import { MftDashboardService } from '@services/application-metrics/mft-dashboard.service';
import { ModuleDashboardService } from '@services/application-metrics/module-dashboard.service';
import {
  createWidget,
  createWidgetGroup,
  Widget,
  WidgetGroup,
  WidgetType,
  WidgetValueType,
} from '@shared/dashboard-widgets/widget.model';
import { forkJoin, of } from 'rxjs';
import { APM_TIME_RANGE_FILTERS, DATE_TIME_FORMAT } from '@util/app.constants';
import { catchError, map } from 'rxjs/operators';
import { MetricsSummary } from '@models/application-metrics/mft.model';
import dayjs from 'dayjs';
import { ModuleSummary } from '@models/application-metrics/module-dashboard.model';
import { ErrorsSummary } from '@models/application-metrics/subscriber-errors.model';
import { LoaderComponent } from '../../shared/loader/loader.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { StatCardWidgetComponent } from '../../shared/dashboard-widgets/stat-card-widget/stat-card-widget.component';
import { formatDecimal } from '@util/formatting';
import { MetricsDashboardBase } from '../metrics-dashboard-base';
import { DashboardLabelPipe } from '@shared/pipes/dashboard-label.pipe';
import { FilterOption } from '@services/application-metrics/dashboard-configuration.service';

@Component({
    selector: 'gwt-daily-summary',
    templateUrl: './daily-summary.component.html',
    styleUrls: ['./daily-summary.component.scss', '../application-metrics.shared.css'],
    imports: [StatCardWidgetComponent, AccordionModule, LoaderComponent, DashboardLabelPipe]
})
export class DailySummaryComponent extends MetricsDashboardBase implements OnInit, AfterViewInit {
  showNoData = false;
  summaryDataWidgets: any = [];
  widgetType = WidgetType;
  widgetValueType = WidgetValueType;
  selectTimeFilter = 'Last 1 Day';
  modules: { code: string; name: string }[] = [];
  mftSummary!: WidgetGroup;
  initialRequest: MetricsRequestBase = {
    startDateTime: '',
    endDateTime: '',
    pageIndex: 0,
    pageSize: 10,
  };
  moduleWidgetData: any = [];
  dailySummaryWidgets: any = {};
  showModuleLevelSummary = false;
  pageTitle = '';
  mftModulesList: string[] = [];

  constructor(
    private router: Router,
    private moduleService: ModuleDashboardService,
    private mftService: MftDashboardService,
    private errorService: SubscriberErrorService
  ) {
    super();
    this.initRequestParams();
  }

  ngOnInit() {
    this.initializeDashboardConfig('daily-summary');
    this.pageTitle = this.config?.title || 'Daily Summary Dashboard';
    this.initializeFilters();
  }

  ngAfterViewInit(): void {
    this.getDashboardData();
  }

  initializeFilters() {
    const modules: FilterOption[] =
      this.config?.filters.find(x => x.key === 'module-list')?.options || [];
    if (modules.length) {
      this.modules = modules.map((module: FilterOption) => ({
        code: module.id,
        name: module.name,
      }));
    }
    this.mftModulesList = (this.mftService.allowedModules() || []).map(x => x.toUpperCase());
  }

  /* istanbul ignore next */
  getDashboardData() {
    const defaultTransactionSummary: ModuleSummary = {
      transactionReceived: 0,
      successRate: 0,
      success: 0,
      errors: 0,
    };
    const defaultErrorSummary: ErrorsSummary = {
      processingRate: 0,
      received: 0,
      forwarded: 0,
      invalid: 0,
    };
    const defaultMftSummary: MetricsSummary = {
      filesReceived: 0,
      successCount: 0,
      failureCount: 0,
      successRate: 0,
    };

    const request = {
      ...this.initialRequest,
      startDateTime: dayjs(this.initialRequest.startDateTime).format(DATE_TIME_FORMAT),
      endDateTime: dayjs(this.initialRequest.endDateTime).format(DATE_TIME_FORMAT),
    };
    const prevStartDate = dayjs(this.initialRequest.startDateTime).subtract(1, 'd');
    const prevEndDate = dayjs(this.initialRequest.endDateTime).subtract(1, 'd');
    const prevRequest = {
      ...this.initialRequest,
      startDateTime: prevStartDate.format(DATE_TIME_FORMAT),
      endDateTime: prevEndDate.format(DATE_TIME_FORMAT),
    };

    const mftSummary$ = this.mftService
      .getMftSummaryAndWidgets(request, this.mftModulesList)
      .pipe(catchError(error => of({ siMFTSummary: defaultMftSummary })));
    const prevMftSummary$ = this.mftService
      .getMftSummaryAndWidgets(prevRequest, this.mftModulesList)
      .pipe(catchError(error => of({ siMFTSummary: defaultMftSummary })));

    forkJoin([mftSummary$, prevMftSummary$]).subscribe(([mftSummary, prevMftSummary]: any) => {
      this.mftSummary = this.getMftSummaryWidgets(
        mftSummary.siMFTSummary as MetricsSummary,
        prevMftSummary.siMFTSummary as MetricsSummary
      );
    });

    this.modules.map((m: { code: string; name: string }) => {
      const transactionSummary$ = this.moduleService
        .getModuleSummaryAndWidgets(m.code, request)
        .pipe(catchError(error => of({ summary: defaultTransactionSummary })));
      const prevTransactionSummary$ = this.moduleService
        .getModuleSummaryAndWidgets(m.code, prevRequest)
        .pipe(catchError(error => of({ summary: defaultTransactionSummary })));
      const errorSummary$ = this.errorService
        .getSubscriberErrorsSummary(m.code, request)
        .pipe(catchError(error => of({ summary: defaultErrorSummary })));
      const prevErrorSummary$ = this.errorService
        .getSubscriberErrorsSummary(m.code, prevRequest)
        .pipe(catchError(error => of({ summary: defaultErrorSummary })));

      forkJoin({
        transactionSummary: transactionSummary$,
        prevTransactionSummary: prevTransactionSummary$,
        errorSummary: errorSummary$,
        prevErrorSummary: prevErrorSummary$,
      })
        .pipe(
          map((res: any) => {
            return {
              moduleCode: m.code,
              moduleName: m.name,
              transactionSummary: res.transactionSummary?.summary,
              prevTransactionSummary: res.prevTransactionSummary?.summary,
              errorSummary: res.errorSummary?.summary,
              prevErrorSummary: res.prevErrorSummary?.summary,
            };
          })
        )
        .subscribe(
          data => {
            this.moduleWidgetData.push(data);
            this.createModuleWidgetGroup(data.moduleCode);
          },
          error => {
            console.error(error);
          }
        );
    });
  }

  initRequestParams() {
    const currentTimeFilter = APM_TIME_RANGE_FILTERS['1d'];
    this.initialRequest.startDateTime = currentTimeFilter[0];
    this.initialRequest.endDateTime = currentTimeFilter[1];
  }

  onBackClick() {
    this.router.navigate(['si', 'home']);
  }

  getStatColor(widget: Widget) {
    if (widget.valueType == WidgetValueType.Percent) {
      if (widget.data < 70) {
        return '#dc172a';
      } else if (widget.data >= 70 && widget.data <= 90) {
        return '#f5720f';
      } else {
        return '#208230';
      }
    }
    return '';
  }

  getMftSummaryWidgets(summaryData: MetricsSummary, prevSummaryData?: MetricsSummary): WidgetGroup {
    let widgets: Widget[] = [];
    widgets.push({
      ...createWidget(this.getLabel('mft:received','Files Received'), summaryData.filesReceived || 0),
      subText: prevSummaryData?.filesReceived || 0,
    });
    widgets.push({
      ...createWidget(this.getLabel('mft:success','Success'), summaryData.successCount || 0),
      subText: prevSummaryData?.successCount || 0,
    });
    widgets.push({
      ...createWidget(this.getLabel('mft:failures','Failures'), summaryData.failureCount || 0),
      subText: prevSummaryData?.failureCount || 0,
    });
    const successRate = formatDecimal(summaryData.successRate);
    const prevSuccessRate = formatDecimal(prevSummaryData?.successRate);
    widgets.push({
      ...createWidget(this.getLabel('mft:successRate','Success Rate'), successRate || 0, WidgetType.Card, WidgetValueType.Percent),
      subText: Number(prevSuccessRate) || 0,
    });
    return createWidgetGroup(this.getLabel('sections:mft','Batch MFT'), WidgetType.Card, widgets);
  }

  createModuleWidgetGroup(module: string) {
    this.moduleWidgetData
      .filter((data: any) => data.moduleCode === module)
      .map((moduleData: any) => {
        const widgetGroupData = {
          moduleCode: moduleData?.moduleCode,
          transactions: this.getTxnSummaryWidgets(
            moduleData?.transactionSummary,
            moduleData?.prevTransactionSummary,
            moduleData.moduleCode
          ),
          errors: this.getErrorSummaryWidgets(
            moduleData?.errorSummary,
            moduleData?.prevErrorSummary,
            moduleData.moduleCode
          ),
        };
        this.dailySummaryWidgets[widgetGroupData?.moduleCode] = widgetGroupData;
      });
    this.showModuleLevelSummary = true;
  }

  getTxnSummaryWidgets(
    summaryData: ModuleSummary,
    previousSummary: ModuleSummary,
    moduleCode: string
  ): WidgetGroup {
    let widgets: Widget[] = [];
    widgets.push({
      ...createWidget(this.getLabel('module:received', 'Transactions Received'), summaryData.transactionReceived || 0),
      subText: previousSummary?.transactionReceived || 0,
    });
    widgets.push({
      ...createWidget(this.getLabel('module:success', 'Success'), summaryData.success || 0),
      subText: previousSummary?.success || 0,
    });
    widgets.push({
      ...createWidget(this.getLabel('module:errors', 'Errors'), summaryData.errors || 0),
      subText: previousSummary?.errors || 0,
    });
    const successRate = formatDecimal(summaryData.successRate);
    const preSuccessRate = formatDecimal(previousSummary?.successRate);
    widgets.push({
      ...createWidget(this.getLabel('module:successRate', 'Success Rate'), successRate || 0, WidgetType.Card, WidgetValueType.Percent),
      subText: Number(preSuccessRate) || 0,
    });
    return createWidgetGroup(this.getLabel(`sections:transactions.${moduleCode}`,`Transactions`), WidgetType.Card, widgets);
  }

  getErrorSummaryWidgets(
    summaryData: ErrorsSummary,
    previousSummary: ErrorsSummary,
    moduleCode: string
  ): WidgetGroup {
    let widgets: Widget[] = [];
    widgets.push({
      ...createWidget(this.getLabel('ser:received', 'Received From Subscriber'), summaryData?.received || 0),
      subText: previousSummary?.received || 0,
    });
    widgets.push({
      ...createWidget(this.getLabel('ser:forwarded','Forwarded To Publishers'), summaryData?.forwarded || 0),
      subText: previousSummary?.forwarded || 0,
    });
    widgets.push({
      ...createWidget(this.getLabel('ser:invalid','Invalid Errors Reported'), summaryData?.invalid || 0),
      subText: previousSummary?.invalid || 0,
    });
    const processingRate = formatDecimal(summaryData?.processingRate);
    const prevProcessingRate = formatDecimal(previousSummary?.processingRate);
    widgets.push({
      ...createWidget(
        this.getLabel('ser:processingRate','Processing Rate'),
        processingRate || 0,
        WidgetType.Card,
        WidgetValueType.Percent
      ),
      subText: Number(prevProcessingRate) || 0,
    });
    return createWidgetGroup(this.getLabel(`sections:ser.${moduleCode}`,'Subscriber Errors for Module'), WidgetType.Card, widgets);
  }

  refreshDailySummary() {
    this.initRequestParams();
    this.showModuleLevelSummary = false;
    this.moduleWidgetData = [];
    this.dailySummaryWidgets = {};
    this.getDashboardData();
  }
}
