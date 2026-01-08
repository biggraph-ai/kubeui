import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductConfigFiltersComponent } from './product-config-filters.component';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { NgSelectModule } from '@ng-select/ng-select';
import dayjs from 'dayjs';
import { ModuleNamePipe } from '../../shared/pipes/module-name.pipe';
import { ComponentRef } from '@angular/core';
import { DATE_TIME_FORMAT } from '@util/app.constants';

export const mockFilterOptions = {
  ConfigKeys: ['ErrorCodeList', 'MaskingFile', 'BusinessRulesErrorCodesFile', 'FilterFile', 'LogOptionalFields', 'BusinessRulesFile'],
  Modules: ['MEM', 'PRV'],
  BusinessFlows: {
    MEM: ['CreateMember', 'UpdateMember', 'InquireMember'],
    PRV: ['CreateProvider', 'UpdateProvider', 'InquireProvider'],
  },
};

describe('ProductConfigFiltersComponent', () => {
  let component: ProductConfigFiltersComponent;
  let fixture: ComponentFixture<ProductConfigFiltersComponent>;
  let componentRef: ComponentRef<ProductConfigFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProductConfigFiltersComponent,
        ReactiveFormsModule,
        MatDatepickerModule,
        MatFormFieldModule,
        MatInputModule,
        MatNativeDateModule,
        NoopAnimationsModule,
        NgSelectModule,
      ],
      providers: [ModuleNamePipe],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductConfigFiltersComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
    componentRef.setInput('filterOptions', mockFilterOptions);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form correctly', () => {
    expect(component.form).toBeDefined();
    expect(component.form.get('configKey')).toBeDefined();
    expect(component.form.get('module')).toBeDefined();
    expect(component.form.get('businessFlow')).toBeDefined();
    expect(component.form.get('dateRange.start')).toBeDefined();
    expect(component.form.get('dateRange.end')).toBeDefined();
    expect(component.form.get('module')?.disabled).toBe(true);
    expect(component.form.get('businessFlow')?.disabled).toBe(true);
    expect(component.form.get('dateRange.start')?.disabled).toBe(true);
    expect(component.form.get('dateRange.end')?.disabled).toBe(true);
  });

  it('should populate configKeys from input', () => {
    fixture.detectChanges();
    expect(component.configKeys()).toEqual([
      'ErrorCodeList',
      'MaskingFile',
      'BusinessRulesErrorCodesFile',
      'FilterFile',
      'LogOptionalFields',
      'BusinessRulesFile',
    ]);
  });

  it('should enable module control when a config key is selected', () => {
    component.onSelectConfigKey('testKey');
    expect(component.form.controls['module'].enabled).toBe(true);
    expect(component.selectedConfigKey()).toBe('testKey');
  });

  it('should enable businessFlow and dateRange controls when a module is selected', () => {
    component.onSelectModule('testModule');
    expect(component.form.controls['businessFlow'].enabled).toBe(true);
    const dateRangeGroup = component.form.get('dateRange') as FormGroup;
    expect(dateRangeGroup.controls['start'].enabled).toBe(true);
    expect(dateRangeGroup.controls['end'].enabled).toBe(true);
    expect(component.selectedModule()).toBe('testModule');
  });

  it('should set selectedBusinessFlow when onSelectBusinessFlow is called', () => {
    component.onSelectBusinessFlow('testFlow');
    expect(component.selectedBusinessFlow()).toBe('testFlow');
  });

  it('should clear selected values and disable controls when onClearConfigKey is called', () => {
    component.onSelectConfigKey('testKey');
    component.onSelectModule('testModule');
    component.onSelectBusinessFlow('testFlow');
    component.onClearConfigKey();

    expect(component.selectedConfigKey()).toBe(undefined);
    expect(component.selectedModule()).toBe(undefined);
    expect(component.selectedBusinessFlow()).toBe(undefined);
    expect(component.form.controls['module'].disabled).toBe(true);
    expect(component.form.controls['businessFlow'].disabled).toBe(true);
  });

  it('should clear selected module and business flow when onClearModule is called', () => {
    component.onSelectModule('testModule');
    component.onSelectBusinessFlow('testFlow');
    component.onClearModule();

    expect(component.selectedModule()).toBe(undefined);
    expect(component.selectedBusinessFlow()).toBe(undefined);
    expect(component.form.controls['businessFlow'].disabled).toBe(true);
  });

  it('should clear selected business flow when onClearBusinessFlow is called', () => {
    component.onSelectBusinessFlow('testFlow');
    component.onClearBusinessFlow();

    expect(component.selectedBusinessFlow()).toBe(undefined);
  });

  it('should clear date range when clearDateRange is called', () => {
    const startDate = new Date();
    const endDate = new Date();
    component.form.get('dateRange.start')?.setValue(startDate);
    component.form.get('dateRange.end')?.setValue(endDate);

    component.clearDateRange();

    expect(component.form.get('dateRange.start')?.value).toBeNull();
    expect(component.form.get('dateRange.end')?.value).toBeNull();
  });

  xit('should emit onFilterApply event with correct values when applyFilters is called and form is valid', () => {
    component.onSelectConfigKey('FilterFile');
    component.onSelectModule('PRV');
    component.onSelectBusinessFlow('InquireProvider');
    fixture.detectChanges();

    const startDate = dayjs('2025-08-01 00:00:00.000000').subtract(1, 'day').startOf('day');
    const endDate = dayjs('2025-08-31 23:59:59.999999').startOf('day');
    component.form.get('dateRange.start')?.setValue(startDate);
    component.form.get('dateRange.end')?.setValue(endDate);

    let emittedValue: any;
    component.onFilterApply.subscribe(value => (emittedValue = value));
    component.applyFilters();

    expect(emittedValue).toEqual({
      module: 'FilterFile',
      configKey: 'PRV',
      businessFlow: 'InquireProvider',
      startDate: dayjs(startDate).startOf('day').format('YYYY-MM-DDTHH:mm:ssZ[Z]'),
      endDate: dayjs(endDate).endOf('day').format('YYYY-MM-DDTHH:mm:ssZ[Z]'),
    });
  });

  it('should mark all form controls as touched when applyFilters is called and form is invalid', () => {
    spyOn(component.form, 'markAllAsTouched');
    component.applyFilters();
    expect(component.form.markAllAsTouched).toHaveBeenCalled();
  });

  it('should populate modules from input', () => {
    fixture.detectChanges();
    expect(component.modules()).toEqual(['MEM', 'PRV']);
  });

  it('should populate businessFlows from input based on selected module', () => {
    component.onSelectModule('PRV');
    fixture.detectChanges();
    expect(component.businessFlows()).toEqual(['CreateProvider', 'UpdateProvider', 'InquireProvider']);

    component.onSelectModule('MEM');
    fixture.detectChanges();
    expect(component.businessFlows()).toEqual(['CreateMember', 'UpdateMember', 'InquireMember']);
  });
  describe('applyFilters method', () => {
    beforeEach(() => {
      componentRef.setInput('filterOptions', mockFilterOptions);
      fixture.detectChanges();
    });

    it('should emit onFilterApply event with correct values when form is valid', () => {
      // Arrange
      const startDate = dayjs().subtract(1, 'day').toDate();
      const endDate = dayjs().toDate();
      const spy = spyOn(component.onFilterApply, 'emit');
      //spyOn(component, 'applyFilters');
      spyOnProperty(component.form, 'invalid').and.returnValue(false);

      component.onSelectConfigKey('ErrorCodeList');
      component.onSelectModule('MEM');
      component.onSelectBusinessFlow('CreateMember');

      component.form.get('dateRange.start')?.setValue(startDate);
      component.form.get('dateRange.end')?.setValue(endDate);

      // Act
      const searchButton = fixture.nativeElement.querySelector('button[type="submit"][id="btnVersionSearch"]');
      searchButton.click();

      // Assert
      expect(spy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalledWith({
        module: 'MEM',
        configKey: 'ErrorCodeList',
        businessFlow: 'CreateMember',
        startDate: dayjs(startDate).startOf('day').format(DATE_TIME_FORMAT),
        endDate: dayjs(endDate).endOf('day').format(DATE_TIME_FORMAT),
      });
    });

    it('should mark all form controls as touched when form is invalid', () => {
      // Arrange
      spyOn(component.form, 'markAllAsTouched');
      spyOn(component.onFilterApply, 'emit');

      // Act - form is invalid by default (no values set)
      component.applyFilters();

      // Assert
      expect(component.form.markAllAsTouched).toHaveBeenCalled();
      expect(component.onFilterApply.emit).not.toHaveBeenCalled();
    });

    it('should not emit event when form is invalid', () => {
      // Arrange
      spyOn(component.onFilterApply, 'emit');

      // Set only partial values to make form invalid
      component.onSelectConfigKey('ErrorCodeList');
      component.onSelectModule('MEM');
      // Missing business flow and date range

      // Act
      component.applyFilters();

      // Assert
      expect(component.onFilterApply.emit).not.toHaveBeenCalled();
    });

    it('should return early when form is invalid without processing signals', () => {
      // Arrange
      spyOn(component.onFilterApply, 'emit');
      spyOn(component, 'selectedModule').and.callThrough();
      spyOn(component, 'selectedConfigKey').and.callThrough();
      spyOn(component, 'selectedBusinessFlow').and.callThrough();

      // Act
      component.applyFilters();

      // Assert
      expect(component.onFilterApply.emit).not.toHaveBeenCalled();
      expect(component.selectedModule).not.toHaveBeenCalled();
      expect(component.selectedConfigKey).not.toHaveBeenCalled();
      expect(component.selectedBusinessFlow).not.toHaveBeenCalled();
    });

    it('should use empty string as fallback for undefined signal values', () => {
      // Arrange
      const startDate = dayjs().subtract(1, 'day').toDate();
      const endDate = dayjs().toDate();
      let emittedValue: any;

      // Set up valid form but clear signals to test fallback
      component.form.get('configKey')?.setValue('ErrorCodeList');
      component.form.get('module')?.setValue('MEM');
      component.form.get('businessFlow')?.setValue('CreateMember');
      component.form.get('dateRange.start')?.setValue(startDate);
      component.form.get('dateRange.end')?.setValue(endDate);

      // Force signals to be undefined
      component.selectedConfigKey.set(undefined);
      component.selectedModule.set(undefined);
      component.selectedBusinessFlow.set(undefined);

      component.onFilterApply.subscribe(value => (emittedValue = value));

      // Act
      component.applyFilters();

      // Assert
      expect(emittedValue.module).toBe('');
      expect(emittedValue.configKey).toBe('');
      expect(emittedValue.businessFlow).toBe('');
    });
  });
});
