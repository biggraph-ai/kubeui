import { EChartsOption } from 'echarts';
import { graphic } from 'echarts/core';


const CHART_THEME_COLORS = [
  "#0062FF", // Bright Blue
  "#F36944", // Coral Orange
  "#CB1AC6", // Vivid Magenta
  "#099A76", // Emerald Green
  "#FF3F6F", // Bright Pink
  "#72ccff", // Light Sky Blue
  "#fc97af", // Light Pink
  "#d2f5a6", // Pale Green
  "#f7c5a0", // Light Peach
  "#d4a4eb", // Lavender Purple
  "#87f7cf", // Mint Green
  "#f7f494", // Light Yellow
  "#76f2f2", // Light Turquoise
  "#FF6347", // Tomato Red
  "#f388f5", // Pastel Purple
  "#FF1493", // Deep Pink
  "#8A2BE2", // Blue Violet
  "#FFD700", // Gold
  "#00FA9A", // Medium Spring Green
  "#DC143C",  // Crimson
  "#5928ED", // Deep Purple
];

export const DOUGHNUT_OPTIONS: EChartsOption = {
  textStyle: {
    fontFamily: `Arial, sans-serif, system-ui`,
    fontSize: '14px'
  },
  tooltip: {
    trigger: 'item',
  },
  color: CHART_THEME_COLORS,
  responsive: true,
  maintainAspectRatio: false,
  series: [
    {
      type: 'pie',
      radius: ['40%', '65%'],
      avoidLabelOverlap: false,
      labelLine: {
        show: true,
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)',
        },
        label: {
          show: true,
        },
      },
    },
  ],
};

export const BAR_OPTIONS: EChartsOption = {
  xAxis: {
    axisLabel: {
      inside: true,
      color: '#fff'
    },
    axisTick: {
      show: false
    },
    axisLine: {
      show: false
    },
    z: 10
  },
  yAxis: {
    axisLine: {
      show: false
    },
    axisTick: {
      show: false
    },
    axisLabel: {
      color: '#999'
    }
  },
  dataZoom: [
    {
      type: 'inside'
    }
  ],
  series: [
    {
      type: 'bar',
      showBackground: true,
      itemStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#83bff6' },
          { offset: 0.5, color: '#188df0' },
          { offset: 1, color: '#188df0' }
        ])
      },
      emphasis: {
        itemStyle: {
          color: new graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#2378f7' },
            { offset: 0.7, color: '#2378f7' },
            { offset: 1, color: '#83bff6' }
          ])
        }
      }
    }
  ]
};
