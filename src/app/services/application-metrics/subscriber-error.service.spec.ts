import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AUTH_SERVICE } from 'src/app/shared/service/auth-service.token';
import { SubscriberErrorService } from './subscriber-error.service';
import {
  SubscriberErrorsRequest,
  SubscriberErrorsDetailsResponse,
  SubscriberErrorsKeys,
  ErrorsSummary,
  SubscriberErrorsDetails,
} from '@models/application-metrics/subscriber-errors.model';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { WidgetType, WidgetValueType } from '@shared/dashboard-widgets/widget.model';
const mockErrorSummaryResponse = {
  received: 100,
  forwarded: 50,
  invalid: 10,
  processingRate: 75,
};

const mockTransactionKeyResp = [
  {
    businessFlow: 'UpdateProvider',
    createTs: '2024-05-17 02:19:07.000007',
    siTransactionKey: '16cb0d7f-6f44-4043-924d-ea79c19b9a5f',
    siErrorTransactionKey: '09d17db9-451f-4cc8-b4e6-71d5be1af3db',
  },
  {
    businessFlow: 'CreateProvider',
    createTs: '2024-12-04 13:45:30.000030',
    siTransactionKey: '8e1c6cf6-b499-461d-95e3-7eb74472d54b',
    siErrorTransactionKey: '76223909-6171-4638-a640-f8d2b3d93dd3',
  },

  {
    businessFlow: 'UpdateProvider',
    createTs: '2024-10-06 15:22:27.000027',
    siTransactionKey: '18a778f5-a648-4751-a4bd-f6cfee69bf50',
    siErrorTransactionKey: '6b968f93-fd1c-4b83-b8ff-c752236ae466',
  },
  {
    businessFlow: 'CreateProvider',
    createTs: '2024-11-14 22:30:35.000035',
    siTransactionKey: '3b50cafb-1aae-4589-91c7-180573ccc182',
    siErrorTransactionKey: '4d5b2f28-466e-4b14-bc0c-e2a0b22eddc8',
  },
  {
    businessFlow: 'UpdateProvider',
    createTs: '2025-01-20 03:07:38.000038',
    siTransactionKey: 'edd1e3f5-24ce-4900-aa6c-2adcf6686d4d',
    siErrorTransactionKey: '91e2ba28-dfdf-4c75-b5df-d5d4912132c0',
  },
];

const mockErrorDetailsResp: SubscriberErrorsDetailsResponse = {
  totalCount: 50,
  data: [
    {
      businessFlow: 'UpdateProvider',
      subscriberSystem: 'MEM',
      publisherSystem: 'PRV',
      createTs: '2025-01-10 21:56:55.000055',
      siTransactionKey: '0ae9033d-8181-4fc3-9183-28d56e0ce46b',
      siErrorTransactionKey: '84aa78cb-fd3e-45bf-9262-e59e20983b2f',
      modTransactionKey: 'd10f05e1-baaa-4195-adc7-851d1e02f349',
      errorStatus: 'SentToPublisher',
      errorTimestamp: '2024-07-11 22:30:34.000034',
      errors: '[{"ErrorCode": "1011", "ErrorMessage": "MemberId format incorrect"}]',
      hostname: 'SiPrvApplicationNJ',
      application: 'si-provider-nj-svc-66f6fd547b-sbk8h',
      version: '1.2.0-SNAPSHOT',
    },

    {
      businessFlow: 'UpdateProvider',
      subscriberSystem: 'MEM',
      publisherSystem: 'PRV',
      createTs: '2024-06-15 09:32:26.000026',
      siTransactionKey: '53379994-2efe-4be2-ac3c-a7e3bc36b609',
      siErrorTransactionKey: '6e917fba-e63c-405a-8413-e79c348d1432',
      modTransactionKey: 'd173c1e1-86a1-42f7-a7a3-f2ab91891410',
      errorStatus: 'SendError',
      errorTimestamp: '2024-04-24 03:41:37.000037',
      errors: '[{"ErrorCode": "1011", "ErrorMessage": "MemberId format incorrect"}]',
      hostname: 'SiPrvApplicationNJ',
      application: 'si-provider-nj-svc-66f6fd547b-sbk8h',
      version: '1.2.0-SNAPSHOT',
    },
    {
      businessFlow: 'UpdateProvider',
      subscriberSystem: 'MEM',
      publisherSystem: 'PRV',
      createTs: '2024-09-03 05:12:34.000034',
      siTransactionKey: '3a5a0409-4c03-4ec0-b51f-f91b7a087d31',
      siErrorTransactionKey: 'f0c05a94-78e7-4f72-bdaf-ee16192776d1',
      modTransactionKey: '2c1705d8-9490-4c6b-b2e3-37643568f3ba',
      errorStatus: 'SentToPublisher',
      errorTimestamp: '2024-10-24 04:36:40.000040',
      errors: '[{"ErrorCode": "1011", "ErrorMessage": "MemberId format incorrect"}]',
      hostname: 'SiPrvApplicationNJ',
      application: 'si-provider-nj-svc-66f6fd547b-sbk8h',
      version: '1.2.0-SNAPSHOT',
    },
  ],
};

