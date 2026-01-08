import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ModuleDashboardService } from './module-dashboard.service';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';
import { environment } from 'src/environments/environment.prod';
import { ModuleRequest } from '@models/application-metrics/module-dashboard.model';
import {
  summaryMockResponse,
  transactionKeysResponse,
} from 'src/app/application-metrics/module-detail-dashboard/module-detail-dashboard.component.spec';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { WidgetType, WidgetValueType } from '@shared/dashboard-widgets/widget.model';

const mockAuthService = {
  getAuthHeaders: () => ({
    Authorization: 'Bearer mockAccessToken',
  }),
};

const mockRawDataResponse = {
  totalCount: 30,
  data: [
    {
      businessFlow: 'InquireProvider',
      requestorSystem: 'PRV',
      targetSystem: 'MEM',
      exchangeMethod: 'NearRealTime',
      createTs: '2024-06-26 03:36:41.000041',
      logType: 'ERR',
      siTransactionKey: '4d3640dc-c0f7-4bd2-b113-b9f9d6c42143',
      errorMessage: JSON.stringify([
        {
          responseMessageDetails: 'Error',
          responseMessage: 'Message',
          responseCode: '500',
          sequenceNumber: '1',
        },
      ]),
    },
    {
      businessFlow: 'CreateProvider',
      requestorSystem: 'PRV',
      targetSystem: 'MEM',
      exchangeMethod: 'RealTime',
      createTs: '2024-04-21 02:46:51.000051',
      logType: 'ERR',
      siTransactionKey: '343441ca-4755-4b25-af9c-3fc9f9274cde',
      errorMessage: JSON.stringify([
        {
          test: 'test',
        },
      ]),
    },
  ],
};

