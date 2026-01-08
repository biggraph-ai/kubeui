import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DailySummaryComponent } from './daily-summary.component';
import { ActivatedRoute, Router, Routes } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { MftDashboardService } from '@services/application-metrics/mft-dashboard.service';
import { ModuleDashboardService } from '@services/application-metrics/module-dashboard.service';
import { SubscriberErrorService } from '@services/application-metrics/subscriber-error.service';
import { WidgetType, WidgetValueType } from '@shared/dashboard-widgets/widget.model';
import { HomeComponent } from 'src/app/home/home.component';
import { RootComponent } from 'src/app/root/root.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MetricsSummary } from '@models/application-metrics/mft.model';
import { ErrorsSummary } from '@models/application-metrics/subscriber-errors.model';
import { ModuleSummary } from '@models/application-metrics/module-dashboard.model';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { DashboardConfig } from '@services/application-metrics/dashboard-configuration.service';
export const testRoutes: Routes = [
  {
    path: '',
    redirectTo: 'si/home',
    pathMatch: 'full',
  },
  {
    path: 'si',
    component: RootComponent,
    children: [
      {
        path: 'home',
        component: HomeComponent,
      }
    ],
  }
]

const mockDashboardConfig: DashboardConfig = {
  title: 'Daily Summary Dashboard',
  id: "daily-summary",
  filters: [
    {
      key: 'module-list',
      label: 'Modules for accordion',
      options: [
        {
          id: 'prv',
          name: 'Provider Module',
        },
        {
          id: 'mem',
          name: 'Member Module',
        },
      ],
    },
  ],
  labels: {
    'button:refresh': 'Refresh',
    'accordion:module.provider': 'Provider Module Summary',
    'accordion:module.member': 'Member Module Summary',
    'sections:mft': 'Batch MFT',
    'sections:transactions.prv': 'Provider Transactions',
    'sections:transactions.mem': 'Member Transactions',
    'sections:ser.prv': 'Subscriber Errors for Provider',
    'sections:ser.mem': 'Subscriber Errors for Member',
    'mft:received': 'Files Received',
    'mft:success': 'Success',
    'mft:failures': 'Failures',
    'mft:successRate': 'Success Rate',
    'module:received': 'Received',
    'module:success': 'Success',
    'module:errors': 'Errors',
    'module:successRate': 'Success Rate',
    'ser:received': 'Received From Subscriber',
    'ser:forwarded': 'Forwarded To Publishers',
    'ser:invalid': 'Invalid Errors Reported',
    'ser:processingRate': 'Processing Rate',
    'messages:noRecords': 'No records available for the selected date range.',
    'placeholder:refresh': 'Reload dashboard data',
  },
};
describe('DailySummaryComponent', () => {
  let component: DailySummaryComponent;
  let fixture: ComponentFixture<DailySummaryComponent>;
  let router: Router;
  let mockActivatedRoute: jasmine.SpyObj<ActivatedRoute>;

  beforeEach(async () => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    const moduleServiceSpy = jasmine.createSpyObj('ModuleDashboardService', ['getProviderSummaryAndWidgets']);
    const mftServiceSpy = jasmine.createSpyObj('MftDashboardService', ['getMftSummaryAndWidgets']);
    const errorServiceSpy = jasmine.createSpyObj('SubscriberErrorService', ['getSubscriberErrorsSummary']);
    mockActivatedRoute = {
          snapshot: {
            data: {
              config: [mockDashboardConfig, 'daily-summary'] // ConfigResolverType format
            }
          }
        } as any;
    await TestBed.configureTestingModule({
    schemas: [NO_ERRORS_SCHEMA],
    imports: [RouterTestingModule.withRoutes([]), DailySummaryComponent],
    providers: [
        { provide: Router, useValue: routerSpy },
        { provide: ModuleDashboardService, useValue: moduleServiceSpy },
        { provide: MftDashboardService, useValue: mftServiceSpy },
        { provide: SubscriberErrorService, useValue: errorServiceSpy },
        { provide: DecimalPipe },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
    }).compileComponents();
    fixture = TestBed.createComponent(DailySummaryComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    component.config = mockDashboardConfig;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize component configurations on init', () => {
    spyOn(component, 'initializeFilters');
    spyOn(component, 'initializeDashboardConfig');
    component.ngOnInit();
    expect(component.initializeDashboardConfig).toHaveBeenCalled();
    expect(component.pageTitle).toBeDefined();
    expect(component.pageTitle.length).toBeGreaterThan(0);
    expect(component.initializeFilters).toHaveBeenCalled();
  });

  it('should navigate back on back click', () => {
    component.onBackClick();
    expect(router.navigate).toHaveBeenCalledWith(['si', 'home']);
  });

  it('should get dashboard data after view init', () => {
    spyOn(component, 'getDashboardData').and.callFake(() => {});
    component.ngAfterViewInit();
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should set initial request parameters', () => {
    component.initRequestParams();
    expect(component.initialRequest.startDateTime).toBeDefined();
    expect(component.initialRequest.endDateTime).toBeDefined();
  });

  it('should return red color for value below 70%', () => {
    const widget = {
      valueType: WidgetValueType.Percent,
      data: 50,
      title: '',
      type: WidgetType.Card,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('#dc172a');
  });

  it('should return orange color for value between 70% and 90%', () => {
    const widget = {
      valueType: WidgetValueType.Percent,
      data: 75,
      title: '',
      type: WidgetType.Card,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('#f5720f');
  });

  it('should return green color for value above 90%', () => {
    const widget = {
      valueType: WidgetValueType.Percent,
      data: 95,
      title: '',
      type: WidgetType.Card,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('#208230');
  });

  it('should return green color for value above 90%', () => {
    const widget = {
      valueType: WidgetValueType.KeyValuePairs,
      data: 95,
      title: '',
      type: WidgetType.Card,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('');
  });

  it('should refresh daily summary', () => {
    spyOn(component, 'initRequestParams');
    spyOn(component, 'getDashboardData');
    component.refreshDailySummary();
    expect(component.initRequestParams).toHaveBeenCalled();
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should create module widget group correctly', () => {
    const moduleData = {
      moduleCode: 'prv',
      moduleName: 'prv',
      transactionSummary: { transactionReceived: 100, success: 90, errors: 10, successRate: 90 },
      prevTransactionSummary: { transactionReceived: 80, success: 70, errors: 10, successRate: 87.5 },
      errorSummary: { received: 50, forwarded: 45, invalid: 5, processingRate: 90 },
      prevErrorSummary: { received: 40, forwarded: 35, invalid: 5, processingRate: 87.5 },
    };
    component.moduleWidgetData.push(moduleData);
    component.createModuleWidgetGroup('prv');
    expect(component.dailySummaryWidgets['prv']).toBeDefined();
  });

  it('should get transaction summary widgets correctly', () => {
    const summaryData = { transactionReceived: 100, success: 90, errors: 10, successRate: 90 };
    const previousSummary = { transactionReceived: 80, success: 70, errors: 10, successRate: 87.5 };
    const widgetGroup = component.getTxnSummaryWidgets(summaryData, previousSummary, 'prv');
    expect(widgetGroup.widgets.length).toBe(4);
  });

  it('should get error summary widgets correctly', () => {
    const summaryData = { received: 50, forwarded: 45, invalid: 5, processingRate: 90 };
    const previousSummary = { received: 40, forwarded: 35, invalid: 5, processingRate: 87.5 };
    const widgetGroup = component.getErrorSummaryWidgets(summaryData, previousSummary,'prv');
    expect(widgetGroup.widgets.length).toBe(4);
  });

  it('should create MFT summary widgets correctly', () => {
    const summaryData: MetricsSummary = {
      filesReceived: 100,
      successCount: 90,
      failureCount: 10,
      successRate: 90,
    };
    const prevSummaryData: MetricsSummary = {
      filesReceived: 80,
      successCount: 70,
      failureCount: 10,
      successRate: 87.5,
    };

    const widgetGroup = component.getMftSummaryWidgets(summaryData, prevSummaryData);

    expect(widgetGroup.title).toBe('Batch MFT');
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [filesReceivedWidget, successWidget, failuresWidget, successRateWidget] = widgetGroup.widgets;

    expect(filesReceivedWidget.title).toBe('Files Received');
    expect(filesReceivedWidget.data).toBe(100);
    expect(filesReceivedWidget.subText).toBe(80);

    expect(successWidget.title).toBe('Success');
    expect(successWidget.data).toBe(90);
    expect(successWidget.subText).toBe(70);

    expect(failuresWidget.title).toBe('Failures');
    expect(failuresWidget.data).toBe(10);
    expect(failuresWidget.subText).toBe(10);

    expect(successRateWidget.title).toBe('Success Rate');
    expect(successRateWidget.data).toBe('90');
    expect(successRateWidget.subText).toBe(87.5);
    expect(successRateWidget.type).toBe(WidgetType.Card);
    expect(successRateWidget.valueType).toBe(WidgetValueType.Percent);
  });

  it('should handle undefined mft previous summary data', () => {
    const summaryData: MetricsSummary = {
      filesReceived: 100,
      successCount: 90,
      failureCount: 10,
      successRate: 90,
    };

    const widgetGroup = component.getMftSummaryWidgets(summaryData);

    expect(widgetGroup.title).toBe('Batch MFT');
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [filesReceivedWidget, successWidget, failuresWidget, successRateWidget] = widgetGroup.widgets;

    expect(filesReceivedWidget.title).toBe('Files Received');
    expect(filesReceivedWidget.data).toBe(100);
    expect(filesReceivedWidget.subText).toBe(0);

    expect(successWidget.title).toBe('Success');
    expect(successWidget.data).toBe(90);
    expect(successWidget.subText).toBe(0);

    expect(failuresWidget.title).toBe('Failures');
    expect(failuresWidget.data).toBe(10);
    expect(failuresWidget.subText).toBe(0);

    expect(successRateWidget.title).toBe('Success Rate');
    expect(successRateWidget.data).toBe('90');
    expect(successRateWidget.subText).toBe(0);
    expect(successRateWidget.type).toBe(WidgetType.Card);
    expect(successRateWidget.valueType).toBe(WidgetValueType.Percent);
  });

  it('should handle null values in mft summary data', () => {
    const summaryData = {
      filesReceived: null,
      successCount: null,
      failureCount: null,
      successRate: null,
    };
    const prevSummaryData = {
      filesReceived: null,
      successCount: null,
      failureCount: null,
      successRate: null,
    };

    const widgetGroup = component.getMftSummaryWidgets(summaryData as any, prevSummaryData as any);

    expect(widgetGroup.title).toBe('Batch MFT');
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [filesReceivedWidget, successWidget, failuresWidget, successRateWidget] = widgetGroup.widgets;

    expect(filesReceivedWidget.title).toBe('Files Received');
    expect(filesReceivedWidget.data).toBe(0);
    expect(filesReceivedWidget.subText).toBe(0);

    expect(successWidget.title).toBe('Success');
    expect(successWidget.data).toBe(0);
    expect(successWidget.subText).toBe(0);

    expect(failuresWidget.title).toBe('Failures');
    expect(failuresWidget.data).toBe(0);
    expect(failuresWidget.subText).toBe(0);

    expect(successRateWidget.title).toBe('Success Rate');
    expect(successRateWidget.data).toBe('0');
    expect(successRateWidget.subText).toBe(0);
    expect(successRateWidget.type).toBe(WidgetType.Card);
    expect(successRateWidget.valueType).toBe(WidgetValueType.Percent);
  });


  it('should create error summary widgets correctly', () => {
    const summaryData: ErrorsSummary = {
      received: 50,
      forwarded: 45,
      invalid: 5,
      processingRate: 90,
    };
    const previousSummary: ErrorsSummary = {
      received: 40,
      forwarded: 35,
      invalid: 5,
      processingRate: 87.5,
    };

    const widgetGroup = component.getErrorSummaryWidgets(summaryData, previousSummary, 'prv');

    expect(widgetGroup.title).toBeDefined();
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [receivedWidget, forwardedWidget, invalidWidget, processingRateWidget] = widgetGroup.widgets;

    expect(receivedWidget.title).toBe('Received From Subscriber');
    expect(receivedWidget.data).toBe(50);
    expect(receivedWidget.subText).toBe(40);

    expect(forwardedWidget.title).toBe('Forwarded To Publishers');
    expect(forwardedWidget.data).toBe(45);
    expect(forwardedWidget.subText).toBe(35);

    expect(invalidWidget.title).toBe('Invalid Errors Reported');
    expect(invalidWidget.data).toBe(5);
    expect(invalidWidget.subText).toBe(5);

    expect(processingRateWidget.title).toBe('Processing Rate');
    expect(processingRateWidget.data).toBe('90');
    expect(processingRateWidget.subText).toBe(87.5);
    expect(processingRateWidget.type).toBe(WidgetType.Card);
    expect(processingRateWidget.valueType).toBe(WidgetValueType.Percent);
  });

  it('should handle undefined previous error summary data', () => {
    const summaryData: ErrorsSummary = {
      received: 50,
      forwarded: 45,
      invalid: 5,
      processingRate: 90,
    };

    const widgetGroup = component.getErrorSummaryWidgets(summaryData, {} as any, 'prv');

    expect(widgetGroup.title).toBe('Subscriber Errors for Provider');
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [receivedWidget, forwardedWidget, invalidWidget, processingRateWidget] = widgetGroup.widgets;

    expect(receivedWidget.title).toBe('Received From Subscriber');
    expect(receivedWidget.data).toBe(50);
    expect(receivedWidget.subText).toBe(0);

    expect(forwardedWidget.title).toBe('Forwarded To Publishers');
    expect(forwardedWidget.data).toBe(45);
    expect(forwardedWidget.subText).toBe(0);

    expect(invalidWidget.title).toBe('Invalid Errors Reported');
    expect(invalidWidget.data).toBe(5);
    expect(invalidWidget.subText).toBe(0);

    expect(processingRateWidget.title).toBe('Processing Rate');
    expect(processingRateWidget.data).toBe('90');
    expect(processingRateWidget.subText).toBe(0);
    expect(processingRateWidget.type).toBe(WidgetType.Card);
    expect(processingRateWidget.valueType).toBe(WidgetValueType.Percent);
  });

  it('should handle null values in error summary data', () => {
    const summaryData= {
      received: null,
      forwarded: null,
      invalid: null,
      processingRate: null,
    };
    const widgetGroup = component.getErrorSummaryWidgets(summaryData as any, undefined as any, 'prv');

    expect(widgetGroup.title).toBe('Subscriber Errors for Provider');
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [receivedWidget, forwardedWidget, invalidWidget, processingRateWidget] = widgetGroup.widgets;

    expect(receivedWidget.title).toBe('Received From Subscriber');
    expect(receivedWidget.data).toBe(0);
    expect(receivedWidget.subText).toBe(0);

    expect(forwardedWidget.title).toBe('Forwarded To Publishers');
    expect(forwardedWidget.data).toBe(0);
    expect(forwardedWidget.subText).toBe(0);

    expect(invalidWidget.title).toBe('Invalid Errors Reported');
    expect(invalidWidget.data).toBe(0);
    expect(invalidWidget.subText).toBe(0);

    expect(processingRateWidget.title).toBe('Processing Rate');
    expect(processingRateWidget.data).toBe('0');
    expect(processingRateWidget.subText).toBe(0);
    expect(processingRateWidget.type).toBe(WidgetType.Card);
    expect(processingRateWidget.valueType).toBe(WidgetValueType.Percent);
  });


  it('should create transaction summary widgets correctly', () => {
    const summaryData: ModuleSummary = {
      transactionReceived: 100,
      success: 90,
      errors: 10,
      successRate: 90,
    };
    const previousSummary: ModuleSummary = {
      transactionReceived: 80,
      success: 70,
      errors: 10,
      successRate: 87.5,
    };

    const widgetGroup = component.getTxnSummaryWidgets(summaryData, previousSummary, 'prv');

    expect(widgetGroup.title).toBe('Provider Transactions');
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [transactionsReceivedWidget, successWidget, errorsWidget, successRateWidget] = widgetGroup.widgets;

    expect(transactionsReceivedWidget.title).toBe('Received');
    expect(transactionsReceivedWidget.data).toBe(100);
    expect(transactionsReceivedWidget.subText).toBe(80);

    expect(successWidget.title).toBe('Success');
    expect(successWidget.data).toBe(90);
    expect(successWidget.subText).toBe(70);

    expect(errorsWidget.title).toBe('Errors');
    expect(errorsWidget.data).toBe(10);
    expect(errorsWidget.subText).toBe(10);

    expect(successRateWidget.title).toBe('Success Rate');
    expect(successRateWidget.data).toBe('90');
    expect(successRateWidget.subText).toBe(87.5);
    expect(successRateWidget.type).toBe(WidgetType.Card);
    expect(successRateWidget.valueType).toBe(WidgetValueType.Percent);
  });

  it('should handle undefined previous transaction summary data', () => {
    const summaryData: ModuleSummary = {
      transactionReceived: 100,
      success: 90,
      errors: 10,
      successRate: 90,
    };


    const widgetGroup = component.getTxnSummaryWidgets(summaryData, {} as any, 'prv');

    expect(widgetGroup.title).toBe('Provider Transactions');
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [transactionsReceivedWidget, successWidget, errorsWidget, successRateWidget] = widgetGroup.widgets;

    expect(transactionsReceivedWidget.title).toBe('Received');
    expect(transactionsReceivedWidget.data).toBe(100);
    expect(transactionsReceivedWidget.subText).toBe(0);

    expect(successWidget.title).toBe('Success');
    expect(successWidget.data).toBe(90);
    expect(successWidget.subText).toBe(0);

    expect(errorsWidget.title).toBe('Errors');
    expect(errorsWidget.data).toBe(10);
    expect(errorsWidget.subText).toBe(0);

    expect(successRateWidget.title).toBe('Success Rate');
    expect(successRateWidget.data).toBe('90');
    expect(successRateWidget.subText).toBe(0);
    expect(successRateWidget.type).toBe(WidgetType.Card);
    expect(successRateWidget.valueType).toBe(WidgetValueType.Percent);
  });

  it('should handle zero values in transaction summary data', () => {
    const summaryData: ModuleSummary = {
      transactionReceived: 0,
      success: 0,
      errors: 0,
      successRate: 0,
    };
    const previousSummary: ModuleSummary = {
      transactionReceived: 0,
      success: 0,
      errors: 0,
      successRate: 0,
    };

    const widgetGroup = component.getTxnSummaryWidgets(summaryData, previousSummary, 'prv');

    expect(widgetGroup.title).toBe('Provider Transactions');
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [transactionsReceivedWidget, successWidget, errorsWidget, successRateWidget] = widgetGroup.widgets;

    expect(transactionsReceivedWidget.title).toBe('Received');
    expect(transactionsReceivedWidget.data).toBe(0);
    expect(transactionsReceivedWidget.subText).toBe(0);

    expect(successWidget.title).toBe('Success');
    expect(successWidget.data).toBe(0);
    expect(successWidget.subText).toBe(0);

    expect(errorsWidget.title).toBe('Errors');
    expect(errorsWidget.data).toBe(0);
    expect(errorsWidget.subText).toBe(0);

    expect(successRateWidget.title).toBe('Success Rate');
    expect(successRateWidget.data).toBe('0');
    expect(successRateWidget.subText).toBe(0);
    expect(successRateWidget.type).toBe(WidgetType.Card);
    expect(successRateWidget.valueType).toBe(WidgetValueType.Percent);
  });

  it('should handle null values in transaction summary data', () => {
    const summaryData = {
      transactionReceived: null,
      success: null,
      errors: null,
      successRate: null,
    };
    const previousSummary = {
      transactionReceived: null,
      success: null,
      errors: null,
      successRate: null,
    };

    const widgetGroup = component.getTxnSummaryWidgets(summaryData as any, previousSummary as any, 'prv');

    expect(widgetGroup.title).toBe('Provider Transactions');
    expect(widgetGroup.widgetGroupType).toBe(WidgetType.Card);
    expect(widgetGroup.widgets.length).toBe(4);

    const [transactionsReceivedWidget, successWidget, errorsWidget, successRateWidget] = widgetGroup.widgets;

    expect(transactionsReceivedWidget.title).toBe('Received');
    expect(transactionsReceivedWidget.data).toBe(0);
    expect(transactionsReceivedWidget.subText).toBe(0);

    expect(successWidget.title).toBe('Success');
    expect(successWidget.data).toBe(0);
    expect(successWidget.subText).toBe(0);

    expect(errorsWidget.title).toBe('Errors');
    expect(errorsWidget.data).toBe(0);
    expect(errorsWidget.subText).toBe(0);

    expect(successRateWidget.title).toBe('Success Rate');
    expect(successRateWidget.data).toBe('0');
    expect(successRateWidget.subText).toBe(0);
    expect(successRateWidget.type).toBe(WidgetType.Card);
    expect(successRateWidget.valueType).toBe(WidgetValueType.Percent);
  });
});
