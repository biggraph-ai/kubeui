import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComboChartWidgetComponent } from './combo-chart-widget.component';
import { ComboChartInput } from '../widget.model';
import { NgxEchartsModule } from 'ngx-echarts';
import { MatCardModule } from '@angular/material/card';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('ComboChartWidgetComponent', () => {
  let component: ComboChartWidgetComponent;
  let fixture: ComponentFixture<ComboChartWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [
        MatCardModule,
        NgxEchartsModule.forRoot({ echarts: () => import('echarts') }),
        NoopAnimationsModule,
        ComboChartWidgetComponent
    ],
    schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ComboChartWidgetComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should show "No data available" when chartData is empty', () => {
    component.chartData = { title: 'Empty Chart', xAxis: [], series: [] };
    fixture.detectChanges();

    const noDataText = fixture.debugElement.query(By.css('.no-data'));
    const chartDiv = fixture.debugElement.query(By.css('[echarts]'));

    expect(noDataText).toBeTruthy();
    expect(noDataText.nativeElement.textContent).toContain('No data available');
    expect(chartDiv).toBeFalsy();
  });

  it('should render the chart when valid chartData is provided', () => {
    const mockChartData: ComboChartInput = {
      title: 'Test Chart',
      xAxis: ['Jan', 'Feb'],
      series: [{ name: 'Test Series', type: 'bar', data: [10, 20], lineStyle: 'solid' }]
    };
    component.chartData = mockChartData;
    fixture.detectChanges();

    const chartDiv = fixture.debugElement.query(By.css('[echarts]'));
    const noDataText = fixture.debugElement.query(By.css('.no-data'));

    expect(chartDiv).toBeTruthy();
    expect(noDataText).toBeFalsy();
  });

  it('should emit chartClick when onChartClick is triggered', () => {
    spyOn(component.chartClick, 'emit');

    const mockParams = { name: 'Jan' };
    component.onChartClick(mockParams);

    expect(component.chartClick.emit).toHaveBeenCalledWith({ selectedValue: 'Jan' });
  });

  it('should apply default bar color if none provided', () => {
    component.chartData = {
      title: 'Default Color Chart',
      xAxis: ['Jan'],
      series: [{ name: 'Default', type: 'bar', data: [5], lineStyle: 'solid' }]
    };
    fixture.detectChanges();

    // Safely access series[0] only if array
    if (Array.isArray(component.chartOptions.series)) {
      const firstSeries = component.chartOptions.series[0] as any;
      expect(firstSeries.itemStyle.color).toBe('#0062FF');
    } else {
      // If it's not an array, fail the test because our component expects an array
      fail('Expected series to be an array');
    }
  });

  it('should apply custom color if provided in series', () => {
    component.chartData = {
      title: 'Colored Chart',
      xAxis: ['Jan'],
      series: [{ name: 'Custom', type: 'bar', data: [10], color: '#FF0000', lineStyle: 'solid' }]
    };
    fixture.detectChanges();

    if (Array.isArray(component.chartOptions.series)) {
      const firstSeries = component.chartOptions.series[0] as any;
      expect(firstSeries?.itemStyle.color).toBe('#FF0000');
    } else {
      fail('Expected series to be an array');
    }
  });

  it('should display the chart title in mat-card-title', () => {
    component.chartData = {
      title: 'Test Chart',
      xAxis: ['Jan'],
      series: [{ name: 'Test', type: 'bar', data: [100], lineStyle: 'solid' }]
    };
    fixture.detectChanges();

    const titleEl = fixture.debugElement.query(By.css('mat-card-title span'));
    expect(titleEl.nativeElement.textContent.trim()).toBe('Test Chart');
  });
});
