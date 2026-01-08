import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import dayjs, { Dayjs } from 'dayjs';
import { DateRanges, FilterEvent } from '../widget.model';
import {
  APM_TIME_RANGE_FILTERS,
  APM_TIME_RANGE_FILTERS_DEFAULT,
} from 'src/app/util/app.constants';
import { FrequencyPipe } from '../../pipes/frequency.pipe';
import { MatButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { FormsModule } from '@angular/forms';
import { MatSelect } from '@angular/material/select';
import { MatFormField, MatLabel } from '@angular/material/form-field';

import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { MatDivider } from '@angular/material/divider';
import { CdkOverlayOrigin, CdkConnectedOverlay } from '@angular/cdk/overlay';

@Component({
    selector: 'app-dashboard-filters',
    templateUrl: './dashboard-filters.component.html',
    styleUrls: ['./dashboard-filters.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CdkOverlayOrigin,
        CdkConnectedOverlay,
        MatDivider,
        MatRadioGroup,
        MatRadioButton,
        MatFormField,
        MatLabel,
        MatSelect,
        FormsModule,
        MatOption,
        MatButton,
        FrequencyPipe
    ]
})
export class DashboardFiltersComponent implements OnInit {
  @Output('onFilterSelect') dateRangeSelect = new EventEmitter<FilterEvent>();
  @Input('filters') filters: any = [];
  @Input('defaultTimeFrame') defaultTimeFrame = 'Last 1 Day';
  dateRangeLabels: string[] = [];
  selectedFilterLabel = '';
  filterLabelModel = '';
  dateRangeTs: any;

  ngOnInit(): void {
    for (const label in this.dateRanges) {
      this.dateRangeLabels.push(label);
    }
    this.setDateRange(this.defaultTimeFrame);
    this.selectedFilterLabel = this.defaultTimeFrame;
  }
  detailsOpen = false;
  public dateRanges: DateRanges = APM_TIME_RANGE_FILTERS_DEFAULT;

  setDateRange(label: string) {
    // Check if the label exists in the dateRanges object
    if (!this.dateRanges[label]) {
      console.error(`Date range for label "${label}" not found.`);
      this.filterLabelModel = '';
      return; // Or handle the error as needed
    }
    this.filterLabelModel = label;
  }

  onFilterApply() {
    const startDate = APM_TIME_RANGE_FILTERS[this.filterLabelModel][0];
    const endDate = APM_TIME_RANGE_FILTERS[this.filterLabelModel][1];

    // Create the timestamp object
    this.dateRangeTs = {
      startTs: startDate,
      endTs: endDate,
    };
    this.selectedFilterLabel = this.filterLabelModel;
    this.dateRangeSelect.emit({ ...this.dateRangeTs, selectedTimeFilter: this.selectedFilterLabel });
    this.detailsOpen = false;
  }

  toggleTimeFilter() {
    this.dateRanges = APM_TIME_RANGE_FILTERS_DEFAULT;
    this.detailsOpen = !this.detailsOpen;
  }
}
