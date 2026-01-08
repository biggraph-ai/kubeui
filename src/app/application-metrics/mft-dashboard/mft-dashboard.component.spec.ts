import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MftDashboardComponent } from './mft-dashboard.component';
import { APM_TIME_RANGE_FILTERS, APM_TIME_RANGE_FILTERS_DEFAULT, DATE_TIME_FORMAT } from 'src/app/util/app.constants';
import { MftDashboardService } from 'src/app/services/application-metrics/mft-dashboard.service';
import { of, throwError, delay } from 'rxjs';
import { FrequencyPipe } from 'src/app/shared/pipes/frequency.pipe';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { WidgetType, WidgetValueType } from 'src/app/shared/dashboard-widgets/widget.model';
import { MftDataResponse, MftRequest } from 'src/app/models/application-metrics/mft.model';
import dayjs from 'dayjs';
import { INITIAL_PAGE_INDEX, INITIAL_PAGE_SIZE } from 'src/app/models/application-metrics/application-metrics.model';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { MatSort } from '@angular/material/sort';
import { DashboardLabelPipe } from '@shared/pipes/dashboard-label.pipe';
import { DashboardConfig, FilterOption } from '@services/application-metrics/dashboard-configuration.service';

// Mock configuration data for the base class
const mockDashboardConfig: DashboardConfig = {
  id: 'mft-dashboard',
  title: 'MFT Dashboard',
  subtitle: 'File Transfer Metrics',
  filters: [
    {
      key: "siModules",
      label: "Modules",
      options: [
        {
          "id": "All",
          "name": "All"
        },
        {
          "id": "MEM",
          "name": "Member"
        },
        {
          "id": "PRV",
          "name": "Provider"
        },
        {
          "id": "CLM",
          "name": "Claims"
        },
        {
          "id": "EVV",
          "name": "Electronic Visit Verification"
        },
        {
          "id": "CMM",
          "name": "Care Management"
        },
        {
          "id": "DMS",
          "name": "Document Management System"
        }
      ],
      "defaultValue": "All"
    }
  ],
  labels: {
    'summary:filesReceived': 'Files Received',
    'summary:success': 'Success',
    'summary:failures': 'Failures',
    'summary:successRate': 'Success Rate',
    'sections:summary': 'Summary',
    'sections:details': 'Transfer Details',
    'sections:fileMoveStatus': 'File Move Status',
    'chart:srcModule': 'Source Module',
    'chart:dstModule': 'Destination Module',
    'chart:frequency': 'Frequency',
    'chart:status': 'Status',
    'table:col.srcModule': 'Source Module',
    'table:col.dstModule': 'Destination Module',
    'table:col.filename': 'File Name',
    'table:col.frequency': 'Frequency',
    'table:col.timestamp': 'File Timestamp',
    'table:col.status': 'Status',
    'modal:title': 'More details'
  }
};

const mockReponseSummary = {
  siMFTSummary: {
    filesReceived: 421,
    successCount: 320,
    failureCount: 101,
    successRate: 100, //.00950118764845,
  },
  charts: {
    frequency: [
      {
        name: 'D',
        value: 91,
      },
      {
        name: 'W',
        value: 99,
      },
      {
        name: 'M',
        value: 30,
      },
      {
        name: 'Y',
        value: 201,
      },
    ],
    status: [
      {
        name: 'success',
        value: 320,
      },
      {
        name: 'failure',
        value: 101,
      },
    ],
    src_module: [
      {
        name: 'mem',
        value: 188,
      },
      {
        name: 'prv',
        value: 72,
      },
      {
        name: 'clm',
        value: 58,
      },
    ],
    dst_module: [
      {
        name: 'mem',
        value: 77,
      },
      {
        name: 'prv',
        value: 112,
      },
      {
        name: 'clm',
        value: 157,
      },
    ],
  },
};

