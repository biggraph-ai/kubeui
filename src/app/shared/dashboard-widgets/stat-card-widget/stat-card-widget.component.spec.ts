import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatCardWidgetComponent } from './stat-card-widget.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('StatCardWidgetComponent', () => {
  let component: StatCardWidgetComponent;
  let fixture: ComponentFixture<StatCardWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [StatCardWidgetComponent],
    schemas: [NO_ERRORS_SCHEMA]
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StatCardWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default label and color', () => {
    expect(component.label).toBe('');
    expect(component.color).toBe('');
  });

  it('should accept input label and display in the mat-card-title', () => {
    component.label = 'Test Label';
    fixture.detectChanges();

    const cardTitle = fixture.nativeElement.querySelector('mat-card-title');
    expect(cardTitle.innerText).toContain('Test Label');
    expect(component.label).toBe('Test Label');
  });

  it('should accept input color and set style font-color in the mat-card-body', () => {
    component.label = 'Test Label';
    component.color = '#ff0000';
    fixture.detectChanges();
    const cardBody = fixture.nativeElement.querySelector('mat-card-content');
    const style = window.getComputedStyle(cardBody);
    expect(style.color).toBe('rgb(255, 0, 0)');
  });

  it('should set label and id correctly', () => {
    component.setLabel = 'Test Label';
    expect(component.label).toBe('Test Label');
    expect(component.id).toBe('tile-testlabel');
  });
  it('should set label to empty string when not defined', () => {
    component.setLabel = null as any;
    expect(component.label).toBe('');
  });

  it('should return correct time filter text', () => {
    component.timeFilter = 'last 1 hour';
    expect(component.getTimeFilterText()).toBe('Previous hour');

    component.timeFilter = 'last 1 day';
    expect(component.getTimeFilterText()).toBe('Previous 1 day');

    component.timeFilter = 'last 7 days';
    expect(component.getTimeFilterText()).toBe('Previous week');

    component.timeFilter = 'last 1 month';
    expect(component.getTimeFilterText()).toBe('Previous month');

    component.timeFilter = 'unknown';
    expect(component.getTimeFilterText()).toBe('Previous');
  });

  it('should calculate the difference correctly', () => {
    component.mainStatValue = 100;
    component.prevStatValue = 50;
    expect(component.getDifference()).toBe(50);

    component.mainStatValue = 50;
    component.prevStatValue = 100;
    expect(component.getDifference()).toBe(-50);
  });

  it('should generate id from label correctly', () => {
    component.label = 'Test Label';
    expect(component.getIdFromLabel()).toBe('tile-testlabel');
  });
});

