import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModuleDetailsDashboardComponent } from './module-detail-dashboard.component';
import { RouterTestingModule } from '@angular/router/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import dayjs from 'dayjs';
import {
  APM_TIME_RANGE_FILTERS,
  APM_TIME_RANGE_FILTERS_DEFAULT,
  DATE_TIME_FORMAT,
} from '@util/app.constants';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';
import { MatDialogModule } from '@angular/material/dialog';
import {
  INITIAL_PAGE_INDEX,
  INITIAL_PAGE_SIZE,
} from '@models/application-metrics/application-metrics.model';
import {
  createWidget,
  createWidgetGroup,
  DEFAULT_PAGINATION_OPTIONS,
  Widget,
  WidgetType,
  WidgetValueType,
} from '@shared/dashboard-widgets/widget.model';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import {
  ModuleDataResponse,
  ModuleErrors,
  ModuleRequests,
  ModuleResponses,
} from '@models/application-metrics/module-dashboard.model';
import { ModuleDashboardService } from '@services/application-metrics/module-dashboard.service';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { DashboardLabelPipe } from '@shared/pipes/dashboard-label.pipe';
import { DashboardConfig } from '@services/application-metrics/dashboard-configuration.service';

const mockDashboardConfig: DashboardConfig = {
  id: 'module-dashboard',
  title: 'Provider Details Dashboard',
  subtitle: 'Provider Module Metrics',
  module: 'Provider',
  moduleCode: 'prv',
  filters: [
    {
      key: 'businessFlows',
      label: '',
      options: [
        { id: 'All', name: 'All' },
        { id: 'CreateProvider', name: 'Create Provider' },
        { id: 'UpdateProvider', name: 'Update Provider' },
      ],
    },
    {
      key: 'targetSystems',
      label: '',
      options: [
        { id: 'MEM', name: 'MEM' },
        { id: 'PRV', name: 'PRV' },
      ],
    },
  ],
  labels: {
    'summary:transactionReceived': 'Transactions Received',
    'summary:success': 'Success',
    'summary:errors': 'Errors',
    'summary:successRate': 'Success Rate',
    'sections:summary': 'Summary',
    'sections:requests': 'Request Details',
    'sections:responses': 'Response Details',
    'sections:errors': 'Error Details',
    'table:col.siTransactionKey': 'SI Transaction Key',
    'table:col.businessFlow': 'Business Flow',
    'table:col.timestamp': 'Create Ts',
    'table:col.reqSystem': 'Requestor System',
    'table:col.targetSystem': 'Target System',
    'table:col.exchangeMethod': 'Exchange Method',
    'table:col.errors': 'Errors',
    'modal:title': 'Details'
  }
};

export const summaryMockResponse: any = {
  charts: {
    requests: {
      businessFlow: [],
      exchangeMethod: [],
    },
    responses: {
      businessFlow: [],
      exchangeMethod: [],
      targetSystem: [],
    },
    errors: {
      businessFlow: [],
      exchangeMethod: [],
    },
  },
  summary: {
    transactionReceived: 0,
    success: 0,
    errors: 0,
    successRate: 0,
  },
};
export const transactionKeysResponse = [
  {
    businessFlow: 'UpdateProvider',
    createTs: '2024-02-08 19:30:55.000055',
    siTransactionKey: '1eadbc25-0af5-4f70-95d8-330ae677fc51',
  },
  {
    businessFlow: 'InquireProvider',
    createTs: '2024-05-27 22:08:29.000029',
    siTransactionKey: '20e86f7d-73cc-41b1-8ef6-0d956095f379',
  },
  {
    businessFlow: 'UpdateProvider',
    createTs: '2024-03-29 18:19:26.000026',
    siTransactionKey: '48e7d2f4-e0ed-492f-ae96-9414458f13b6',
  },
];
export const detailsResponse: ModuleDataResponse = {
  totalCount: 30,
  data: [
    {
      businessFlow: 'InquireProvider',
      requestorSystem: 'PRV',
      targetSystem: 'MEM',
      exchangeMethod: 'NearRealTime',
      createTs: '2024-06-26 03:36:41.000041',
      logType: 'REQ',
      siTransactionKey: '4d3640dc-c0f7-4bd2-b113-b9f9d6c42143',
    },
    {
      businessFlow: 'CreateProvider',
      requestorSystem: 'PRV',
      targetSystem: 'MEM',
      exchangeMethod: 'RealTime',
      createTs: '2024-04-21 02:46:51.000051',
      logType: 'REQ',
      siTransactionKey: '343441ca-4755-4b25-af9c-3fc9f9274cde',
    },
    {
      businessFlow: 'InquireProvider',
      requestorSystem: 'PRV',
      targetSystem: 'MEM',
      exchangeMethod: 'NearRealTime',
      createTs: '2024-10-06 12:42:59.000059',
      logType: 'REQ',
      siTransactionKey: 'bb69cf0b-d443-4a52-863b-f0066046f871',
    },
    {
      businessFlow: 'InquireProvider',
      requestorSystem: 'PRV',
      targetSystem: 'MEM',
      exchangeMethod: 'NearRealTime',
      createTs: '2024-05-15 21:59:05.000005',
      logType: 'REQ',
      siTransactionKey: 'bfac3403-cc8c-4a22-b7a1-19da596aa99f',
    },
  ],
};

