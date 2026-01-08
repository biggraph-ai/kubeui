import {
  ChartSeriesData,
  MetricsRequestBase,
} from './application-metrics.model';

export type ModuleSummaryResponse = {
  summary: ModuleSummary;
  charts: ModuleCharts;
};

export type ModuleSummary = {
  transactionReceived: number;
  success: number;
  errors: number;
  successRate: number;
};

export interface ModuleCharts  {
  requests: RequestSection;
  responses: ResponseSection;
  errors: ErrorSection;
}

interface ChartSection {
  businessFlow: ChartSeriesData[]
  exchange: ChartSeriesData[]
  targetSystem: ChartSeriesData[]
}

export class RequestSection implements Partial<ChartSection> {
  businessFlow: ChartSeriesData[] = []
  exchange: ChartSeriesData[] = []
};

export class ResponseSection implements ChartSection {
  businessFlow: ChartSeriesData[] = []
  exchange: ChartSeriesData[] = []
  targetSystem: ChartSeriesData[] = []
};

export class ErrorSection implements Partial<ChartSection> {
  businessFlow: ChartSeriesData[] = []
  exchange: ChartSeriesData[] = []
};

export class ModuleRequest implements MetricsRequestBase {
  startDateTime: string;
  endDateTime: string;
  pageIndex: number = 0;
  pageSize: number = 10;
  transactionKey?: string;
  businessFlow?: string;
  logType?: "REQ" | "RES" | "ERR";
  key?: string;
  value?: string;
  constructor() {
    this.startDateTime = '';
    this.endDateTime = '';
    this.pageIndex = 1;
    this.pageSize = 10;
    this.transactionKey = '';
    this.businessFlow = "All";
    this.logType = "REQ"
  }
}

export interface ModuleDataResponse {
  totalCount: number;
  data: ModuleRequests[] | ModuleResponses[] | ModuleErrors[];
}

interface TransactionSystemInfo {
  hostname: string;
  application: string;
  version: string;
}

export type ErrorLog = {
  responseMessageDetails: string;
  responseMessage: string;
  responseCode: string;
  sequenceNumber: string;
};

interface TransactionData {
  businessFlow: string;
  exchangeMethod: string;
  publisherSystem?: string;
  requestorSystem: string;
  targetSystem: string;
  createTs?: string;
  siTransactionKey?: string;
  modTxnKey?: string;
  logType?: string;
}

interface ErrorDetails {
  errors?: ErrorLog[],
  errorTimestamp?: string,
  errorStatus?: string,
  errorMessage?: string;
  siErrorTransactionKey?: string;
  subscriberSystem?: string;
}

export type ModuleRequests = TransactionData & Partial<TransactionSystemInfo>;
export type ModuleResponses = TransactionData & Partial<TransactionSystemInfo>;
export type ModuleErrors = TransactionData & ErrorDetails;

export interface TransactionKeyResponse {
  businessFlow: string,
  siTransactionKey: string,
  createdTs: string;
}

export const EMPTY_SUMMARY_RESPONSE = {
  charts: {
    requests : {
      businessFlow : [],
      exchange: []
    },
    responses : {
      businessFlow : [],
      exchange: [],
      targetSystem: []
    },
    errors : {
      businessFlow : [],
      exchange: []
    }
  },
  summary: {
    transactionReceived : 0,
    success: 0,
    errors : 0,
    successRate: 0
  }
}
