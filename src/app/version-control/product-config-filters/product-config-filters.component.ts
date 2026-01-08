
import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatNativeDateModule, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ProductConfigFilterEvents, ProductConfigFilterOptions } from '@models/version-control/version-control.model';
import { NgSelectModule } from '@ng-select/ng-select';
import { DATE_TIME_FORMAT } from '@util/app.constants';
import dayjs from 'dayjs';
import { ModuleNamePipe } from '../../shared/pipes/module-name.pipe';
import { VERSION_CONTROL_UI_TEXT } from '@util/version-control.constants';

@Component({
    selector: 'product-config-filters',
    imports: [
    NgSelectModule,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule,
    ModuleNamePipe
],
    providers: [provideNativeDateAdapter(), ModuleNamePipe],
    templateUrl: './product-config-filters.component.html',
    styleUrl: './product-config-filters.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductConfigFiltersComponent {
  filterOptions = input<ProductConfigFilterOptions | undefined>(undefined);
  onFilterApply = output<ProductConfigFilterEvents>();
  fb = inject(FormBuilder);
  form: FormGroup;
  selectedConfigKey = signal<string | undefined>(undefined);
  selectedModule = signal<string | undefined>(undefined);
  selectedBusinessFlow = signal<string | undefined>(undefined);
  minDate: Date;
  maxDate: Date;
  readonly vcText = VERSION_CONTROL_UI_TEXT;

  constructor() {
    this.form = this.fb.group({
      configKey: new FormControl(undefined, [Validators.required]),
      module: new FormControl({ value: undefined, disabled: true }, [Validators.required]),
      businessFlow: new FormControl({ value: undefined, disabled: true }, [Validators.required]),
      dateRange: new FormGroup({
        start: new FormControl<Date | null>({ value: null, disabled: true }, [Validators.required]),
        end: new FormControl<Date | null>({ value: null, disabled: true }, [Validators.required]),
      }),
    });
    const today = dayjs();
    this.maxDate = today.toDate();
    this.minDate = today.subtract(6, 'months').toDate();
  }

  configKeys = computed(() => {
    return this.filterOptions()?.ConfigKeys || [];
  });

  modules = computed(() => {
    return this.filterOptions()?.Modules || [];
  });

  businessFlows = computed(() => {
    const selectedModule = this.selectedModule();
    const filterOptions = this.filterOptions();
    if (!selectedModule || !filterOptions?.BusinessFlows) {
      return [];
    }
    return filterOptions.BusinessFlows[selectedModule] || [];
  });

  onSelectConfigKey(configKey: string) {
    if (configKey) {
      this.selectedConfigKey.set(configKey);
      this.form.controls['module'].enable();
    }
  }

  onSelectModule(module: string) {
    if (module) {
      this.selectedModule.set(module);
      this.form.controls['businessFlow'].reset();
      this.form.controls['businessFlow'].enable();
      this.form.controls['dateRange'].enable();
    }
  }

  onSelectBusinessFlow(businessFlow: string) {
    if (businessFlow) {
      this.selectedBusinessFlow.set(businessFlow);
    }
  }

  onClearConfigKey() {
    this.selectedConfigKey.set(undefined);
    this.selectedModule.set(undefined);
    this.selectedBusinessFlow.set(undefined);
    this.form.controls['module'].disable();
    this.form.controls['businessFlow'].disable();
    this.form.reset();
  }

  onClearModule() {
    this.selectedModule.set(undefined);
    this.selectedBusinessFlow.set(undefined);
    this.form.controls['module'].reset();
    this.form.controls['businessFlow'].reset();
    this.form.controls['businessFlow'].disable();
  }

  onClearBusinessFlow() {
    this.selectedBusinessFlow.set(undefined);
    this.form.controls['businessFlow'].reset();
  }

  clearDateRange() {
    this.form.get('dateRange.start')?.reset();
    this.form.get('dateRange.end')?.reset();
  }

  applyFilters() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.onFilterApply.emit({
      module: this.selectedModule() || '',
      configKey: this.selectedConfigKey() || '',
      businessFlow: this.selectedBusinessFlow() || '',
      startDate: dayjs(this.form.get('dateRange.start')?.value).startOf('day').format(DATE_TIME_FORMAT),
      endDate: dayjs(this.form.get('dateRange.end')?.value).endOf('day').format(DATE_TIME_FORMAT),
    });
  }
}
