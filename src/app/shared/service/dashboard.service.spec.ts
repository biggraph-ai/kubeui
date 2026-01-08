import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DashboardService } from './dashboard.service';
import { HttpErrorResponse, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { AuthService } from './auth.service';
import { AUTH_SERVICE } from './auth-service.token';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(() => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['getAccessToken']);

    TestBed.configureTestingModule({
    imports: [],
    providers: [
        DashboardService,
        { provide: AUTH_SERVICE, useValue: authServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting()
    ]
});

    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AUTH_SERVICE) as jasmine.SpyObj<AuthService>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get logging inquiry data', () => {
    const mockData = {
      /* mocked data */
    };

    service.getLoggingInquiry().subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne('../../../assets/mocks/errorLogMocks.json');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get logging inquiry data', () => {
    const mockData = {
      /* mocked data */
    };

    service.getLoggingInquiry().subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne('../../../assets/mocks/errorLogMocks.json');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get logging create data', () => {
    const mockData = {
      /* mocked data */
    };

    service.getLoggingCreate().subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne('../../../assets/mocks/errorLogCreate.json');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get logging update data', () => {
    const mockData = {
      /* mocked data */
    };

    service.getLoggingUpdate().subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne('../../../assets/mocks/errorLogUpdate.json');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get error mocks inquire data', () => {
    const mockData = {
      /* mocked data */
    };

    service.getErrorMocksInquire().subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne('../../../assets/mocks/errorMocks.json');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get error mocks create data', () => {
    const mockData = {
      /* mocked data */
    };

    service.getErrorMocksCreate().subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne(
      '../../../assets/mocks/errorMocksCreate.json'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get error mocks update data', () => {
    const mockData = {
      /* mocked data */
    };

    service.getErrorMocksUpdate().subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne(
      '../../../assets/mocks/errorMocksUpdate.json'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get demographics data', () => {
    const mockData = {
      /* mocked data */
    };
    const id = '123';

    service.getDemographics(id).subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const url =
      '/api/v1/si/provider/inquireProvider?NationalProviderIdentifier&ServiceLocationID&TaxId&ProviderBusinessName&FirstName&LastName&LocationStatusCode&InputOffset=1&InputLimit=1&SITransactionKey&BusinessFlow=InquireProvider&StateCode=NJ&PublisherSystem=PRV&RequestorSystem=PRV&ModuleTransactionId=SIUI&AdditionalModuleTransactionId&RequestTimestamp=2018-04-25T14:05:15.953Z';
    const req = httpMock.expectOne(
      `${service.providerUrl}${url}&ProviderId=${id}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should check getDemographics for error case', () => {
    let errorResponse: any;
    const statusData = 'Invalid request';
    service.getDemographics('status').subscribe(
      () => {},
      (err) => {
        errorResponse = JSON.stringify(err);
      }
    );
    const req = httpMock.expectOne((theReq) => {
      return (
        theReq.method === 'GET' &&
        theReq.url.includes(`/api/v1/si/provider/inquireProvider`)
      );
    });
    req.flush(statusData, { status: 400, statusText: 'Bad Request' });
    expect(errorResponse).toEqual(
      '{"headers":{"headers":{},"normalizedNames":{},"lazyUpdate":null},"status":400,"statusText":"Bad Request","url":"https://si-provider-nj-svc-si-dev.apps.oscluster01.devtest.platformgainwell.com/api/v1/si/provider/inquireProvider?NationalProviderIdentifier&ServiceLocationID&TaxId&ProviderBusinessName&FirstName&LastName&LocationStatusCode&InputOffset=1&InputLimit=1&SITransactionKey&BusinessFlow=InquireProvider&StateCode=NJ&PublisherSystem=PRV&RequestorSystem=PRV&ModuleTransactionId=SIUI&AdditionalModuleTransactionId&RequestTimestamp=2018-04-25T14:05:15.953Z&ProviderId=status","ok":false,"name":"HttpErrorResponse","message":"Http failure response for https://si-provider-nj-svc-si-dev.apps.oscluster01.devtest.platformgainwell.com/api/v1/si/provider/inquireProvider?NationalProviderIdentifier&ServiceLocationID&TaxId&ProviderBusinessName&FirstName&LastName&LocationStatusCode&InputOffset=1&InputLimit=1&SITransactionKey&BusinessFlow=InquireProvider&StateCode=NJ&PublisherSystem=PRV&RequestorSystem=PRV&ModuleTransactionId=SIUI&AdditionalModuleTransactionId&RequestTimestamp=2018-04-25T14:05:15.953Z&ProviderId=status: 400 Bad Request","error":"Invalid request"}'
    );
  });

  it('should set page info', () => {
    const mockPageDetails = {
      /* mocked page details */
    };

    service.setPageInfo(mockPageDetails);

    service.pageDetails$.subscribe((pageDetails) => {
      expect(pageDetails).toEqual(mockPageDetails);
    });
  });

  it('should get settings', () => {
    const mockId = '123';
    const mockLabel = 'test';
    const mockConfig = 'mockConfig';
    const mockData = {
      /* mocked data */
    };

    service.getSettings(mockId, mockLabel, mockConfig).subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const url = `${service.configUrl}/api/v1/si/config/${mockConfig}?module=${mockId}&businessFlow=${mockLabel}`;
    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get environment', () => {
    const mockUrl = 'http://localhost:4200/test';

    const environment = service.getEnvironment(mockUrl);
    expect(environment).toEqual('test');
  });

  it('should set settings for filter list', () => {
    const mockModule = 'testModule';
    const mockFlow = 'testFlow';
    const mockSettings = {
      /* mocked settings */
    };
    const mockId = 'other';
    const mockData = {
      /* mocked data */
    };

    service
      .setSettings(mockModule, mockFlow, mockSettings, mockId)
      .subscribe((data) => {
        expect(data).toEqual(mockData);
      });

    const expectedConfig = 'filterList';

    const url = `${service.configUrl}/api/v1/si/config/${expectedConfig}?module=${mockModule}&businessFlow=${mockFlow}`;
    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(mockSettings);
    req.flush(mockData);
  });

  it('should set settings for log field list', () => {
    const mockModule = 'testModule';
    const mockFlow = 'testFlow';
    const mockSettings = {
      /* mocked settings */
    };
    const mockId = 'log';
    const mockData = {
      /* mocked data */
    };

    service
      .setSettings(mockModule, mockFlow, mockSettings, mockId)
      .subscribe((data) => {
        expect(data).toEqual(mockData);
      });

    const expectedConfig = 'logFieldList';

    const url = `${service.configUrl}/api/v1/si/config/${expectedConfig}?module=${mockModule}&businessFlow=${mockFlow}`;
    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(mockSettings);
    req.flush(mockData);
  });

  it('should set settings for error code list', () => {
    const mockModule = 'testModule';
    const mockFlow = 'testFlow';
    const mockSettings = {
      /* mocked settings */
    };
    const mockId = 'er';
    const mockData = {
      /* mocked data */
    };

    service
      .setSettings(mockModule, mockFlow, mockSettings, mockId)
      .subscribe((data) => {
        expect(data).toEqual(mockData);
      });

    const expectedConfig = 'errorCodeList';

    const url = `${service.configUrl}/api/v1/si/config/${expectedConfig}?module=${mockModule}&businessFlow=${mockFlow}`;
    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(mockSettings);
    req.flush(mockData);
  });

  it('should get error mocks inquire data', () => {
    const mockData = {
      /* mocked data */
    };

    service.getData().subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne('../../../assets/mocks/mock.json');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should get summary dashboard urls', () => {
    const mockData ={
      dev: {
        provider: [
          'https://app.datadoghq.com/graph/embed?token=c88757523c94a2b6d025a789bf9b02fcd49fefea2ddadb3a23505265698650cf',
          'https://app.datadoghq.com/graph/embed?token=fcdc57a7aecb81e6f7cd809ddd1aacb73ece0b195ed9b2ff0caf8f24cd8b7308',
          'https://app.datadoghq.com/graph/embed?token=7f9efd9cb44c3f6022b05f5e3e3b121305f9f526aae51cc181252440337a19db',
          'https://app.datadoghq.com/graph/embed?token=acf69530ed45c0675f06b15e7f5a8624ea9f053db47b200688789a3fe57db8de',
        ],

        mft: [
          'https://app.datadoghq.com/graph/embed?token=a6b011804581f6145cd7605d2cc522114bef59f4294060aa1a82664a0260c714',
          'https://app.datadoghq.com/graph/embed?token=2282118540d82c1d07fa0497e1e6b31feacd59a73b8240557d4fd198a31e48a0',
          'https://app.datadoghq.com/graph/embed?token=7ff8c69f204751551093e6aa7bc55d0fd94b8331463cae81562219ba824568e4',
          'https://app.datadoghq.com/graph/embed?token=025a8bfc2a95b2c7095f7c6d691c8a307766652e0bc83ecfafaeda19cb30c2ea',
        ],

        member: [
          'https://app.datadoghq.com/graph/embed?token=868d8cfd35e9876aee3c1af0754d432140dfc322c22e55112363f21b9a5af54e',
          'https://app.datadoghq.com/graph/embed?token=d0c6d5be9cbff8ab589698ca2fd1c609ace9097a49db7dc02e2ff56b205cfd55',
          'https://app.datadoghq.com/graph/embed?token=c15d21ed939b100899fa8f95dd2930d59f3ffdcb60620abc3d9580d9307412a3',
          'https://app.datadoghq.com/graph/embed?token=eb7e952c03d36dfa23169dc2d4f85affd2fe54839cecd9ab2db0414f1482baa0',
        ],

        subscriber: [
          'https://app.datadoghq.com/graph/embed?token=7b6bac18fee430d1d852ee7a284a3bac84742ed47547904682ce8483d2c4a73f',
          'https://app.datadoghq.com/graph/embed?token=3e1ec5a87c2b4cf5c3865a1419cafe5d4a12491e3593f485b8087d2d1dfad111',
          'https://app.datadoghq.com/graph/embed?token=11534b9744c6a0eded0e38762534b8e418a75515c51f095e73aa2b4f7f47100d',
          'https://app.datadoghq.com/graph/embed?token=2ef4a61cb5f79573141d3408157df9c85a3352b1c91e72bd6a4b7cd57a67fad7',
        ],
      },
      demo: {
        provider: [
          'https://app.datadoghq.com/graph/embed?token=3ebd0abbed9031c1bf3793edc3fb3b03c42545d831fd072b21f981e9728ce4ff',
          'https://app.datadoghq.com/graph/embed?token=75e7d1637ec3441ff07435b556353cf30c472537743f516d6ba59d57e01efc06',
          'https://app.datadoghq.com/graph/embed?token=9b61638ca3b4b65d347d6a342383058157cd5b5680902a292a5f53db950a8381',
          'https://app.datadoghq.com/graph/embed?token=78a9267b5c101136b27da51ee81effff3d6293ad3efb1df78fedc7fc881ab14d',
        ],

        mft: [
          'https://app.datadoghq.com/graph/embed?token=a6b011804581f6145cd7605d2cc522114bef59f4294060aa1a82664a0260c714',
          'https://app.datadoghq.com/graph/embed?token=2282118540d82c1d07fa0497e1e6b31feacd59a73b8240557d4fd198a31e48a0',
          'https://app.datadoghq.com/graph/embed?token=7ff8c69f204751551093e6aa7bc55d0fd94b8331463cae81562219ba824568e4',
          'https://app.datadoghq.com/graph/embed?token=025a8bfc2a95b2c7095f7c6d691c8a307766652e0bc83ecfafaeda19cb30c2ea',
        ],

        member: [
          'https://app.datadoghq.com/graph/embed?token=6b63fceaefb37175d2b65cad0d38434190c5b329d2ff69b7e050eeac88b0e428',
          'https://app.datadoghq.com/graph/embed?token=16adac8b0cd188805df27c977c7bb5751798a0f566f2f772ddea1cdc6842f1db',
          'https://app.datadoghq.com/graph/embed?token=42f6e323751d872cc90e4ec449366b5ae2b8e824cfc666dd35f09a0715a24ae2',
          'https://app.datadoghq.com/graph/embed?token=3b59b4eb4e3a2425bf35569781f24a531fc6e4793a635912431a0ac3677d877a',
        ],

        subscriber: [
          'https://app.datadoghq.com/graph/embed?token=7b6bac18fee430d1d852ee7a284a3bac84742ed47547904682ce8483d2c4a73f',
          'https://app.datadoghq.com/graph/embed?token=3e1ec5a87c2b4cf5c3865a1419cafe5d4a12491e3593f485b8087d2d1dfad111',
          'https://app.datadoghq.com/graph/embed?token=11534b9744c6a0eded0e38762534b8e418a75515c51f095e73aa2b4f7f47100d',
          'https://app.datadoghq.com/graph/embed?token=2ef4a61cb5f79573141d3408157df9c85a3352b1c91e72bd6a4b7cd57a67fad7',
        ],
      },
    }

    service.getSummaryUrls().subscribe((data) => {
      expect(data).toEqual(mockData);
    });

    const url = `assets/config/summary_url_config.json`;
    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });
});
