import { ComponentFixture, inject, TestBed } from '@angular/core/testing';
import { TableWidgetComponent } from './table-widget.component';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSortable, MatSortModule } from '@angular/material/sort';
import { MatSort } from '@angular/material/sort';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  BrowserAnimationsModule,
  NoopAnimationsModule,
} from '@angular/platform-browser/animations';

describe('TableWidgetComponent', () => {
  let component: TableWidgetComponent<any>;
  let fixture: ComponentFixture<TableWidgetComponent<any>>;
  let mockMatSort: MatSort;

  beforeEach(async () => {
    mockMatSort = jasmine.createSpyObj('MatSort', ['sort']);
    await TestBed.configureTestingModule({
    imports: [
        MatDialogModule,
        MatTableModule,
        MatSortModule,
        BrowserAnimationsModule,
        NoopAnimationsModule,
        TableWidgetComponent,
    ],
    schemas: [NO_ERRORS_SCHEMA],
    providers: [
        { provide: MatSort, useValue: mockMatSort }, // Mock MatSort
    ]
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TableWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should set matSorting when sorting input is provided', () => {
    const mockSorting: MatSortable = {
      id: 'name',
      start: 'asc',
      disableClear: false,
    };

    component.sorting = mockSorting;

    expect(component.matSorting).toEqual(mockSorting);
  });

  it('should initialize with correct dataSource', () => {
    const data = [{ id: 1, name: 'Test' }];
    component.dataSource = data;
    fixture.detectChanges();
    expect(component._dataSource).toEqual(data);
    expect(component.matDataSource.data).toEqual(data);
  });

  it('should emit onSort when sorting is applied', () => {
    const sortState = { active: 'name', direction: 'asc' };
    spyOn(component.onSort, 'emit');

    component.onSortTable(sortState);
    expect(component.onSort.emit).toHaveBeenCalledWith(sortState);
  });

  it('should initialize with correct pagination options', () => {
    const paginationOptions = {
      pageSize: 20,
      pageIndex: 1,
      totalRows: 100,
    };
    component.paginationOptions = paginationOptions;
    fixture.detectChanges();
    expect(component.pagination.pageSize).toBe(20);
    expect(component.pagination.pageIndex).toBe(1);
    expect(component.pagination.totalRows).toBe(100);
  });


  it('should emit onPageChange when page is changed', () => {
    const event = { page: 2, itemsPerPage: 10 };
    spyOn(component.pageChange, 'emit');

    component.onPageChange(event);
    expect(component.pageChange.emit).toHaveBeenCalledWith({
      pageIndex: 2,
      pageSize: 10,
      totalRows: component.pagination.totalRows,
    });
  });

  it('should return correct range of items', () => {
    component.pagination.pageIndex = 2;
    component.pagination.pageSize = 10;
    component.pagination.totalRows = 45;
    expect(component.getRange()).toBe('Showing 11 to 20 of 45 items');
  });

  it('should emit onPageSizeChange when page size is changed', () => {
    spyOn(component.pageSizeChange, 'emit');

    component.pagination.pageSize = 20;
    component.onPageSizeChange();

    expect(component.pageSizeChange.emit).toHaveBeenCalledWith(
      component.pagination
    );
  });

  it('should add column, row, header row definitions and no data row to MatTable', () => {
    const mockColumnDefs = [
      { columnDef: 'name', header: 'Name' },
      { columnDef: 'age', header: 'Age' },
    ];
    const mockRowDefs = [{ rowDef: 'nameRow' }];
    const mockHeaderRowDefs = [{ headerRowDef: 'headerRow' }];
    const mockNoDataRow = { noDataRow: 'No data available' };

    component.columnDefs = mockColumnDefs as any;
    component.rowDefs = mockRowDefs as any;
    component.headerRowDefs = mockHeaderRowDefs as any;
    component.noDataRow = mockNoDataRow as any;

    const tableSpy = spyOn(component.table, 'addColumnDef');
    const rowSpy = spyOn(component.table, 'addRowDef');
    const headerSpy = spyOn(component.table, 'addHeaderRowDef');

    component.ngAfterContentInit();

    expect(tableSpy).toHaveBeenCalledTimes(mockColumnDefs.length);
    expect(rowSpy).toHaveBeenCalledTimes(mockRowDefs.length);
    expect(headerSpy).toHaveBeenCalledTimes(mockHeaderRowDefs.length);
  });

  it('should set id', ()=> {
    component.setId = 'sample-id';
    expect(component.id).toEqual('sample-id');
  })

  it('should set table settings and displayed columns', ()=> {
    const mockTableSettings = [ {
      name: 'Source Module',
      columnDef: 'srcModule',
      filterKey: 'src_module',
    },
    {
      name: 'Destination Module',
      columnDef: 'dstModule',
      filterKey: 'dst_module',
    },]
    component.tableSettings = mockTableSettings;

    expect(component.matTableSettings).toBeDefined();
    expect(component.displayedColumns.length).toBe(2);
    expect(component.displayedColumns).toEqual(['srcModule','dstModule'])
  })

  it('should set pagination options correctly', () => {
    const options = { pageSize: 10, pageIndex: 1, totalRows: 100 };

    component.paginationOptions = options;

    expect(component.pagination.pageSize).toBe(10);
    expect(component.pagination.pageIndex).toBe(1);
    expect(component.pagination.totalRows).toBe(100);
  });

  it('should not set pagination options if options are not provided', () => {
    const options = null;

    component.paginationOptions = options;

    expect(component.pagination.pageSize).toBe(10);
    expect(component.pagination.pageIndex).toBe(1);
    expect(component.pagination.totalRows).toBe(0);
  });

  it('should set noDataColSpan and initialize sorting', () => {
    component.displayedColumns = ['col1', 'col2', 'col3'];
    component.sort = new MatSort();
    component.matSorting = { id: 'col1', start: 'asc', disableClear: false };
    component.matDataSource = new MatTableDataSource();

    component.ngAfterViewInit();

    expect(component.noDataColSpan).toBe(3);
    expect(component.sort.active).toBe('col1');
    expect(component.sort.direction).toBe('asc');
    expect(component.matDataSource.sort).toBe(component.sort);
  });
});
