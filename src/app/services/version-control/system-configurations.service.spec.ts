import { provideHttpClient, withInterceptorsFromDi, HttpErrorResponse } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  VersionControlRequest,
  VERSION_CONTROL_CONSTANTS,
  EMPTY_DETAILS_RESPONSE,
  VersionControlMasterResponse,
  MasterDataTree,
  EMPTY_CATEGORY_RESPONSE,
  MasterDataRow,
  VersionInfo,
} from '@models/version-control/version-control.model';
import { HttpBaseService } from '@services/http-base.service';
import { ToastrService } from 'ngx-toastr';
import { SystemConfigurationsService } from './system-configurations.service';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';
export const mockVersionControlResponse = {
  Message: 'Data fetched successfully',
  TotalCount: 19,
  Data: [
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '49',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.2.0.',
      Environment: 'dev',
      Details: 'cb30025b',
      ActivityTimeStamp: '2025-06-28 12:00',
      Text1: '"github_comment": "cb30025b"',
      Text2: '"release": "release 1.2.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '49',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.2.0.',
      Environment: 'demo',
      Details: 'cb30025b',
      ActivityTimeStamp: '2025-06-29 12:00',
      Text1: '"github_comment": "cb30025b"',
      Text2: '"release": "release 1.2.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '50',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.3.0.',
      Environment: 'dev',
      Details: 'dc40026c',
      ActivityTimeStamp: '2025-07-01 12:00',
      Text1: '"github_comment": "dc40026c"',
      Text2: '"release": "release 1.3.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '50',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.3.0.',
      Environment: 'demo',
      Details: 'dc40026c',
      ActivityTimeStamp: '2025-07-02 12:00',
      Text1: '"github_comment": "dc40026c"',
      Text2: '"release": "release 1.3.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '51',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.4.0.',
      Environment: 'dev',
      Details: 'ed50027d',
      ActivityTimeStamp: '2025-07-03 12:00',
      Text1: '"github_comment": "ed50027d"',
      Text2: '"release": "release 1.4.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
  ],
  PageIndex: 1,
  PageSize: 10,
};
const mockMasterResponse = [];

