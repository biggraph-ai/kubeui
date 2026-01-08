import { Component, inject, OnInit, signal, VERSION, WritableSignal } from '@angular/core';
import { Router, RouterModule, Routes } from '@angular/router';
import { LoaderComponent } from '@shared/loader/loader.component';
import { TitleBarComponent } from '@shared/title-bar/title-bar.component';
import { MatTabsModule } from '@angular/material/tabs';
import { VERSION_CONTROL_ROUTES } from './version-control.routes';
import { VERSION_CONTROL_UI_TEXT } from '@util/version-control.constants';

@Component({
    selector: 'app-version-control',
    imports: [LoaderComponent, TitleBarComponent, RouterModule, MatTabsModule],
    templateUrl: './version-control.component.html',
    styleUrls: ['./version-control.component.scss', '../application-metrics/application-metrics.shared.css']
})
export class VersionControlComponent implements OnInit {
  pageTitle = VERSION_CONTROL_UI_TEXT.PAGE_TITLE;
  _router = inject(Router);
  tabLinks: WritableSignal<{ path: string; label: string }[]> = signal([]);
  activeTab = '';

  constructor() {}

  back() {
    this._router.navigate(['si', 'home']);
  }

  buildNavItems(routes: Routes): { path: string; label: string }[] {
    const childRoutes = routes[0].children;
    if (!childRoutes) return [];
    return childRoutes
      .filter(route => route.data && route.path && typeof route.data['label'] === 'string')
      .map(({ path, data }) => ({
        path: path!,
        label: data!['label']
      }));
  }

  ngOnInit() {
    this.tabLinks.set(this.buildNavItems(VERSION_CONTROL_ROUTES));
    this.activeTab = this.tabLinks()[0].path;
  }

  setActiveTab(tab: { path: string; label: string }) {
    this.activeTab = tab.path;
  }
}