const mockLabels: Record<string, string> = {
  'dashboard:title': 'Subscriber Errors for Member',
  'sections:summary': 'Top Level Summary',
  'sections:request': 'Request Details',
  'select:businessFlows': 'Business Flow',
  'select:siTransactionKey': 'Original SI Transaction Key',
  'select:errorTransactionKey': 'Error SI Transaction Key',
  'button:clearFilters': 'Clear filters',
  'summary:receivedFromSubscriber': 'Received from Subscriber',
  'summary:forwardedToPublisher': 'Forwarded to Publishers',
  'summary:errorsNotForwarded': 'Errors Not Forwarded',
  'summary:processingRate': 'Errors Processing Rate',
  'table:col.siTransactionKey': 'SI Original Transaction Key',
  'table:col.errorTransactionKey': 'SI Error Transaction Key',
  'table:col.businessFlow': 'Business Flow',
  'table:col.timestamp': 'Create Timestamp',
  'table:col.subscriberSystem': 'Subscriber System',
  'table:col.status': 'Status',
  'table:col.error': 'Errors',
  'table:col.detailsKey': 'Key',
  'table:col.detailsValue': 'Value',
  'table:col.errorCode': 'Error Code',
  'table:col.errorMessage': 'Error Message',
  'table:col.errorDetails': 'Error Details',
  'message:noRecords': 'No records available for the selected time range',
  'label:view': 'View',
  'modal:title': 'More Details:',
};
const mockGetLabel = jasmine
  .createSpy('getLabel')
  .and.callFake((key: string, fallback?: string) => mockLabels[key] || fallback || key);

