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
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { DOUGHNUT_OPTIONS } from '@util/chart-options.constants';
import type { EChartsOption } from 'echarts';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import type { EChartsType } from 'echarts/core';
import { PieChart } from 'echarts/charts';
import { LegendComponent, TitleComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { CommonModule } from '@angular/common';
import echarts from '../charts';

echarts.use([
  PieChart,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
  CanvasRenderer,
]);

@Component({
    selector: 'gwt-pie-chart-widget',
    templateUrl: './pie-chart-widget.component.html',
    styleUrls: ['./pie-chart-widget.component.scss', '../dashboard-widgets.shared.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatCard,
        MatCardHeader,
        MatCardTitle,
        MatCardContent,
        NgxEchartsDirective,
        CommonModule
    ],
    providers: [
        provideEchartsCore({ echarts }),
    ]
})
export class PieChartWidgetComponent implements OnInit, OnChanges {
  private colorMapInternal: Map<string, string> = new Map();

  @Input() title: string = '';
  @Input() values: { name: string; value: number }[] = [];
  @Input() refColumnName: string | undefined;
  @Input()
  set customColorMap(value: Record<string, string>) {
    this.colorMapInternal = new Map(Object.entries(value || {}));
  }
  @Input() customCss: string = '';
  @Output('onChartClick') chartClick: EventEmitter<{ selectedValue: string }> = new EventEmitter();

  chartOptions: EChartsOption = DOUGHNUT_OPTIONS;
  initOpts = {
    renderer: 'svg',
    height: 300,
  };

  echartsInstance!: EChartsType;
  showNoData = false;

  constructor() { }

  ngOnInit() {
    this.updateChart();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['values'] || changes['customColorMap']) {
      this.updateChart();
    }
  }

  private updateChart() {
    if (Array.isArray(this.values) && this.values.length > 0) {
      this.showNoData = false;
      this.setUpChartOptions();
    } else {
      this.showNoData = true;
    }
  }

  private setUpChartOptions() {
    const chartColors = this.colorMapInternal.size > 0
      ? [...this.colorMapInternal.values()]
      : DOUGHNUT_OPTIONS.color;

    this.chartOptions = {
      ...DOUGHNUT_OPTIONS,
      series: [
        {
          type: 'pie',
          data: this.values,
          color: chartColors,
        },
      ],
      tooltip: {
        formatter: (params: any) => `
          <div class='p-2 d-flex flex-column m-0 text-start g-4 w-50'>
            <strong>${this.title}</strong>
            <span class='my-3'>
              <i class="fa-solid fa-circle" style='color: ${params.color}'></i>
              ${params.name}: ${params.value} (${params.percent}%)
            </span>
          </div>
        `,
      },
    };
  }

  onChartInit(ec: EChartsType) {
    this.echartsInstance = ec;
  }

  onChartClick(params: { name: string}) {
    this.chartClick.emit({
      selectedValue: params.name,
    });
  }
}
