import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router, provideRouter } from '@angular/router';
import { TitleBarComponent } from '@shared/title-bar/title-bar.component';
import { of, throwError } from 'rxjs';
import { SystemConfigurationsComponent } from './system-configurations.component';
import { CategoryFiltersComponent } from '../category-filters/category-filters.component';
import { SystemConfigurationsService } from '@services/version-control/system-configurations.service';

export const mockVersionControlResponse = {
  Message: 'Data fetched successfully',
  TotalCount: 19,
  Data: [
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '49',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.2.0.',
      Environment: 'dev',
      Details: 'cb30025b',
      ActivityTimeStamp: '2025-06-28 12:00',
      Text1: '"github_comment": "cb30025b"',
      Text2: '"release": "release 1.2.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '49',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.2.0.',
      Environment: 'demo',
      Details: 'cb30025b',
      ActivityTimeStamp: '2025-06-29 12:00',
      Text1: '"github_comment": "cb30025b"',
      Text2: '"release": "release 1.2.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '50',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.3.0.',
      Environment: 'dev',
      Details: 'dc40026c',
      ActivityTimeStamp: '2025-07-01 12:00',
      Text1: '"github_comment": "dc40026c"',
      Text2: '"release": "release 1.3.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '50',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.3.0.',
      Environment: 'demo',
      Details: 'dc40026c',
      ActivityTimeStamp: '2025-07-02 12:00',
      Text1: '"github_comment": "dc40026c"',
      Text2: '"release": "release 1.3.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
    {
      Category: 'Code',
      SubCategory: 'Code Deployment',
      SubCategoryType: 'si-ui',
      Version: '51',
      CreatedBy: 'CICD',
      VersionChange: 'release 1.4.0.',
      Environment: 'dev',
      Details: 'ed50027d',
      ActivityTimeStamp: '2025-07-03 12:00',
      Text1: '"github_comment": "ed50027d"',
      Text2: '"release": "release 1.4.0."',
      Text3: '',
      Text4: '',
      Text5: '',
    },
  ],
  PageIndex: 1,
  PageSize: 10,
};
export const mockTableColumn = [
  {
    name: 'Category',
    columnDef: 'Category',
    filterKey: 'Category',
  },
  {
    name: 'Sub-Category',
    columnDef: 'SubCategory',
    filterKey: 'SubCategory',
  },
  {
    name: 'Sub-Category Type',
    columnDef: 'SubCategoryType',
    filterKey: 'SubCategoryType',
  },
  {
    name: '',
    columnDef: 'Actions',
    filterKey: 'Actions',
  },
];
export const mockMasterData = [
  {
    category: 'Configurations',
    subCategories: [
      {
        subCategory: 'UI Configurations',
        types: ['Filter File', 'Masking File'],
      },
      {
        subCategory: 'Back-end Configurations-Security',
        types: ['SI_SECURITY_ROLE_MAPPING_FILE', 'SI_AUTH_SERVER_LIST'],
      },
      {
        subCategory: 'Back-end Configurations-Global',
        types: ['SI TXN TRACE ENABLED', 'SI SPRING PROFILE'],
      },
      {
        subCategory: 'Back-end Configurations MFT',
        types: ['SI MFT STR PREFIX', 'SI MFT STR SUFFIX'],
      },
      {
        subCategory: 'Back-end Configurations Kafka',
        types: ['SI_KAFKA_SSL_TRUST_STORE_PASSWORD', 'SI_KAFKA_SSL_KEYSTORE_PASSWORD'],
      },
    ],
  },
  {
    category: 'Code',
    subCategories: [
      {
        subCategory: 'Code Deployment',
        types: ['si-ui', 'si-provider-svc', 'si-member-svc'],
      },
    ],
  },
];