const mockResponseRaw : MftDataResponse= {
  totalCount: 200,
  data: [
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.tx',
      createTs: '2024-11-12T19:13:53.342+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:19:56.990+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:29:47.735+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:34:22.840+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:36:22.775+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.tx',
      createTs: '2024-11-12T19:13:53.342+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:19:56.990+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:29:47.735+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:34:22.840+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:36:22.775+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.tx',
      createTs: '2024-11-12T19:13:53.342+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:19:56.990+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:29:47.735+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:34:22.840+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:36:22.775+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.tx',
      createTs: '2024-11-12T19:13:53.342+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:19:56.990+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:29:47.735+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:34:22.840+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:36:22.775+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.tx',
      createTs: '2024-11-12T19:13:53.342+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:19:56.990+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:29:47.735+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:34:22.840+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:36:22.775+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.tx',
      createTs: '2024-11-12T19:13:53.342+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:19:56.990+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:29:47.735+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:34:22.840+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
    {
      filename: 'MEM-CLM-NJFile2S3Direct1-220241007-Y-20241006-080023.txt',
      createTs: '2024-11-12T19:36:22.775+00:00',
      srcModule: 'MEM',
      dstModule: 'CLM',
      frequency: 'Y',
      status: 'Success',
    },
  ],
};

describe('MftDashboardComponent', () => {
  let component: MftDashboardComponent;
  let fixture: ComponentFixture<MftDashboardComponent>;
  let mockMftDashboardService: jasmine.SpyObj<MftDashboardService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: jasmine.SpyObj<ActivatedRoute>;

  beforeEach(async () => {
    mockMftDashboardService = jasmine.createSpyObj('MftDashboardService', [
      'getMftSummaryAndWidgets',
      'getMftRawMetrics',
      'allowedModules'
    ]);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockActivatedRoute = {
      snapshot: {
        data: {
          config: [mockDashboardConfig, 'mft-dashboard'], // ConfigResolverType format
        },
      },
    } as any;
    await TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [
        RouterTestingModule.withRoutes([]),
        MatDialogModule,
        MftDashboardComponent,
        DashboardLabelPipe,
      ],
      providers: [
        {
          provide: MftDashboardService,
          useValue: mockMftDashboardService,
        },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        FrequencyPipe,
        DatePipe,
        MatDialog,
        DecimalPipe,
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        MatSort,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MftDashboardComponent);
    component = fixture.componentInstance;
    mockMftDashboardService.getMftRawMetrics.and.returnValue(of(mockResponseRaw));
    mockMftDashboardService.getMftSummaryAndWidgets.and.returnValue(of(mockReponseSummary));
    mockMftDashboardService.allowedModules.and.returnValue([]);
    fixture.detectChanges();
    let today = dayjs('2024-01-12 10:10:10.012919').toDate();
    jasmine.clock().mockDate(today);

    spyOn(component, 'initRequestObject').and.callFake(() => {
      component.mftRequest.endDateTime =
        APM_TIME_RANGE_FILTERS_DEFAULT['Last 1 Day'][1].format(DATE_TIME_FORMAT);
      component.mftRequest.startDateTime =
        APM_TIME_RANGE_FILTERS_DEFAULT['Last 1 Day'][0].format(DATE_TIME_FORMAT);
    });

    component.selectTimeFilter = 'Last 1 Day';

    component.selectTimeFilter = 'Last 1 Day';
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dashboard configuration from base class', () => {
    expect(component.getDashboardIdForTesting()).toBe('mft-dashboard');
    expect(component.getLabelForTesting('summary:filesReceived')).toBe('Files Received');
    expect(component.getLabelForTesting('nonexistent', 'fallback')).toBe('fallback');
  });

  it('should call getDashboardData on ngOnInit', () => {
    spyOn(component, 'getDashboardData');
    component.ngOnInit();
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should call getMftMetricSummaryAndCharts and populate mftDashboardSummaryData', () => {
    component.getMftMetricSummaryAndCharts(component.mftRequest);
    expect(component.mftDashboardSummaryData.length).toBe(2);
    expect(component.mftDashboardSummaryData[0].widgets.length).toBe(4);
  });

  it('should call getMftMetricSummaryAndCharts and not populate mftDashboardSummaryData', () => {
    mockMftDashboardService.getMftSummaryAndWidgets.and.returnValue(of(undefined as any));
    component.getMftMetricSummaryAndCharts(component.mftRequest);
    expect(component.mftDashboardSummaryData.length).toBe(0);
  });

  it('should call getMftMetricsTransferDetails and update paginationOptions when data is received', () => {
    component.getMftMetricsTransferDetails(component.mftRequest);

    expect(component.paginationOptions.totalRows).toBe(200);
    expect(component.mftDashboardDetails).toBeTruthy();
  });

  it('should call getMftMetricsTransferDetails and update paginationOptions when data is not received', () => {
    mockMftDashboardService.getMftRawMetrics.and.returnValue(of(undefined as any));
    component.getMftMetricsTransferDetails(component.mftRequest);
    expect(component.mftDashboardDetails).toBeDefined();
  });

  it('should update mftRequest on search action and call getMftMetricsTransferDetails', () => {
    const searchEvent = { field: 'src_module', text: 'PRV' };
    spyOn(component, 'getMftMetricsTransferDetails');

    component.onSearchAction(searchEvent);

    expect(component.mftRequest.key).toBe('src_module');
    expect(component.mftRequest.value).toBe('PRV');
    expect(component.getMftMetricsTransferDetails).toHaveBeenCalled();
  });

  it('should handle chart click and update mftRequest', () => {
    const data = { selectedValue: 'PRV' };
    const colRef = 'src_module';
    spyOn(component, 'getMftMetricsTransferDetails');

    component.onChartClick(data, colRef);

    expect(component.mftRequest.key).toBe('src_module');
    expect(component.mftRequest.value).toBe('PRV');
    expect(component.getMftMetricsTransferDetails).toHaveBeenCalled();
  });

  it('should navigate to home page on back click', () => {
    component.onBackClick();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['si', 'home']);
  });

  it('should create transfer details widget correctly', () => {
    const widget = component.createWidgetTransferDetails(mockResponseRaw);

    expect(widget.type).toBe(WidgetType.Table);
    expect(widget.valueType).toBe(WidgetValueType.Grid);
    expect(widget.data.length).toBe(30);
  });

  it('should create empty table widget when data is not defined', () => {
    const widget = component.createWidgetTransferDetails({} as any);

    expect(widget.type).toBe(WidgetType.Table);
    expect(widget.valueType).toBe(WidgetValueType.Grid);
    expect(widget.data.length).toBe(0);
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

  it('should return empty string when widget value type is not percentage', () => {
    const widget = {
      valueType: WidgetValueType.KeyValuePairs,
      data: [],
      title: '',
      type: WidgetType.Doughnut,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('');
  });

  it('should return empty string when widget value type is not percentage', () => {
    const widget = {
      valueType: WidgetValueType.KeyValuePairs,
      data: [],
      title: '',
      type: WidgetType.Doughnut,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('');
  });

  it('should update mftRequest and call getDashboardData on apply dashboard filter', () => {
    const filterOptions = {
      startTs: APM_TIME_RANGE_FILTERS['Last 1 Day'][0],
      endTs: APM_TIME_RANGE_FILTERS['Last 1 Day'][1],
      selectedTimeFilter: 'Last 1 Day',
    };
    spyOn(component, 'getDashboardData');

    component.onApplyDashboardFilter(filterOptions);

    expect(component.mftRequest.startDateTime).toBe(filterOptions.startTs.format(DATE_TIME_FORMAT));
    expect(component.mftRequest.endDateTime).toBe(filterOptions.endTs.format(DATE_TIME_FORMAT));
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should reset mftRequest object on apply dashboard filter', () => {
    const filterOptions: any = {
      startTs: APM_TIME_RANGE_FILTERS['Last 1 Day'][0],
      endTs: APM_TIME_RANGE_FILTERS['Last 1 Day'][1],
      selectedTimeFilter: 'Last 1 Day',
    };

    component.onApplyDashboardFilter(filterOptions);

    expect(component.mftRequest.pageIndex).toBe(INITIAL_PAGE_INDEX);
    expect(component.mftRequest.pageSize).toBe(INITIAL_PAGE_SIZE);
    expect(component.mftRequest.key).toBe('');
    expect(component.mftRequest.value).toBe('');
  });

  it('should update pageIndex and pageSize when pagination changes', () => {
    const event = { pageIndex: 2, pageSize: 20 };
    spyOn(component, 'getMftMetricsTransferDetails');
    component.onPaginationAction(event);
    expect(component.mftRequest.pageIndex).toBe(2);
    expect(component.mftRequest.pageSize).toBe(20);
    expect(component.getMftMetricsTransferDetails).toHaveBeenCalledWith(
      jasmine.objectContaining({ pageIndex: 2, pageSize: 20 })
    );
  });

  it('should not update pageIndex and pageSize if no changes in pagination', () => {
    const event = { pageIndex: 0, pageSize: 10 };
    component.mftRequest.pageIndex = 0;
    component.mftRequest.pageSize = 10;
    spyOn(component, 'getMftMetricsTransferDetails');

    component.onPaginationAction(event);

    expect(component.mftRequest.pageIndex).toBe(0);
    expect(component.mftRequest.pageSize).toBe(10);
    expect(component.getMftMetricsTransferDetails).not.toHaveBeenCalled();
  });

  describe('MFT RBAC Scenarios', () => {
    it('should filter allowed modules when specific module is selected', () => {
      component.moduleOptions = [
        { id: 'All', name: 'All' },
        { id: 'MEM', name: 'Member' },
        { id: 'CLM', name: 'Claims' },
        { id: 'PRV', name: 'Provider' },
      ];
      spyOn(component, 'getDashboardData');

      const memModule = { id: 'MEM', name: 'Member' };
      component.selectModule(memModule);

      expect(component.allowedModules).toEqual(['MEM']);
      expect(component.getDashboardData).toHaveBeenCalled();
    });

    it('should set all except "All" when "All" module is selected', () => {
      component.moduleOptions = [
        { id: 'All', name: 'All' },
        { id: 'MEM', name: 'Member' },
        { id: 'CLM', name: 'Claims' },
        { id: 'PRV', name: 'Provider' },
      ];
      spyOn(component, 'getDashboardData');

      const allModule = { id: 'All', name: 'All' };
      component.selectModule(allModule);

      expect(component.allowedModules).toEqual(['MEM', 'CLM', 'PRV']);
      expect(component.getDashboardData).toHaveBeenCalled();
    });

    it('should not update allowed modules when null module is passed', () => {
      component.allowedModules = ['MEM', 'CLM'];
      spyOn(component, 'getDashboardData');

      component.selectModule(null as any);

      expect(component.allowedModules).toEqual(['MEM', 'CLM']);
      expect(component.getDashboardData).not.toHaveBeenCalled();
    });

    it('should not update allowed modules when undefined module is passed', () => {
      component.allowedModules = ['MEM', 'CLM'];
      spyOn(component, 'getDashboardData');

      component.selectModule(undefined as any);

      expect(component.allowedModules).toEqual(['MEM', 'CLM']);
      expect(component.getDashboardData).not.toHaveBeenCalled();
    });

    it('should reset selectedModule and allowed modules when clearModule is called', () => {
      component.moduleOptions = [
        { id: 'All', name: 'All' },
        { id: 'MEM', name: 'Member' },
        { id: 'CLM', name: 'Claims' },
      ];
      component.selectedModule = 'MEM';
      component.allowedModules = ['MEM'];
      spyOn(component, 'getDashboardData');

      component.clearModule();

      expect(component.selectedModule).toBe('All');
      expect(component.allowedModules).toEqual(['MEM', 'CLM']);
      expect(component.getDashboardData).toHaveBeenCalled();
    });
  });

  describe('initializeFilters', () => {
  it('should initialize module options when config filters exist', () => {
    const mockOptions: FilterOption[] = [
      { id: 'All', name: 'All' },
      { id: 'MEM', name: 'Member' },
      { id: 'CLM', name: 'Claims' },
      { id: 'PRV', name: 'Provider' }
    ];

    component.config = {
      filters: [
        { key: 'siModules', options: mockOptions }
      ]
    } as any;

    mockMftDashboardService.allowedModules.and.returnValue(['mem', 'clm']);

    component.initializeFilters();

    expect(component.moduleOptions).toEqual([
      { id: 'All', name: 'All' },
      { id: 'MEM', name: 'Member' },
      { id: 'CLM', name: 'Claims' }
    ]);
    expect(component.selectedModule).toBe('All');
    expect(component.allowedModules).toEqual(['All', 'MEM', 'CLM']);
  });

  it('should handle case-insensitive module filtering', () => {
    const mockOptions: FilterOption[] = [
      { id: 'All', name: 'All' },
      { id: 'MEM', name: 'Member' },
      { id: 'CLM', name: 'Claims' },
      { id: 'PRV', name: 'Provider' }
    ];

    component.config = {
      filters: [
        { key: 'siModules', options: mockOptions }
      ]
    } as any;

    mockMftDashboardService.allowedModules.and.returnValue(['mem', 'prv']);

    component.initializeFilters();

    expect(component.moduleOptions).toEqual([
      { id: 'All', name: 'All' },
      { id: 'MEM', name: 'Member' },
      { id: 'PRV', name: 'Provider' }
    ]);
  });

  it('should not initialize modules when siModules filter is not found', () => {
    component.config = {
      filters: [
        { key: 'otherFilter', options: [] }
      ]
    } as any;
    component.moduleOptions = [];
    component.allowedModules = [];
    mockMftDashboardService.allowedModules.and.returnValue(['mem', 'clm']);

    component.initializeFilters();
    expect(component.moduleOptions).toEqual([]);
    expect(component.selectedModule).toBe('All');
    expect(component.allowedModules).toEqual([]);
  });

  it('should not initialize modules when config is undefined', () => {
    component.config = undefined;

    component.moduleOptions = [];
    component.allowedModules = [];
    mockMftDashboardService.allowedModules.and.returnValue(['mem', 'clm']);

    component.initializeFilters();

    expect(component.moduleOptions).toEqual([]);
    expect(component.selectedModule).toBe('All');
    expect(component.allowedModules).toEqual([]);
  });

  it('should not initialize modules when filters array is undefined', () => {
    component.config = {} as any;

    component.moduleOptions = [];
    component.allowedModules = [];

    mockMftDashboardService.allowedModules.and.returnValue(['mem', 'clm']);

    component.initializeFilters();

    expect(component.moduleOptions).toEqual([]);
    expect(component.selectedModule).toBe('All');
    expect(component.allowedModules).toEqual([]);
  });

  it('should not initialize modules when options array is empty', () => {
    component.config = {
      filters: [
        { key: 'siModules', options: [] }
      ]
    } as any;
    component.moduleOptions = [];
    component.allowedModules = [];
    mockMftDashboardService.allowedModules.and.returnValue(['mem', 'clm']);

    component.initializeFilters();

    expect(component.moduleOptions).toEqual([]);
    expect(component.selectedModule).toBe('All');
    expect(component.allowedModules).toEqual([]);
  });

  it('should include All option even when not in allowed modules', () => {
    const mockOptions: FilterOption[] = [
      { id: 'All', name: 'All' },
      { id: 'MEM', name: 'Member' },
      { id: 'CLM', name: 'Claims' },
      { id: 'PRV', name: 'Provider' }
    ];

    component.config = {
      filters: [
        { key: 'siModules', options: mockOptions }
      ]
    } as any;

    mockMftDashboardService.allowedModules.and.returnValue(['mem']);

    component.initializeFilters();

    expect(component.moduleOptions).toEqual([
      { id: 'All', name: 'All' },
      { id: 'MEM', name: 'Member' }
    ]);
  });

  it('should filter out modules not in allowed list', () => {
    const mockOptions: FilterOption[] = [
      { id: 'All', name: 'All' },
      { id: 'MEM', name: 'Member' },
      { id: 'CLM', name: 'Claims' },
      { id: 'PRV', name: 'Provider' },
    ];

    component.config = {
      filters: [
        { key: 'siModules', options: mockOptions }
      ]
    } as any;

    mockMftDashboardService.allowedModules.and.returnValue(['mem', 'prv']);

    component.initializeFilters();

    expect(component.moduleOptions).toEqual([
      { id: 'All', name: 'All' },
      { id: 'MEM', name: 'Member' },
      { id: 'PRV', name: 'Provider' }
    ]);
    expect(component.allowedModules).toEqual(['All', 'MEM', 'PRV']);
  });
});

  describe('Error Handling', () => {
    beforeEach(() => {
      // Reset component state before each error test
      component.mftDashboardSummaryData = [];
      component.mftDashboardDetails = undefined as any;
    });

    it('should handle empty service response for summary data', () => {
      const emptyResponse = {
        siMFTSummary: { successCount: 0, successRate: 0, failureCount: 0, filesReceived: 0 },
        charts: { src_module: [], dst_module: [], status: [], frequency: [] }
      };
      mockMftDashboardService.getMftSummaryAndWidgets.and.returnValue(of(emptyResponse));
      component.getMftMetricSummaryAndCharts(component.mftRequest); // ✅ Handles gracefully
    });

    it('should handle empty service response for raw metrics', () => {
      // Service returns empty response when API errors occur (handled by service catchError)
      const emptyResponse: MftDataResponse = { totalCount: 0, data: [] };
      mockMftDashboardService.getMftRawMetrics.and.returnValue(of(emptyResponse));
      
      component.getMftMetricsTransferDetails(component.mftRequest);
      
      expect(component.paginationOptions.totalRows).toBe(0);
      expect(component.mftDashboardDetails.data.length).toBe(0);
    });

    it('should handle empty responses in getDashboardData', () => {
      const emptySummaryResponse = {
        siMFTSummary: { successCount: 0, successRate: 0, failureCount: 0, filesReceived: 0 },
        charts: { src_module: [], dst_module: [], status: [], frequency: [] }
      };
      const emptyRawResponse: MftDataResponse = { totalCount: 0, data: [] };
      
      mockMftDashboardService.getMftSummaryAndWidgets.and.returnValue(of(emptySummaryResponse));
      mockMftDashboardService.getMftRawMetrics.and.returnValue(of(emptyRawResponse));
      
      component.getDashboardData();
      
      expect(component.mftDashboardSummaryData.length).toBe(2); // Creates widgets with empty data
      expect(component.mftDashboardDetails.data.length).toBe(0);
    });

    it('should handle null response data gracefully', () => {
      mockMftDashboardService.getMftSummaryAndWidgets.and.returnValue(of(null as any));
      mockMftDashboardService.getMftRawMetrics.and.returnValue(of(null as any));
      
      component.getDashboardData();
      
      expect(component.mftDashboardSummaryData.length).toBe(0);
    });
  });

  describe('Modal Dialog', () => {
    let mockDialog: jasmine.SpyObj<MatDialog>;

    beforeEach(() => {
      mockDialog = jasmine.createSpyObj('MatDialog', ['open', 'closeAll']);
      component.dialog = mockDialog;
    });

    it('should open modal with correct data when viewMoreDetails is called', () => {
      const rowData = { filename: 'test.txt', status: 'Success', srcModule: 'MEM' };
      const title = 'File Details';

      component.viewMoreDetails(rowData, title);

      expect(mockDialog.open).toHaveBeenCalledWith(
        component.rowDetails,
        jasmine.objectContaining({
          hasBackdrop: true,
          disableClose: true,
          data: jasmine.objectContaining({
            rowData,
            title,
            keys: Object.keys(rowData)
          }),
          width: '90%',
          minWidth: 500
        })
      );
    });

    it('should not open modal when rowData is null', () => {
      component.viewMoreDetails(null);
      
      expect(mockDialog.open).not.toHaveBeenCalled();
    });

    it('should not open modal when rowData is undefined', () => {
      component.viewMoreDetails(undefined);
      
      expect(mockDialog.open).not.toHaveBeenCalled();
    });

    it('should close all dialogs when closeModal is called', () => {
      component.closeModal();
      
      expect(mockDialog.closeAll).toHaveBeenCalled();
    });

    it('should open modal with default title when title is not provided', () => {
      const rowData = { filename: 'test.txt', status: 'Success' };

      component.viewMoreDetails(rowData);

      expect(mockDialog.open).toHaveBeenCalledWith(
        component.rowDetails,
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            rowData,
            title: '',
            keys: Object.keys(rowData)
          })
        })
      );
    });
  });

  describe('Loading States', () => {
    it('should handle empty data response and show no data state', () => {
      const emptyResponse: MftDataResponse = { totalCount: 0, data: [] };
      mockMftDashboardService.getMftRawMetrics.and.returnValue(of(emptyResponse));
      
      component.getMftMetricsTransferDetails(component.mftRequest);
      
      expect(component.paginationOptions.totalRows).toBe(0);
      expect(component.mftDashboardDetails.data.length).toBe(0);
    });

    it('should maintain pagination state when service returns empty data', () => {
      const originalPageIndex = component.mftRequest.pageIndex;
      const originalPageSize = component.mftRequest.pageSize;
      
      // Service returns empty response when API errors occur (handled by service catchError)
      const emptyResponse: MftDataResponse = { totalCount: 0, data: [] };
      mockMftDashboardService.getMftRawMetrics.and.returnValue(of(emptyResponse));
      
      component.getMftMetricsTransferDetails(component.mftRequest);
      
      expect(component.mftRequest.pageIndex).toBe(originalPageIndex);
      expect(component.mftRequest.pageSize).toBe(originalPageSize);
      expect(component.paginationOptions.totalRows).toBe(0);
    });
  });

  describe('Base Class Integration', () => {
    it('should handle missing configuration gracefully in initializeFilters', () => {
      component.config = undefined;
      const originalModuleOptions = [...component.moduleOptions];
      const originalAllowedModules = [...component.allowedModules];
      
      component.initializeFilters();
      
      expect(component.moduleOptions).toEqual(originalModuleOptions);
      expect(component.allowedModules).toEqual(originalAllowedModules);
      expect(component.selectedModule).toBe('All');
    });

    it('should handle missing filters array in config', () => {
      component.config = {} as any;
      const originalModuleOptions = [...component.moduleOptions];
      const originalAllowedModules = [...component.allowedModules];
      
      component.initializeFilters();
      
      expect(component.moduleOptions).toEqual(originalModuleOptions);
      expect(component.allowedModules).toEqual(originalAllowedModules);
    });

    it('should properly initialize dashboard configuration', () => {
      // Test that dashboard ID is properly set from base class
      expect(component.getDashboardIdForTesting()).toBe('mft-dashboard');
    });
  });

  describe('Table Settings and Column Rendering', () => {
    beforeEach(() => {
      component.initTableSettings();
    });

    it('should initialize table settings with correct column configuration', () => {
      expect(component.mftTableSettings).toBeDefined();
      expect(component.mftTableSettings.length).toBe(6);
      
      const srcModuleColumn = component.mftTableSettings[0];
      expect(srcModuleColumn.columnDef).toBe('srcModule');
      expect(srcModuleColumn.filterKey).toBe('src_module');
      expect(srcModuleColumn.name).toBe('Source Module');
    });

    it('should render frequency column using frequency pipe', () => {
      const frequencyColumn = component.mftTableSettings.find(col => col.columnDef === 'frequency');
      
      expect(frequencyColumn?.cellRenderer).toBeDefined();
      if (frequencyColumn?.cellRenderer) {
        const result = frequencyColumn.cellRenderer('D');
        expect(result).toBeDefined();
      }
    });

    it('should configure filename column with template', () => {
      const filenameColumn = component.mftTableSettings.find(col => col.columnDef === 'filename');
      
      expect(filenameColumn?.template).toBe(component.fileNameTemplate);
      expect(filenameColumn?.filterKey).toBe('filename');
    });

    it('should configure status column with template', () => {
      const statusColumn = component.mftTableSettings.find(col => col.columnDef === 'status');
      
      expect(statusColumn?.template).toBe(component.statusTemplate);
      expect(statusColumn?.filterKey).toBe('status');
    });

    it('should use dashboard labels for column names', () => {
      const srcModuleColumn = component.mftTableSettings[0];
      const dstModuleColumn = component.mftTableSettings[1];
      
      expect(srcModuleColumn.name).toBe(component.getLabelForTesting('table:col.srcModule', 'Source Module'));
      expect(dstModuleColumn.name).toBe(component.getLabelForTesting('table:col.dstModule', 'Destination Module'));
    });
  });
});
