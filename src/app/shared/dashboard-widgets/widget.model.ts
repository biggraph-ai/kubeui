import { TemplateRef, Type } from "@angular/core"
import { Dayjs } from "dayjs"
import { ChartKeyValueData, ChartSeriesData } from '@models/application-metrics/application-metrics.model';

export interface WidgetGroup {
  widgets: Widget[]
  title: string
  widgetGroupType: WidgetType
  id?: string
}

export interface Widget {
  title: string
  data: any
  type: WidgetType
  labels?: string[]
  valueType?: WidgetValueType
  colRef?: string
  id?: string
  colorMap?: Record<string, string>
  subText?: number
}

export enum WidgetType {
  Card,
  Doughnut,
  Table,
  Charts,
  Pie,
  LineChart,
  BarChart,
  BarLineCombo
}

export enum WidgetValueType {
  Text,
  Percent,
  KeyValuePairs,
  Grid
}

export type TableSettings = { [key: string]: any }

export enum FilterType {
  Search,
  SingleSelect,
  MultiSelect
}

export type PaginationOptions = {
  pageIndex: number,
  pageSize: number,
  totalRows: number
}

export interface DateRanges {
  [index: string]: [Dayjs, Dayjs];
}

export interface Filter {
  key: string;
  name: string;
  options: any[]
  value?: string | "All"
}

export type TableColumn = {
  name: string;
  columnDef: string;
  filterKey?: string;
  isSortable?: boolean;
  isFilterable?: boolean;
  filterValue?: string | string[];
  filterToggle?: boolean;
  filterOptions?: any[];
  isSearchable?: boolean;
  template?: TemplateRef<any>;
  cellRenderer?: RendererFn;
}

export class TableOptions  {
  columns: TableColumn[];
  paginationOptions: PaginationOptions;
  constructor() {
    this.columns = [];
    this.paginationOptions = DEFAULT_PAGINATION_OPTIONS;
  }
}

export type RendererFn = (value: string) => string | null;

export function createWidget(
  title: string,
  data: any,
  type: WidgetType = WidgetType.Card,
  valueType: WidgetValueType = WidgetValueType.Text,
  colRef?: string,
  id: string = '',
): Widget {
  return {
    title,
    data,
    type,
    valueType,
    colRef,
    id: id || setDefaultWidgetId(title),
  };
}

function setDefaultWidgetId(value: string){
  return `w_${value.replace(/\s+/g, '_').toLowerCase()}`;
}

export type SearchEvent = {
  text: string
  field: string
}

export function createWidgetGroup(
  title: string,
  widgetGroupType: WidgetType,
  widgets: Widget[] = [], // Optional, default to an empty array if not provided
  id: string = ''
): WidgetGroup {
  return {
    title,
    widgetGroupType,
    widgets,
    id
  };
}

export const DEFAULT_PAGINATION_OPTIONS: PaginationOptions = {
  pageIndex: 1,
  pageSize: 10,
  totalRows: 0
}

export type FilterEvent = {
  startTs: Dayjs;
  endTs: Dayjs;
  selectedTimeFilter?: string;
}

export interface ComboChartSeries {
  name: string;
  type: 'bar' | 'line';
  data: number[];
  color?: string;
  lineStyle: string;
  smooth?: boolean;
}

export interface ComboChartInput {
  title: string;
  xAxis: string[]; // Category labels (e.g., dates)
  series: ComboChartSeries[]; // Can contain both bar and line series
}

export function buildComboChartInputFromKeyValue(
  title: string,
  dataSeries: {
    name: string;
    type: 'bar' | 'line';
    data: ChartKeyValueData[] | undefined;
    color?: string;
    lineStyle?: string;
    smooth?: boolean;
  }[] | undefined
): ComboChartInput {
  if (!dataSeries || dataSeries.length === 0) {
    return {
      title,
      xAxis: [],
      series: []
    };
  }

  // Sort each series' data by Key
  const sortedSeries = dataSeries.map(s => ({
    ...s,
    data: Array.isArray(s.data)
      ? [...s.data].sort((a, b) => a.Key.localeCompare(b.Key))
      : undefined
  }));

  // Find the first non-empty sorted data set for xAxis
  const firstWithData = sortedSeries.find(
    s => Array.isArray(s.data) && s.data.length > 0
  );

  const xAxis = firstWithData?.data
    ? firstWithData.data.map(item => item.Key)
    : [];

  const series: ComboChartSeries[] = sortedSeries.map(s => ({
    name: s.name,
    type: s.type,
    data: Array.isArray(s.data)
      ? s.data.map(item => item.Value)
      : new Array(xAxis.length).fill(0),
    color: s.color,
    lineStyle: s.lineStyle || 'solid',
    smooth: s.smooth
  }));

  return {
    title,
    xAxis,
    series
  };
}

export function convertToChartSeries(data: ChartKeyValueData[]): ChartSeriesData[] {
  return data.filter((item)=> item.Value != 0).map(({ Key, Value }) => ({
    name: Key,
    value: typeof Value === 'number' ? Value : Number(Value),
  }));
}

