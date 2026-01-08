import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { HelpCenterService } from 'src/app/shared/service/help-center.service';
import { DashboardGuidesComponent } from '../dashboard-guides/dashboard-guides.component';
import { BreakpointObserver } from '@angular/cdk/layout';
import { distinctUntilChanged, map, shareReplay } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { FaqSectionComponent } from '../faq-section/faq-section.component';
import { NgClass } from '@angular/common';

export interface HelpMenu {
  label?: string;
  order: number;
  code?: string;
}

const helpMenuList: HelpMenu[] = [
  {
    label: 'Getting Started',
    code: 'getting_started',
    order: 0,
  },
  {
    label: 'Dashboard Guides',
    code: 'dashboard_guides',
    order: 1,
  },
];

@Component({
    selector: 'app-help-center',
    templateUrl: './help-center.component.html',
    styleUrls: ['./help-center.component.scss'],
    imports: [
        NgClass,
        DashboardGuidesComponent,
        FaqSectionComponent
    ]
})
export class HelpCenterComponent implements OnInit, OnDestroy {
  helpMenuList: HelpMenu[] = [];
  activeTab: HelpMenu;
  helpContent: any = [];
  activeTabTitle = '';
  showBackButton = false;
  isMobile: boolean = false;
  isMobileScreen$!: Observable<any>;
  breadcrumbs : any = [];
  @ViewChild(DashboardGuidesComponent)
  public dashboardGuide!: DashboardGuidesComponent;

  constructor(private _router: Router, private _helpCenter: HelpCenterService, private breakpointObserver: BreakpointObserver) {
    this.helpMenuList = helpMenuList;
    this.activeTab = {
      order: 0,
    };
  }

  ngOnDestroy(): void {
    this._helpCenter.clearCache();
  }

  resetDashboard(){
    this.onSelectTab(this.activeTab.order);
    if(this.dashboardGuide) this.dashboardGuide.resetDashboard();
  }

  breadCrumbNavigation(){
    if (this.dashboardGuide){
      if(this.breadcrumbs.length > 1){
        const code = this.breadcrumbs[this.breadcrumbs.length - 1].code;
        this.dashboardGuide.onCardClose(code)
      } else {
        this.dashboardGuide.resetDashboard();
      }
    }
    if(this.breadcrumbs && this.breadcrumbs.length === 0){
        this.showBackButton = false;
    }
  }

  ngOnInit(): void {
    this.setUpBreakpointObserver();
    this._helpCenter.initDashboardConfig();
    this.helpMenuList.sort((a, b) => a.order - b.order);
    this.onSelectTab(0);
  }

  setUpBreakpointObserver() {
    this.isMobileScreen$ = this.breakpointObserver
      .observe([
        '(max-width: 878px) and (orientation: portrait)',
        '(max-width: 1200px) and (orientation: landscape)',
      ])
      .pipe(
        map(({ matches }) => matches),
        distinctUntilChanged(),
        shareReplay()
      );
    this.isMobileScreen$.subscribe((match) => (this.isMobile = match));
  }

  onBackClick() {
    this._router.navigate(['si', 'home']);
  }

  onSelectTab(index: number) {
    this.activeTab = this.helpMenuList.filter((x) => x.order == index)[0];
    if (this.dashboardGuide) this.dashboardGuide.resetDashboard();
    this.breadcrumbs = [];
    this.showBackButton = false;
  }

  onHasChildren(data: any) {
    if(data && data.clicked) {
      this.showBackButton = true;
    } else {
      this.showBackButton = false;
    }
  }

  onUpdateBreadcrumb(data: any){
    this.breadcrumbs = data?.breadcrumbs || [];
    if(this.breadcrumbs.length > 0){
      this.showBackButton = true;
    }
  }
}
