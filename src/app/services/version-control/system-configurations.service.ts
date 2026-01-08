import { environment } from '@environments/environment.prod';
import {
  EMPTY_CATEGORY_RESPONSE,
  EMPTY_DETAILS_RESPONSE,
  MasterDataRow,
  MasterDataTree,
  VERSION_CONTROL_CONSTANTS,
  VersionControlDetailsResponse,
  VersionControlMasterResponse,
  VersionControlRequest,
  VersionInfo
} from '@models/version-control/version-control.model';
import { inject, Injectable } from '@angular/core';
import { HttpBaseService } from '@services/http-base.service';
import { catchError, map, Observable, of } from 'rxjs';
import { TableColumn } from '@shared/dashboard-widgets/widget.model';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class SystemConfigurationsService extends HttpBaseService {
  private envServerVersionPrefix = environment.envServerVersionPrefix;
  private dashboardServiceUrl = environment.envDashboardServiceUrl;
  private dashboardApiBaseUrl = `${this.dashboardServiceUrl}/api/${this.envServerVersionPrefix}/si/dashboard`;

  private _toastr = inject(ToastrService);

  getVersionDetails(request: VersionControlRequest): Observable<VersionControlDetailsResponse> {
    const { key, value, subCategoryType, ...rest } = request;
    const queryParams = {
      ...rest,
      ...(key?.trim() && value?.trim() ? { key: key.trim(), value: value.trim() } : {}),
      ...(subCategoryType?.trim() ? { subCategoryType: subCategoryType.trim() } : {})
    };

    return this.get<VersionControlDetailsResponse>(
      `${this.dashboardApiBaseUrl}${VERSION_CONTROL_CONSTANTS.DETAILS_ENDPOINT}`,
      queryParams
    ).pipe(
      map((response: VersionControlDetailsResponse) => ({
        ...response,
        Data: this.mapVersionInfo(response.Data),
        offset: request.offset,
        limit: request.limit
      })),
      catchError((error) => {
        this.handleApiError(error);
        return of(EMPTY_DETAILS_RESPONSE);
      })
    );
  }

  getMasterData(): Observable<MasterDataTree[]> {
    return this.get<VersionControlMasterResponse>(
      `${this.dashboardApiBaseUrl}${VERSION_CONTROL_CONSTANTS.CATEGORY_ENDPOINT}`,
      {}
    ).pipe(
      map((response: VersionControlMasterResponse) => this.createMasterDataTree(response.Data)),
      catchError((error) => {
        this.handleApiError(error);
        return of(EMPTY_CATEGORY_RESPONSE);
      })
    );
  }

  /**
   * Converts flat master data rows into a parent-child tree structure.
   */
  createMasterDataTree(rows: MasterDataRow[]): MasterDataTree[] {
    const categoryMap = new Map<string, Map<string, Set<string>>>();

    for (const row of rows) {
      if (!categoryMap.has(row.Category)) {
        categoryMap.set(row.Category, new Map());
      }
      const subCatMap = categoryMap.get(row.Category)!;
      if (!subCatMap.has(row.SubCategory)) {
        subCatMap.set(row.SubCategory, new Set());
      }
      subCatMap.get(row.SubCategory)!.add(row.SubCategoryType);
    }

    return Array.from(categoryMap.entries()).map(([category, subCatMap]) => ({
      category,
      subCategories: Array.from(subCatMap.entries()).map(([subCategory, typesSet]) => ({
        subCategory,
        types: Array.from(typesSet)
      }))
    }));
  }

  getTableColumns(): TableColumn[] {
    return [
      {
        name: 'Category',
        columnDef: 'Category',
        filterKey: 'Category'
      },
      {
        name: 'Sub-Category',
        columnDef: 'SubCategory',
        filterKey: 'SubCategory'
      },
      {
        name: 'Sub-Category Type',
        columnDef: 'SubCategoryType',
        filterKey: 'SubCategoryType'
      },
      {
        name: 'Activity Timestamp',
        columnDef: 'ActivityTimeStamp',
        filterKey: 'ActivityTimeStamp'
      },
      {
        name: 'Created By',
        columnDef: 'CreatedBy',
        filterKey: 'CreatedBy'
      },
      {
        name: 'Version Change',
        columnDef: 'Version',
        filterKey: 'Version'
      },
      {
        name: '',
        columnDef: 'Actions',
        filterKey: 'Actions'
      }
    ];
  }

  mapVersionInfo(data: VersionInfo[]): VersionInfo[] {
    return Array.isArray(data) ? data.map((item: VersionInfo) => new VersionInfo(item)) : [];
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