describe('SystemConfigurationsService', () => {
  let service: SystemConfigurationsService;
  let httpMock: HttpTestingController;
  let mockToastr: jasmine.SpyObj<ToastrService>;
  let mockHttpBaseService: jasmine.SpyObj<HttpBaseService>;
  let mockAuthService = {
    AccessToken: jasmine.createSpy('AccessToken'),
  };

  beforeEach(async () => {
    mockToastr = jasmine.createSpyObj('ToastrService', ['warning', 'error']);
    mockHttpBaseService = jasmine.createSpyObj('HttpBaseService', ['get']);

    await TestBed.configureTestingModule({
      providers: [
        SystemConfigurationsService,
        { provide: ToastrService, useValue: mockToastr },
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    service = TestBed.inject(SystemConfigurationsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getVersionDetails', () => {
    const mockRequest: VersionControlRequest = VersionControlRequest.createNew(
      '2024-01-01T00:00:00Z',
      '2024-01-31T23:59:59Z',
      'Test Category',
      'Test SubCategory'
    );

    it('should handle request with empty key/value parameters', () => {
      const requestWithEmptyParams = {
        ...mockRequest,
        key: '',
        value: '',
        subCategoryType: '',
      };

      service.getVersionDetails(requestWithEmptyParams as any).subscribe();

      const req = httpMock.expectOne(request => !request.params.has('key') && !request.params.has('value') && !request.params.has('subCategoryType'));
      req.flush(mockVersionControlResponse);
    });

    it('should handle request with whitespace-only parameters', () => {
      const requestWithWhitespace = {
        ...mockRequest,
        key: '   ',
        value: '   ',
        subCategoryType: '   ',
      };

      service.getVersionDetails(requestWithWhitespace as any).subscribe();

      const req = httpMock.expectOne(request => !request.params.has('key') && !request.params.has('value') && !request.params.has('subCategoryType'));
      req.flush(mockVersionControlResponse);
    });

    it('should trim whitespace from parameters', () => {
      const requestWithWhitespace = {
        ...mockRequest,
        key: '  testKey  ',
        value: '  testValue  ',
        subCategoryType: '  testType  ',
      };

      service.getVersionDetails(requestWithWhitespace as any).subscribe();

      const req = httpMock.expectOne(
        request =>
          request.params.get('key') === 'testKey' &&
          request.params.get('value') === 'testValue' &&
          request.params.get('subCategoryType') === 'testType'
      );
      req.flush(mockVersionControlResponse);
    });

    it('should handle HTTP error and return empty response', () => {
      spyOn(service, 'handleApiError');

      service.getVersionDetails(mockRequest).subscribe(response => {
        expect(response).toEqual(EMPTY_DETAILS_RESPONSE);
      });

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.DETAILS_ENDPOINT));
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(service.handleApiError).toHaveBeenCalled();
    });

    it('should map version info data in response', () => {
      spyOn(service, 'mapVersionInfo').and.returnValue(mockVersionControlResponse.Data as any);

      service.getVersionDetails(mockRequest).subscribe();

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.DETAILS_ENDPOINT));
      req.flush(mockVersionControlResponse);

      expect(service.mapVersionInfo).toHaveBeenCalledWith(mockVersionControlResponse.Data as any);
    });
  });

  describe('getMasterData', () => {
    const mockMasterResponse: VersionControlMasterResponse = {
      Data: [
        {
          Category: 'Category1',
          SubCategory: 'SubCat1',
          SubCategoryType: 'Type1',
        },
        {
          Category: 'Category1',
          SubCategory: 'SubCat1',
          SubCategoryType: 'Type2',
        },
      ],
      Message: 'Mock',
    };

    it('should fetch master data successfully', () => {
      const expectedTree: MasterDataTree[] = [
        {
          category: 'Category1',
          subCategories: [
            {
              subCategory: 'SubCat1',
              types: ['Type1', 'Type2'],
            },
          ],
        },
      ];

      spyOn(service, 'createMasterDataTree').and.returnValue(expectedTree);

      service.getMasterData().subscribe(response => {
        expect(response).toEqual(expectedTree);
      });

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.CATEGORY_ENDPOINT));
      expect(req.request.method).toBe('GET');
      req.flush(mockMasterResponse);

      expect(service.createMasterDataTree).toHaveBeenCalledWith(mockMasterResponse.Data);
    });

    it('should handle HTTP error and return empty category response', () => {
      spyOn(service, 'handleApiError');

      service.getMasterData().subscribe(response => {
        expect(response).toEqual(EMPTY_CATEGORY_RESPONSE);
      });

      const req = httpMock.expectOne(request => request.url.includes(VERSION_CONTROL_CONSTANTS.CATEGORY_ENDPOINT));
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(service.handleApiError).toHaveBeenCalled();
    });
  });

  describe('createMasterDataTree', () => {
    it('should create tree structure from flat master data rows', () => {
      const flatData: MasterDataRow[] = [
        { Category: 'Cat1', SubCategory: 'SubCat1', SubCategoryType: 'Type1' },
        { Category: 'Cat1', SubCategory: 'SubCat1', SubCategoryType: 'Type2' },
        { Category: 'Cat1', SubCategory: 'SubCat2', SubCategoryType: 'Type3' },
        { Category: 'Cat2', SubCategory: 'SubCat3', SubCategoryType: 'Type4' },
      ];

      const result = service.createMasterDataTree(flatData);

      expect(result).toHaveSize(2);
      expect(result[0].category).toBe('Cat1');
      expect(result[0].subCategories).toHaveSize(2);
      expect(result[0].subCategories[0].subCategory).toBe('SubCat1');
      expect(result[0].subCategories[0].types).toContain('Type1');
      expect(result[0].subCategories[0].types).toContain('Type2');
      expect(result[1].category).toBe('Cat2');
      expect(result[1].subCategories[0].types).toContain('Type4');
    });

    it('should handle empty array', () => {
      const result = service.createMasterDataTree([]);
      expect(result).toEqual([]);
    });

    it('should handle duplicate entries correctly', () => {
      const flatData: MasterDataRow[] = [
        { Category: 'Cat1', SubCategory: 'SubCat1', SubCategoryType: 'Type1' },
        { Category: 'Cat1', SubCategory: 'SubCat1', SubCategoryType: 'Type1' },
      ];

      const result = service.createMasterDataTree(flatData);

      expect(result).toHaveSize(1);
      expect(result[0].subCategories[0].types).toHaveSize(1);
      expect(result[0].subCategories[0].types).toContain('Type1');
    });

    it('should maintain unique types within subcategories', () => {
      const flatData: MasterDataRow[] = [
        { Category: 'Cat1', SubCategory: 'SubCat1', SubCategoryType: 'Type1' },
        { Category: 'Cat1', SubCategory: 'SubCat1', SubCategoryType: 'Type2' },
        { Category: 'Cat1', SubCategory: 'SubCat1', SubCategoryType: 'Type1' },
      ];

      const result = service.createMasterDataTree(flatData);

      expect(result[0].subCategories[0].types).toHaveSize(2);
      expect(result[0].subCategories[0].types).toContain('Type1');
      expect(result[0].subCategories[0].types).toContain('Type2');
    });
  });

  describe('getTableColumns', () => {
    it('should return correct table column configuration', () => {
      const columns = service.getTableColumns();

      expect(columns).toHaveSize(7);

      const expectedColumns = [
        { name: 'Category', columnDef: 'Category', filterKey: 'Category' },
        { name: 'Sub-Category', columnDef: 'SubCategory', filterKey: 'SubCategory' },
        { name: 'Sub-Category Type', columnDef: 'SubCategoryType', filterKey: 'SubCategoryType' },
        {
          name: 'Activity Timestamp',
          columnDef: 'ActivityTimeStamp',
          filterKey: 'ActivityTimeStamp',
        },
        { name: 'Created By', columnDef: 'CreatedBy', filterKey: 'CreatedBy' },
        { name: 'Version Change', columnDef: 'Version', filterKey: 'Version' },
        { name: '', columnDef: 'Actions', filterKey: 'Actions' },
      ];

      expectedColumns.forEach((expectedCol, index) => {
        expect(columns[index]).toEqual(expectedCol);
      });
    });

    it('should return consistent column structure on multiple calls', () => {
      const columns1 = service.getTableColumns();
      const columns2 = service.getTableColumns();

      expect(columns1).toEqual(columns2);
    });
  });

  describe('mapVersionInfo', () => {
    it('should map array of version info correctly', () => {
      const result = service.mapVersionInfo([mockVersionControlResponse.Data[0]] as any);

      expect(result).toHaveSize(1);
      expect(result[0]).toBeInstanceOf(VersionInfo);
    });

    it('should handle empty array', () => {
      const result = service.mapVersionInfo([]);
      expect(result).toEqual([]);
    });

    it('should handle non-array input', () => {
      const result = service.mapVersionInfo(null as any);
      expect(result).toEqual([]);
    });

    it('should handle undefined input', () => {
      const result = service.mapVersionInfo(undefined as any);
      expect(result).toEqual([]);
    });

    it('should create VersionInfo instances for each item', () => {
      const result = service.mapVersionInfo(mockVersionControlResponse.Data as any);

      expect(result).toHaveSize(5);
      result.forEach(item => {
        expect(item).toBeInstanceOf(VersionInfo);
      });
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
