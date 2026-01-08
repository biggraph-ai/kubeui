export type SubscriberErrorsSummaryResponse = {
  summary: ErrorsSummary;
};

export type ErrorsSummary = {
  received: number;
  forwarded: number;
  invalid: number;
  processingRate: number;
};

export interface SubscriberErrorsDetailsResponse {
  totalCount: number;
  data: SubscriberErrorsDetails[];
}

export interface SubscriberErrorsDetails {
  businessFlow: string;
  subscriberSystem: string;
  publisherSystem: string;
  createTs: string;
  siTransactionKey: string;
  siErrorTransactionKey: string;
  modTransactionKey: string;
  errorStatus: string;
  errorTimestamp: string;
  errors: string;
  hostname: string;
  application: string;
  version: string;
}

export interface SubscriberErrorsKeys {
  businessFlow: string;
  createTs: string;
  siTransactionKey: string;
  siErrorTransactionKey: string;
}

export class SubscriberErrorsRequest {
  startDateTime: string;
  endDateTime: string;
  businessFlow?: string
  transactionKey?: string;
  siErrorTransactionKey?: string;
  key?: string;
  value?: string;
  pageIndex?: number = 0;
  pageSize?: number = 10;

  constructor(
    startDateTime: string = '',
    endDateTime: string = '',
    businessFlow?: string,
    pageIndex?: number,
    pageSize?: number
  ) {
    this.startDateTime = startDateTime;
    this.endDateTime = endDateTime;
    this.businessFlow = businessFlow;
    this.pageIndex = pageIndex;
    this.pageSize = pageSize;
  }
}
