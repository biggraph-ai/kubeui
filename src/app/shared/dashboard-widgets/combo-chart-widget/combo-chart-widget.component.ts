import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import type { EChartsOption } from 'echarts';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import type { EChartsType } from 'echarts/core';
import { ComboChartInput } from '../widget.model';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';
import echarts from '../charts';

@Component({
    selector: 'gwt-combo-chart-widget',
    templateUrl: './combo-chart-widget.component.html',
    styleUrls: ['./combo-chart-widget.component.scss', '../dashboard-widgets.shared.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatCard,
        MatCardHeader,
        MatCardTitle,
        MatCardContent,
        NgxEchartsDirective,
    ],
    providers: [
        provideEchartsCore({ echarts }),
    ]
})
export class ComboChartWidgetComponent implements OnInit {
  _colorMap: Map<string, string> = new Map();
  @Input() chartData: ComboChartInput = { title: '', xAxis: [], series: [] };
  @Input() height: number = 300;
  @Input('refColumnName') colRef: string | undefined;
  @Input('customColorMap') set setCustomColorMap(value: Record<string, string>) {
    this._colorMap = new Map(Object.entries(value || {}));
  }
  @Output() chartClick = new EventEmitter<{ selectedValue: string }>();
  @Input() customCss = '';
  chartOptions: EChartsOption = {};
  initOpts = { renderer: 'svg', height: 300 };
  echartsInstance!: EChartsType;
  showNoData = false;

  ngOnInit() {
    this.initOpts.height = this.height;

    const hasValidData =
      this.chartData?.xAxis?.length > 0 &&
      this.chartData?.series?.length > 0 &&
      this.chartData.series.every(s => s.data.length === this.chartData.xAxis.length);

    if (hasValidData) {
      this.setUpChartOptions();
    } else {
      console.warn('Invalid or incomplete chart data provided to ComboChartWidgetComponent');
      this.showNoData = true;
    }
  }

  setUpChartOptions() {
    const { title, xAxis, series } = this.chartData;

    this.chartOptions = {
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: series.map(s => s.name),
        bottom: 0,
      },
      xAxis: {
        type: 'category',
        data: xAxis,
        nameLocation: 'start',
        nameGap: 15,
        axisTick: { alignWithLabel: true }
      },
      yAxis: {
        type: 'value',
        minInterval: 1
      },
      series: series.map(s => ({
        name: s.name,
        type: s.type,
        data: s.data,
        itemStyle: {
          color: s.color || (s.type === 'bar' ? '#0062FF' : '#00C49F')
        },
        smooth: s.smooth || false,
        lineStyle: {
          width: 2,
          type: s.lineStyle as 'solid' | 'dashed' | 'dotted' || 'solid', // Default to solid line style
        }
      })),
    };
  }

  onChartInit(ec: EChartsType) {
    this.echartsInstance = ec;
  }

  onChartClick(params: {name: string}) {
    this.chartClick.emit({ selectedValue: params.name });
  }
}
