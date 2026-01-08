import { Component, computed, inject, OnInit, signal, TemplateRef, ViewChild } from '@angular/core';
import { ProductConfigFiltersComponent } from '../product-config-filters/product-config-filters.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { INITIAL_PAGE_INDEX, INITIAL_PAGE_SIZE } from '@models/application-metrics/application-metrics.model';
import {
  ProductConfigDetailsResponse,
  ProductConfigFilterEvents,
  ProductConfigurationRequest,
  ProductConfigVersionInfo,
} from '@models/version-control/version-control.model';
import { TableOptions, PaginationOptions } from '@shared/dashboard-widgets/widget.model';
import { TableWidgetComponent } from '@shared/dashboard-widgets/table-widget/table-widget.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductConfigurationsService } from '@services/version-control/product-configurations.service';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ConfigPayloadPreviewComponent } from '../config-payload-preview/config-payload-preview.component';
import { BehaviorSubject, debounceTime, distinctUntilChanged, filter, map, Subscription } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ICON_SEARCH_MAGNIFYING_GLASS } from '@util/app.constants';
import { VERSION_CONTROL_UI_TEXT } from '@util/version-control.constants';

@Component({
    selector: 'product-configurations',
    imports: [ProductConfigFiltersComponent, TableWidgetComponent, FormsModule],
    templateUrl: './product-configurations.component.html',
    styleUrl: './product-configurations.component.scss'
})
export class ProductConfigurationsComponent implements OnInit {
  _versionService = inject(ProductConfigurationsService);
  _router = inject(Router);
  _dialog = inject(MatDialog);
  _activatedRoute = inject(ActivatedRoute);
  vcText = VERSION_CONTROL_UI_TEXT;
  filterOptions$ = this._versionService.getFilterOptions();
  tableOptions: TableOptions;
  changeLogs = signal<unknown[]>([]);
  tableEmptyMessage = this.vcText.TABLE_EMPTY_DEFAULT_PRODUCT_CONFIG;
  request: ProductConfigurationRequest;
  // Convert observable to signal with loading state tracking
  filterOptions = toSignal(this.filterOptions$, {
    initialValue: undefined,
  });
  // Computed signals for loading and error states
  protected readonly isMasterDataLoading = computed(() => this.filterOptions() === undefined);
  protected readonly hasMasterDataError = computed(() => !this.isMasterDataLoading() && (!this.filterOptions() || this.filterOptions()?.ConfigKeys.length === 0));
  @ViewChild('payloadTemplate', { static: true })
  payloadTemplate!: TemplateRef<Element>;
  category = signal<string>('');
  subscriptions: Subscription[] = [];
  searchText = '';
  searchDebounce$: BehaviorSubject<string> = new BehaviorSubject('');
  selectedFilters!: ProductConfigFilterEvents;
  showClearButton: boolean = false;
  iconSearchMagnifying = ICON_SEARCH_MAGNIFYING_GLASS;
  searchDisabled = true;

  constructor() {
    this.request = ProductConfigurationRequest.createNew();
    this.tableOptions = new TableOptions();
    this.tableOptions.paginationOptions = {
      pageIndex: INITIAL_PAGE_INDEX,
      pageSize: INITIAL_PAGE_SIZE,
      totalRows: 0,
    };
  }

  ngOnInit() {
    this.setupTable();
    this.initSearch();
  }

  setupTable() {
    this._activatedRoute.data.subscribe(data => {
      this.category.set(data['categoryCode']);
    });
    this.tableOptions.columns = this._versionService.getTableColumns();

    const payloadColumn = this.tableOptions.columns?.find(col => col.name === 'Payload');
    if (!payloadColumn) return;
    payloadColumn.template = this.payloadTemplate;
  }

  onFilterApply(events: ProductConfigFilterEvents) {
    this.request = ProductConfigurationRequest.createNew(events.startDate, events.endDate, events.module, events.configKey, events.businessFlow);
    this.selectedFilters = events;
    this.searchDisabled = !this.searchDisabled;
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

  getVersionDetails(request: ProductConfigurationRequest) {
    this._versionService.getVersionDetails(request).subscribe({
      next: (response: ProductConfigDetailsResponse) => {
        if (response.Data.length > 0) {
          this.changeLogs.set(response.Data);
          this.tableOptions.paginationOptions = {
            pageIndex: response.PageIndex,
            pageSize: response.PageSize,
            totalRows: response.TotalCount,
          };
        } else {
          this.changeLogs.set([]);
          this.tableOptions.paginationOptions = {
            pageIndex: response.PageIndex,
            pageSize: response.PageSize,
            totalRows: response.TotalCount,
          };
          this.tableEmptyMessage = this.vcText.TABLE_NO_DATA;
        }
      },
      error: (error: Error) => {
        console.error('Error fetching version details:', error);
      },
    });
  }

  onTableAction(row: ProductConfigVersionInfo) {
    const modalData = {
      payload: row.ConfigPayload,
    };
    const config: MatDialogConfig = {
      hasBackdrop: true,
      disableClose: true,
      ariaLabel: this.vcText.MODAL_MORE_DETAILS,
      data: {
        modalData,
      },
      width: '80%',
      minWidth: 400,
    };
    this._dialog.open(ConfigPayloadPreviewComponent, config);
  }

  clearFilter() {
    this.request = ProductConfigurationRequest.createNew(
      this.selectedFilters.startDate,
      this.selectedFilters.endDate,
      this.selectedFilters.module,
      this.selectedFilters.configKey,
      this.selectedFilters.businessFlow
    );
    this.showClearButton = false;
    this.getVersionDetails(this.request);
    this.searchText = '';
  }

  searchByUserId(searchText: string): void {
    if (!searchText || searchText.trim() === '') {
      this.clearFilter();
      return;
    }
    this.request.user = searchText.trim();
    this.request.offset = INITIAL_PAGE_INDEX; // Reset to first page on new search
    this.getVersionDetails(this.request);
  }

  initSearch() {
    this.subscriptions.push(
      this.searchDebounce$
        .pipe(
          debounceTime(500),
          distinctUntilChanged(),
          filter((value: string) => value != null && value.trim() !== '')
        )
        .subscribe(
          (value: string) => {
            this.showClearButton = true;
            this.searchByUserId(value);
          },
          error => {
            this.clearFilter();
          }
        )
    );
  }

  onSearchInput(searchData: string) {
    if(searchData && searchData.trim() === ''){
      this.clearFilter();
    }
    this.searchDebounce$.next(searchData);
  }
}
