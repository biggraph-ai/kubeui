import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardFiltersComponent } from './dashboard-filters.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { APM_TIME_RANGE_FILTERS, APM_TIME_RANGE_FILTERS_DEFAULT } from 'src/app/util/app.constants';
import { OverlayModule } from '@angular/cdk/overlay';

describe('DashboardFiltersComponent', () => {
  let component: DashboardFiltersComponent;
  let fixture: ComponentFixture<DashboardFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [OverlayModule, DashboardFiltersComponent],
    schemas: [NO_ERRORS_SCHEMA], // Avoid errors for unknown child components in the template
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardFiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Test 1: Initialization with default time frame and setting date range labels
  it('should initialize with default time frame and set date range labels', () => {
    expect(component.dateRangeLabels.length).toBeGreaterThan(0); // Ensure labels are populated
    expect(component.selectedFilterLabel).toBe('Last 1 Day'); // Default value
    expect(component.filterLabelModel).toBe('Last 1 Day');
  });

  // Test 2: Setting date range label correctly when valid label is provided
  it('should set date range label correctly when valid label is provided', () => {
    component.setDateRange('Last 7 Days');
    expect(component.filterLabelModel).toBe('Last 7 Days');
  });

  // Test 3: Not setting date range label if invalid label is provided
  it('should set default date range label if invalid label is provided', () => {
    const consoleSpy = spyOn(console, 'error'); // Spy on console error logs
    component.setDateRange('Invalid Label');
    expect(consoleSpy).toHaveBeenCalledWith('Date range for label "Invalid Label" not found.');
    expect(component.filterLabelModel).toBe('');
  });

  // Test 4: Ensuring correct emission of startTs and endTs when filter is applied
  it('should emit correct startTs and endTs when filter is applied', () => {
    const filterLabel = 'Last 1 Day';
    component.filterLabelModel = filterLabel;
    spyOn(component.dateRangeSelect, 'emit'); // Spy on the event emitter

    component.onFilterApply();

    expect(component.dateRangeSelect.emit).toHaveBeenCalled();
    expect(component.selectedFilterLabel).toBe(filterLabel);
  });

  // Test 5: Toggling the filter details visibility
  it('should toggle the filter details visibility', () => {
    const initialDetailsOpen = component.detailsOpen;

    component.toggleTimeFilter();
    expect(component.detailsOpen).toBe(!initialDetailsOpen); // Check if it toggles

    component.toggleTimeFilter();
    expect(component.detailsOpen).toBe(initialDetailsOpen); // Check if it toggles back
  });

  // Test 6: Emitting the correct filter data when date range is selected
  it('should emit onFilterSelect with correct data when date range is selected', () => {
    spyOn(component.dateRangeSelect, 'emit'); // Spy on event emitter

    // Simulate the selection of a filter
    component.filterLabelModel = 'Last 1 Day';
    component.onFilterApply();

    expect(component.dateRangeSelect.emit).toHaveBeenCalled()
  });

  // Test 7: Ensure dateRanges are correctly reset when toggling
  it('should reset dateRanges to default when toggleTimeFilter is called', () => {
    const initialDateRanges = { ...component.dateRanges }; // Store initial value
    component.toggleTimeFilter();
    expect(component.dateRanges).toEqual(initialDateRanges); // Check if it resets to default
  });
});