describe('SubscriberErrorService', () => {
  let service: SubscriberErrorService;
  let httpMock: HttpTestingController;
  let mockAuthService = {
    AccessToken: jasmine.createSpy('AccessToken'),
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
    imports: [],
    providers: [
        SubscriberErrorService,
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
});

    service = TestBed.inject(SubscriberErrorService);
    httpMock = TestBed.inject(HttpTestingController);
    mockAuthService.AccessToken.and.returnValue('fake-token');
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should retrieve subscriber errors summary', () => {
    const dummyResponse: any = {
      ...mockErrorSummaryResponse,
    };
    const request: SubscriberErrorsRequest = {
      startDateTime: '2025-01-10 21:56:55.000055',
      endDateTime: '2025-01-10 22:56:55.000055'
    };

    service
      .getSubscriberErrorsSummary('prv', request)
      .subscribe((response) => {
        expect(response).toEqual({summary: dummyResponse});
      });

    const req = httpMock.expectOne(
      `${service.dashboardApiBaseUrl}/prv/summary?startDateTime=2025-01-10%2021:56:55.000055&endDateTime=2025-01-10%2022:56:55.000055`
    );
    expect(req.request.method).toBe('GET');
    req.flush(dummyResponse);
  });

  it('should should retrieve subscriber errors summary when business flow is "All"', () => {
    const dummyResponse: any = {
      ...mockErrorSummaryResponse,
    };
    const request: SubscriberErrorsRequest = {
      startDateTime: '2025-01-10 21:56:55.000055',
      endDateTime: '2025-01-10 22:56:55.000055',
      businessFlow: 'All'
    };

    service
      .getSubscriberErrorsSummary('prv', request)
      .subscribe((response) => {
        expect(response).toEqual({summary: dummyResponse});
      });

    const req = httpMock.expectOne(
      `${service.dashboardApiBaseUrl}/prv/summary?startDateTime=2025-01-10%2021:56:55.000055&endDateTime=2025-01-10%2022:56:55.000055`
    );
    expect(req.request.method).toBe('GET');
    req.flush(dummyResponse);
  });

  it('should retreive subscriber errors summary for selected businessFlow', () => {
    const dummyResponse: any = {
      ...mockErrorSummaryResponse,
    };
    const request: SubscriberErrorsRequest = {
      startDateTime: '2025-01-10 21:56:55.000055',
      endDateTime: '2025-01-10 22:56:55.000055',
      businessFlow: 'CreateProvider'
    };

    service
      .getSubscriberErrorsSummary('prv', request)
      .subscribe((response) => {
        expect(response).toEqual({summary: dummyResponse});
      });

    const req = httpMock.expectOne(
      `${service.dashboardApiBaseUrl}/prv/summary?startDateTime=2025-01-10%2021:56:55.000055&endDateTime=2025-01-10%2022:56:55.000055&businessFlow=CreateProvider`
    );
    expect(req.request.method).toBe('GET');
    req.flush(dummyResponse);
  });

  describe('subscriber error details api', ()=> {
    it('should retrieve subscriber error details', () => {
      const dummyResponse: SubscriberErrorsDetailsResponse = {
        ...mockErrorDetailsResp,
      };
      const request: SubscriberErrorsRequest = {
        startDateTime: '2025-01-10 21:56:55.000055',
        endDateTime: '2025-01-10 22:56:55.000055',
        pageIndex: 1,
        pageSize: 10,
      };

      service
        .getSubscriberErrorDetails('prv', request)
        .subscribe((response) => {
          expect(response).toEqual(dummyResponse);
        });

      const req = httpMock.expectOne(
        `${service.dashboardApiBaseUrl}/prv/details?startDateTime=2025-01-10%2021:56:55.000055&endDateTime=2025-01-10%2022:56:55.000055&pageIndex=1&pageSize=10`
      );
      expect(req.request.method).toBe('GET');
      req.flush(dummyResponse);
    });

    it('should should retrieve errors details when business flow is "All"', () => {
      const dummyResponse: SubscriberErrorsDetailsResponse = {
        ...mockErrorDetailsResp,
      };
      const request: SubscriberErrorsRequest = {
        startDateTime: '2025-01-10 21:56:55.000055',
        endDateTime: '2025-01-10 22:56:55.000055',
        businessFlow: 'All',
        pageIndex: 1,
        pageSize: 10,
      };

      service
        .getSubscriberErrorDetails('prv', request)
        .subscribe((response) => {
          expect(response).toEqual(dummyResponse);
        });

      const req = httpMock.expectOne(
        `${service.dashboardApiBaseUrl}/prv/details?startDateTime=2025-01-10%2021:56:55.000055&endDateTime=2025-01-10%2022:56:55.000055&pageIndex=1&pageSize=10`
      );
      expect(req.request.method).toBe('GET');
      req.flush(dummyResponse);
    });

    it('should should retrieve errors details for selected businessFlow', () => {
      const dummyResponse: SubscriberErrorsDetailsResponse = {
        ...mockErrorDetailsResp,
      };
      const request: SubscriberErrorsRequest = {
        startDateTime: '2025-01-10 21:56:55.000055',
        endDateTime: '2025-01-10 22:56:55.000055',
        businessFlow: 'CreateProvider',
        pageIndex: 1,
        pageSize: 10,
      };

      service
        .getSubscriberErrorDetails('prv', request)
        .subscribe((response) => {
          expect(response).toEqual(dummyResponse);
        });

      const req = httpMock.expectOne(
        `${service.dashboardApiBaseUrl}/prv/details?startDateTime=2025-01-10%2021:56:55.000055&endDateTime=2025-01-10%2022:56:55.000055&businessFlow=CreateProvider&pageIndex=1&pageSize=10`
      );
      expect(req.request.method).toBe('GET');
      req.flush(dummyResponse);
    });

    it('should should retrieve errors details when filters are not defined', () => {
      const dummyResponse: SubscriberErrorsDetailsResponse = {
        ...mockErrorDetailsResp,
      };
      const request: SubscriberErrorsRequest = {
        startDateTime: '2025-01-10 21:56:55.000055',
        endDateTime: '2025-01-10 22:56:55.000055',
        businessFlow: 'CreateProvider',
        pageIndex: 1,
        pageSize: 10,
        value: undefined,
        key: undefined
      };

      service
        .getSubscriberErrorDetails('prv', request)
        .subscribe((response) => {
          expect(response).toEqual(dummyResponse);
        });

      const req = httpMock.expectOne(
        `${service.dashboardApiBaseUrl}/prv/details?startDateTime=2025-01-10%2021:56:55.000055&endDateTime=2025-01-10%2022:56:55.000055&businessFlow=CreateProvider&pageIndex=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      expect(req.request.params.has('key')).toBeFalse();
      expect(req.request.params.has('value')).toBeFalse();
      req.flush(dummyResponse);
    });
  })


  it('should retrieve subscriber error transaction IDs', () => {
    const dummyResponse: SubscriberErrorsKeys[] = mockTransactionKeyResp;
    const request: SubscriberErrorsRequest = {
      startDateTime: '2025-01-10 21:56:55.000055',
      endDateTime: '2025-01-10 22:56:55.000055'
    };


    service
      .getSubscriberErrorsTransanctionIds('prv', request)
      .subscribe((response) => {
        expect(response).toEqual(dummyResponse);
      });

    const req = httpMock.expectOne(
      `${service.dashboardApiBaseUrl}/prv/keys?startDateTime=2025-01-10%2021:56:55.000055&endDateTime=2025-01-10%2022:56:55.000055`
    );
    expect(req.request.method).toBe('GET');
    req.flush(dummyResponse);
  });

  it('should retrieve subscriber error transaction IDs when businessFlow is "All"', () => {
    const dummyResponse: SubscriberErrorsKeys[] = mockTransactionKeyResp;
    const request: SubscriberErrorsRequest = {
      startDateTime: '2025-01-10 21:56:55.000055',
      endDateTime: '2025-01-10 22:56:55.000055',
      businessFlow: 'All'
    };


    service
      .getSubscriberErrorsTransanctionIds('prv', request)
      .subscribe((response) => {
        expect(response).toEqual(dummyResponse);
      });

    const req = httpMock.expectOne(
      `${service.dashboardApiBaseUrl}/prv/keys?startDateTime=2025-01-10%2021:56:55.000055&endDateTime=2025-01-10%2022:56:55.000055`
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.has('businessFlow')).toBeFalse();
    req.flush(dummyResponse);
  });

  describe('Widget Builder Methods', () => {
    describe('buildSummaryWidgets', () => {
      it('should create summary widgets with default values when data is missing', () => {
        const summaryData = {} as ErrorsSummary;
        const previousSummary = {} as ErrorsSummary;
        const mockGetLabel = jasmine
          .createSpy('getLabel')
          .and.callFake((key: string, fallback?: string) => fallback || key);

        const result = service.buildSummaryWidgets(summaryData, previousSummary, mockGetLabel);

        expect(result.title).toBe('Summary');
        expect(result.widgetGroupType).toBe(WidgetType.Card);
        expect(result.widgets).toHaveSize(4);
        expect(result.widgets[0].title).toBe('Received from Subscriber');
        expect(result.widgets[0].data).toBe(0);
        expect(result.widgets[0].subText).toBe(0);
      });

      it('should create summary widgets with provided data', () => {
        const summaryData: ErrorsSummary = {
          received: 100,
          forwarded: 85,
          invalid: 15,
          processingRate: 85.5,
        };
        const previousSummary: ErrorsSummary = {
          received: 90,
          forwarded: 80,
          invalid: 10,
          processingRate: 88.9,
        };
        const mockGetLabel = jasmine
          .createSpy('getLabel')
          .and.callFake((key: string, fallback?: string) => fallback || key);

        const result = service.buildSummaryWidgets(summaryData, previousSummary, mockGetLabel);

        expect(result.widgets[0].data).toBe(100);
        expect(result.widgets[0].subText).toBe(90);
        expect(result.widgets[1].data).toBe(85);
        expect(result.widgets[1].subText).toBe(80);
        expect(result.widgets[2].data).toBe(15);
        expect(result.widgets[2].subText).toBe(10);
        expect(result.widgets[3].data).toBe('85.50');
        expect(result.widgets[3].subText).toBe(88.9);
      });

      it('should handle null processing rates', () => {
        const summaryData: ErrorsSummary = {
          received: 100,
          forwarded: 85,
          invalid: 15,
          processingRate: null as any,
        };
        const mockGetLabel = jasmine
          .createSpy('getLabel')
          .and.callFake((key: string, fallback?: string) => fallback || key);

        const result = service.buildSummaryWidgets(summaryData, {} as ErrorsSummary, mockGetLabel);

        expect(result.widgets[3].data).toBe('0');
        expect(result.widgets[3].subText).toBe(0);
      });

      it('should set correct widget types', () => {
        const summaryData: ErrorsSummary = {
          received: 100,
          forwarded: 85,
          invalid: 15,
          processingRate: 85.5,
        };
        const mockGetLabel = jasmine
          .createSpy('getLabel')
          .and.callFake((key: string, fallback?: string) => fallback || key);

        const result = service.buildSummaryWidgets(summaryData, {} as ErrorsSummary, mockGetLabel);

        expect(result.widgets[0].type).toBe(WidgetType.Card);
        expect(result.widgets[1].valueType).toBe(WidgetValueType.Text);
        expect(result.widgets[2].valueType).toBe(WidgetValueType.Text);
        expect(result.widgets[3].valueType).toBe(WidgetValueType.Percent);
      });
    });

    describe('buildErrorDetailsWidget', () => {
      it('should create error details table widget', () => {
        const errorData: SubscriberErrorsDetails[] = [
          {
            siTransactionKey: 'txn1',
            siErrorTransactionKey: 'err1',
            businessFlow: 'Flow1',
            createTs: '2024-01-01',
            subscriberSystem: 'SYS1',
            publisherSystem: 'PUB1',
            modTransactionKey: 'mod1',
            errorStatus: 'FAILED',
            errorTimestamp: '2024-01-01',
            errors: 'Error message',
            hostname: 'host1',
            application: 'app1',
            version: '1.0.0',
          },
        ];

        const result = service.buildErrorDetailsWidget(errorData, mockGetLabel);

        expect(result.title).toBe('Request Details');
        expect(result.type).toBe(WidgetType.Table);
        expect(result.valueType).toBe(WidgetValueType.Grid);
        expect(result.data).toBe(errorData);
      });

      it('should handle empty error data', () => {
        const result = service.buildErrorDetailsWidget([], mockGetLabel);

        expect(result.title).toBe('Request Details');
        expect(result.data).toEqual([]);
      });
    });

    describe('buildSummaryWidgets', () => {
      it('should create summary widgets using label function', () => {
        const summaryData: ErrorsSummary = {
          received: 100,
          forwarded: 85,
          invalid: 15,
          processingRate: 85.5,
        };
        const previousSummary: ErrorsSummary = {
          received: 90,
          forwarded: 80,
          invalid: 10,
          processingRate: 88.9,
        };
        const mockGetLabel = jasmine
          .createSpy('getLabel')
          .and.callFake((key: string, fallback?: string) => {
            const labels: Record<string, string> = {
              'summary:receivedFromSubscriber': 'Custom Received',
              'summary:forwardedToPublisher': 'Custom Forwarded',
              'summary:errorsNotForwarded': 'Custom Errors',
              'summary:processingRate': 'Custom Rate',
              'sections:summary': 'Custom Summary',
            };
            return labels[key] || fallback || key;
          });

        const result = service.buildSummaryWidgets(summaryData, previousSummary, mockGetLabel);

        expect(result.title).toBe('Custom Summary');
        expect(result.widgets[0].title).toBe('Custom Received');
        expect(result.widgets[1].title).toBe('Custom Forwarded');
        expect(result.widgets[2].title).toBe('Custom Errors');
        expect(result.widgets[3].title).toBe('Custom Rate');
        expect(mockGetLabel).toHaveBeenCalledTimes(5);
      });

      it('should use fallback values when labels are not found', () => {
        const summaryData: ErrorsSummary = {
          received: 100,
          forwarded: 85,
          invalid: 15,
          processingRate: 85.5,
        };
        const previousSummary: ErrorsSummary = {
          received: 90,
          forwarded: 80,
          invalid: 10,
          processingRate: 88.9,
        };
        const mockGetLabelFallback = jasmine
        .createSpy('getLabel')
        .and.callFake((key: string, fallback?: string) => fallback || key);
        const result = service.buildSummaryWidgets(summaryData, previousSummary, mockGetLabelFallback);

        expect(result.widgets[0].title).toBe('Received from Subscriber');
        expect(result.widgets[1].title).toBe('Forwarded to Publisher');
        expect(result.widgets[2].title).toBe('Errors Not Forwarded');
        expect(result.widgets[3].title).toBe('Processing Rate');
      });

      it('should handle widget keys correctly', () => {
        const summaryData: ErrorsSummary = {
          received: 100,
          forwarded: 85,
          invalid: 15,
          processingRate: 85.5,
        };
        const previousSummary: ErrorsSummary = {
          received: 90,
          forwarded: 80,
          invalid: 10,
          processingRate: 88.9,
        };
        const mockGetLabel = jasmine.createSpy('getLabel').and.returnValue('Test Label');

        const result = service.buildSummaryWidgets(summaryData, previousSummary, mockGetLabel);

        expect(result.widgets[1].valueType).toBe(WidgetValueType.Text);
        expect(result.widgets[2].valueType).toBe(WidgetValueType.Text);
        expect(result.widgets[3].valueType).toBe(WidgetValueType.Percent);
      });

      it('should handle missing previousSummary data', () => {
        const summaryData: ErrorsSummary = {
          received: 100,
          forwarded: 85,
          invalid: 15,
          processingRate: 85.5,
        };
        const previousSummary = {} as ErrorsSummary;
        const mockGetLabel = jasmine.createSpy('getLabel').and.returnValue('Test Label');

        const result = service.buildSummaryWidgets(summaryData, previousSummary, mockGetLabel);

        expect(result.widgets[0].subText).toBe(0);
        expect(result.widgets[1].subText).toBe(0);
        expect(result.widgets[2].subText).toBe(0);
        expect(result.widgets[3].subText).toBe(0);
      });

      it('should format processing rate correctly', () => {
        const summaryData: ErrorsSummary = {
          received: 100,
          forwarded: 85,
          invalid: 15,
          processingRate: 85.123456,
        };
        const previousSummary: ErrorsSummary = {
          received: 90,
          forwarded: 80,
          invalid: 10,
          processingRate: 88.987654,
        };
        const mockGetLabel = jasmine.createSpy('getLabel').and.returnValue('Test Label');

        const result = service.buildSummaryWidgets(summaryData, previousSummary, mockGetLabel);

        expect(result.widgets[3].data).toBe('85.12'); // Formatted to 2 decimal places
        expect(result.widgets[3].subText).toBe(88.99); // Formatted to 2 decimal places
      });
    });
  });
});
