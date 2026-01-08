import { computed, inject, Injectable, signal } from '@angular/core';
import {
  EMPTY_MFT_DATA_RESPONSE,
  EMPTY_MFT_SUMMARY_RESPONSE,
  MftDataResponse,
  MftRequest,
  MftSummaryResponse,
  ModuleRoleMap,
} from '@models/application-metrics/mft.model';
import { environment } from 'src/environments/environment.prod';
import { HttpBaseService } from '../http-base.service';
import { RoleService } from '@shared/service/role.service';
import { getAllowedModulesForUser } from '@util/module-permissions.util';
import { catchError, of, shareReplay, take } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { ROLE_MODULE_MAP_PATH } from '@util/app.constants';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root',
})
export class MftDashboardService extends HttpBaseService {
  summaryEndpointRoute = `/mft/summary`;
  rawDataEndpointRoute = `/mft/detail`;
  dashboardApiVersion = environment.envServerVersionPrefix;
  dashboardApiBaseUrl = `${environment.envDashboardServiceUrl}/api/${this.dashboardApiVersion}/si/dashboard`;
  /** Injected RoleService for user role management */
  private readonly _roleService = inject(RoleService);
  private readonly _toastr = inject(ToastrService);

  /** Empty module-role map fallback */
  static readonly EMPTY_MODULE_ROLE_MAP: ModuleRoleMap = {
    moduleAccess: {},
    adminAccess: [],
  };

  getMftSummaryAndWidgets(mftRequest: MftRequest, modules: string[] = []) {
    const queryParams: {
      startDateTime: string;
      endDateTime: string;
      modules?: string;
    } = {
      startDateTime: mftRequest.startDateTime,
      endDateTime: mftRequest.endDateTime,
    };

    if (modules && modules.length) {
      queryParams['modules'] = this.getModuleParamValue(modules);
    }

    return this.get<MftSummaryResponse>(`${this.dashboardApiBaseUrl}${this.summaryEndpointRoute}`, {
      ...queryParams,
    }).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle errors and returns default data if the API call fails.
        this.handleMftAPIErrors(error);
        return of(EMPTY_MFT_SUMMARY_RESPONSE);
      })
    );
  }

  getMftRawMetrics(mftRequest: MftRequest, modules: string[] = []) {
    let queryParams: MftRequest = new MftRequest();
    queryParams = {
      startDateTime: mftRequest.startDateTime,
      endDateTime: mftRequest.endDateTime,
      pageSize: mftRequest.pageSize,
      pageIndex: mftRequest.pageIndex,
    };

    if (
      mftRequest.key &&
      mftRequest.key.trim().length &&
      mftRequest.value &&
      mftRequest.value.trim().length
    ) {
      queryParams['key'] = mftRequest.key;
      queryParams['value'] = mftRequest.value;
    }

    if (modules && modules.length) {
      queryParams['modules'] = this.getModuleParamValue(modules);
    }

    return this.get<MftDataResponse>(`${this.dashboardApiBaseUrl}${this.rawDataEndpointRoute}`, {
      ...queryParams,
    }).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle errors and returns default data if the API call fails.
        this.handleMftAPIErrors(error);
        return of(EMPTY_MFT_DATA_RESPONSE);
      })
    );
  }

  roleMap$ = this._http.get<ModuleRoleMap>(ROLE_MODULE_MAP_PATH).pipe(
    catchError(() => of(MftDashboardService.EMPTY_MODULE_ROLE_MAP)),
    take(1),
    shareReplay(1)
  );

  /**
   * Signal holding the module-role map fetched from the backend.
   * Uses shareReplay to cache the result and catchError to provide a fallback.
   */
  readonly _roleModuleMap = toSignal(this.roleMap$, {
    initialValue: MftDashboardService.EMPTY_MODULE_ROLE_MAP,
  });

  /**
   * Computed signal for the list of modules the current user is allowed to access.
   * Returns an empty array if the module-role map is not loaded.
   */
  readonly allowedModules = computed(() => {
    const roles = this._roleService.getRoles();
    const moduleMap = this._roleModuleMap();

    // Only compute if role module map is loaded (not empty)
    if (!moduleMap.moduleAccess || Object.keys(moduleMap.moduleAccess).length === 0) {
      return [];
    }

    // Admin roles grant access to all modules
    const rolesSet = new Set(roles);
    if (moduleMap.adminAccess.some(adminRole => rolesSet.has(adminRole))) {
      return Object.keys(moduleMap.moduleAccess);
    }

    // Check module-specific roles
    return getAllowedModulesForUser(roles, moduleMap.moduleAccess);
  });

  /**
   * Returns the list of modules permitted for the current user.
   * @returns Readonly array of module names
   */
  getSiPermittedModules(): readonly string[] {
    return this.allowedModules();
  }

  /**
   * Checks if the role-module map has been loaded from the backend.
   * @returns True if loaded, false otherwise
   */
  isRoleModuleMapLoaded(): boolean {
    return Object.keys(this._roleModuleMap()).length > 0;
  }

  /**
   * Utility to join module names into a comma-separated string, excluding 'All'.
   * @param modules - Array of module names
   * @returns Comma-separated string of module names
   */
  private getModuleParamValue(modules: string[]): string {
    return modules.filter(module => module !== 'All').join(',');
  }

  /**
   * Handles HTTP errors from MFT API calls and displays appropriate toast notifications to the user.
   *
   * @param error - The HTTP error response object containing status code and error details
   *
   * @remarks
   * This method maps different HTTP status codes to user-friendly error messages:
   * - 400: Shows warning toast for invalid request parameters
   * - 403: Shows error toast for access denied/permission issues
   * - 500: Shows error toast for server errors
   * - 0: Shows error toast for network connectivity issues
   * - Other status codes: Shows generic error toast
   *
   * The method prioritizes API-provided error messages from either `error.Message` or `error.message`
   * properties, falling back to default messages when not available.
   */
  handleMftAPIErrors(error: HttpErrorResponse): void {
    let apiMessage: string | undefined;

    // Handle different response types
    if (error.error) {
      if (typeof error.error === 'string') {
        // Text response
        apiMessage = error.error;
      } else if (typeof error.error === 'object') {
        // JSON response
        apiMessage = error.error.Message || error.error.message;
      }
    }

    switch (error.status) {
      case 400:
        this._toastr.warning(apiMessage || 'Invalid request parameters.', 'Invalid Request');
        break;
      case 403:
        this._toastr.error(
          apiMessage || 'You do not have permission to perform this action.',
          'Access Denied'
        );
        break;
      case 500:
        this._toastr.error(apiMessage || 'An unexpected server error occurred.', 'Server Error');
        break;
      default:
        this._toastr.error(apiMessage || 'Failed to fetch dashboard data.', 'Error');
    }
  }
}
