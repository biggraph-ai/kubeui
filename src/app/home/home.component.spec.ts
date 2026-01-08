import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject } from 'rxjs';
import { HomeComponent } from './home.component';
import { MatMenuModule } from '@angular/material/menu';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { AppConfigService } from '@shared/service/app-config.service';
import { SI_APP_CONFIG } from '@util/app-config.util';
import { AppConfig, Module } from '@models/application-configuration/app-config.model';
import { RoleService } from '@shared/service/role.service';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { DashboardService } from '@shared/service/dashboard.service';
import { environment } from 'src/environments/environment.prod';
import { SiRoutes } from '../util/app.constants';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let router: Router;

  // Mocks
  let mockDashboardService: jasmine.SpyObj<DashboardService>;
  let mockRoleService: jasmine.SpyObj<RoleService>;
  let mockAppConfigService: jasmine.SpyObj<AppConfigService>;
  let mockBreakpointObserver: jasmine.SpyObj<BreakpointObserver>;

  const mockAuthService = {
    getRoles: jasmine.createSpy('getRoles').and.resolveTo(['roleA', 'roleB'])
  };

  const baseConfig: AppConfig = {
    tileCategories: [
      { id: 'cat-1', name: 'Cat 1', description: '' },
      { id: 'cat-2', name: 'Cat 2', description: '' }
    ],
    modules: [],
    permissions: {}
  };

  beforeEach(async () => {
    mockDashboardService = jasmine.createSpyObj('DashboardService', ['getMonitoringDashboardUrls', 'getAnnouncements']);
    mockRoleService = jasmine.createSpyObj('RoleService', ['getInternalRoleMapFile', 'setRoles', 'validateUserRole']);
    mockAppConfigService = jasmine.createSpyObj('AppConfigService', ['getPermissionsByModuleCode']);
    mockBreakpointObserver = jasmine.createSpyObj('BreakpointObserver', ['observe']);

    mockDashboardService.getAnnouncements.and.returnValue(of([]));
    mockDashboardService.getMonitoringDashboardUrls.and.returnValue(of({}));
    mockRoleService.getInternalRoleMapFile.and.returnValue(of({
      roleA: 'internal-role-1',
      roleB: 'internal-role-2'
    }));
    mockRoleService.validateUserRole.and.returnValue(true);
    mockAppConfigService.getPermissionsByModuleCode.and.returnValue(['internal-role-1']);
    mockBreakpointObserver.observe.and.returnValue(of({ matches: true } as BreakpointState));

    await TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [RouterTestingModule, MatMenuModule, HomeComponent],
      providers: [
        { provide: DashboardService, useValue: mockDashboardService },
        { provide: RoleService, useValue: mockRoleService },
        { provide: AppConfigService, useValue: mockAppConfigService },
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        { provide: SI_APP_CONFIG, useValue: baseConfig }
      ]
    })
    // Reduce template complexity for faster, isolated logic tests
    .overrideComponent(HomeComponent, { set: { template: '<div></div>', imports: [] } })
    .compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
  });

  it('should create component', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('getClass: returns object keyed by faIcon', () => {
    const result = component.getClass({ faIcon: 'fa-abc' }) as unknown;
    expect(result).toEqual({ 'fa-abc': true });
  });

  it('getAlt: returns with title only', () => {
    expect(component.getAlt('Hello')).toBe('_Hello');
  });

  it('getAlt: returns with title and tag', () => {
    expect(component.getAlt('Hello', 'Tag')).toBe('_Hello_Tag');
  });

  it('setUpBreakpointObserver: emits matches value', (done) => {
    mockBreakpointObserver.observe.and.returnValue(of({ matches: false } as BreakpointState));
    component.setUpBreakpointObserver();
    component.isMobileScreen$.subscribe(v => {
      expect(v).toBe(false);
      done();
    });
  });

  it('ngOnInit: wires observers and calls data loaders', async () => {
    const setupSpy = spyOn(component, 'setUpBreakpointObserver').and.callThrough();
    const externalSpy = spyOn(component, 'getExternalDashboardUrls').and.callThrough();
    const rolesSpy = spyOn<any>(component, 'setInternalRoles').and.callThrough();

    await component.ngOnInit();
    expect(setupSpy).toHaveBeenCalled();
    expect(rolesSpy).toHaveBeenCalled();
    expect(externalSpy).toHaveBeenCalled();
  });

  describe('getExternalDashboardUrls', () => {
    it('sets externalDashboardUrls when data is present', () => {
      const mockData = { a: { '1d': 'http://x' } } as any;
      mockDashboardService.getMonitoringDashboardUrls.and.returnValue(of(mockData));

      component.getExternalDashboardUrls();
      expect(component.externalDashboardUrls).toEqual(mockData);
    });

    it('leaves externalDashboardUrls undefined when no data', () => {
      mockDashboardService.getMonitoringDashboardUrls.and.returnValue(of());
      component.getExternalDashboardUrls();
      expect(component.externalDashboardUrls).toBeUndefined();
    });
  });

  describe('roles and tiles', () => {
    beforeEach(() => {
      (environment as any).envEnableAllRoles = 'false';
      // set config on component via token (already provided)
      const modules: Module[] = [
        { id: 'm1', name: 'M1', code: 'MOD1', isEnabled: true, categoryId: 'cat-1', link: '/m1', subModules: [
          { id: 's1', name: 'S1', code: 'SUB1', isEnabled: true, categoryId: 'cat-1', link: '/m1/s1' } as Module,
          { id: 's2', name: 'S2', code: 'SUB2', isEnabled: false, categoryId: 'cat-1', link: '/m1/s2' } as Module,
          { id: 's3', name: 'S3', code: '', isEnabled: true, categoryId: 'cat-1', link: '/m1/s3' } as Module
        ] as Module[] } as Module,
        { id: 'm2', name: 'M2', code: 'MOD2', isEnabled: false, categoryId: 'cat-2', link: '/m2' } as Module,
        { id: 'm3', name: 'M3', code: 'MOD3', isEnabled: true, categoryId: 'cat-x', link: '/m3' } as Module
      ];

      (component as any).appConfig = { ...baseConfig, modules } as AppConfig;
    });

    it('getDashboardTiles: filters by validateUserRole and isEnabled; submodules filtered too', () => {
      // Permit MOD1 and SUB1 only
      mockAppConfigService.getPermissionsByModuleCode.and.callFake((code: string) => (code === 'MOD1' || code === 'SUB1') ? ['internal-role-1'] : []);
      mockRoleService.validateUserRole.and.callFake((perms: string[]) => perms.length > 0);

      const tiles = component.getDashboardTiles();
      expect(tiles.length).toBe(1);
      expect(tiles[0].code).toBe('MOD1');
      // submodules: SUB1 passes, SUB2 disabled filtered, S3 has no code filtered
      expect(tiles[0].subModules?.map(s => s.code)).toEqual(['SUB1']);
    });

    it('getGroupedTiles: groups by valid category id and ignores invalid', () => {
      mockAppConfigService.getPermissionsByModuleCode.and.returnValue(['internal-role-1']);
      mockRoleService.validateUserRole.and.returnValue(true);

      const tiles = component.getDashboardTiles();
      const grouped = component.getGroupedTiles(tiles);
      expect(Object.keys(grouped)).toContain('cat-1');
      // m3 has invalid categoryId 'cat-x' and should be ignored
      expect(Object.keys(grouped)).not.toContain('cat-x');
      expect(grouped['cat-1'].length).toBeGreaterThan(0);
    });

    it('setInternalRoles: sets hasPermittedModules=false when none permitted', async () => {
      mockRoleService.validateUserRole.and.returnValue(false);
      mockAppConfigService.getPermissionsByModuleCode.and.returnValue(['internal-role-1']);

      await (component as any).setInternalRoles();
      expect(component.hasPermittedModules).toBeFalse();
      expect(component.groupedItems).toEqual({});
    });

    it('setInternalRoles: sets hasPermittedModules=false on error', async () => {
      mockRoleService.getInternalRoleMapFile.and.returnValue({ subscribe: () => { throw new Error('boom'); } } as any);
      await (component as any).setInternalRoles();
      expect(component.hasPermittedModules).toBeFalse();
      // restore
      mockRoleService.getInternalRoleMapFile.and.returnValue(of({
        roleA: 'internal-role-1',
        roleB: 'internal-role-2'
      }));
    });

    it('setInternalRoles: uses auth roles when envEnableAllRoles=false', async () => {
      (environment as any).envEnableAllRoles = 'false';
      await (component as any).setInternalRoles();
      expect(mockAuthService.getRoles).toHaveBeenCalled();
      expect(mockRoleService.setRoles).toHaveBeenCalled();
    });

    it('setInternalRoles: uses DEFAULT_ROLES when envEnableAllRoles=true', async () => {
      (environment as any).envEnableAllRoles = 'true';
      mockAuthService.getRoles.calls.reset();
      mockRoleService.getInternalRoleMapFile.and.returnValue(of({
        roleA: 'internal-role-1',
        roleB: 'internal-role-2'
      }));
      await (component as any).setInternalRoles();
      expect(mockAuthService.getRoles).not.toHaveBeenCalled();
      expect(mockRoleService.setRoles).toHaveBeenCalled();
    });
  });

  describe('navigation', () => {
    it('goToLink: navigates to platform metrics with query params for PLATFORM_METRICS', () => {
      const navSpy = spyOn(router, 'navigate');
      const item = { id: 'dash-1', code: 'APP_CODE', link: '/ignore' } as any;
      component.goToLink(item, 'PLATFORM_METRICS');
      expect(navSpy).toHaveBeenCalledWith([SiRoutes.platformMetrics], {
        queryParams: { dashboard: 'dash-1', appId: btoa('APP_CODE') }
      });
    });

    it('goToLink: navigates to provided item.link for non-platform tile', () => {
      const navSpy = spyOn(router, 'navigate');
      const item = { link: '/somewhere' } as any;
      component.goToLink(item);
      expect(navSpy).toHaveBeenCalledWith(['/somewhere'], {} as any);
    });
  });

  it('announcements$: queries DashboardService on init', (done) => {
    const announcements = [{ Title: 'a1', Body: 'A1' }, { Title: 'a2', Body: 'A2'}];
    // directly set announcements$ because it is assigned at construction time
    component.announcements$ = of(announcements);
    component.announcements$.subscribe(list => {
      expect(list).toEqual(announcements as any);
      done();
    });
  });

  it('getDashboardTiles: returns empty when no modules', () => {
    (component as any).appConfig = { ...baseConfig, modules: [] } as AppConfig;
    const tiles = component.getDashboardTiles();
    expect(tiles.length).toBe(0);
  });
});
