import { HttpErrorResponse, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ToastrService } from 'ngx-toastr';

import { ProductConfigurationsService } from './product-configurations.service';
import {
  ProductConfigurationRequest,
  VERSION_CONTROL_CONSTANTS,
  ProductConfigDetailsResponse,
  EMPTY_CONFIG_VERSIONS_RESPONSE,
  ProductConfigFiltersResponse,
  EMPTY_CONFIG_OPTIONS_RESPONSE,
} from '@models/version-control/version-control.model';
import { HttpBaseService } from '@services/http-base.service';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';

describe('ProductConfigurationsService', () => {
  let service: ProductConfigurationsService;
  let httpMock: HttpTestingController;
  let mockToastr: jasmine.SpyObj<ToastrService>;
  let mockHttpBaseService: jasmine.SpyObj<HttpBaseService>;
  let mockAuthService = {
    AccessToken: jasmine.createSpy('AccessToken'),
  };
  beforeEach(() => {
    mockToastr = jasmine.createSpyObj('ToastrService', ['warning', 'error']);
    mockHttpBaseService = jasmine.createSpyObj('HttpBaseService', ['get']);

    TestBed.configureTestingModule({
      providers: [
        ProductConfigurationsService,
        { provide: ToastrService, useValue: mockToastr },
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(ProductConfigurationsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getVersionDetails', () => {
    const mockRequest: ProductConfigurationRequest = {
      startDate: '2024-01-01T00:00:00Z',
      endDate: '2024-01-31T23:59:59Z',
      pageIndex: 0,
      pageSize: 10,
      module: 'PRV',
      businessFlow: 'InquireProvider',
      configKey: 'FilterFile',
    } as any;

    const mockResponse: ProductConfigDetailsResponse = {
      Message: 'Success',
      Data: [],
      TotalCount: 0,
      PageIndex: 0,
      PageSize: 10,
    };

    it('should call the correct endpoint with the provided parameters', () => {
      service.getVersionDetails(mockRequest).subscribe();

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.PRODUCT_CONFIG_DETAILS_ENDPOINT));
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should include key and value parameters if they are provided', () => {
      const requestWithKeyAndValue: ProductConfigurationRequest = {
        ...mockRequest,
        key: 'testKey',
        value: 'testValue',
      } as any;

      service.getVersionDetails(requestWithKeyAndValue).subscribe();

      const req = httpMock.expectOne(
        request =>
          request.url.includes(VERSION_CONTROL_CONSTANTS.PRODUCT_CONFIG_DETAILS_ENDPOINT) &&
          request.params.has('key') &&
          request.params.get('key') === 'testKey' &&
          request.params.has('value') &&
          request.params.get('value') === 'testValue'
      );
      req.flush(mockResponse);
    });

    it('should handle request with empty key/value parameters', () => {
      const requestWithEmptyParams = {
        ...mockRequest,
        key: '',
        value: '',
      };

      service.getVersionDetails(requestWithEmptyParams as any).subscribe();

      const req = httpMock.expectOne(request => !request.params.has('key') && !request.params.has('value'));
      req.flush(mockResponse);
    });

    it('should handle request with whitespace-only parameters', () => {
      const requestWithWhitespace = {
        ...mockRequest,
        key: '   ',
        value: '   ',
      };

      service.getVersionDetails(requestWithWhitespace as any).subscribe();

      const req = httpMock.expectOne(request => !request.params.has('key') && !request.params.has('value'));
      req.flush(mockResponse);
    });

    it('should trim whitespace from parameters', () => {
      const requestWithWhitespace = {
        ...mockRequest,
        key: '  testKey  ',
        value: '  testValue  ',
      };

      service.getVersionDetails(requestWithWhitespace as any).subscribe();

      const req = httpMock.expectOne(request => request.params.get('key') === 'testKey' && request.params.get('value') === 'testValue');
      req.flush(mockResponse);
    });

    it('should return the mapped response with page information', () => {
      const mockResponseData: ProductConfigDetailsResponse = {
        Message: 'Success',
        Data: [],
        TotalCount: 5,
        PageIndex: 0,
        PageSize: 10,
      };

      service.getVersionDetails(mockRequest).subscribe(response => {
        expect(response.PageIndex).toEqual(mockRequest.offset);
        expect(response.PageSize).toEqual(mockRequest.limit);
      });

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.PRODUCT_CONFIG_DETAILS_ENDPOINT));
      req.flush(mockResponseData);
    });

    it('should handle HTTP error and return empty response', () => {
      spyOn(service, 'handleApiError');

      service.getVersionDetails(mockRequest).subscribe(response => {
        expect(response).toEqual(EMPTY_CONFIG_VERSIONS_RESPONSE);
      });

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.PRODUCT_CONFIG_DETAILS_ENDPOINT));
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(service.handleApiError).toHaveBeenCalled();
    });
  });

  describe('getFilterOptions', () => {
    const mockResponse: ProductConfigFiltersResponse = {
      Message: 'Success',
      Data: {
        BusinessFlows: {
          PRV: ['InquireProvider', 'UpdateProvider'],
        },
        Modules: ['PRV'],
        ConfigKeys: ['FilterFile', 'ConfigFile'],
      },
    };

    it('should call the correct endpoint', () => {
      service.getFilterOptions().subscribe();

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.PRODUCT_CONFIG_OPTIONS_ENDPOINT));
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should return the mapped filter options', () => {
      service.getFilterOptions().subscribe(options => {
        expect(options).toEqual(mockResponse.Data);
      });

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.PRODUCT_CONFIG_OPTIONS_ENDPOINT));
      req.flush(mockResponse);
    });

    it('should handle HTTP error and return empty filter options', () => {
      spyOn(service, 'handleApiError');

      service.getFilterOptions().subscribe(options => {
        expect(options).toEqual(EMPTY_CONFIG_OPTIONS_RESPONSE.Data);
      });

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.PRODUCT_CONFIG_OPTIONS_ENDPOINT));
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(service.handleApiError).toHaveBeenCalled();
    });
  });

  describe('getTableColumns', () => {
    it('should return correct table column configuration', () => {
      const columns = service.getTableColumns();

      expect(columns).toHaveSize(6);

      // Check the structure and keys of each column
      expect(columns[0]).toEqual(jasmine.objectContaining({
        name: 'Activity Timestamp',
        columnDef: 'CreateTs',
        cellRenderer: jasmine.any(Function)
      }));
      expect(columns[1]).toEqual(jasmine.objectContaining({
        name: 'Version',
        columnDef: 'Version'
      }));
      expect(columns[2]).toEqual(jasmine.objectContaining({
        name: 'Config Additional Key',
        columnDef: 'ConfigAddKey'
      }));
      expect(columns[3]).toEqual(jasmine.objectContaining({
        name: 'TransactionKey',
        columnDef: 'ConfigTxnKey'
      }));
      expect(columns[4]).toEqual(jasmine.objectContaining({
        name: 'UserId',
        columnDef: 'UserId',
        filterKey: 'UserId'
      }));
      expect(columns[5]).toEqual(jasmine.objectContaining({
        name: 'Payload',
        columnDef: 'ConfigPayload'
      }));

    });
  });

  describe('handleApiError', () => {
    it('should show warning toast for 400 error with message', () => {
      const error: HttpErrorResponse = {
        status: 400,
        error: { Message: 'Bad request message' },
      } as HttpErrorResponse;

      service.handleApiError(error);

      expect(mockToastr.warning).toHaveBeenCalledWith('Bad request message', 'Invalid Request');
      expect(mockToastr.error).not.toHaveBeenCalled();
    });

    it('should show error toast for 500 error with message', () => {
      const error: HttpErrorResponse = {
        status: 500,
        error: { Message: 'Internal server error message' },
      } as HttpErrorResponse;

      service.handleApiError(error);

      expect(mockToastr.error).toHaveBeenCalledWith('Internal server error message', 'Server Error');
      expect(mockToastr.warning).not.toHaveBeenCalled();
    });

    it('should show generic error toast for other status codes', () => {
      const error: HttpErrorResponse = {
        status: 404,
        error: { Message: 'Not found' },
      } as HttpErrorResponse;

      service.handleApiError(error);

      expect(mockToastr.error).toHaveBeenCalledWith('Failed to fetch dashboard data.', 'Error');
      expect(mockToastr.warning).not.toHaveBeenCalled();
    });

    it('should show generic error toast when error has no message', () => {
      const error: HttpErrorResponse = {
        status: 400,
        error: {},
      } as HttpErrorResponse;

      service.handleApiError(error);

      expect(mockToastr.error).toHaveBeenCalledWith('Failed to fetch dashboard data.', 'Error');
      expect(mockToastr.warning).not.toHaveBeenCalled();
    });

    it('should show generic error toast for null error', () => {
      service.handleApiError(null as any);

      expect(mockToastr.error).toHaveBeenCalledWith('Failed to fetch dashboard data.', 'Error');
    });

    it('should show generic error toast for undefined error', () => {
      service.handleApiError(undefined as any);

      expect(mockToastr.error).toHaveBeenCalledWith('Failed to fetch dashboard data.', 'Error');
    });

    it('should handle 400 error without error.Message property', () => {
      const error: HttpErrorResponse = {
        status: 400,
        error: { SomeOtherProperty: 'value' },
      } as HttpErrorResponse;

      service.handleApiError(error);

      expect(mockToastr.error).toHaveBeenCalledWith('Failed to fetch dashboard data.', 'Error');
      expect(mockToastr.warning).not.toHaveBeenCalled();
    });

    it('should handle 500 error without error.Message property', () => {
      const error: HttpErrorResponse = {
        status: 500,
        error: { SomeOtherProperty: 'value' },
      } as HttpErrorResponse;

      service.handleApiError(error);

      expect(mockToastr.error).toHaveBeenCalledWith('Failed to fetch dashboard data.', 'Error');
    });
  });
});
