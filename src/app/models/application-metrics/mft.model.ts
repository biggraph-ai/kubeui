import { ChartSeriesData, MetricsRequestBase } from "./application-metrics.model"

export interface MftSummaryResponse {
  siMFTSummary: MetricsSummary
  charts: MetricsCharts
}

export interface MetricsSummary {
  filesReceived: number
  successCount: number
  failureCount: number
  successRate: number
}

export interface MetricsCharts {
  frequency: ChartSeriesData[]
  status: ChartSeriesData[]
  src_module: ChartSeriesData[]
  dst_module: ChartSeriesData[]
}

export class MftRequest implements MetricsRequestBase {
  startDateTime: string;
  endDateTime: string;
  key?: string
  value?: string;
  pageIndex: number = 0
  pageSize: number = 10;
  modules?: string;
  constructor(){
    this.startDateTime = '';
    this.endDateTime = '';
    this.key = '';
    this.value = ''
    this.pageIndex = 1;
    this.pageSize = 10;
  }
}

export interface MftDataResponse {
  totalCount: number
  data: MftMetric[]
}

export interface MftMetric {
  filename: string
  createTs: string
  srcModule: string
  dstModule:string
  frequency: "D" | "M" | "W" | "Y"
  status: "Success" | "Failure"
}

export const EMPTY_MFT_SUMMARY_RESPONSE: MftSummaryResponse =  {
  siMFTSummary: {
    successCount : 0,
    successRate: 0,
    failureCount: 0,
    filesReceived: 0
  },
  charts: {
    src_module: [],
    dst_module: [],
    status: [],
    frequency: []
  }
}

export const EMPTY_MFT_DATA_RESPONSE: MftDataResponse = {
  data: [],
  totalCount: 0,
}

/**
 * Type-safe wrapper for loading module-role mappings from config.
 */
export interface ModuleRoleMap {
  moduleAccess: Record<string, readonly string[]>;
  adminAccess: string[];
}