describe('ModuleDashboardService', () => {
  let service: ModuleDashboardService;
  let httpMock: HttpTestingController;
  let mockGetLabel: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ModuleDashboardService,
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ModuleDashboardService);
    httpMock = TestBed.inject(HttpTestingController);
    mockGetLabel = jasmine.createSpy('getLabel').and.callFake((key: string, fallback?: string) => fallback || key);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch module summary with optional fields', () => {
    const request: ModuleRequest = {
      startDateTime: '2023-01-01',
      endDateTime: '2023-01-02',
      businessFlow: 'CreateProvider',
      transactionKey: 'TXN001',
      pageIndex: 1,
      pageSize: 10,
    };

    service.getModuleSummaryAndWidgets('prv', request).subscribe((res: any) => {
      expect(res).toEqual(summaryMockResponse);
    });

    const req = httpMock.expectOne(
      `${environment.envDashboardServiceUrl}/api/v1/si/dashboard/prv/summary?startDateTime=2023-01-01&endDateTime=2023-01-02&businessFlow=CreateProvider&transactionKey=TXN001`
    );
    expect(req.request.method).toBe('GET');
    req.flush(summaryMockResponse);
  });

  it('should fetch transaction keys without businessFlow when it is All', () => {
    const request: ModuleRequest = {
      startDateTime: '2023-01-01',
      endDateTime: '2023-01-02',
      businessFlow: 'All',
      pageIndex: 0,
      pageSize: 10,
    };

    service.getModuleTransactionKeys('prv', request).subscribe((res: any) => {
      expect(res).toEqual(transactionKeysResponse);
    });

    const req = httpMock.expectOne(
      `${environment.envDashboardServiceUrl}/api/v1/si/dashboard/prv/keys?startDateTime=2023-01-01&endDateTime=2023-01-02`
    );
    expect(req.request.method).toBe('GET');
    req.flush(transactionKeysResponse);
  });

  it('should parse valid and handle invalid JSON in transaction details', () => {
    const request: ModuleRequest = {
      startDateTime: '2023-01-01',
      endDateTime: '2023-01-02',
      pageIndex: 0,
      pageSize: 10,
      logType: 'ERR',
      transactionKey: 'TXN123',
    };

    service.getModuleTransactionDetails('prv', request).subscribe((res: any) => {
      expect(res.data.length).toBe(2);
      expect(res.data[0].errors.length).toBe(1);
      expect(res.data[1].errors.length).toBe(0);
    });

    const req = httpMock.expectOne(
      `${environment.envDashboardServiceUrl}/api/v1/si/dashboard/prv/details?startDateTime=2023-01-01&endDateTime=2023-01-02&pageIndex=0&pageSize=10&logType=ERR&key=si_txn_key&value=TXN123`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockRawDataResponse);
  });

  it('should return [] for malformed error JSON', () => {
    const result = service.parseApiErrorOrMessage('invalid_json');
    expect(result).toEqual(
      jasmine.objectContaining([
        {
          responseMessageDetails: 'invalid_json',
          responseCode: 'NA',
          responseMessage: 'NA',
          sequenceNumber: '1',
        },
      ])
    );
  });

  it('should return error array when proper ErrorLog JSON is given', () => {
    const validError = JSON.stringify([
      {
        responseMessageDetails: 'Error',
        responseMessage: 'Message',
        responseCode: '500',
        sequenceNumber: '1',
      },
    ]);
    const result = service.parseApiErrorOrMessage(validError);
    expect(Array.isArray(result)).toBeTrue();
    expect(result.length).toBe(1);
  });

  it('isApiErrorObject should return true for valid structure', () => {
    const validObj = {
      responseMessageDetails: 'Details',
      responseMessage: 'Message',
      responseCode: '200',
      sequenceNumber: '123',
    };
    expect(service.isApiErrorObject(validObj)).toBeTrue();
  });

  it('isApiErrorArray should return false when any object is invalid', () => {
    const mixedArray = [
      {
        responseMessageDetails: 'Details',
        responseMessage: 'Message',
        responseCode: '200',
        sequenceNumber: '123',
      },
      { invalid: true },
    ];
    expect(service.isApiErrorArray(mixedArray)).toBeFalse();
  });
  it('should fetch summary without businessFlow and transactionKey when conditions not met', () => {
    const request: ModuleRequest = {
      startDateTime: '2023-01-01',
      endDateTime: '2023-01-02',
      businessFlow: 'All',
      transactionKey: '  ', // whitespace only
      pageIndex: 0,
      pageSize: 10,
    };

    service.getModuleSummaryAndWidgets('prv', request).subscribe((res: any) => {
      expect(res).toEqual(summaryMockResponse);
    });

    const req = httpMock.expectOne(
      `${environment.envDashboardServiceUrl}/api/v1/si/dashboard/prv/summary?startDateTime=2023-01-01&endDateTime=2023-01-02`
    );
    expect(req.request.method).toBe('GET');
    req.flush(summaryMockResponse);
  });

  it('should fetch transaction keys with businessFlow and transactionKey', () => {
    const request: ModuleRequest = {
      startDateTime: '2023-01-01',
      endDateTime: '2023-01-02',
      businessFlow: 'InquireProvider',
      transactionKey: 'TXN100',
      pageIndex: 1,
      pageSize: 10,
    };

    service.getModuleTransactionKeys('prv', request).subscribe((res: any) => {
      expect(res).toEqual(transactionKeysResponse);
    });

    const req = httpMock.expectOne(
      `${environment.envDashboardServiceUrl}/api/v1/si/dashboard/prv/keys?startDateTime=2023-01-01&endDateTime=2023-01-02&businessFlow=InquireProvider&transactionKey=TXN100`
    );
    expect(req.request.method).toBe('GET');
    req.flush(transactionKeysResponse);
  });

  it('should use key/value when present in request instead of transactionKey', () => {
    const request: ModuleRequest = {
      startDateTime: '2023-01-01',
      endDateTime: '2023-01-02',
      pageIndex: 0,
      pageSize: 10,
      key: 'status',
      value: 'FAILURE',
    };

    service.getModuleTransactionDetails('prv', request).subscribe((res: any) => {
      expect(res).toEqual(mockRawDataResponse);
    });

    const req = httpMock.expectOne(
      `${environment.envDashboardServiceUrl}/api/v1/si/dashboard/prv/details?startDateTime=2023-01-01&endDateTime=2023-01-02&pageIndex=0&pageSize=10&key=status&value=FAILURE`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockRawDataResponse);
  });

  describe('Widget Builder Methods', () => {
    const mockSummaryData = {
      transactionReceived: 100,
      success: 85,
      errors: 15,
      successRate: 85.5,
    };

    const mockChartData = [
      { name: 'Flow1', value: 50 },
      { name: 'Flow2', value: 30 },
      { name: 'Flow3', value: 0 }, // Should be filtered out
    ];

    const mockRequestSection = {
      businessFlow: mockChartData,
      exchange: mockChartData,
    };

    const mockResponseSection = {
      businessFlow: mockChartData,
      exchange: mockChartData,
      targetSystem: mockChartData,
    };

    const mockErrorSection = {
      businessFlow: mockChartData,
      exchange: mockChartData,
    };

    describe('buildSummaryWidgets', () => {
      it('should create summary widgets with correct data', () => {
        const result = service.buildSummaryWidgets(mockSummaryData, mockGetLabel);

        expect(result.title).toBe('Summary');
        expect(result.widgets).toHaveSize(4);

        const [transactionsWidget, successWidget, errorsWidget, successRateWidget] = result.widgets;

        expect(transactionsWidget.title).toBe('summary:transactionReceived');
        expect(transactionsWidget.data).toBe(100);

        expect(successWidget.title).toBe('summary:success');
        expect(successWidget.data).toBe(85);

        expect(errorsWidget.title).toBe('summary:errors');
        expect(errorsWidget.data).toBe(15);

        expect(successRateWidget.title).toBe('summary:successRate');
        expect(successRateWidget.valueType).toBe(WidgetValueType.Percent);
      });

      it('should handle null or undefined summary data with default values', () => {
        const result = service.buildSummaryWidgets(null as any, mockGetLabel);

        expect(result.widgets).toHaveSize(4);
        result.widgets.forEach(widget => {
          if (widget.title !== 'summary:successRate') {
            expect(widget.data).toBe(0);
          }
        });
      });

      it('should handle missing properties in summary data', () => {
        const incompleteSummary = {
          transactionReceived: 50,
          // missing success, errors, successRate
        };

        const result = service.buildSummaryWidgets(incompleteSummary as any, mockGetLabel);

        expect(result.widgets[0].data).toBe(50); // transactionReceived
        expect(result.widgets[1].data).toBe(0); // success default
        expect(result.widgets[2].data).toBe(0); // errors default
        expect(result.widgets[3].data).toBe('0'); // successRate default
      });
    });

    describe('buildRequestChartWidgets', () => {
      it('should create request chart widgets with filtered data', () => {
        const result = service.buildRequestChartWidgets(mockRequestSection, 'Provider', 'prv', mockGetLabel);

        expect(result.title).toBe('Provider - Requests');
        expect(result.id).toBe('prvRequests');
        expect(result.widgets).toHaveSize(2);

        const [businessFlowWidget, exchangeWidget] = result.widgets;

        expect(businessFlowWidget.title).toBe('chart:businessFlow');
        expect(businessFlowWidget.type).toBe(WidgetType.Doughnut);
        expect(businessFlowWidget.colRef).toBe('business_flow');
        expect(businessFlowWidget.data).toHaveSize(2); // Zero values filtered out

        expect(exchangeWidget.title).toBe('chart:exchangeMethod');
        expect(exchangeWidget.colRef).toBe('exchange');
      });

      it('should handle empty chart data', () => {
        const emptyRequestSection = {
          businessFlow: [],
          exchange: [],
        };

        const result = service.buildRequestChartWidgets(emptyRequestSection, 'Provider', 'prv', mockGetLabel);

        expect(result.widgets).toHaveSize(2);
        result.widgets.forEach(widget => {
          expect(widget.data).toEqual([]);
        });
      });

      it('should handle null chart data', () => {
        const result = service.buildRequestChartWidgets(null as any, 'Provider', 'prv', mockGetLabel);

        expect(result.widgets).toHaveSize(2);
        result.widgets.forEach(widget => {
          expect(widget.data).toEqual([]);
        });
      });
    });

    describe('buildResponseChartWidgets', () => {
      it('should create response chart widgets with target system', () => {
        const result = service.buildResponseChartWidgets(mockResponseSection, 'Provider', 'prv', mockGetLabel);

        expect(result.title).toBe('Provider - Responses');
        expect(result.id).toBe('prvResponses');
        expect(result.widgets).toHaveSize(3);

        const [businessFlowWidget, exchangeWidget, targetSystemWidget] = result.widgets;

        expect(businessFlowWidget.title).toBe('chart:businessFlow');
        expect(businessFlowWidget.colRef).toBe('business_flow');

        expect(exchangeWidget.title).toBe('chart:exchangeMethod');
        expect(exchangeWidget.colRef).toBe('exchange');

        expect(targetSystemWidget.title).toBe('chart:targetSystem');
        expect(targetSystemWidget.colRef).toBe('target_system');
      });

      it('should filter out zero values from all chart data', () => {
        const result = service.buildResponseChartWidgets(mockResponseSection, 'Provider', 'prv', mockGetLabel);

        result.widgets.forEach(widget => {
          expect(widget.data).toHaveSize(2); // Only non-zero values
          widget.data.forEach((item: any) => {
            expect(item.value).toBeGreaterThan(0);
          });
        });
      });
    });

    describe('buildErrorChartWidgets', () => {
      it('should create error chart widgets without target system', () => {
        const result = service.buildErrorChartWidgets(mockErrorSection, 'Provider', 'prv', mockGetLabel);

        expect(result.title).toBe('Provider - Errors');
        expect(result.id).toBe('prvErrors');
        expect(result.widgets).toHaveSize(2); // No target system for errors

        const [businessFlowWidget, exchangeWidget] = result.widgets;

        expect(businessFlowWidget.title).toBe('chart:businessFlow');
        expect(businessFlowWidget.colRef).toBe('business_flow');

        expect(exchangeWidget.title).toBe('chart:exchangeMethod');
        expect(exchangeWidget.colRef).toBe('exchange');
      });
    });

    describe('buildRequestDetailsWidget', () => {
      it('should create request details table widget', () => {
        const result = service.buildRequestDetailsWidget(mockRawDataResponse.data, mockGetLabel);

        expect(result.title).toBe('sections:requests');
        expect(result.type).toBe(WidgetType.Table);
        expect(result.valueType).toBe(WidgetValueType.Grid);
        expect(result.colRef).toBe('requestDetails');
        expect(result.data).toEqual(mockRawDataResponse.data);
      });

      it('should handle empty request data', () => {
        const result = service.buildRequestDetailsWidget([], mockGetLabel);

        expect(result.title).toBe('sections:requests');
        expect(result.data).toEqual([]);
      });
    });

    describe('buildResponseDetailsWidget', () => {
      it('should create response details table widget', () => {
        const result = service.buildResponseDetailsWidget(mockRawDataResponse.data, mockGetLabel);

        expect(result.title).toBe('sections:responses');
        expect(result.type).toBe(WidgetType.Table);
        expect(result.valueType).toBe(WidgetValueType.Grid);
        expect(result.colRef).toBe('responseDetails');
        expect(result.data).toEqual(mockRawDataResponse.data);
      });

      it('should handle empty response data', () => {
        const result = service.buildResponseDetailsWidget([], mockGetLabel);

        expect(result.title).toBe('sections:responses');
        expect(result.data).toEqual([]);
      });
    });

    describe('buildErrorDetailsWidget', () => {
      it('should create error details table widget', () => {
        const result = service.buildErrorDetailsWidget(mockRawDataResponse.data, mockGetLabel);

        expect(result.title).toBe('sections:errors');
        expect(result.type).toBe(WidgetType.Table);
        expect(result.valueType).toBe(WidgetValueType.Grid);
        expect(result.colRef).toBe('errorDetails');
        expect(result.data).toEqual(mockRawDataResponse.data);
      });

      it('should handle empty error data', () => {
        const result = service.buildErrorDetailsWidget([], mockGetLabel);

        expect(result.title).toBe('sections:errors');
        expect(result.data).toEqual([]);
      });
    });

    describe('buildSummaryAndChartWidgets', () => {
      const mockModuleSummaryResponse = {
        summary: mockSummaryData,
        charts: {
          requests: mockRequestSection,
          responses: mockResponseSection,
          errors: mockErrorSection,
        },
      };

      it('should create all widget groups in correct order', () => {
        const result = service.buildSummaryAndChartWidgets(
          mockModuleSummaryResponse,
          'Provider',
          'prv',
          mockGetLabel
        );

        expect(result).toHaveSize(4);

        expect(result[0].title).toBe('Summary');

        expect(result[1].title).toBe('Provider - Requests');

        expect(result[2].title).toBe('Provider - Responses');

        expect(result[3].title).toBe('Provider - Errors');
      });

      it('should handle empty module summary response', () => {
        const emptyResponse = {
          summary: null,
          charts: {
            requests: null,
            responses: null,
            errors: null,
          },
        };

        const result = service.buildSummaryAndChartWidgets(emptyResponse as any, 'Provider', 'prv', mockGetLabel);

        expect(result).toHaveSize(4);
        // Should still create all widget groups even with null data
      });

      it('should pass correct module parameters to each builder', () => {
        spyOn(service, 'buildSummaryWidgets').and.callThrough();
        spyOn(service, 'buildRequestChartWidgets').and.callThrough();
        spyOn(service, 'buildResponseChartWidgets').and.callThrough();
        spyOn(service, 'buildErrorChartWidgets').and.callThrough();

        service.buildSummaryAndChartWidgets(mockModuleSummaryResponse, 'Provider', 'prv', mockGetLabel);

        expect(service.buildSummaryWidgets).toHaveBeenCalledWith(mockSummaryData, mockGetLabel);
        expect(service.buildRequestChartWidgets).toHaveBeenCalledWith(
          mockRequestSection,
          'Provider',
          'prv',
          mockGetLabel
        );
        expect(service.buildResponseChartWidgets).toHaveBeenCalledWith(
          mockResponseSection,
          'Provider',
          'prv',
          mockGetLabel
        );
        expect(service.buildErrorChartWidgets).toHaveBeenCalledWith(
          mockErrorSection,
          'Provider',
          'prv',
          mockGetLabel
        );
      });
    });
  });
});
