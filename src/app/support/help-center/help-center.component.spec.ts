import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpCenterComponent } from './help-center.component';
import { RouterTestingModule } from '@angular/router/testing';
import { HelpCenterService } from 'src/app/shared/service/help-center.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { DashboardGuidesComponent } from '../dashboard-guides/dashboard-guides.component';
import { ElementRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

describe('HelpCenterComponent', () => {
  let component: HelpCenterComponent;
  let fixture: ComponentFixture<HelpCenterComponent>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockHelpCenterService: jasmine.SpyObj<HelpCenterService>;
  let mockDashboardGuide: DashboardGuidesComponent;
  const mockElementRef = new ElementRef(null);
  const mockRenderer = jasmine.createSpyObj('Renderer2', ['selectRootElement', 'createElement', 'createText', 'appendChild', 'setAttribute', 'removeAttribute', 'addClass', 'removeClass', 'setStyle', 'removeStyle', 'listen']);
  const mockHelpMenuList = [
    { order: 0, code: 'getting_started' },
    { order: 1, code: 'dashboard_guides' },
  ];
  const mockHelpContent = [
    { tags: 'getting_started', content: 'Content for getting started' },
    { tags: 'dashboard_guides', content: 'Content for dashboard guides' },
  ];
  beforeEach(async () => {
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockHelpCenterService = jasmine.createSpyObj('HelpCenterService', [
      'getHelpContent',
      'initDashboardConfig',
      'clearCache',
      'getDashboardConfiguration',
    ]);
    // Mock the observable returned by getHelpContent
    mockHelpCenterService.getHelpContent.and.returnValue(
      of([
        { tags: 'getting_started', content: 'Content for getting started' },
        { tags: 'dashboard_guides', content: 'Content for dashboard guides' },
      ])
    );
    mockHelpCenterService.getDashboardConfiguration.and.returnValue(
      of([
        {
          label: 'Level 1',
          logo: '/assets/icons/main_dashboard.svg',
          order: 1,
          code: 'main_dashboard',
          description:
            'This module allows user to access various dashboards and settings.',
        },
        {
          label: 'Level 1 with Children',
          logo: '/assets/icons/settings-icon.svg',
          order: 2,
          code: 'product_configuration',
          description:
            'This module allows users to customize the filtering, logging and also customize error messages',
            children: [
              {
                label: 'Level 2',
                logo: '/assets/icons/main_dashboard.svg',
                order: 1,
                code: 'main_dashboard',
                description:
                  'This module allows user to access various dashboards and settings.',
              }
            ]
        },
      ])
    );

    await TestBed.configureTestingModule({
    schemas: [NO_ERRORS_SCHEMA],
    imports: [RouterTestingModule, HelpCenterComponent, DashboardGuidesComponent],
    providers: [
        { provide: Router, useValue: mockRouter },
        { provide: HelpCenterService, useValue: mockHelpCenterService },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HelpCenterComponent);
    component = fixture.componentInstance;
    component.dashboardGuide = TestBed.createComponent(DashboardGuidesComponent)
      .componentInstance as DashboardGuidesComponent;
    fixture.detectChanges();

    // Create a mock object for DashboardGuides
    mockDashboardGuide = jasmine.createSpyObj('DashboardGuides', [
      'resetDashboard',
      'getDashboards',
      'onCardClose'
    ]);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onResetDashboard', () => {
    beforeEach(() => {
      let dashboardGuideMockComponent;

      // Instantiate the component
      dashboardGuideMockComponent = new DashboardGuidesComponent(
        mockHelpCenterService,
        mockElementRef,
        mockRenderer
      );

      // Replace the real dashboardGuide with the mock object
      component.dashboardGuide = mockDashboardGuide;
    });
    it('should hide back button', () => {
      component.resetDashboard();
      expect(component.showBackButton).toBeFalsy();
    });

    it('should call reset dashboard in DashboardGuides component', () => {
      component.resetDashboard();
      expect(component.dashboardGuide.resetDashboard).toHaveBeenCalled();
    });
  });

  describe('onBackClick', () => {
    it('should navigate to the home page', () => {
      component.onBackClick();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['si', 'home']);
    });
  });

  describe('onSelectTab', () => {
    it('should set activeTab and filter helpContent correctly', () => {
      component.helpMenuList = mockHelpMenuList;
      component.helpContent = mockHelpContent;

      component.onSelectTab(0);

      expect(component.activeTab).toEqual(mockHelpMenuList[0]);
    });

    it('should handle the case where no tab matches', () => {
      component.helpMenuList = [];
      component.helpContent = [];

      component.onSelectTab(0);

      expect(component.activeTab).toBeUndefined();
    });
  });

  describe('onHasChildren', () => {
    it('should set showBackButton and currentGuideLabel when data indicates children are present', () => {
      const data = { clicked: true, currentGuide: { label: 'Test Guide' } };
      component.onHasChildren(data);
      expect(component.showBackButton).toBe(true);
    });

    it('should hide the back button when data does not indicate children', () => {
      const data = { clicked: false };
      component.onHasChildren(data);
      expect(component.showBackButton).toBe(false);
    });
  });

  it('should call initDashboardConfig on ngOnInit', () => {
    expect(mockHelpCenterService.initDashboardConfig).toHaveBeenCalled();
  });

  it('should clear cache on ngOnDestroy', () => {
    component.ngOnDestroy();
    expect(mockHelpCenterService.clearCache).toHaveBeenCalled();
  });

  describe('breadCrumbNavigation', ()=> {
    beforeEach(() => {
      let dashboardGuideMockComponent;

      // Instantiate the component
      dashboardGuideMockComponent = new DashboardGuidesComponent(
        mockHelpCenterService,
        mockElementRef,
        mockRenderer
      );

      // Replace the real dashboardGuide with the mock object
      component.dashboardGuide = mockDashboardGuide;
    });
    it('should call onCardClose with the correct code when breadcrumbs length is greater than 1', () => {
      component.breadcrumbs = [{ code: 'code1' }, { code: 'code2' }];

      component.breadCrumbNavigation();

      expect(component.dashboardGuide.onCardClose).toHaveBeenCalledWith('code2');
    });

    it('should call resetDashboard when breadcrumbs length is 1 or less', () => {

      component.breadcrumbs = [{ code: 'code1' }];

      component.breadCrumbNavigation();

      expect(component.dashboardGuide.resetDashboard).toHaveBeenCalled();
    });

    it('should set showBackButton to false when breadcrumbs length is 0', () => {
      component.breadcrumbs = [];
      component.showBackButton = true;

      component.breadCrumbNavigation();

      expect(component.showBackButton).toBeFalse();
    });

    it('should not throw an error if dashboardGuide is undefined', () => {
      component.breadcrumbs = [{ code: 'code1' }];

      expect(() => component.breadCrumbNavigation()).not.toThrow();
    });
  })
  describe('onUpdateBreadcrumb', () => {
    it('should update breadcrumbs and show back button when breadcrumbs are provided', () => {
      const mockData = {
        breadcrumbs: [
          { label: 'Step 1', code: 'step_1' },
          { label: 'Step 2', code: 'step_2' },
        ],
      };

      component.onUpdateBreadcrumb(mockData);

      expect(component.breadcrumbs).toEqual(mockData.breadcrumbs);
      expect(component.showBackButton).toBeTrue();
    });

    it('should reset breadcrumbs and hide back button when no breadcrumbs are provided', () => {
      const mockData = {};

      component.onUpdateBreadcrumb(mockData);

      expect(component.breadcrumbs).toEqual([]);
      expect(component.showBackButton).toBeFalse();
    });

    it('should reset breadcrumbs and hide back button when breadcrumbs is an empty array', () => {
      const mockData = {
        breadcrumbs: [],
      };

      component.onUpdateBreadcrumb(mockData);

      expect(component.breadcrumbs).toEqual([]);
      expect(component.showBackButton).toBeFalse();
    });

    it('should handle case when breadcrumbs is null', () => {
      const mockData = {
        breadcrumbs: null,
      };

      component.onUpdateBreadcrumb(mockData);

      expect(component.breadcrumbs).toEqual([]);
      expect(component.showBackButton).toBeFalse();
    });

    it('should handle case when breadcrumbs is undefined', () => {
      const mockData = {};

      component.onUpdateBreadcrumb(mockData);

      expect(component.breadcrumbs).toEqual([]);
      expect(component.showBackButton).toBeFalse();
    });

    it('should show back button if breadcrumbs contain a single item', () => {
      const mockData = {
        breadcrumbs: [
          { label: 'Step 1', code: 'step_1' },
        ],
      };

      component.onUpdateBreadcrumb(mockData);

      expect(component.breadcrumbs).toEqual(mockData.breadcrumbs);
      expect(component.showBackButton).toBeTrue();
    });
  });
});
