import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VersionControlComponent } from './version-control.component';
import { provideRouter, Router, Routes } from '@angular/router';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TitleBarComponent } from '@shared/title-bar/title-bar.component';
import { VERSION_CONTROL_ROUTES } from './version-control.routes';
import { By } from '@angular/platform-browser';
import { MatTabsModule } from '@angular/material/tabs';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('VersionControlComponent', () => {
  let component: VersionControlComponent;
  let fixture: ComponentFixture<VersionControlComponent>;
  let router: Router;
  let routeCount = 0;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VersionControlComponent, TitleBarComponent, MatTabsModule, BrowserAnimationsModule],
      providers: [provideHttpClientTesting(), provideRouter(VERSION_CONTROL_ROUTES)],
    }).compileComponents();

    router = TestBed.inject(Router);
    routeCount = VERSION_CONTROL_ROUTES[0].children?.filter((x)=> x.path != '').length || 0;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VersionControlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the page title', () => {
    expect(component.pageTitle).toBe('Version Control');
    const titleBar = fixture.debugElement.query(By.directive(TitleBarComponent));
    expect(titleBar.componentInstance.title).toBe('Version Control');
  });

  it('should build navigation items from routes', () => {
    component.ngOnInit();
    expect(component.activeTab).toBe('product-configurations');
    expect(component.tabLinks().length).toBe(routeCount);
    expect(component.tabLinks()[0].label).toBe('Product Configurations');
    // Will be uncommented for Phase 2
    // expect(component.tabLinks()[1].label).toBe('System Configurations');
    // expect(component.tabLinks()[2].label).toBe('Code Deployments');
    // expect(component.tabLinks()[3].label).toBe('Software Versions');
    // expect(component.tabLinks()[4].label).toBe('Patching & Upgrades');
  });

  it('should navigate back to home when back() is called', () => {
    spyOn(router, 'navigate');
    component.back();
    expect(router.navigate).toHaveBeenCalledWith(['si', 'home']);
  });

  it('should return empty array if no children in routes', () => {
    const mockRoutes: Routes = [{ path: '', children: undefined }];
    const navItems = component.buildNavItems(mockRoutes);
    expect(navItems).toEqual([]);
  });

  it('should set activeTab when setActiveTab is called', () => {
    const tab = { path: 'test-path', label: 'Test Label' };
    component.setActiveTab(tab);
    expect(component.activeTab).toBe('test-path');
  });

  it('should activeTab on click of navigation tabs', () => {
    const tabLinkElements = fixture.debugElement.queryAll(By.css('a[data-testId="matTabLinks"]'));
    if (tabLinkElements.length > 0) {
      const firstTab = tabLinkElements[0];
      firstTab.triggerEventHandler('click', { button: 0, ctrlKey: false, metaKey: false, shiftKey: false });
      fixture.detectChanges();
      expect(component.activeTab).toBe('product-configurations');
    }
  });

  it('should render the correct number of tabs', () => {
    component.ngOnInit();
    const tabs = component.tabLinks();
    const tabLinkElements = fixture.debugElement.queryAll(By.css('a[data-testId="matTabLinks"]'));
    expect(tabLinkElements.length).toBe(tabs.length);

    tabLinkElements.forEach((el, idx) => {
      expect(el.nativeElement.textContent.trim()).toBe(tabs[idx].label);
    });
  });
});
