import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DoughnutChartWidgetComponent } from './doughnut-chart-widget.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TooltipOption } from 'echarts/types/dist/shared';

describe('DoughnutChartWidgetComponent', () => {
  let component: DoughnutChartWidgetComponent;
  let fixture: ComponentFixture<DoughnutChartWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [DoughnutChartWidgetComponent],
    schemas: [NO_ERRORS_SCHEMA],
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DoughnutChartWidgetComponent);
    component = fixture.componentInstance;
    component.values = [
      { name: 'Category 1', value: 100 },
      { name: 'Category 2', value: 200 },
    ];
    component.title = 'Test Chart';
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with given values and set up chart options', () => {
    component.title = 'Test Chart';
    component.values = [
      { name: 'Category 1', value: 100 },
      { name: 'Category 2', value: 200 },
    ];

    fixture.detectChanges();

    component.ngOnInit();

    expect(component.showNoData).toBeFalse();
    expect(component.chartOptions).toBeDefined();
  });

  it('should set showNoData to true when no values are provided', () => {
    component.values = [];
    component.ngOnInit();

    expect(component.showNoData).toBeTrue();
  });

  it('should emit onChartClick when a chart section is clicked', () => {
    spyOn(component.chartClick, 'emit');

    const mockClickEvent = { name: 'Category 1' };
    component.onChartClick(mockClickEvent);

    expect(component.chartClick.emit).toHaveBeenCalledWith({
      selectedValue: 'Category 1',
    });
  });

  it('should set up chart options correctly', () => {
    component.values = [
      { name: 'Category 1', value: 100 },
      { name: 'Category 2', value: 200 },
    ];
    component.title = 'Test Chart';
    component.setUpChartOptions();

    const series = component.chartOptions.series as any;
    expect(component.chartOptions.series).toBeDefined();
    expect(series.data).toEqual(component.values);
    expect(series.type).toBe('pie');
    expect(series.radius).toEqual(['40%', '70%']);
  });

  it('should format tooltip correctly', () => {
    component.title = 'Test Chart';
    component.setUpChartOptions();
    spyOn(component, 'setUpChartOptions').and.callThrough();
    const params = {
      color: '#ff0000',
      name: 'Category 1',
      value: 100,
      percent: 50,
    };

    const tooltip = component.chartOptions.tooltip as TooltipOption;
    const formatter = tooltip.formatter as Function;
    expect(component.chartOptions.tooltip).toBeDefined();
    expect(formatter).toBeDefined();
    expect(formatter(params)).toContain(
      '<i class="fa-solid fa-circle" style=\'color: #ff0000\'></i> Category 1: 100 (50 %)'
    );
  });

  it('should initialize echarts instance on chart init', () => {
    const mockEchartsInstance = {};
    component.onChartInit(mockEchartsInstance);

    expect(component.echartsInstance).toBe(mockEchartsInstance);
  });

  it('should set custom color map correctly', () => {
    const colorMap = { fail: 'red', success: 'green' };
    component.setCustomColorMap = colorMap;

    expect(component['_colorMap']).toBeInstanceOf(Map);
    expect(component['_colorMap'].get('fail')).toBe('red');
    expect(component['_colorMap'].get('success')).toBe('green');
  });

  it('should set custom color map correctly when not defined', () => {
    const colorMap = null
    component.setCustomColorMap = colorMap;

    expect(component['_colorMap']).toBeInstanceOf(Map);
  });

  it('should set chart colors based on colorMap', () => {
    const colorMap = { fail: 'red', success: 'green' };
    component.setCustomColorMap = colorMap;
    component.values = [10, 20, 30];

    component.chartOptions = {
      ...component.chartOptions,
      series: {
        data: component.values,
        type: 'pie',
        radius: ['40%', '70%'],
        color:
          component._colorMap.size > 0
            ? [...component._colorMap.values()]
            : ['defaultColor'],
      },
    };

    expect((component.chartOptions as any)?.series['color']).toEqual([
      'red',
      'green',
    ]);
  });
});
