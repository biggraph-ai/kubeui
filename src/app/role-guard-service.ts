import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlSegment } from '@angular/router';
import { Observable, of } from 'rxjs';
import { RoleService } from './shared/service/role.service';
import { AppConfigService } from './shared/service/app-config.service';
import { environment } from "../environments/environment.prod";

@Injectable()
export class RoleGuardService implements CanActivate {
  browserRefreshRedirectUrl: string = '';

  constructor(
    private router: Router,
    private roleService: RoleService,
    private appConfigService: AppConfigService
  ) {
    this.browserRefreshRedirectUrl = environment.envBrowserRefreshRedirectUrl;
  }

  /* istanbul ignore next */
  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    return of(this.validateUserRole(route.url, route.data));
  }

  validateUserRole(url: string[] | UrlSegment[], data?: any): boolean {
    const userRoles: string[] = this.roleService.getRoles();
    let isValid = false;

    if (userRoles && userRoles.length) {
      let allowedRoles: string[] = [];

      if (data?.moduleCodes && Array.isArray(data.moduleCodes)) {
        data.moduleCodes.forEach((code: string) => {
          allowedRoles.push(...this.appConfigService.getPermissionsByModuleCode(code));
        });
        allowedRoles = [...new Set(allowedRoles)];
      }

      isValid = userRoles.some((role) => allowedRoles.includes(role));
    }

    if (!isValid) {
      this.router.navigate([this.browserRefreshRedirectUrl]);
    }
    return isValid;
  }
}
