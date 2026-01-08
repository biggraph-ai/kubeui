import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ActivatedRouteSnapshot, UrlSegment } from '@angular/router';
import { RoleGuardService } from './role-guard-service';
import { RoleService } from './shared/service/role.service';
import { environment } from '../environments/environment.prod';
import { AppConfigService } from '@shared/service/app-config.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';

// Mock RoleService
class MockRoleService {
  getRoles = jasmine.createSpy('getRoles').and.returnValue([]);
}

// Mock Router
class MockRouter {
  navigate = jasmine.createSpy('navigate');
}

// Helper function to create a mock ActivatedRouteSnapshot
function createMockRouteSnapshot(
  url: UrlSegment[] = [new UrlSegment('test', {})],
  data: any = { moduleCodes: ['admin', 'editor'] }
): ActivatedRouteSnapshot {
  return {
    url,
    data,
    params: {},
    queryParams: {},
    fragment: null,
    outlet: 'primary',
    component: null,
    routeConfig: null,
    root: {} as ActivatedRouteSnapshot,
    parent: null,
    firstChild: null,
    children: [],
    pathFromRoot: [],
    paramMap: { get: () => null } as any,
    queryParamMap: { get: () => null } as any,
    toString: () => '',
  } as any;
}

describe('RoleGuardService', () => {
  let service: RoleGuardService;
  let roleService: MockRoleService;
  let router: MockRouter;
  let route: ActivatedRouteSnapshot;
  let mockAppConfigService: jasmine.SpyObj<AppConfigService>;
  // Mock environment
  const mockEnvironment = {
    envBrowserRefreshRedirectUrl: '/si/error',
  };

  beforeEach(() => {
    mockAppConfigService = jasmine.createSpyObj('AppConfigService', ['getPermissionsByModuleCode']);

    mockAppConfigService.getPermissionsByModuleCode.and.returnValue(['admin', 'editor']);

    TestBed.configureTestingModule({
      providers: [
        RoleGuardService,
        { provide: RoleService, useClass: MockRoleService },
        { provide: Router, useClass: MockRouter },
        { provide: environment, useValue: mockEnvironment },
        { provide: AppConfigService, useValue: mockAppConfigService },
        provideHttpClientTesting()
      ],
    });


    service = TestBed.inject(RoleGuardService);
    roleService = TestBed.inject(RoleService) as unknown as MockRoleService;
    router = TestBed.inject(Router) as unknown as MockRouter;

    // Initialize mock route
    route = createMockRouteSnapshot();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set browserRefreshRedirectUrl from environment', () => {
      expect(service.browserRefreshRedirectUrl).toBe(mockEnvironment.envBrowserRefreshRedirectUrl);
    });

    it('should fallback to /si/error if envBrowserRefreshRedirectUrl is undefined', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          RoleGuardService,
          { provide: RoleService, useClass: MockRoleService },
          { provide: Router, useClass: MockRouter },
          { provide: environment, useValue: {} },
          { provide: AppConfigService, useValue: mockAppConfigService },
          provideHttpClientTesting()
        ],
      });
      const newService:any = TestBed.inject(RoleGuardService);
      expect(newService.browserRefreshRedirectUrl).toBe('/si/error');
    });
  });

  describe('canActivate', () => {
    it('should return Observable<true> when validateUserRole returns true', (done) => {
      roleService.getRoles.and.returnValue(['admin']);
      service.canActivate(route).subscribe((result: any) => {
        expect(result).toBeTrue();
        expect(roleService.getRoles).toHaveBeenCalled();
        done();
      });
    });

    it('should return Observable<false> when validateUserRole returns false', (done) => {
      roleService.getRoles.and.returnValue(['guest']);
      service.canActivate(route).subscribe((result: any) => {
        expect(result).toBeFalse();
        expect(roleService.getRoles).toHaveBeenCalled();
        expect(router.navigate).toHaveBeenCalledWith([mockEnvironment.envBrowserRefreshRedirectUrl]);
        done();
      });
    });
  });

  describe('validateUserRole', () => {
    it('should return true and not navigate if user has a matching role', () => {
      roleService.getRoles.and.returnValue(['admin']);
      const result = service.validateUserRole(route.url, route.data);
      expect(result).toBeTrue();
      expect(roleService.getRoles).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should return false and navigate to error URL if user has no matching role', () => {
      roleService.getRoles.and.returnValue(['guest']);
      const result = service.validateUserRole(route.url, route.data);
      expect(result).toBeFalse();
      expect(roleService.getRoles).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith([mockEnvironment.envBrowserRefreshRedirectUrl]);
    });

    it('should return false and navigate if roles array is empty', () => {
      roleService.getRoles.and.returnValue([]);
      const result = service.validateUserRole(route.url, route.data);
      expect(result).toBeFalse();
      expect(roleService.getRoles).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith([mockEnvironment.envBrowserRefreshRedirectUrl]);
    });

    it('should return false and navigate if roles are undefined', () => {
      roleService.getRoles.and.returnValue(undefined as any);
      const result = service.validateUserRole(route.url, route.data);
      expect(result).toBeFalse();
      expect(roleService.getRoles).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith([mockEnvironment.envBrowserRefreshRedirectUrl]);
    });

    it('should handle string[] url input correctly', () => {
      roleService.getRoles.and.returnValue(['editor']);
      const result = service.validateUserRole(['test'], route.data);
      expect(result).toBeTrue();
      expect(roleService.getRoles).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });
});
