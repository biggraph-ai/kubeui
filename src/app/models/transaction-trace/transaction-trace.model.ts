export interface EventItem {
  status?: string;
  date?: string;
  icon?: string;
  color?: string;
  image?: string;
  details?: any;
}

export interface TransactionTraceResponse {
  siTxnKey: string;
  message?: string;
  publisherSystem: string;
  createTs?: string;
  txnTraces: Array<TransactionTrace>;
}

export interface TransactionTrace {
    txnSeqId: number;
    siTxnKey: string;
    businessFlow: string;
    txnState: string;
    module: string;
    targetSystem: string;
    createTs: string;
    timeDifferenceMs?: number;
}
