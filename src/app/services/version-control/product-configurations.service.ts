import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@environments/environment.prod';
import {
  VERSION_CONTROL_CONSTANTS,
  ProductConfigurationRequest,
  ProductConfigDetailsResponse,
  EMPTY_CONFIG_VERSIONS_RESPONSE,
  ProductConfigFiltersResponse,
  ProductConfigFilterOptions,
  EMPTY_CONFIG_OPTIONS_RESPONSE,
} from '@models/version-control/version-control.model';
import { HttpBaseService } from '@services/http-base.service';
import { TableColumn } from '@shared/dashboard-widgets/widget.model';
import { formatDate } from '@util/formatting';
import { ToastrService } from 'ngx-toastr';
import { Observable, map, catchError, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductConfigurationsService extends HttpBaseService {
  private envServerVersionPrefix = environment.envServerVersionPrefix;
  private versionControlServiceUrl = environment.envVersionControlServiceUrl;
  private dashboardApiBaseUrl = `${this.versionControlServiceUrl}/api/${this.envServerVersionPrefix}/si/versionControl`;

  private _toastr = inject(ToastrService);

  getVersionDetails(request: ProductConfigurationRequest): Observable<ProductConfigDetailsResponse> {
    const { key, value, ...rest } = request;
    const queryParams = {
      ...rest,
      ...(key?.trim() && value?.trim() ? { key: key.trim(), value: value.trim() } : {}),
    };

    return this.get<ProductConfigDetailsResponse>(
      `${this.dashboardApiBaseUrl}${VERSION_CONTROL_CONSTANTS.PRODUCT_CONFIG_DETAILS_ENDPOINT}`,
      queryParams
    ).pipe(
      map((response: ProductConfigDetailsResponse) => ({
        ...response,
        PageIndex: request.offset,
        PageSize: request.limit,
      })),
      catchError(error => {
        this.handleApiError(error);
        return of(EMPTY_CONFIG_VERSIONS_RESPONSE);
      })
    );
  }

  getFilterOptions(): Observable<ProductConfigFilterOptions> {
    return this.get<ProductConfigFiltersResponse>(`${this.dashboardApiBaseUrl}${VERSION_CONTROL_CONSTANTS.PRODUCT_CONFIG_OPTIONS_ENDPOINT}`, {}).pipe(map(response => response.Data),
      catchError(error => {
        this.handleApiError(error);
        return of(EMPTY_CONFIG_OPTIONS_RESPONSE.Data);
      })
    );
  }

  getTableColumns(): TableColumn[] {
    return [
      {
        name: 'Activity Timestamp',
        columnDef: 'CreateTs',
        cellRenderer: (val) => formatDate(val)
      },
      {
        name: 'Version',
        columnDef: 'Version',
      },
      {
        name: 'Config Additional Key',
        columnDef: 'ConfigAddKey',
      },
      {
        name: 'TransactionKey',
        columnDef: 'ConfigTxnKey',
      },
      {
        name: 'UserId',
        columnDef: 'UserId',
        filterKey: 'UserId',
      },
      {
        name: 'Payload',
        columnDef: 'ConfigPayload',
      }
    ];
  }

  /**
   * Handles API errors specific to clinical dashboard requests by displaying appropriate toast notifications.
   *
   * - Shows a warning toast for 400 Bad Request errors with a custom message.
   * - Shows an error toast for 500 Internal Server Error with a custom message.
   * - Shows a generic error toast for all other error cases.
   *
   * @param error The HTTP error response received from the clinical dashboard API.
   */
  handleApiError(error: HttpErrorResponse): void {
    if (error?.status === 400 && error?.error?.Message) {
      this._toastr.warning(error.error.Message, 'Invalid Request');
    } else if (error?.status === 500 && error?.error?.Message) {
      this._toastr.error(error.error.Message, 'Server Error');
    } else {
      this._toastr.error('Failed to fetch dashboard data.', 'Error');
    }
  }
}
