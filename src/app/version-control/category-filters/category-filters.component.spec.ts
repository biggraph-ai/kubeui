import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterDataTree } from '@models/version-control/version-control.model';
import dayjs from 'dayjs';
import { DATE_TIME_FORMAT } from '@util/app.constants';
import { BrowserAnimationsModule, NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CategoryFiltersComponent } from './category-filters.component';
import { ComponentRef } from '@angular/core';

describe('Category Filters', () => {
  let component: CategoryFiltersComponent;
  let fixture: ComponentFixture<CategoryFiltersComponent>;
  let componentRef: ComponentRef<CategoryFiltersComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryFiltersComponent, NoopAnimationsModule, BrowserAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryFiltersComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
    componentRef.setInput('category', 'A');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with disabled controls', () => {
    expect(component.form.controls['subCategory'].disabled).toBeFalse();
    expect(component.form.controls['subCategoryType'].disabled).toBeTrue();
    expect(component.form.get('dateRange.start')?.disabled).toBeTrue();
    expect(component.form.get('dateRange.end')?.disabled).toBeTrue();
  });

  it('should compute categories from masterData', () => {
    const mockData: MasterDataTree[] = [
      { category: 'A', subCategories: [] },
      { category: 'B', subCategories: [] },
    ];
    fixture.componentRef.setInput('masterData', mockData);
    expect(component.categories()).toEqual(['A', 'B']);
  });

  it('should compute subCategories based on selected category', () => {
    const mockData: MasterDataTree[] = [
      {
        category: 'A',
        subCategories: [
          { subCategory: 'A1', types: [] },
          { subCategory: 'A2', types: [] },
        ],
      },
    ];
    fixture.componentRef.setInput('masterData', mockData);
    expect(component.subCategories()).toEqual(['A1', 'A2']);
  });

  it('should compute subCategoryTypes based on selected subCategory', () => {
    const mockData: MasterDataTree[] = [
      {
        category: 'A',
        subCategories: [{ subCategory: 'A1', types: ['T1', 'T2'] }],
      },
    ];
    fixture.componentRef.setInput('masterData', mockData);
    component.selectedSubCategorySignal.set('A1');
    expect(component.subCategoryTypes()).toEqual(['T1', 'T2']);
  });

  it('should enable subCategoryType and dateRange on subCategory select', () => {
    component.onSelectSubCategory('A1');
    expect(component.form.controls['subCategoryType'].enabled).toBeTrue();
    expect(component.form.controls['dateRange'].enabled).toBeTrue();
    expect(component.selectedSubCategorySignal()).toBe('A1');
  });

  it('should set selectedSubCategoryTypeSignal on subCategoryType select', () => {
    component.onSelectSubCategoryType('T1');
    expect(component.selectedSubCategoryTypeSignal()).toBe('T1');
  });

  it('should mark all as touched and not emit if form is invalid on applyFilters', () => {
    spyOn(component.onFilterApply, 'emit');
    component.applyFilters();
    expect(component.onFilterApply.emit).not.toHaveBeenCalled();
    expect(component.form.touched).toBeTrue();
  });

  it('should not enable subCategoryType or dateRange if subCategory is undefined', () => {
    component.onSelectSubCategory(undefined as any);
    expect(component.form.controls['subCategoryType'].enabled).toBeFalse();
    expect(component.form.controls['dateRange'].enabled).toBeFalse();
    expect(component.selectedSubCategorySignal()).toBeUndefined();
  });

  it('should not set selectedSubCategoryTypeSignal if subCategoryType is undefined', () => {
    component.onSelectSubCategoryType(undefined as any);
    expect(component.selectedSubCategoryTypeSignal()).toBeUndefined();
  });

  it('should not emit filters if dateRange is invalid', () => {
    spyOn(component.onFilterApply, 'emit');
    component.form.controls['subCategory'].enable();
    component.form.controls['subCategory'].setValue('A1');
    component.form.controls['subCategoryType'].enable();
    component.form.controls['subCategoryType'].setValue('T1');
    component.form.controls['dateRange'].enable();
    // Set only start date, end date missing
    const start = new Date(2024, 0, 1);
    component.form.get('dateRange.start')?.setValue(start);
    component.form.get('dateRange.end')?.setValue(null);

    component.applyFilters();

    expect(component.onFilterApply.emit).not.toHaveBeenCalled();
    expect(component.form.touched).toBeTrue();
  });

  it('should reset only subCategoryType and not subCategory on clearSubCategoryType if subCategory is already undefined', () => {
    component.selectedSubCategorySignal.set(undefined);
    component.selectedSubCategoryTypeSignal.set('T1');
    component.onClearSubCategoryType();
    expect(component.selectedSubCategorySignal()).toBeUndefined();
    expect(component.selectedSubCategoryTypeSignal()).toBeUndefined();
  });

  it('should not throw if clearDateRange is called when controls are already null', () => {
    component.form.controls['dateRange'].get('start')?.setValue(null);
    component.form.controls['dateRange'].get('end')?.setValue(null);
    expect(() => component.clearDateRange()).not.toThrow();
    expect(component.form.controls['dateRange'].get('start')?.value).toBeNull();
    expect(component.form.controls['dateRange'].get('end')?.value).toBeNull();
  });

  it('should return empty arrays for subCategories and subCategoryTypes if masterData is empty', () => {
    fixture.componentRef.setInput('masterData', []);
    component.selectedSubCategorySignal.set('A1');
    expect(component.subCategories()).toEqual([]);
    expect(component.subCategoryTypes()).toEqual([]);
  });

  it('should not emit filters if required fields are missing', () => {
    spyOn(component.onFilterApply, 'emit');
    component.form.controls['subCategory'].enable();
    component.form.controls['subCategory'].setValue(null);
    component.applyFilters();
    expect(component.onFilterApply.emit).not.toHaveBeenCalled();
  });

  it('should clear subCategory and subCategoryType signals on clearSubCategory', () => {
    component.selectedSubCategorySignal.set('A1');
    component.selectedSubCategoryTypeSignal.set('T1');
    component.onClearSubCategory();
    expect(component.selectedSubCategorySignal()).toBeUndefined();
    expect(component.selectedSubCategoryTypeSignal()).toBeUndefined();
  });

  it('should disable subCategoryType control on clearSubCategory', () => {
    component.form.controls['subCategoryType'].enable();
    component.onClearSubCategory();
    expect(component.form.controls['subCategoryType'].disabled).toBeTrue();
  });

  it('should reset subCategoryType and dateRange form values on clearSubCategory', () => {
    component.form.controls['subCategoryType'].setValue('T1');
    component.form.controls['dateRange'].get('start')?.setValue(new Date());
    component.form.controls['dateRange'].get('end')?.setValue(new Date());
    component.onClearSubCategory();
    expect(component.form.controls['subCategoryType'].value).toBeNull();
  });

  it('should handle clearSubCategory when signals are already undefined', () => {
    component.selectedSubCategorySignal.set(undefined);
    component.selectedSubCategoryTypeSignal.set(undefined);
    expect(() => component.onClearSubCategory()).not.toThrow();
    expect(component.selectedSubCategorySignal()).toBeUndefined();
    expect(component.selectedSubCategoryTypeSignal()).toBeUndefined();
  });

  it('should emit valid filter payload when form is valid', () => {
    const emitSpy = spyOn(component.onFilterApply, 'emit');

    const startDate = dayjs().subtract(5, 'days').toDate();
    const endDate = dayjs().toDate();

    component.onSelectSubCategory('Sub A1');
    component.form.get('subCategory')?.setValue('Sub A1');

    component.onSelectSubCategoryType('Type 1');
    component.form.get('subCategoryType')?.setValue('Type 1');

    component.form.get('dateRange.start')?.setValue(startDate);
    component.form.get('dateRange.end')?.setValue(endDate);

    // Apply filters
    component.applyFilters();

    expect(emitSpy).toHaveBeenCalledWith({
      category: 'A',
      subCategory: 'Sub A1',
      subCategoryType: 'Type 1',
      startDate: dayjs(startDate).format(DATE_TIME_FORMAT),
      endDate: dayjs(endDate).format(DATE_TIME_FORMAT),
    });
  });

  it('should emit filter payload without subCategoryType if not set', () => {
    const emitSpy = spyOn(component.onFilterApply, 'emit');
    const startDate = dayjs().subtract(1, 'day').toDate();
    const endDate = dayjs().toDate();

    component.onSelectSubCategory('Sub A1');
    component.form.get('subCategory')?.setValue('Sub A1');
    // Do not select subCategoryType
    component.form.get('dateRange.start')?.setValue(startDate);
    component.form.get('dateRange.end')?.setValue(endDate);

    component.applyFilters();

    expect(emitSpy).toHaveBeenCalledWith({
      category: 'A',
      subCategory: 'Sub A1',
      subCategoryType: undefined,
      startDate: dayjs(startDate).format(DATE_TIME_FORMAT),
      endDate: dayjs(endDate).format(DATE_TIME_FORMAT),
    });
  });
});
