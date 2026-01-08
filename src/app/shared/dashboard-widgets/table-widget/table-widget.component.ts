import {
  AfterContentChecked,
  AfterContentInit,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  ContentChildren,
  effect,
  EventEmitter,
  Inject,
  input,
  Input,
  OnInit,
  Output,
  QueryList,
  signal,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort, MatSortable, MatSortHeader } from '@angular/material/sort';
import { MatColumnDef, MatHeaderRowDef, MatNoDataRow, MatRowDef, MatTable, MatTableDataSource, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRow, MatRow } from '@angular/material/table';
import { PaginationOptions, TableColumn } from '../widget.model';
import { PageChangedEvent, PaginationModule } from 'ngx-bootstrap/pagination';
import { INITIAL_PAGE_SIZE } from 'src/app/models/application-metrics/application-metrics.model';
import { uniqueId } from 'lodash-es';
import { FormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-table-widget',
    templateUrl: './table-widget.component.html',
    styleUrls: ['./table-widget.component.scss', '../dashboard-widgets.shared.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatTable,
        MatSort,
        MatColumnDef,
        MatHeaderCellDef,
        MatHeaderCell,
        MatSortHeader,
        MatCellDef,
        MatCell,
        NgTemplateOutlet,
        MatHeaderRowDef,
        MatHeaderRow,
        MatRowDef,
        MatRow,
        MatNoDataRow,
        FormsModule,
        PaginationModule,
        NgTemplateOutlet,
        MatIconModule
    ],
    providers: [MatSort]
})
export class TableWidgetComponent<T>
  implements OnInit, AfterContentInit, AfterContentChecked, AfterViewInit {
  public matTableSettings: Array<TableColumn> = [];
  public matSorting!: MatSortable;
  _dataSource: any;
  _initialPageSize = INITIAL_PAGE_SIZE;
  id: string = uniqueId();
  @Input('dataSource') set dataSource(data: any[]) {
    this._dataSource = data;
    this.setTableDataSource(data);
  }
  @Input('title') title = '';
  @Input() set sorting(sorting: MatSortable) {
    this.matSorting = sorting;
  }
  @Input('showDetailModal') showDetailedModal: boolean = false;
  @Input('showTableInModal') showTableInModal: boolean = false;
  @Input('tableSettings') set tableSettings(settings: any) {
    this.matTableSettings = settings;
    this.displayedColumns = this.matTableSettings.map(
      (tableColumn: TableColumn) => tableColumn.columnDef
    );
  }

  @Input()
  set itemsPerPage(v: number) {
    if (this.pagination.pageSize !== v) {
      this.pagination.pageSize = v;
    }
  }

  @Input()
  set totalItems(v: number) {
    if (this.pagination.totalRows !== v) {
      this.pagination.totalRows = v;
    }
  }

  @Input('paginationOptions') set paginationOptions(updates: Partial<PaginationOptions> | null) {
    if (!updates) return;

    // Filter out invalid values and create new object
    const options: Partial<PaginationOptions> = {};

    if (updates.pageSize !== undefined && updates.pageSize > 0) {
      options.pageSize = updates.pageSize;
    }

    if (updates.pageIndex !== undefined && updates.pageIndex >= 1) {
      options.pageIndex = updates.pageIndex;
    }

    if (updates.totalRows !== undefined && updates.totalRows >= 0) {
      options.totalRows = updates.totalRows;
    }

    // Create new pagination object with valid updates
    this.pagination = {
      ...this.pagination,
      ...options
    };

    // Always trigger change detection for pagination updates
    this.cdrf.detectChanges();
  }

  @Input('id') set setId(value: string) {
    this.id = value;
  }

  @Output('onSort') onSort = new EventEmitter();
  @Output('onPageChange') pageChange = new EventEmitter();
  @Output('onPageSizeChange') pageSizeChange = new EventEmitter();

  @ContentChildren(MatHeaderRowDef) headerRowDefs!: QueryList<MatHeaderRowDef>;
  @ContentChildren(MatRowDef) rowDefs!: QueryList<MatRowDef<T>>;
  @ContentChildren(MatColumnDef) columnDefs!: QueryList<MatColumnDef>;
  @ContentChild(MatNoDataRow) noDataRow!: MatNoDataRow;
  @ViewChild(MatTable, { static: true }) table!: MatTable<T>;
  @ViewChild('rowDetails', { static: true }) rowDetails!: TemplateRef<any>;
  @Input() emptyMessage: string = "No data available";
  noRecordsImg = "/assets/images/no-records-mag.png"

  sort!: MatSort;
  matDataSource: any;
  noDataColSpan = 1;
  defaultPageSize = 10;
  displayedColumns: string[] = [];
  totalPages: number = 0;
  pagination: PaginationOptions = {
    totalRows: 0,
    pageIndex: 1,
    pageSize: 10
  };
  // Signal to track expanded row
  expandedRow = signal<T | null>(null);
  expandableRowTemplate = input<TemplateRef<any>>();

  constructor(
    @Inject(MatSort) _matSort: MatSort,
    public dialog: MatDialog,
    public cdrf: ChangeDetectorRef
  ) {
    this.sort = _matSort;

    effect(() => {
      // This will run whenever expandableRowTemplate changes
      this.updateDisplayedColumns();
    });
  }

  ngAfterViewInit(): void {
    this.noDataColSpan = this.displayedColumns.length;
    if (this.sort && this.matSorting) {
      this.sort.sort(this.matSorting);
      this.matDataSource.sort = this.sort;
    }
  }

  ngAfterContentChecked(): void {
    this.cdrf.detectChanges();
  }

  ngAfterContentInit() {
    this.columnDefs.forEach((columnDef) => this.table.addColumnDef(columnDef));
    this.rowDefs.forEach((rowDef) => this.table.addRowDef(rowDef));
    this.headerRowDefs.forEach((headerRowDef) =>
      this.table.addHeaderRowDef(headerRowDef)
    );
    this.table.setNoDataRow(this.noDataRow);
  }

  ngOnInit(): void {

  }

  updateDisplayedColumns() {
    // Add 'expand' column at start if expandableRowTemplate is present
    this.displayedColumns = this.matTableSettings.map((c) => c.columnDef);
    if (this.expandableRowTemplate()) {
      if (!this.displayedColumns.includes('expand')) {
        this.displayedColumns = ['expand', ...this.displayedColumns];
      }
    } else {
      // Remove 'expand' if no template
      this.displayedColumns = this.displayedColumns.filter((col) => col !== 'expand');
    }
    this.noDataColSpan = this.displayedColumns.length;
    this.cdrf.markForCheck();
  }

  setTableDataSource(data: any) {
    this.matDataSource = new MatTableDataSource<any>(data);
  }

  onSortTable(sortState: any) {
    this.onSort.emit(sortState);
  }

  onPageChange(event: PageChangedEvent) {
    this.pagination.pageIndex = event.page;
    this.pagination.pageSize = event.itemsPerPage;
    this.pageChange.emit(this.pagination);
  }

  getRange(): string {
    const startItem = (this.pagination.pageIndex - 1) * this.pagination.pageSize + 1;
    const endItem = Math.min(this.pagination.pageIndex * this.pagination.pageSize, this.pagination.totalRows);
    return `Showing ${startItem} to ${endItem} of ${this.pagination.totalRows} items`;
  }

  onPageSizeChange() {
    this.pageSizeChange.emit(this.pagination);
  }

  /** Checks whether an element is expanded. */
  isExpanded(element: T) {
    return this.expandedRow() === element;
  }

  // Method to toggle row expansion
  toggleRow(row: T) {
    this.expandedRow.update(current =>
      current === row ? null : row
    );
  }
}
