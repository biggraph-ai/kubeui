import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MftDashboardService } from './mft-dashboard.service';
import {
  MftRequest,
  MftSummaryResponse,
  MftDataResponse,
  ModuleRoleMap,
  EMPTY_MFT_SUMMARY_RESPONSE,
  EMPTY_MFT_DATA_RESPONSE,
} from 'src/app/models/application-metrics/mft.model';
import { environment } from 'src/environments/environment.prod';
import { AUTH_SERVICE } from 'src/app/shared/service/auth-service.token';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { RoleService } from '@shared/service/role.service';
import { ROLE_MODULE_MAP_PATH } from '@util/app.constants';
import { ToastrService } from 'ngx-toastr';

const mockReponseSummary = {
  siMFTSummary: {
    filesReceived: 421,
    successCount: 320,
    failureCount: 101,
    successRate: 100,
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

const mockResponseRaw: MftDataResponse = {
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
  ],
};

const dashboardServiceUrl = `${environment.envDashboardServiceUrl}/api/${environment.envServerVersionPrefix}/si/dashboard`;
describe('MftDashboardService', () => {
  let service: MftDashboardService;
  let httpMock: HttpTestingController;
  let mockAuthService = {
    AccessToken: jasmine.createSpy('AccessToken'),
  };
  let mockRoleService: jasmine.SpyObj<RoleService>;
  let toastrServiceSpy: jasmine.SpyObj<ToastrService>;
  const roleModuleMapUrl = ROLE_MODULE_MAP_PATH;

  beforeEach(() => {
    mockRoleService = jasmine.createSpyObj('RoleService', ['getRoles']);
    toastrServiceSpy = jasmine.createSpyObj('ToastrService', ['warning','error'])
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        MftDashboardService,
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        { provide: RoleService, useValue: mockRoleService },
        { provide: ToastrService, useValue: toastrServiceSpy },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    mockAuthService.AccessToken.and.returnValue('fake-token');
    mockRoleService.getRoles.and.returnValue([]);
    service = TestBed.inject(MftDashboardService);
    service.envServerVersion = 'v1'; // Ensure default to v1
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    expect(service).toBeTruthy();
  });

  it('should fetch MFT summary and widgets without modules', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    const mockResponse: MftSummaryResponse = mockReponseSummary;
    const mftRequest: MftRequest = {
      startDateTime: '2021-01-01T00:00:00Z',
      endDateTime: '2021-01-02T00:00:00Z',
      pageIndex: 1,
      pageSize: 10,
    };

    service.getMftSummaryAndWidgets(mftRequest).subscribe((response: any) => {
      expect(response).toEqual(mockResponse);
    });

    const summaryReq = httpMock.expectOne(
      `${dashboardServiceUrl}/mft/summary?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z`
    );
    expect(summaryReq.request.method).toBe('GET');
    summaryReq.flush(mockResponse);
  });

  it('should fetch MFT summary and widgets with modules', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    const mockResponse: MftSummaryResponse = mockReponseSummary;
    const mftRequest: MftRequest = {
      startDateTime: '2021-01-01T00:00:00Z',
      endDateTime: '2021-01-02T00:00:00Z',
      pageIndex: 1,
      pageSize: 10,
    };
    const modules = ['MEM', 'CLM'];

    service.getMftSummaryAndWidgets(mftRequest, modules).subscribe((response: any) => {
      expect(response).toEqual(mockResponse);
    });

    const summaryReq = httpMock.expectOne(
      `${dashboardServiceUrl}/mft/summary?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&modules=MEM,CLM`
    );
    expect(summaryReq.request.method).toBe('GET');
    summaryReq.flush(mockResponse);
  });

  it('should fetch MFT summary and widgets excluding All module', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    const mockResponse: MftSummaryResponse = mockReponseSummary;
    const mftRequest: MftRequest = {
      startDateTime: '2021-01-01T00:00:00Z',
      endDateTime: '2021-01-02T00:00:00Z',
      pageIndex: 1,
      pageSize: 10,
    };
    const modules = ['All', 'MEM', 'CLM'];

    service.getMftSummaryAndWidgets(mftRequest, modules).subscribe((response: any) => {
      expect(response).toEqual(mockResponse);
    });

    const summaryReq = httpMock.expectOne(
      `${dashboardServiceUrl}/mft/summary?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&modules=MEM,CLM`
    );
    expect(summaryReq.request.method).toBe('GET');
    summaryReq.flush(mockResponse);
  });

  it('should fetch MFT raw metrics without key/value and modules', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    const mockResponse: MftDataResponse = mockResponseRaw;
    const mftRequest: MftRequest = {
      startDateTime: '2021-01-01T00:00:00Z',
      endDateTime: '2021-01-02T00:00:00Z',
      pageSize: 10,
      pageIndex: 1,
    };

    service.getMftRawMetrics(mftRequest).subscribe((response: any) => {
      expect(response).toEqual(mockResponse);
    });

    const detailReq = httpMock.expectOne(
      `${dashboardServiceUrl}/mft/detail?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&pageSize=10&pageIndex=1`
    );
    expect(detailReq.request.method).toBe('GET');
    detailReq.flush(mockResponse);
  });

  it('should fetch MFT raw metrics with key/value', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    const mockResponse: MftDataResponse = mockResponseRaw;
    const mftRequest: MftRequest = {
      startDateTime: '2021-01-01T00:00:00Z',
      endDateTime: '2021-01-02T00:00:00Z',
      pageSize: 10,
      pageIndex: 1,
      key: 'testKey',
      value: 'testValue',
    };

    service.getMftRawMetrics(mftRequest).subscribe((response: any) => {
      expect(response).toEqual(mockResponse);
    });

    const detailReq = httpMock.expectOne(
      `${dashboardServiceUrl}/mft/detail?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&pageSize=10&pageIndex=1&key=testKey&value=testValue`
    );
    expect(detailReq.request.method).toBe('GET');
    detailReq.flush(mockResponse);
  });

  it('should fetch MFT raw metrics with modules', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    const mockResponse: MftDataResponse = mockResponseRaw;
    const mftRequest: MftRequest = {
      startDateTime: '2021-01-01T00:00:00Z',
      endDateTime: '2021-01-02T00:00:00Z',
      pageSize: 10,
      pageIndex: 1,
    };
    const modules = ['MEM', 'CLM'];

    service.getMftRawMetrics(mftRequest, modules).subscribe((response: any) => {
      expect(response).toEqual(mockResponse);
    });

    const detailReq = httpMock.expectOne(
      `${dashboardServiceUrl}/mft/detail?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&pageSize=10&pageIndex=1&modules=MEM,CLM`
    );
    expect(detailReq.request.method).toBe('GET');
    detailReq.flush(mockResponse);
  });

  it('should not include key/value when they are empty strings', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    const mftRequest: MftRequest = {
      startDateTime: '2021-01-01T00:00:00Z',
      endDateTime: '2021-01-02T00:00:00Z',
      pageSize: 10,
      pageIndex: 1,
      key: '   ',
      value: '',
    };

    service.getMftRawMetrics(mftRequest).subscribe();

    const detailReq = httpMock.expectOne(
      `${dashboardServiceUrl}/mft/detail?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&pageSize=10&pageIndex=1`
    );
    expect(detailReq.request.method).toBe('GET');
    detailReq.flush(mockResponseRaw);
  });

  it('should handle HTTP errors for summary', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    const mftRequest: MftRequest = {
      startDateTime: '2021-01-01T00:00:00Z',
      endDateTime: '2021-01-02T00:00:00Z',
      pageIndex: 1,
      pageSize: 10,
    };

    service.getMftSummaryAndWidgets(mftRequest).subscribe((res)=> {
      expect(res).toBe(EMPTY_MFT_SUMMARY_RESPONSE);
    });

    const summaryReq = httpMock.expectOne(
      `${dashboardServiceUrl}/mft/summary?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z`
    );
    summaryReq.flush('Something went wrong', { status: 500, statusText: 'Server Error' });
  });

  it('should handle HTTP errors for raw metrics', () => {
    const req = httpMock.expectOne(roleModuleMapUrl);
    req.flush({});

    const mftRequest: MftRequest = {
      startDateTime: '2021-01-01T00:00:00Z',
      endDateTime: '2021-01-02T00:00:00Z',
      pageIndex: 1,
      pageSize: 10,
    };

    service.getMftRawMetrics(mftRequest).subscribe((res)=> {
      expect(res).toBe(EMPTY_MFT_DATA_RESPONSE);
    });

    const detailReq = httpMock.expectOne(
      `${dashboardServiceUrl}/mft/detail?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&pageSize=10&pageIndex=1`
    );
    detailReq.flush('Raw metrics error', { status: 404, statusText: 'Not Found' });
  });

  describe('Role Module Map Signal', () => {
    it('should initialize with EMPTY_MODULE_ROLE_MAP and load role module map', () => {
      expect(service._roleModuleMap()).toEqual(MftDashboardService.EMPTY_MODULE_ROLE_MAP);

      const mockRoleModuleMap: ModuleRoleMap = {
        moduleAccess: {
          mem: ['gwt_int_si_appmetrics_batch_user'],
          clm: ['gwt_int_si_appmetrics_batch_user'],
          prv: ['gwt_int_si_appmetrics_batch_user'],
        },
        adminAccess: [],
      };

      const req = httpMock.expectOne(roleModuleMapUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockRoleModuleMap);

      expect(service._roleModuleMap()).toEqual(mockRoleModuleMap);
    });

    it('should handle error when loading role module map', () => {
      expect(service._roleModuleMap()).toEqual(MftDashboardService.EMPTY_MODULE_ROLE_MAP);

      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush('Error loading role map', { status: 500, statusText: 'Server Error' });

      expect(service._roleModuleMap()).toEqual(MftDashboardService.EMPTY_MODULE_ROLE_MAP);
    });
  });

  describe('Allowed Modules', () => {
    it('should return empty array when role module map is not loaded', () => {
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});

      mockRoleService.getRoles.and.returnValue(['gwt_int_si_appmetrics_batch_user']);

      expect(service.allowedModules()).toEqual([]);
      expect(service.getSiPermittedModules()).toEqual([]);
    });

    it('should return allowed modules when role module map is loaded for batch user role', () => {
      const mockRoleModuleMap: ModuleRoleMap = {
        moduleAccess: {
          mem: ['gwt_int_si_appmetrics_batch_user'],
          clm: ['gwt_int_si_appmetrics_batch_user'],
          prv: ['gwt_int_si_appmetrics_batch_user'],
        },
        adminAccess: [],
      };

      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush(mockRoleModuleMap);

      mockRoleService.getRoles.and.returnValue(['gwt_int_si_appmetrics_batch_user']);

      expect(service.allowedModules()).toEqual(['mem', 'clm', 'prv']);
      expect(service.getSiPermittedModules()).toEqual(['mem', 'clm', 'prv']);
    });

    it('should return allowed modules when role module map is loaded for gwt_internal role', () => {
      const mockRoleModuleMap: ModuleRoleMap = {
        moduleAccess: {
          mem: ['gwt_int_si_gwt_internal'],
          clm: ['gwt_int_si_gwt_internal'],
          prv: ['gwt_int_si_gwt_internal'],
        },
        adminAccess: [],
      };

      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush(mockRoleModuleMap);

      mockRoleService.getRoles.and.returnValue(['gwt_int_si_gwt_internal']);

      expect(service.allowedModules()).toEqual(['mem', 'clm', 'prv']);
      expect(service.getSiPermittedModules()).toEqual(['mem', 'clm', 'prv']);
    });

    it('should return allowed modules when role module map is loaded for batch-user-mem role', () => {
      const mockRoleModuleMap: ModuleRoleMap = {
        moduleAccess: {
          mem: ['gwt_int_si_appmetrics_batch_mem_user'],
          clm: ['gwt_int_si_appmetrics_batch_clm_user'],
          prv: ['gwt_int_si_appmetrics_batch_prv_user'],
        },
        adminAccess: [],
      };

      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush(mockRoleModuleMap);

      mockRoleService.getRoles.and.returnValue(['gwt_int_si_appmetrics_batch_mem_user']);

      expect(service.allowedModules()).toEqual(['mem']);
      expect(service.getSiPermittedModules()).toEqual(['mem']);
    });

    it('should return allowed modules when role module map is loaded for multiple batch-module-user roles', () => {
      const mockRoleModuleMap: ModuleRoleMap = {
        moduleAccess: {
          mem: ['gwt_int_si_appmetrics_batch_mem_user'],
          clm: ['gwt_int_si_appmetrics_batch_clm_user'],
          prv: ['gwt_int_si_appmetrics_batch_prv_user'],
        },
        adminAccess: [],
      };

      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush(mockRoleModuleMap);

      mockRoleService.getRoles.and.returnValue([
        'gwt_int_si_appmetrics_batch_mem_user',
        'gwt_int_si_appmetrics_batch_prv_user',
      ]);

      expect(service.allowedModules()).toEqual(['mem', 'prv']);
      expect(service.allowedModules()).not.toContain('clm');
      expect(service.getSiPermittedModules()).toEqual(['mem', 'prv']);
    });

    it('should return all modules when user has admin role', () => {
      const mockRoleModuleMap: ModuleRoleMap = {
        moduleAccess: {
          mem: ['gwt_int_si_appmetrics_batch_user'],
          clm: ['gwt_int_si_appmetrics_batch_user'],
          prv: ['gwt_int_si_appmetrics_batch_user'],
        },
        adminAccess: ['admin_role'],
      };

      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush(mockRoleModuleMap);

      mockRoleService.getRoles.and.returnValue(['admin_role']);

      expect(service.allowedModules()).toEqual(['mem', 'clm', 'prv']);
      expect(service.getSiPermittedModules()).toEqual(['mem', 'clm', 'prv']);
    });

    it('should return empty array when user has no matching roles', () => {
      const mockRoleModuleMap: ModuleRoleMap = {
        moduleAccess: {
          mem: ['ADMIN'],
          clm: ['SUPER_ADMIN'],
        },
        adminAccess: [],
      };

      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush(mockRoleModuleMap);

      mockRoleService.getRoles.and.returnValue(['USER']);

      expect(service.allowedModules()).toEqual([]);
      expect(service.getSiPermittedModules()).toEqual([]);
    });
  });

  describe('Utility Methods', () => {
    it('should return false when role module map is not loaded', () => {
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});
      expect(service.isRoleModuleMapLoaded()).toBe(false);
    });

    it('should return true when role module map is loaded', () => {
      const mockRoleModuleMap: ModuleRoleMap = {
        moduleAccess: {
          mem: ['gwt_int_si_appmetrics_batch_mem_user'],
        },
        adminAccess: [],
      };

      const newService = TestBed.inject(MftDashboardService);
      const newReq = httpMock.expectOne(roleModuleMapUrl);
      newReq.flush(mockRoleModuleMap);

      expect(newService.isRoleModuleMapLoaded()).toBe(true);
    });

    it('should correctly join module names excluding All', () => {
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});
      expect((service as any).getModuleParamValue(['mem', 'clm'])).toBe('mem,clm');
      expect((service as any).getModuleParamValue(['All', 'mem', 'clm'])).toBe('mem,clm');
      expect((service as any).getModuleParamValue([])).toBe('');
    });
  });

  describe('Error Handling', () => {
    it('should show warning toast for 400 status with apiMessage', () => {
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});

      const errorResponse = { status: 400, error: { Message: 'Invalid input' } };

      (service as any).handleMftAPIErrors(errorResponse);

      expect(service['_toastr'].warning).toHaveBeenCalledWith('Invalid input', 'Invalid Request');
    });

    it('should show error toast for 403 status without apiMessage', () => {
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});

      const errorResponse = { status: 403, error: {} };

      (service as any).handleMftAPIErrors(errorResponse);

      expect(service['_toastr'].error).toHaveBeenCalledWith(
        'You do not have permission to perform this action.',
        'Access Denied'
      );
    });

    it('should show error toast for 500 status with string error', () => {
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});

      const errorResponse = { status: 500, error: 'Server error' };

      (service as any).handleMftAPIErrors(errorResponse);

      expect(service['_toastr'].error).toHaveBeenCalledWith('Server error', 'Server Error');
    });

    it('should show generic error toast for unknown status', () => {
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});

      const errorResponse = { status: 0, error: {} };

      (service as any).handleMftAPIErrors(errorResponse);

      expect(service['_toastr'].error).toHaveBeenCalledWith(
        'Failed to fetch dashboard data.',
        'Error'
      );
    });
  });

  describe('v1 and v2 Endpoint Verifications', () => {
    beforeEach(()=> {
      service.envServerVersion  = 'v1';
    })
    it('should fetch MFT summary using v1 endpoint without access token', () => {
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});

      const mockResponse: MftSummaryResponse = mockReponseSummary;
      const mftRequest: MftRequest = {
        startDateTime: '2021-01-01T00:00:00Z',
        endDateTime: '2021-01-02T00:00:00Z',
        pageIndex: 1,
        pageSize: 10,
      };

      service.getMftSummaryAndWidgets(mftRequest).subscribe((response: any) => {
        expect(response).toEqual(mockResponse);
      });

      const summaryReq = httpMock.expectOne(
        `${dashboardServiceUrl}/mft/summary?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z`
      );
      expect(summaryReq.request.method).toBe('GET');
      expect(summaryReq.request.headers.has('Authorization')).toBe(false);
      summaryReq.flush(mockResponse);
    });

    it('should fetch MFT summary using v2 endpoint with modules and access token', () => {
      // Create a new service instance after changing environment to v2
      service.envServerVersion = 'v2';
      const v2Service = TestBed.inject(MftDashboardService);
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});

      const v2Url = `${environment.envDashboardServiceUrl}/api/${environment.envServerVersionPrefix}/si/dashboard`;
      const mockResponse: MftSummaryResponse = mockReponseSummary;
      const mftRequest: MftRequest = {
        startDateTime: '2021-01-01T00:00:00Z',
        endDateTime: '2021-01-02T00:00:00Z',
        pageIndex: 1,
        pageSize: 10,
      };
      const modules = ['MEM', 'CLM'];

      v2Service.getMftSummaryAndWidgets(mftRequest, modules).subscribe((response: any) => {
        expect(response).toEqual(mockResponse);
      });

      const summaryReq = httpMock.expectOne(
        `${v2Url}/mft/summary?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&modules=MEM,CLM`
      );
      expect(summaryReq.request.method).toBe('GET');
      expect(summaryReq.request.headers.get('Authorization')).toBeDefined();
      summaryReq.flush(mockResponse);
    });

    it('should fetch MFT raw metrics using v1 endpoint without access token', () => {
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});

      const mockResponse: MftDataResponse = mockResponseRaw;
      const mftRequest: MftRequest = {
        startDateTime: '2021-01-01T00:00:00Z',
        endDateTime: '2021-01-02T00:00:00Z',
        pageSize: 10,
        pageIndex: 1,
      };

      service.getMftRawMetrics(mftRequest).subscribe((response: any) => {
        expect(response).toEqual(mockResponse);
      });

      const detailReq = httpMock.expectOne(
        `${dashboardServiceUrl}/mft/detail?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&pageSize=10&pageIndex=1`
      );
      expect(detailReq.request.method).toBe('GET');
      expect(detailReq.request.headers.has('Authorization')).toBe(false);
      detailReq.flush(mockResponse);
    });

     it('should fetch MFT raw metrics using v2 endpoint with key/value and access token', () => {
      // Create a new service instance after changing environment to v2
      service.envServerVersion = 'v2';
      const v2Service = TestBed.inject(MftDashboardService);
      const req = httpMock.expectOne(roleModuleMapUrl);
      req.flush({});

      const v2Url = `${environment.envDashboardServiceUrl}/api/${environment.envServerVersionPrefix}/si/dashboard`;
      const mockResponse: MftDataResponse = mockResponseRaw;
      const mftRequest: MftRequest = {
        startDateTime: '2021-01-01T00:00:00Z',
        endDateTime: '2021-01-02T00:00:00Z',
        pageSize: 10,
        pageIndex: 1
      };

      v2Service.getMftRawMetrics(mftRequest).subscribe((response: any) => {
        expect(response).toEqual(mockResponse);
      });

      const detailReq = httpMock.expectOne(
        `${v2Url}/mft/detail?startDateTime=2021-01-01T00:00:00Z&endDateTime=2021-01-02T00:00:00Z&pageSize=10&pageIndex=1`
      );
      expect(detailReq.request.method).toBe('GET');
      expect(detailReq.request.headers.get('Authorization')).toBeDefined();
      detailReq.flush(mockResponse);
    });
  });
});
