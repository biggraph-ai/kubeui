
import {
  Component,
  signal,
  input,
  output,
  computed,
  inject,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  ConfigurationFilterEvents,
  MasterDataTree
} from '@models/version-control/version-control.model';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import dayjs from 'dayjs';
import { DATE_TIME_FORMAT } from '@util/app.constants';
import { VERSION_CONTROL_UI_TEXT } from '@util/version-control.constants';

@Component({
    selector: 'category-filters',
    imports: [
    NgSelectModule,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule
],
    providers: [provideNativeDateAdapter()],
    templateUrl: './category-filters.component.html',
    styleUrls: ['./category-filters.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CategoryFiltersComponent {
  masterData = input<MasterDataTree[]>([]);
  onFilterApply = output<ConfigurationFilterEvents>();
  fb = inject(FormBuilder);
  form: FormGroup;
  selectedCategorySignal = input<string | undefined>(undefined, { alias: 'category' });
  selectedSubCategorySignal = signal<string | undefined>(undefined);
  selectedSubCategoryTypeSignal = signal<string | undefined>(undefined);
  minDate: Date;
  maxDate: Date;
  vcText = VERSION_CONTROL_UI_TEXT;

  constructor() {
    this.form = this.fb.group({
      subCategory: new FormControl({ value: undefined, disabled: false }, [Validators.required]),
      subCategoryType: new FormControl({ value: undefined, disabled: true }),
      dateRange: new FormGroup({
        start: new FormControl<Date | null>({ value: null, disabled: true }, [Validators.required]),
        end: new FormControl<Date | null>({ value: null, disabled: true }, [Validators.required])
      })
    });
    const today = dayjs();
    this.maxDate = today.toDate();
    this.minDate = today.subtract(6, 'months').toDate();
  }

  categories = computed(() => {
    return this.masterData().map((category) => category.category);
  });

  subCategories = computed(() => {
    const category = this.masterData().find(
      (cat) => cat.category === this.selectedCategorySignal()
    );
    return category?.subCategories.map((subCat) => subCat.subCategory) || [];
  });

  subCategoryTypes = computed(() => {
    const category = this.masterData().find(
      (cat) => cat.category === this.selectedCategorySignal()
    );
    return (
      category?.subCategories?.find(
        (subCat) => subCat.subCategory === this.selectedSubCategorySignal()
      )?.types || []
    );
  });

  onSelectSubCategory(subCategory: string) {
    if(subCategory){
      this.selectedSubCategorySignal.set(subCategory);
      this.form.controls['subCategoryType'].enable();
      this.form.controls['dateRange'].enable();
    }
  }

  onSelectSubCategoryType(type: string) {
    if(type){
      this.selectedSubCategoryTypeSignal.set(type);
    }
  }


  onClearSubCategory() {
    this.selectedSubCategorySignal.set(undefined);
    this.selectedSubCategoryTypeSignal.set(undefined);
    this.form.controls['subCategory'].reset();
    this.form.controls['subCategoryType'].reset();
    this.form.controls['subCategoryType'].disable();
  }

  onClearSubCategoryType() {
    this.selectedSubCategoryTypeSignal.set(undefined);
    this.form.controls['subCategoryType'].reset();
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
      category: this.selectedCategorySignal() || '',
      subCategory: this.selectedSubCategorySignal()  || '',
      subCategoryType: this.selectedSubCategoryTypeSignal(),
      startDate: dayjs(this.form.get('dateRange.start')?.value).format(DATE_TIME_FORMAT),
      endDate: dayjs(this.form.get('dateRange.end')?.value).format(DATE_TIME_FORMAT)
    });
  }
}
