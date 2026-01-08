import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { EChartsOption } from 'echarts';
import { DOUGHNUT_OPTIONS } from '@util/chart-options.constants';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';

import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';
import * as echarts from 'echarts/core';
import { PieChart } from 'echarts/charts';
import { LegendComponent, TitleComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
echarts.use([
  PieChart,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
  CanvasRenderer,
]);

@Component({
    selector: 'app-doughnut-chart-widget',
    templateUrl: './doughnut-chart-widget.component.html',
    styleUrls: ['./doughnut-chart-widget.component.scss', '../dashboard-widgets.shared.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatCard,
        MatCardHeader,
        MatCardTitle,
        MatCardContent,
        NgxEchartsDirective
    ],
    providers: [
        provideEchartsCore({ echarts }),
    ]
})
export class DoughnutChartWidgetComponent implements OnInit, OnChanges {
  _colorMap: Map<string, string> = new Map();
  @Input('title') title: string = '';
  @Input('values') values: any = []
  @Input('refColumnName') colRef: any
  @Input('customColorMap') set setCustomColorMap(value: any) {
    this._colorMap = new Map(Object.entries(value || {}));
  }
  @Output('onChartClick') chartClick: EventEmitter<any> = new EventEmitter();
  chartOptions: EChartsOption = DOUGHNUT_OPTIONS;
  initOpts = {
    renderer: 'svg',
    height: 300,
  };
  echartsInstance: any;
  showNoData = false;
  constructor() { }

  /**
   * When the 'values' input property changes, reinitializes the chart options
   * to reflect the updated chart data.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['values'] && !changes['values'].firstChange) {
      if (this.values.length > 0) {
        this.showNoData = false;
        this.setUpChartOptions();
      } else {
        this.showNoData = true;
      }
    }
  }

  ngOnInit(): void {
    if (this.values.length > 0) {
      this.setUpChartOptions();
      return;
    }
    this.showNoData = true;
  }


  setUpChartOptions() {
    this.chartOptions = {
      ...this.chartOptions,
      series: {
        data: this.values,
        type: 'pie',
        radius: ['40%', '70%'],
        color: this._colorMap.size > 0 ? [...this._colorMap.values()] : DOUGHNUT_OPTIONS.color,
      },
      tooltip: {
        formatter: (params: any) => {
          return `
          <div class='p-2 d-flex flex-column m-0 text-start g-4 w-50'> <strong> ${this.title}</strong>
          <span class='my-3'> <i class="fa-solid fa-circle" style='color: ${params.color}'></i> ${params.name}: ${params.value} (${params.percent} %) </span>
          </div>
         `;
        },
      },
    };
  }

  onChartInit(ec: any) {
    this.echartsInstance = ec;
  }

  onChartClick(params: any) {
    const clickParams = {
      selectedValue: params.name,
    }
    this.chartClick.emit(clickParams);
  }
}
