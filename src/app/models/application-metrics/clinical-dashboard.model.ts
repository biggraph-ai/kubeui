import {
  ChartKeyValueData,
  MetricsRequestBase
} from './application-metrics.model';
import { ErrorLog } from './module-dashboard.model';


export class ClinicalDashboardRequest implements MetricsRequestBase {
  startDateTime: string;
  endDateTime: string;
  key?: string
  value?: string;
  pageIndex: number = 1
  pageSize: number = 10;
  constructor(init?: Partial<ClinicalDashboardRequest>) {
    this.startDateTime = '';
    this.endDateTime = '';
    this.pageIndex = 1;
    this.pageSize = 10;
    Object.assign(this, init);
  }
  /**
   * Static factory method to create a new request with required dates.
   */
  static createNew(startDateTime: string, endDateTime: string): ClinicalDashboardRequest {
    const request = new ClinicalDashboardRequest();
    request.startDateTime = startDateTime;
    request.endDateTime = endDateTime;
    return request;
  }

  /**
   * Updates the key-value filter for the request.
   */
  updateFilter(key: string, value: string): void {
    this.key = key;
    this.value = value;
  }

  /**
   * Clears any existing key-value filters.
   */
  clearFilter(): void {
    this.key = undefined;
    this.value = undefined;
  }

  /**
   * Resets pagination to default values.
   */
  resetPagination(): void {
    this.pageIndex = 1;
    this.pageSize = 10;
  }
}

export interface ClinicalDashboardSummaryResponse {
  SiClinicalSummary: ClinicalDashboardSummary,
  Charts: ClinicalDashboardCharts,
  Message?: string
}

export class ClinicalDashboardSummary {
  Received: number = 0;
  Success: number = 0;
  Failure: number = 0;
  ProcessRate: number = 0;
  ResourcesGenerated: number = 0;

  constructor(init?: Partial<ClinicalDashboardSummary>) {
    Object.assign(this, init);
  }
}

export class ClinicalDashboardCharts {
  TransactionsReceivedOverTime: Array<ChartKeyValueData> = [];
  TransactionsReceivedOverTimeSuccess: Array<ChartKeyValueData> = [];
  TransactionDurationsAverage: Array<ChartKeyValueData> = [];
  TransactionReceivedByStatus: Array<ChartKeyValueData> = [];
  ResourcesGeneratedTotal: Array<ChartKeyValueData> = [];
  ResourcesGeneratedByCategory: Array<ChartKeyValueData> = [];
  ResourcesGeneratedByFormat: Array<ChartKeyValueData> = [];
  ErrorsByFormat: Array<ChartKeyValueData> = [];
  constructor(init?: Partial<ClinicalDashboardCharts>) {
    Object.assign(this, init);
  }
}

export interface ClinicalDashboardDetailsResponse {
  TotalCount: number;
  Data: TransactionDetails[];
  PageIndex: number;
  PageSize: number;
  Message?: string;
}

export interface TransactionDetails {
  FileName: string;
  IngestedAt: string;
  Format: string;
  DocumentCategory: string;
  Environment: string;
  ServiceVersion: string;
  Hostname: string;
  TransformationStatus: string;
  ProcessedAt: string;
  FhiResourceCount: number;
  FhirVersion: string;
  Actions: string;
  ErrorMessage: string | null;
  TimeTaken: number;
  Errors: ErrorLog[] | string;
}
