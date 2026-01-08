import { HttpClient } from '@angular/common/http';
import { Component, OnInit, Inject, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { lastValueFrom, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, map, shareReplay, takeUntil } from 'rxjs/operators';
import { environment } from 'src/environments/environment.prod';
import { DEFAULT_ROLES } from '../roles.constant';
import { DashboardService } from '../shared/service/dashboard.service';
import { RoleService } from '../shared/service/role.service';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SI_ROUTE_VALUES, SiRoutes } from '../util/app.constants';
import { AuthService } from '../shared/service/auth.service';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';
import { FooterComponent } from '../shared/footer/footer.component';
import { UserAnnouncementsComponent } from '../user-announcements/user-announcements.component';
import { MatDivider } from '@angular/material/divider';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { CommonModule } from '@angular/common';
import { TitleBarComponent } from '@shared/title-bar/title-bar.component';
import { SharedModule } from '@shared/shared.module';
import { SI_APP_CONFIG } from '@util/app-config.util';
import { AppConfigService } from '@shared/service/app-config.service';
import { Module } from '@models/application-configuration/app-config.model';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    imports: [
        BsDropdownModule,
        MatMenuTrigger,
        CommonModule,
        MatMenu,
        MatDivider,
        MatMenuItem,
        UserAnnouncementsComponent,
        FooterComponent,
        SharedModule,
        TitleBarComponent
    ]
})
export class HomeComponent implements OnInit {
  appConfig = inject(SI_APP_CONFIG);
  configService = inject(AppConfigService);
  showNotificationBar = environment.envShowNotificationBar;
  public externalDashboardUrls: any;
  hasPermittedModules: boolean = true;
  groupedItems!: { [categoryName: string]: Module[] };
  isMobileScreen$!: Observable<boolean>;
  announcements$ = this.service.getAnnouncements()
  cardCategories = this.appConfig.tileCategories;
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    public service: DashboardService,
    private roleService: RoleService,
    @Inject(AUTH_SERVICE) public authService: AuthService,
    private breakpointObserver: BreakpointObserver,
  ) {
  }

  async ngOnInit() {
    this.setUpBreakpointObserver();
    this.setInternalRoles();
    this.getExternalDashboardUrls();
  }

  getExternalDashboardUrls() {
    this.service.getMonitoringDashboardUrls().subscribe((data: any) => {
      if (data) {
        this.externalDashboardUrls = data;
      }
    });
  }

  setUpBreakpointObserver() {
    this.isMobileScreen$ = this.breakpointObserver
      .observe([
        '(min-width: 359.98px) and (orientation: portrait)',
        '(max-width: 843.98px) and (orientation: landscape)',
      ])
      .pipe(
        map(({ matches }) => matches),
        distinctUntilChanged(),
        shareReplay()
      );
  }

  private async setInternalRoles(): Promise<void> {
    try {
      const roleMap = await lastValueFrom(this.roleService.getInternalRoleMapFile()
        .pipe(takeUntil(this.destroy$)))

      const roles = environment.envEnableAllRoles === 'true'
        ? DEFAULT_ROLES
        : await this.authService.getRoles();

      this.roleService.setRoles(roles, roleMap);

      const permittedModules = this.getDashboardTiles();
      this.groupedItems = this.getGroupedTiles(permittedModules);
      this.hasPermittedModules = permittedModules?.length > 0;
    } catch (error) {
      console.error('Error setting internal roles:', error);
      this.hasPermittedModules = false;
    }
  }

  getDashboardTiles() {
    const modules = this.appConfig.modules;
    const permittedModules = modules
      .filter(module => this.roleService.validateUserRole(this.configService.getPermissionsByModuleCode(module.code)) && module.isEnabled)
      .map(module => ({
        ...module,
        subModules: module.subModules?.filter(subModule =>
          subModule.code && this.roleService.validateUserRole(this.configService.getPermissionsByModuleCode(subModule.code)) && subModule.isEnabled
        ) || []
      }));

    return permittedModules;
  }

  goToLink(item: Module, tileCode?: string) {
    if(tileCode === 'PLATFORM_METRICS'){
      return this.navigateToRoute(SiRoutes.platformMetrics, {
            queryParams: { dashboard: item.id, appId: btoa(item.code) }
      });
    }
    return this.navigateToRoute(item.link);
  }


  navigateToRoute(link: string, params: any = {}) {
    this.router.navigate([link], params);
  }

  getClass(item: any) {
    return {
      [item.faIcon]: true,
    };
  }


  getAlt(title: string, tag?: string) {
    if (tag) {
      return `_${title}_${tag}`;
    }
    return `_${title}`;
  }

  // Groups appitems by their category name and returns an object with category names as keys.
  getGroupedTiles(permittedModules: Module[]): Record<string, Module[]> {
    const validCategoryIds = new Set(this.appConfig.tileCategories.map(category => category.id));

    return permittedModules.reduce((groupedTiles: Record<string, Module[]>, module) => {
      if (validCategoryIds.has(module.categoryId)) {
        (groupedTiles[module.categoryId] ??= []).push(module);
      }
      return groupedTiles;
    }, {});
  }
}
