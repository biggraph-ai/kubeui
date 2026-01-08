import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { INITIAL_PAGE_INDEX, INITIAL_PAGE_SIZE } from '@models/application-metrics/application-metrics.model';
import {
  VersionInfo,
  VersionControlRequest,
  VersionControlDetailsResponse,
  ConfigurationFilterEvents,
} from '@models/version-control/version-control.model';
import { SystemConfigurationsService } from '@services/version-control/system-configurations.service';
import { TableWidgetComponent } from '@shared/dashboard-widgets/table-widget/table-widget.component';
import { TableOptions, PaginationOptions } from '@shared/dashboard-widgets/widget.model';
import { CategoryFiltersComponent } from '../category-filters/category-filters.component';
import { VERSION_CONTROL_UI_TEXT } from '@util/version-control.constants';

@Component({
    selector: 'app-system-configurations',
    imports: [CategoryFiltersComponent, TableWidgetComponent],
    templateUrl: './system-configurations.component.html',
    styleUrls: ['../../application-metrics/application-metrics.shared.css', './system-configurations.component.scss']
})
export class SystemConfigurationsComponent {
  _versionService = inject(SystemConfigurationsService);
  _activatedRoute = inject(ActivatedRoute);
  vcText = VERSION_CONTROL_UI_TEXT;
  masterData$ = this._versionService.getMasterData();
  tableOptions: TableOptions;
  changeLogs = signal<VersionInfo[]>([]);
  tableEmptyMessage = this.vcText.TABLE_EMPTY_DEFAULT_SYSTEM_CONFIG
  request: VersionControlRequest;
  // Convert observable to signal with loading state tracking
  masterData = toSignal(this.masterData$, {
    initialValue: undefined,
  });
  category = signal<string>('');


  // Computed signals for loading and error states
  protected readonly isMasterDataLoading = computed(() => this.masterData() === undefined);
  protected readonly hasMasterDataError = computed(() => !this.isMasterDataLoading() && (!this.masterData() || this.masterData()!.length === 0));

  constructor() {
    this.request = VersionControlRequest.createNew('', '', '', '');
    this.tableOptions = new TableOptions();
    this.tableOptions.paginationOptions = {
      pageIndex: INITIAL_PAGE_INDEX,
      pageSize: INITIAL_PAGE_SIZE,
      totalRows: 0,
    };
  }

  ngOnInit() {
    this.tableOptions.columns = this._versionService.getTableColumns();
    this._activatedRoute.data.subscribe(data => {
      this.category.set(data['categoryCode']);
    });
  }

  onFilterApply(data: ConfigurationFilterEvents) {
    this.request = VersionControlRequest.createNew(data.startDate, data.endDate, data.category, data.subCategory);
    this.request.subCategoryType = data.subCategoryType;
    this.getVersionDetails(this.request);
  }

  onPageChange(event: PaginationOptions) {
    this.request.offset = event.pageIndex;
    this.request.limit = event.pageSize;
    this.getVersionDetails(this.request);
  }

  onPageSizeChange(event: PaginationOptions) {
    this.request.offset = INITIAL_PAGE_INDEX;
    this.request.limit = event.pageSize;
    this.getVersionDetails(this.request);
  }

  getVersionDetails(request: VersionControlRequest) {
    this._versionService.getVersionDetails(request).subscribe({
      next: (response: VersionControlDetailsResponse) => {
        this.changeLogs.set(response.Data);
        this.tableOptions.paginationOptions = {
          pageIndex: response.PageIndex,
          pageSize: response.PageSize,
          totalRows: response.TotalCount,
        };
      },
      error: (error: Error) => {
        console.error('Error fetching version details:', error);
      },
    });
  }
}
