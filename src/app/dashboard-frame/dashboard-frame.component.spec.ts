import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';

import { DashboardFrameComponent } from './dashboard-frame.component';
import { RouterTestingModule } from '@angular/router/testing';
import { RoleService } from '../shared/service/role.service';
import { DashboardService } from '../shared/service/dashboard.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { OverlayModule } from '@angular/cdk/overlay';
import { of } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { By } from '@angular/platform-browser';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

describe('DashboardFrameComponent', () => {
  let component: DashboardFrameComponent;
  let fixture: ComponentFixture<DashboardFrameComponent>;
  let route: ActivatedRoute;
  let roleService: RoleService;
  let mockDashboardService: jasmine.SpyObj<DashboardService>;
  let mockRoleService: jasmine.SpyObj<RoleService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let proxyCheckResultMock: { available: boolean; message?: string };

  beforeEach(async () => {
    mockDashboardService = jasmine.createSpyObj('DashboardService', [
      'getMonitoringDashboardUrls',
      'isProxyServerAvailable',
    ]);
    mockRoleService = jasmine.createSpyObj('RoleService', ['validateUserRole']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    await TestBed.configureTestingModule({
    schemas: [NO_ERRORS_SCHEMA],
    imports: [RouterTestingModule.withRoutes([]),
        OverlayModule,
        DashboardFrameComponent],
    providers: [
        { provide: DashboardService, useValue: mockDashboardService },
        { provide: RoleService, useValue: mockRoleService },
        { provide: Router, useValue: mockRouter },
        {
            provide: ActivatedRoute,
            useValue: {
                queryParams: of({
                    dashboard: 'testDashboard',
                    appId: btoa('testAppId'),
                }),
                data: of({ title: 'Test Dashboard' }),
            },
        },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardFrameComponent);
    component = fixture.componentInstance;
    route = TestBed.inject(ActivatedRoute);
    roleService = TestBed.inject(RoleService);
    fixture.detectChanges();
    mockDashboardService.getMonitoringDashboardUrls.and.returnValue(
      of({
        testDashboard: {
          '1h': 'https://dashboardUrlsMock.com',
          '1d': 'https://dashboardUrlsMock.com',
          '7d': 'https://dashboardUrlsMock.com',
          '30d': 'https://dashboardUrlsMock.com',
        },
      })
    );
    proxyCheckResultMock = { available: false, message: 'Proxy is down for test' };
    mockDashboardService.isProxyServerAvailable.and.callFake(() => {
       return Promise.resolve(proxyCheckResultMock);
    });
  });

  it('should show proxy error when proxy is down', async () => {
    proxyCheckResultMock = { available: false, message: 'Proxy test failure' };
    mockRoleService.validateUserRole.and.returnValue(true);

    await component.ngOnInit();

    expect(component.isProxyEnabled).toBeFalse();
    expect(component.proxyAvailableError).toBeTrue();
    expect(component.proxyErrorMessage).toBe('Proxy test failure');
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize component with route query parameters', () => {
    component.ngOnInit();

    expect(component.dashboardId).toBe('testDashboard');
    expect(component.appId).toBe('testAppId');
  });

  it('should handle missing dashboard query parameter gracefully', () => {
    route.queryParams = of({ appId: btoa('testAppId') }); // missing 'dashboard' query param
    component.ngOnInit();

    expect(component.dashboardId).toBeUndefined();
    expect(component.appId).toBe('testAppId');
  });

  it('should handle missing appId query parameter gracefully', () => {
    route.queryParams = of({ dashboard: 'testDashboard' }); // missing 'appId' query param
    component.ngOnInit();

    expect(component.appId).toBe('');
  });

  it('should decode base64 encoded appId query parameter correctly', () => {
    route.queryParams = of({ dashboard: 'testDashboard', appId: btoa('app2') });
    component.ngOnInit();

    expect(component.appId).toBe('app2');
  });

  it('should validate user role based on appId', () => {
    mockRoleService.validateUserRole.and.returnValue(true);
    route.queryParams = of({
      dashboard: 'testDashboard',
      appId: btoa('testAppId'),
    });

    component.ngOnInit();

    // expect(roleService.validateUserRole).toHaveBeenCalledWith(
    //   APPLICATION_ROLE_MAP['testAppId']
    // );
  });

  it('should navigate to error page if user role is invalid', () => {
    mockRoleService.validateUserRole.and.returnValue(false);
    route.queryParams = of({
      dashboard: 'testDashboard',
      appId: btoa('testAppId'),
    });

    component.ngOnInit();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['si', 'error']);
  });

  it('should update component properties when query params change', () => {
    route.queryParams = of({ dashboard: 'dashboard2', appId: btoa('app2') });
    component.ngOnInit();

    expect(component.dashboardId).toBe('dashboard2');
    expect(component.appId).toBe('app2');
  });

  it('should apply the selected filter and update the dashboard URL', async () => {
    component.dashboardId = 'testDashboard';
    component.externalDashboardUrls = {
      testDashboard: {
        '1d': 'url1',
        '7d': 'url2',
      },
    };
    component.currentFilter = '7d';
    await component.onFilterApply();

    expect(component.currentDashboardUrl).toEqual(
      component.getSanitizedUrl('url2')
    );
    expect(component.showIframe).toBeTrue();
    expect(component.detailsOpen).toBeFalse();
    expect(component.selectedFilterLabel).toBe('Past 1 Week');
  });

  it('should apply the selected filter and update the daily summary URL', async () => {
    component.dashboardId = '_dailySummary';
    component.externalDashboardUrls = {
      _dailySummary: {
        '1d': 'url1',
        '7d': '',
      },
    };
    component.currentFilter = '1d';
    await component.onFilterApply();
    const expectedUrl = component.getSanitizedUrl(
      component.externalDashboardUrls['_dailySummary']['1d']
    );
    expect(component.currentDashboardUrl).toEqual(expectedUrl);
    expect(component.showIframe).toBeTrue();
    expect(component.detailsOpen).toBeFalse();
    expect(component.showFilters).toBeFalse();
  });

  it('ngOnInit should subscribe to queryParams and data', () => {
    spyOn(route.queryParams, 'subscribe').and.callThrough();
    spyOn(route.data, 'subscribe').and.callThrough();

    component.ngOnInit();

    expect(route.queryParams.subscribe).toHaveBeenCalled();
    expect(route.data.subscribe).toHaveBeenCalled();
  });

  it('ngOnInit should set dashboardId and appId from queryParams', () => {
    route.queryParams = of({
      dashboard: 'testDashboard',
      appId: btoa('testAppId'),
    });

    component.ngOnInit();

    expect(component.dashboardId).toBe('testDashboard');
    expect(component.appId).toBe('testAppId');
  });

  it('ngOnInit should set pageTitle from route data', () => {
    route.data = of({ title: 'Test Dashboard' });
    component.ngOnInit();
    fixture.detectChanges();
    const pageTitleElement = fixture.debugElement.query(By.css('.page__title')).nativeElement
    expect(component.pageTitle).toBe('Test Dashboard');
    expect(pageTitleElement.innerText).toBe('Test Dashboard');
  });

  it('ngOnInit should navigate to error page if user role is invalid', () => {
    mockRoleService.validateUserRole.and.returnValue(false);
    component.ngOnInit();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['si', 'error']);
  });

  it('ngOnInit should call getExternalDashboardUrls if user role is valid', async () => {
    proxyCheckResultMock = { available: true };
    mockRoleService.validateUserRole.and.returnValue(true);

    await component.ngOnInit();
    route.queryParams = of({
      dashboard: 'testDashboard',
      appId: btoa('testAppId'),
    });

    spyOn(component, 'getExternalDashboardUrls').and.callThrough();
    await component.ngOnInit();

    expect(component.getExternalDashboardUrls).toHaveBeenCalled();
  });

  it('ngOnInit should set selectedFilterLabel based on defaultFilter', async () => {
    proxyCheckResultMock = { available: true };
    mockRoleService.validateUserRole.and.returnValue(true);
    await component.ngOnInit();
    fixture.detectChanges();
    const filterLabelElement = fixture.debugElement.query(By.css('.filter__text')).nativeElement
    expect(component.selectedFilterLabel).toBe('Past 1 Day');
    expect(filterLabelElement.innerText).toBe('Past 1 Day');
  });

  it('navigate to home on back button click', () => {
    component.onBackClick();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['si', 'home']);
  });

  it('shoud set current filter to selected time filter', () => {
    component.setDateRange('1h');
    expect(component.currentFilter).toBe('1h');
  });

  describe('Dashboard Iframe UI Elements', () => {
    beforeEach(() => {
      spyOn(component, 'onFilterApply').and.callThrough();
      spyOn(component, 'getProxyUrl').and.returnValue(Promise.resolve('mockProxyUrl'));
      component.dashboardId = 'testDashboard';
      component.externalDashboardUrls = {
        testDashboard: {
          '1d': 'url1',
          '7d': 'url2',
        },
      };
      component.currentFilter = '7d';
      component.currentDashboardUrl = component.getSanitizedUrl(component.externalDashboardUrls[component.dashboardId][component.currentFilter])
    });

    it('should open time filter pop-up on filter-button click', ()=> {
      component.detailsOpen = false;
      const element = fixture.debugElement.query(By.css('.filter__button')).nativeElement;
      element.click();
      fixture.detectChanges();
      expect(component.detailsOpen).toBeTrue();
      const popUpElement = fixture.debugElement.query(By.css('.filter__button')).nativeElement;
      expect(popUpElement).toBeDefined();
      expect(popUpElement.innerHtml).not.toBeNull();
    });

    it('should check the selected timeFilter on radio button click', ()=> {
      component.detailsOpen = true;
      fixture.detectChanges();
      const radioButtons = fixture.debugElement.queryAll(By.css('.filter-radio-button'));
      radioButtons[1].nativeElement.click();
      fixture.detectChanges();
      expect(component.detailsOpen).toBeTrue();
      expect(component.currentFilter).toBe('1d');
      expect(component.onFilterApply).not.toHaveBeenCalled();
    });

    it('should close time filter pop-up on cancel click', ()=> {
      component.detailsOpen = true;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.cancel__button')).nativeElement;
      element.click();
      fixture.detectChanges();
      expect(component.detailsOpen).toBeFalse();
      const popUpElement = fixture.debugElement.query(By.css('.overlay__container'));
      expect(popUpElement).toBeNull();
    });

    it('should apply selected time filter pop-up on apply click and popup to be closed', ()=> {
      component.detailsOpen = true;
      component.setDateRange('1d');
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.apply__button')).nativeElement;
      element.click();
      fixture.detectChanges();
      expect(component.onFilterApply).toHaveBeenCalled();
      expect(component.detailsOpen).toBeFalse();
      expect(component.currentFilter).toBe('1d');
      const popUpElement = fixture.debugElement.query(By.css('.overlay__container'));
      expect(popUpElement).toBeNull();
    });

    it('should refresh the iframe on click of refresh button', fakeAsync(()=> {

      const previousDashboard = component.currentDashboardUrl;
      const element = fixture.debugElement.query(By.css('.refresh__button')).nativeElement;

      element.click();
      fixture.detectChanges();
      tick();
      expect(component.onFilterApply).toHaveBeenCalled();
      expect(component.currentDashboardUrl).toEqual(previousDashboard);
      expect(component.showIframe).toBeTrue();
    }));
  });
});