describe('ModuleDetailsDashboardComponent', () => {
  let component: ModuleDetailsDashboardComponent;
  let fixture: ComponentFixture<ModuleDetailsDashboardComponent>;
  let mockModuleDashboardService: jasmine.SpyObj<ModuleDashboardService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let widgetSpy = jasmine.createSpy('createWidget', createWidget);
  let widgetGroupSpy = jasmine.createSpy('createWidgetGroup', createWidgetGroup);
  let toastrServiceSpy: jasmine.SpyObj<ToastrService>;
  let mockActivatedRoute: jasmine.SpyObj<ActivatedRoute>;

  beforeEach(async () => {
    let mockAuthService = {
      AccessToken: jasmine.createSpy('AccessToken'),
    };
    mockModuleDashboardService = jasmine.createSpyObj('ModuleDashboardService', [
      'getModuleSummaryAndWidgets',
      'getModuleTransactionKeys',
      'getModuleTransactionDetails',
    ]);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    toastrServiceSpy = jasmine.createSpyObj('ToastrService', ['error']);
        // Mock ActivatedRoute with snapshot.data.config following MFT pattern
    mockActivatedRoute = jasmine.createSpyObj('ActivatedRoute', [], {
        snapshot: {
          data: { config: [mockDashboardConfig, 'prv-module-dashboard'] },
          paramMap: {
            get: jasmine.createSpy('get').and.returnValue('prv')
          }
        },
        params: of({ module: 'prv' })
      });
    await TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [
        RouterTestingModule.withRoutes([]),
        MatDialogModule,
        NoopAnimationsModule,
        ModuleDetailsDashboardComponent,
        DashboardLabelPipe,
        ToastrModule,
      ],
      providers: [
        DatePipe,
        DecimalPipe,
        {
          provider: ModuleDashboardService,
          useValue: mockModuleDashboardService,
        },
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },

        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: ToastrService, useValue: toastrServiceSpy },
        {
          provide: 'ToastConfig',
          useValue: {
            timeOut: 5000,
            positionClass: 'toast-top-right',
            preventDuplicates: false,
          },
        },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ModuleDetailsDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  beforeEach(() => {
    fixture.detectChanges();
    let today = dayjs('2024-01-12 10:10:10.012919').toDate();
    jasmine.clock().mockDate(today);

    spyOn(component, 'initRequestObject').and.callFake(() => {
      component.moduleRequest.endDateTime =
        APM_TIME_RANGE_FILTERS_DEFAULT['Last 1 Day'][1].format(DATE_TIME_FORMAT);
      component.moduleRequest.startDateTime =
        APM_TIME_RANGE_FILTERS_DEFAULT['Last 1 Day'][0].format(DATE_TIME_FORMAT);
    });

    mockModuleDashboardService.getModuleTransactionDetails.and.returnValue(of(detailsResponse));
    mockModuleDashboardService.getModuleSummaryAndWidgets.and.returnValue(of(summaryMockResponse));
    mockModuleDashboardService.getModuleTransactionKeys.and.returnValue(
      of(transactionKeysResponse as any)
    );
    widgetSpy.and.callThrough();
    widgetGroupSpy.and.callThrough();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dashboard configuration from base class', () => {
    expect(component.moduleName).toBe('Provider');
    expect(component.currentModule).toBe('prv');
  });


  it('should navigate to home page on back click', () => {
    component.onBackClick();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['si', 'home']);
  });

  it('should call getDashboardData on after view init', () => {
    spyOn(component, 'getDashboardData');
    component.ngAfterViewInit();
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should change transaction key and fetch data', () => {
    spyOn(component, 'getDashboardData');
    component.selectedTransaction = 'new-transaction-key';

    component.onTransactionKeyChange({});

    expect(component.moduleRequest.transactionKey).toBe('new-transaction-key');
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should change businessFlow key and fetch data', () => {
    spyOn(component, 'getDashboardData');
    component.selectedBusinessFlow = 'CreateProvider';
    fixture.detectChanges();
    component.onChangeBusinessFlow({});
    fixture.detectChanges();
    expect(component.moduleRequest.businessFlow).toBe('CreateProvider');
    expect(component.selectedBusinessFlow).toBe('CreateProvider');
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should handle pagination action for requests', () => {
    spyOn(component, 'getModuleTransactionDetails');
    const paginationEvent = { pageIndex: 2, pageSize: 10 };

    component.onPaginationAction(paginationEvent, 'REQ');

    expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
      jasmine.objectContaining({ pageIndex: 2, pageSize: 10 })
    );
  });

  it('should update moduleRequest and call getDashboardData on apply dashboard filter', () => {
    const filterOptions = {
      startTs: APM_TIME_RANGE_FILTERS['Last 1 Day'][0],
      endTs: APM_TIME_RANGE_FILTERS['Last 1 Day'][1],
      filters: {},
    };
    spyOn(component, 'getDashboardData');

    component.onApplyDashboardFilter(filterOptions);

    expect(component.moduleRequest.startDateTime).toBe(
      filterOptions.startTs.format(DATE_TIME_FORMAT)
    );
    expect(component.moduleRequest.endDateTime).toBe(filterOptions.endTs.format(DATE_TIME_FORMAT));
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should reset moduleRequest object on apply dashboard filter', () => {
    const filterOptions = {
      startTs: APM_TIME_RANGE_FILTERS['Last 1 Day'][0],
      endTs: APM_TIME_RANGE_FILTERS['Last 1 Day'][1],
      filters: {},
    };

    component.onApplyDashboardFilter(filterOptions);

    expect(component.moduleRequest.pageIndex).toBe(INITIAL_PAGE_INDEX);
    expect(component.moduleRequest.pageSize).toBe(INITIAL_PAGE_SIZE);
    expect(component.moduleRequest.key).toBeFalsy();
    expect(component.moduleRequest.value).toBeFalsy();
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
    expect(color).toBe('#BF2520');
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

  it('should initialize table settings', () => {
    spyOn(component, 'initTableSettings');
    component.ngOnInit();
    expect(component.initTableSettings).toHaveBeenCalled();
  });

  it('should close the modal when closeModal is called', () => {
    spyOn(component.dialog, 'closeAll');

    component.closeModal();

    expect(component.dialog.closeAll).toHaveBeenCalled();
  });

  it('should open the modal when viewMoreDetails is called', () => {
    const dialogSpy = spyOn(component.dialog, 'open').and.callThrough();
    component.viewMoreDetails({ data: 'sample-data' });

    expect(component.dialog.open).toHaveBeenCalled();
  });

  it('should correctly update pagination state on onPaginationAction', () => {
    const paginationEvent = { pageIndex: 1, pageSize: 20 };

    spyOn(component, 'getModuleTransactionDetails');
    component.onPaginationAction(paginationEvent, 'REQ');

    expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
      jasmine.objectContaining({ pageIndex: 1, pageSize: 20 })
    );
  });

  it('should correctly set the section level filter for request and call getModuleTransactionDetails', () => {
    const mockEvent = 'mock-transaction-id';
    const filterRequest: any = {
      ...component.moduleRequest,
      key: 'test-key',
      value: 'mock-transaction-id',
    };
    component.sectionFilter['req']['test-key'] = mockEvent;
    component.sectionFilter['res']['test-key'] = mockEvent;
    component.sectionFilter['err']['test-key'] = mockEvent;
    spyOn(component, 'getModuleTransactionDetails').and.callThrough();

    component.onSectionFilterChange(mockEvent, filterRequest.key, 'req');

    expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
      jasmine.objectContaining({ ...filterRequest })
    );

    component.onSectionFilterChange(mockEvent, filterRequest.key, 'res');

    expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
      jasmine.objectContaining({ ...filterRequest })
    );

    component.onSectionFilterChange(mockEvent, filterRequest.key, 'err');
    expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
      jasmine.objectContaining({ ...filterRequest })
    );

    component.onSectionFilterChange(undefined, filterRequest.key, 'req');

    expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
      jasmine.objectContaining({
        ...filterRequest,
        key: undefined,
        value: undefined,
      })
    );
  });

  it('should reset pagination options and call getModuleTransactionDetails for REQ logType', () => {
    const data = { selectedValue: 'someValue' };
    const colRef = 'someColumn';
    const logType: 'REQ' = 'REQ'; // Test for 'REQ' logType

    const initialPagination = { ...DEFAULT_PAGINATION_OPTIONS };

    spyOn(component, 'getModuleTransactionDetails');
    component.onChartClick(data, colRef, logType);

    // Assert that the pagination options for the request table are reset
    expect(component.requestTableSettings.paginationOptions).toEqual(initialPagination);

    // Assert that the getModuleTransactionDetails was called with the correct arguments
    const expectedChartFilterRequest = {
      ...component.moduleRequest,
      logType: logType,
      pageIndex: INITIAL_PAGE_INDEX,
      pageSize: INITIAL_PAGE_SIZE,
      key: colRef,
      value: data.selectedValue,
    };
    expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(expectedChartFilterRequest);
  });

  it('should reset pagination options and call getModuleTransactionDetails for RES logType', () => {
    const data = { selectedValue: 'someValue' };
    const colRef = 'someColumn';
    const logType: 'RES' = 'RES'; // Test for 'RES' logType

    const initialPagination = { ...DEFAULT_PAGINATION_OPTIONS };

    spyOn(component, 'getModuleTransactionDetails');
    component.onChartClick(data, colRef, logType);

    // Assert that the pagination options for the response table are reset
    expect(component.responseTableSettings.paginationOptions).toEqual(initialPagination);

    // Assert that the getProviderTransactionDetails was called with the correct arguments
    const expectedChartFilterRequest = {
      ...component.moduleRequest,
      logType: logType,
      pageIndex: INITIAL_PAGE_INDEX,
      pageSize: INITIAL_PAGE_SIZE,
      key: colRef,
      value: data.selectedValue,
    };
    expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(expectedChartFilterRequest);
  });

  it('should reset pagination options and call getProviderTransactionDetails for ERR logType', () => {
    const data = { selectedValue: 'someValue' };
    const colRef = 'someColumn';
    const logType: 'ERR' = 'ERR'; // Test for 'ERR' logType

    const initialPagination = { ...DEFAULT_PAGINATION_OPTIONS };
    spyOn(component, 'getModuleTransactionDetails').and.callThrough();

    component.onChartClick(data, colRef, logType);

    expect(component.errorTableSettings.paginationOptions).toEqual(initialPagination);

    const expectedChartFilterRequest = {
      ...component.moduleRequest,
      logType: logType,
      pageIndex: INITIAL_PAGE_INDEX,
      pageSize: INITIAL_PAGE_SIZE,
      key: colRef,
      value: data.selectedValue,
    };
    expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(expectedChartFilterRequest);
  });

  it('should not get transaction keys when fetchKeys is false', () => {
    spyOn(component, 'getDashboardData');
    component.selectedTransaction = undefined;

    component.onTransactionKeyChange({});

    expect(component.moduleRequest.transactionKey).not.toBeDefined();
    expect(component.getDashboardData).toHaveBeenCalledWith(false);
    expect(mockModuleDashboardService.getModuleTransactionKeys).not.toHaveBeenCalled();
  });

  it('should clear section level filter on clear filter click', () => {
    spyOn(component, 'onSectionFilterChange').and.callThrough();
    component.sectionFilter['req']['target_system'] = 'test-value';
    fixture.detectChanges();
    component.clearFilter('req');
    expect(component.sectionFilter['req']).toEqual({});
    expect(component.onSectionFilterChange).toHaveBeenCalledWith(undefined, '', 'req');
  });

  it('should clear all filters global and section level on global clear filter click', () => {
    spyOn(component, 'getDashboardData').and.callThrough();
    spyOn(component, 'clearSectionFilters').and.callThrough();
    component.sectionFilter['req']['target_system'] = 'test-value';
    component.selectedTransaction = 'test-transaction';
    component.selectedBusinessFlow = 'CreateProvider';
    fixture.detectChanges();
    component.clearGlobalFilter();
    expect(component.selectedBusinessFlow).toEqual('All');
    expect(component.selectedTransaction).toBeUndefined();
    expect(component.moduleRequest.transactionKey).toBe(undefined);
    expect(component.moduleRequest.businessFlow).toEqual('All');
    expect(component.disableSectionFilter).toBeFalse();
    expect(component.moduleRequest.key).toBeFalsy();
    expect(component.moduleRequest.value).toBeFalsy();
    expect(component.sectionFilter['req']).toEqual({});
    expect(component.sectionFilter['res']).toEqual({});
    expect(component.sectionFilter['err']).toEqual({});
    expect(component.getDashboardData).toHaveBeenCalled();
    expect(component.clearSectionFilters).toHaveBeenCalled();
  });

  it('should clear section filters', () => {
    spyOn(component, 'clearSectionFilters').and.callThrough();

    component.sectionFilter['req']['test_key_1'] = 'test-value';
    component.sectionFilter['res']['test_key_2'] = 'test-value';
    component.sectionFilter['err']['test_key_3'] = 'test-value';

    component.clearSectionFilters();
    expect(component.sectionFilter['req']).toEqual({});
    expect(component.sectionFilter['res']).toEqual({});
    expect(component.sectionFilter['err']).toEqual({});
  });

  describe('ngOnInit', () => {
    it('should show error and return early when currentModule is missing', () => {
      // Override config to have empty moduleCode
      const configWithoutModuleCode = {
        ...mockDashboardConfig,
        moduleCode: '',
      };

      mockActivatedRoute.snapshot.data['config'] = [
        configWithoutModuleCode,
        'prv-module-dashboard',
      ];

      spyOn(component, 'initializeComponent');
      spyOn(console, 'warn');

      component.ngOnInit();

      expect(console.warn).toHaveBeenCalledWith('[WARNING] Missing Module Code');
      expect(toastrServiceSpy.error).toHaveBeenCalledWith(
        'Unable to initialize dashboard. Try again after some time.',
        'Error'
      );
      expect(component.initializeComponent).not.toHaveBeenCalled();
    });

    it('should call initializeComponent when currentModule is valid', () => {
      spyOn(component, 'initializeComponent');

      component.ngOnInit();

      expect(component.currentModule).toBe('prv');
      expect(component.initializeComponent).toHaveBeenCalled();
    });

  });

  describe('onPageSizeChange', () => {
    it('should update pagination with page size and reset page index for REQ logType', () => {
      const event = { pageSize: 25 };
      const logType: 'REQ' = 'REQ';

      spyOn(component, 'getModuleTransactionDetails');

      component.onPageSizeChange(event, logType);

      expect(component.moduleRequest.pageIndex).toBe(INITIAL_PAGE_INDEX);
      expect(component.moduleRequest.pageSize).toBe(25);
      expect(component.moduleRequest.logType).toBe('REQ');
      expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
        jasmine.objectContaining({
          pageIndex: INITIAL_PAGE_INDEX,
          pageSize: 25,
          logType: 'REQ'
        })
      );
    });

    it('should update pagination with page size and reset page index for RES logType', () => {
      const event = { pageSize: 50 };
      const logType: 'RES' = 'RES';

      spyOn(component, 'getModuleTransactionDetails');

      component.onPageSizeChange(event, logType);

      expect(component.moduleRequest.pageIndex).toBe(INITIAL_PAGE_INDEX);
      expect(component.moduleRequest.pageSize).toBe(50);
      expect(component.moduleRequest.logType).toBe('RES');
      expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
        jasmine.objectContaining({
          pageIndex: INITIAL_PAGE_INDEX,
          pageSize: 50,
          logType: 'RES'
        })
      );
    });

    it('should update pagination with page size and reset page index for ERR logType', () => {
      const event = { pageSize: 15 };
      const logType: 'ERR' = 'ERR';

      spyOn(component, 'getModuleTransactionDetails');

      component.onPageSizeChange(event, logType);

      expect(component.moduleRequest.pageIndex).toBe(INITIAL_PAGE_INDEX);
      expect(component.moduleRequest.pageSize).toBe(15);
      expect(component.moduleRequest.logType).toBe('ERR');
      expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
        jasmine.objectContaining({
          pageIndex: INITIAL_PAGE_INDEX,
          pageSize: 15,
          logType: 'ERR'
        })
      );
    });

    it('should preserve existing filter key and value when section filter exists', () => {
      const event = { pageSize: 20 };
      const logType: 'REQ' = 'REQ';
      const testKey = 'businessFlow';
      const testValue = 'CreateProvider';

      component.moduleRequest.key = testKey;
      component.sectionFilter['req'][testKey] = testValue;

      spyOn(component, 'getModuleTransactionDetails');

      component.onPageSizeChange(event, logType);

      expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
        jasmine.objectContaining({
          key: testKey,
          value: testValue,
          pageSize: 20,
          logType: 'REQ'
        })
      );
    });

    it('should clear key and value when no section filter exists', () => {
      const event = { pageSize: 30 };
      const logType: 'RES' = 'RES';

      component.moduleRequest.key = 'someKey';
      component.sectionFilter['res'] = {};

      spyOn(component, 'getModuleTransactionDetails');

      component.onPageSizeChange(event, logType);

      expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
        jasmine.objectContaining({
          key: '',
          value: '',
          pageSize: 30,
          logType: 'RES'
        })
      );
    });

    it('should clear key and value when requestFilterKey is undefined', () => {
      const event = { pageSize: 40 };
      const logType: 'ERR' = 'ERR';

      component.moduleRequest.key = undefined;
      component.sectionFilter['err']['someKey'] = 'someValue';

      spyOn(component, 'getModuleTransactionDetails');

      component.onPageSizeChange(event, logType);

      expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
        jasmine.objectContaining({
          key: '',
          value: '',
          pageSize: 40,
          logType: 'ERR'
        })
      );
    });

    it('should clear key and value when section filter does not have the property', () => {
      const event = { pageSize: 35 };
      const logType: 'REQ' = 'REQ';

      component.moduleRequest.key = 'nonExistentKey';
      component.sectionFilter['req']['differentKey'] = 'someValue';

      spyOn(component, 'getModuleTransactionDetails');

      component.onPageSizeChange(event, logType);

      expect(component.getModuleTransactionDetails).toHaveBeenCalledWith(
        jasmine.objectContaining({
          key: '',
          value: '',
          pageSize: 35,
          logType: 'REQ'
        })
      );
    });

    it('should update moduleRequest with new pagination settings', () => {
      const event = { pageSize: 100 };
      const logType: 'RES' = 'RES';
      const originalRequest = { ...component.moduleRequest };

      spyOn(component, 'getModuleTransactionDetails');

      component.onPageSizeChange(event, logType);

      expect(component.moduleRequest).not.toEqual(originalRequest);
      expect(component.moduleRequest.pageSize).toBe(100);
      expect(component.moduleRequest.pageIndex).toBe(INITIAL_PAGE_INDEX);
      expect(component.moduleRequest.logType).toBe('RES');
    });
  });

  describe('transformDate', () => {
    it('should format valid date string correctly', () => {
      const dateString = '2024-01-15T14:30:25.123456';
      const result = component.transformDate(dateString);

      expect(result).toBe('January 15, 2024 at 14:30:25.123');
    });

    it('should return empty string for invalid date', () => {
      const invalidDate = 'invalid-date';
      const result = component.transformDate(invalidDate);

      expect(result).toBe('');
    });

    it('should return empty string for empty date string', () => {
      const result = component.transformDate('');

      expect(result).toBe('');
    });

    it('should return empty string for null date', () => {
      const result = component.transformDate(null as any);

      expect(result).toBe('');
    });

    it('should return empty string for undefined date', () => {
      const result = component.transformDate(undefined as any);

      expect(result).toBe('');
    });

    it('should handle date with milliseconds correctly', () => {
      const dateString = '2024-12-25T09:15:30.987654';
      const result = component.transformDate(dateString);

      expect(result).toBe('December 25, 2024 at 09:15:30.987');
    });
  });

});
