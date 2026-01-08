import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { ProductConfigurationsComponent } from './product-configurations.component';
import { ProductConfigurationsService } from '@services/version-control/product-configurations.service';
import { MatDialog } from '@angular/material/dialog';
import { ProductConfigDetailsResponse, ProductConfigFilterEvents, ProductConfigVersionInfo } from '@models/version-control/version-control.model';
import { INITIAL_PAGE_INDEX, INITIAL_PAGE_SIZE } from '@models/application-metrics/application-metrics.model';
import { ActivatedRoute } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

const mockFilterOptions = {
  ConfigKeys: ['ErrorCodeList', 'MaskingFile', 'BusinessRulesErrorCodesFile', 'FilterFile', 'LogOptionalFields', 'BusinessRulesFile'],
  Modules: ['MEM', 'PRV'],
  BusinessFlows: {
    MEM: ['CreateMember', 'UpdateMember', 'InquireMember'],
    PRV: ['CreateProvider', 'UpdateProvider', 'InquireProvider'],
  },
};
const mockChangeLogs = [
  {
    ConfigKey: 'FilterFile',
    SiModule: 'PRV',
    BusinessFlow: 'InquireProvider',
    Version: 540,
    CreateTs: '2025-08-01T09:49:30.951Z',
    UserId: 'royden.fernandes@gainwelltechnologies.com',
    ConfigTxnKey: '70305122-c8e1-4735-815d-30f601a17500',
    ConfigAddKey: 'DEFAULT',
    ConfigPayload: '[{"test":"value"},{"test":"value"},{"test":"value"}]',
  },
  {
    ConfigKey: 'FilterFile',
    SiModule: 'PRV',
    BusinessFlow: 'InquireProvider',
    Version: 540,
    CreateTs: '2025-08-01T09:49:30.951Z',
    UserId: 'royden.fernandes@gainwelltechnologies.com',
    ConfigTxnKey: '8468855c-2659-41d3-94e2-9c419804a10d',
    ConfigAddKey: 'DEFAULT',
    ConfigPayload: '[{"test":"value"},{"test":"value"},{"test":"value"}]',
  },
  {
    ConfigKey: 'FilterFile',
    SiModule: 'PRV',
    BusinessFlow: 'InquireProvider',
    Version: 540,
    CreateTs: '2025-08-01T09:49:30.951Z',
    UserId: 'royden.fernandes@gainwelltechnologies.com',
    ConfigTxnKey: 'c96820f2-6ba1-43cd-b5a8-23ca2d0e5ac4',
    ConfigAddKey: 'DEFAULT',
    ConfigPayload: '[{"test":"value"},{"test":"value"},{"test":"value"}]',
  },
];
const tableColumns = [
  {
    name: 'Activity Timestamp',
    columnDef: 'CreateTs',
  },
  {
    name: 'Version',
    columnDef: 'Version',
  },
  {
    name: 'Config Additional Key',
    columnDef: 'AdditionalKey',
  },
  {
    name: 'TransactionKey',
    columnDef: 'TransactionKey',
  },
  {
    name: 'UserId',
    columnDef: 'UserId',
    filterKey: 'UserId',
  },
  {
    name: 'Payload',
    columnDef: 'Payload',
  },
];
describe('ProductConfigurationsComponent', () => {
  let component: ProductConfigurationsComponent;
  let fixture: ComponentFixture<ProductConfigurationsComponent>;
  let mockService: jasmine.SpyObj<ProductConfigurationsService>;
  let mockDialog: jasmine.SpyObj<MatDialog>;

  const mockResponse: ProductConfigDetailsResponse = {
    Data: mockChangeLogs,
    Message: 'Success',
    PageIndex: 0,
    PageSize: 10,
    TotalCount: 1,
  };

  beforeEach(async () => {
    mockService = jasmine.createSpyObj('ProductConfigurationsService', ['getFilterOptions', 'getTableColumns', 'getVersionDetails']);
    mockDialog = jasmine.createSpyObj('MatDialog', ['open']);

    mockService.getFilterOptions.and.returnValue(of(mockFilterOptions));
    mockService.getTableColumns.and.returnValue(tableColumns);
    mockService.getVersionDetails.and.returnValue(of(mockResponse));
    const activatedRoute = {
      data: of({
        label: 'Product Configurations',
        categoryCode: 'product-configurations',
      }),
    } as any;
    await TestBed.configureTestingModule({
      imports: [ProductConfigurationsComponent, BrowserAnimationsModule],
      providers: [
        { provide: ProductConfigurationsService, useValue: mockService },
        { provide: MatDialog, useValue: mockDialog },
        { provide: ActivatedRoute, useValue: activatedRoute },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductConfigurationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render filter options in the template', () => {
    fixture.detectChanges();
    const filterElement = fixture.nativeElement.querySelector('[data-testId="version-control-form"]');
    expect(filterElement).toBeTruthy();
  });

  it('should call getVersionDetails and update changeLogs on filter apply', () => {
    const filterEvents: ProductConfigFilterEvents = {
      startDate: '2024-01-01',
      endDate: '2024-01-02',
      module: 'PRV',
      configKey: 'FilterFile',
      businessFlow: 'CreateProvider',
    };
    spyOn(component, 'getVersionDetails').and.callThrough();
    component.onFilterApply(filterEvents);
    expect(component.getVersionDetails).toHaveBeenCalled();
    expect(component.selectedFilters).toEqual(filterEvents);
    expect(component.searchDisabled).toBe(false);
    expect(component.changeLogs()).toEqual(mockChangeLogs);
  });

  it('should update pagination and fetch data on page change', () => {
    const event = { pageIndex: 2, pageSize: 20, totalRows: 1 };
    spyOn(component, 'getVersionDetails').and.callThrough();
    component.onPageChange(event);
    expect(component.request.offset).toBe(2);
    expect(component.request.limit).toBe(20);
    expect(component.getVersionDetails).toHaveBeenCalledWith(component.request);
  });

  it('should reset page index and fetch data on page size change', () => {
    const event = { pageIndex: 0, pageSize: 50, totalRows: 1 };
    spyOn(component, 'getVersionDetails').and.callThrough();
    component.onPageSizeChange(event);
    expect(component.request.offset).toBe(INITIAL_PAGE_INDEX);
    expect(component.request.limit).toBe(50);
    expect(component.getVersionDetails).toHaveBeenCalledWith(component.request);
  });

  it('should show empty message when no change logs returned', () => {
    mockService.getVersionDetails.and.returnValue(
      of({
        Data: [],
        Message: '',
        PageIndex: 0,
        PageSize: 10,
        TotalCount: 0,
      })
    );
    component.getVersionDetails(component.request);
    expect(component.tableEmptyMessage).toContain('No change logs available');
  });

  it('should handle error in getVersionDetails gracefully', () => {
    const error = new Error('Test error');
    mockService.getVersionDetails.and.returnValue(throwError(() => error));
    spyOn(console, 'error');
    component.getVersionDetails(component.request);
    expect(console.error).toHaveBeenCalledWith('Error fetching version details:', error);
  });

  it('should open dialog with payload on table action', () => {
    const row: ProductConfigVersionInfo = mockChangeLogs[0];
    component.onTableAction(row);
    expect(mockDialog.open).toHaveBeenCalled();
    const configArg = mockDialog.open.calls.mostRecent().args[1] as any;
    expect(configArg.data.modalData.payload).toEqual(row.ConfigPayload);
  });

  it('should clear filter and reset search text', () => {
    component.selectedFilters = {
      startDate: '2024-01-01',
      endDate: '2024-01-02',
      module: 'PRV',
      configKey: 'FilterFile',
      businessFlow: 'CreateProvider',
    };
    spyOn(component, 'getVersionDetails');
    component.showClearButton = true;
    component.searchText = 'test';
    component.clearFilter();
    expect(component.showClearButton).toBe(false);
    expect(component.searchText).toBe('');
    expect(component.getVersionDetails).toHaveBeenCalled();
  });

  it('should search by user id and fetch results', () => {
    spyOn(component, 'getVersionDetails');
    component.searchByUserId('user123');
    expect(component.request.user).toBe('user123');
    expect(component.request.offset).toBe(INITIAL_PAGE_INDEX);
    expect(component.getVersionDetails).toHaveBeenCalledWith(component.request);
  });

  it('should clear filter if search text is empty', () => {
    spyOn(component, 'clearFilter');
    component.searchByUserId('');
    expect(component.clearFilter).toHaveBeenCalled();
  });

  it('should debounce search input and call searchByUserId', fakeAsync(() => {
    component.searchDisabled = false;
    fixture.detectChanges();

    // Spy on searchByUserId
    spyOn(component, 'searchByUserId').and.callThrough();

    // Ensure debounce subscription is active
    component.initSearch();

    // Simulate user typing in the input
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#searchInput');
    expect(input).toBeTruthy();
    input.value = 'user@email.com';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    // Simulate ngModelChange (this triggers onSearchInput)
    component.onSearchInput('user@email.com');
    fixture.detectChanges();

    // Advance debounce time
    tick(500);

    // Assert
    expect(component.searchByUserId).toHaveBeenCalledWith('user@email.com');
  }));

  it('should handle error in search debounce and call clearFilter', fakeAsync(() => {
    component.searchDebounce$ = new BehaviorSubject<string>('error');
    spyOn(component, 'clearFilter');
    // Simulate error in subscription
    component.initSearch();
    component.searchDebounce$.error(new Error('Test'));
    tick(500);
    expect(component.clearFilter).toHaveBeenCalled();
  }));
});
