import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PieChartWidgetComponent } from './pie-chart-widget.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('PieChartWidgetComponent', () => {
  let component: PieChartWidgetComponent;
  let fixture: ComponentFixture<PieChartWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [PieChartWidgetComponent],
    schemas: [CUSTOM_ELEMENTS_SCHEMA], // Ignore echarts-html
}).compileComponents();

    fixture = TestBed.createComponent(PieChartWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should set showNoData to true if no values are provided', () => {
    component.values = [];
    component.ngOnChanges({ values: { currentValue: [], previousValue: [], firstChange: true, isFirstChange: () => true } });
    expect(component.showNoData).toBeTrue();
  });

  it('should set showNoData to false and initialize chart if values exist', () => {
    component.values = [
      { name: 'Apples', value: 10 },
      { name: 'Oranges', value: 20 },
    ];
    component.ngOnChanges({ values: { currentValue: component.values, previousValue: [], firstChange: true, isFirstChange: () => true } });
    expect(component.showNoData).toBeFalse();
    const seriesArray = Array.isArray(component.chartOptions.series)
      ? component.chartOptions.series
      : [component.chartOptions.series];
    expect(seriesArray[0]?.data).toEqual(component.values);
  });

  it('should use custom color map if provided', () => {
    const customColors = { Apples: '#ff0000', Oranges: '#00ff00' };
    component.customColorMap = customColors;
    component.values = [
      { name: 'Apples', value: 10 },
      { name: 'Oranges', value: 20 },
    ];
    component.ngOnChanges({
      values: { currentValue: component.values, previousValue: [], firstChange: true, isFirstChange: () => true },
      customColorMap: { currentValue: customColors, previousValue: {}, firstChange: true, isFirstChange: () => true },
    });

    const expectedColors = Object.values(customColors);
    expect((component.chartOptions.series as any[])[0].color).toEqual(expectedColors);
  });

  it('should emit selected value on chart click', () => {
    spyOn(component.chartClick, 'emit');

    const mockParams = { name: 'Oranges' };
    component.onChartClick(mockParams);

    expect(component.chartClick.emit).toHaveBeenCalledWith({ selectedValue: 'Oranges' });
  });
});