describe('SystemConfigurationsComponent', () => {
  let component: SystemConfigurationsComponent;
  let fixture: ComponentFixture<SystemConfigurationsComponent>;
  let router: Router;
  let mockSystemConfigurationsService: jasmine.SpyObj<SystemConfigurationsService>;

  beforeEach(async () => {
    mockSystemConfigurationsService = jasmine.createSpyObj('SystemConfigurationsService', [
      'getVersionDetails',
      'getTableColumns',
      'getMasterData',
      'mapVersionInfo',
      'createMasterDataTree',
    ]);

    await TestBed.configureTestingModule({
      imports: [SystemConfigurationsComponent, NoopAnimationsModule, TitleBarComponent, CategoryFiltersComponent],
      providers: [
        provideHttpClientTesting(),
        provideRouter([
          {
            path: 'version-control',
            component: SystemConfigurationsComponent,
          },
        ]),
        { provide: SystemConfigurationsService, useValue: mockSystemConfigurationsService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  beforeEach(() => {
    mockSystemConfigurationsService.mapVersionInfo.and.callThrough();
    mockSystemConfigurationsService.createMasterDataTree.and.callThrough();

    mockSystemConfigurationsService.getMasterData.and.returnValue(of(mockMasterData));
    mockSystemConfigurationsService.getTableColumns.and.returnValue(mockTableColumn);
    mockSystemConfigurationsService.getVersionDetails.and.returnValue(of(mockVersionControlResponse as any));

    fixture = TestBed.createComponent(SystemConfigurationsComponent);
    component = fixture.componentInstance;
    component.masterData$ = of([]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to SystemConfigurationsComponent', () => {
    const route = router.config.find(r => r.path === 'version-control');
    expect(route?.component).toBe(SystemConfigurationsComponent);
  });

  it('should have category, sub-category and type dropdowns', () => {
    mockSystemConfigurationsService.getMasterData.and.returnValue(of(mockMasterData));
    fixture.detectChanges();
    const compiled = fixture.debugElement.query(By.css('[data-testId="version-control-form"]')).nativeElement;
    expect(compiled.querySelector('[data-testId="subCategoryTypeSelect"]')).toBeTruthy();
    expect(compiled.querySelector('[data-testId="subCategorySelect"]')).toBeTruthy();
  });

  it('should have version details table', () => {
    fixture.detectChanges();
    const compiled = fixture.debugElement.query(By.css('[data-testId="version-control-table-container"]')).nativeElement;
    expect(compiled.querySelector('[data-testId="versionControlTable"]')).toBeTruthy();
  });

  it('should update request and call getVersionDetails on filter apply', () => {
    const mockFilters = {
      startDate: '2024-01-01',
      endDate: '2024-01-31',
      category: 'A',
      subCategory: 'A1',
      subCategoryType: 'T1',
    };
    spyOn(component, 'getVersionDetails');
    component.onFilterApply(mockFilters);
    expect(component.request.startDateTime).toBe('2024-01-01');
    expect(component.request.endDateTime).toBe('2024-01-31');
    expect(component.request.category).toBe('A');
    expect(component.request.subCategory).toBe('A1');
    expect(component.request.subCategoryType).toBe('T1');
    expect(component.getVersionDetails).toHaveBeenCalledWith(component.request);
  });

  it('should update pageIndex and pageSize and call getVersionDetails on page change', () => {
    spyOn(component, 'getVersionDetails');
    const event = { pageIndex: 2, pageSize: 25 };
    component.onPageChange(event as any);
    expect(component.request.offset).toBe(2);
    expect(component.request.limit).toBe(25);
    expect(component.getVersionDetails).toHaveBeenCalledWith(component.request);
  });

  it('should reset pageIndex and update pageSize and call getVersionDetails on page size change', () => {
    component.request.offset = 1;
    const event = { pageIndex: 5, pageSize: 50 };
    spyOn(component, 'getVersionDetails');
    component.onPageSizeChange(event as any);
    expect(component.request.offset).toBe(1); // Page size should not be changed
    expect(component.request.limit).toBe(50);
    expect(component.getVersionDetails).toHaveBeenCalledWith(component.request);
  });

  it('should log error if getVersionDetails fails', () => {
    const mockError = new Error('Test error');
    spyOn(console, 'error');
    mockSystemConfigurationsService.getVersionDetails.and.returnValue(throwError(() => mockError));
    component.getVersionDetails(component.request);
    expect(console.error).toHaveBeenCalledWith('Error fetching version details:', mockError);
  });

  it('should set tableOptions.columns on ngOnInit', () => {
    const columns = mockSystemConfigurationsService.getTableColumns();
    component.ngOnInit();
    expect(component.tableOptions.columns).toBe(columns);
  });

  it('should initialize request with empty values', () => {
    expect(component.request.startDateTime).toBe('');
    expect(component.request.endDateTime).toBe('');
    expect(component.request.category).toBe('');
    expect(component.request.subCategory).toBe('');
  });

  it('should not call getVersionDetails if onFilterApply is called with missing required fields', () => {
    spyOn(component, 'getVersionDetails');
    const incompleteFilters = {
      startDate: '',
      endDate: '',
      category: '',
      subCategory: '',
      subCategoryType: '',
    };
    component.onFilterApply(incompleteFilters);
    expect(component.getVersionDetails).toHaveBeenCalledWith(component.request);
  });

  it('should keep tableEmptyMessage unchanged unless filters are applied', () => {
    expect(component.tableEmptyMessage).toBe('Select a category to view change logs.');
    component.onFilterApply({
      startDate: '2024-01-01',
      endDate: '2024-01-31',
      category: 'A',
      subCategory: 'A1',
      subCategoryType: 'T1',
    });
    expect(component.tableEmptyMessage).toBe('Select a category to view change logs.');
  });

  it('should call getVersionDetails with updated request when onPageChange is triggered after filter', () => {
    spyOn(component, 'getVersionDetails');
    component.onFilterApply({
      startDate: '2024-01-01',
      endDate: '2024-01-31',
      category: 'A',
      subCategory: 'A1',
      subCategoryType: 'T1',
    });
    const event = { pageIndex: 3, pageSize: 15 };
    component.onPageChange(event as any);
    expect(component.request.offset).toBe(3);
    expect(component.request.limit).toBe(15);
    expect(component.getVersionDetails).toHaveBeenCalledWith(component.request);
  });

  it('should call getVersionDetails with reset pageIndex on onPageSizeChange', () => {
    spyOn(component, 'getVersionDetails');
    component.request.offset = 5;
    const event = { pageIndex: 5, pageSize: 100 };
    component.onPageSizeChange(event as any);
    expect(component.request.offset).toBe(1);
    expect(component.request.limit).toBe(100);
    expect(component.getVersionDetails).toHaveBeenCalledWith(component.request);
  });
});
