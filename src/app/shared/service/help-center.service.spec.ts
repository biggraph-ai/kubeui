import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HelpCenterService } from './help-center.service';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'; // Adjust the import path as necessary

describe('HelpCenterService', () => {
  let service: HelpCenterService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
    imports: [],
    providers: [HelpCenterService, provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()]
});

    service = TestBed.inject(HelpCenterService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getHelpContent', () => {
    it('should fetch help content from cache if already requested', () => {
      const mockResponse = { content: 'Help content' };
      const code = 'main_dashboard';

      // First request to cache the response
      service.getHelpContent(code).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

      const req = httpMock.expectOne('/assets/support/manifest/main_dashboard.json');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      // Second request should be served from cache
      service.getHelpContent(code).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

      httpMock.expectNone('/assets/support/manifest/main_dashboard.json');
    });

    it('should fetch help content if not in cache', () => {
      const mockResponse = { content: 'Help content' };
      const code = 'mft_dashboard';

      service.getHelpContent(code).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

      const req = httpMock.expectOne('/assets/support/manifest/mft_dashboard.json');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('getDashboardConfiguration', () => {
    it('should return dashboard configuration as observable', () => {
      const mockConfig = { someConfig: 'value' };

      service.initDashboardConfig(); // Initialize with an empty observable

      const req = httpMock.expectOne('/assets/support/dashboard_configuration.json');
      expect(req.request.method).toBe('GET');
      req.flush(mockConfig);

      // After fetching, the observable should emit the configuration
      service.getDashboardConfiguration().subscribe((data) => {
        expect(data).toEqual(mockConfig);
      });
    });
  });

  describe('initDashboardConfig', () => {
    it('should fetch and update dashboard configuration', () => {
      const mockConfig = { someConfig: 'value' };

      service.initDashboardConfig();

      const req = httpMock.expectOne('/assets/support/dashboard_configuration.json');
      expect(req.request.method).toBe('GET');
      req.flush(mockConfig);

      // Ensure the configuration is emitted correctly
      service.getDashboardConfiguration().subscribe((data) => {
        expect(data).toEqual(mockConfig);
      });
    });
  });

  describe('clearCache', () => {
    it('should clear cached help content', () => {
      const code = 'product_configuration';
      const mockResponse = { content: 'Help content' };

      // First request to cache the response
      service.getHelpContent(code).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

      const req = httpMock.expectOne('/assets/support/manifest/product_configuration.json');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      // Clear cache
      service.clearCache();

      // Request again after clearing cache
      service.getHelpContent(code).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

      // Expect a new HTTP request after cache is cleared
      const newReq = httpMock.expectOne('/assets/support/manifest/product_configuration.json');
      expect(newReq.request.method).toBe('GET');
      newReq.flush(mockResponse);
    });
  });
});
