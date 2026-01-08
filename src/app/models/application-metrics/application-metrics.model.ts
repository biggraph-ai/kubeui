export const INITIAL_PAGE_INDEX = 1;
export const INITIAL_PAGE_SIZE = 10;


export interface ChartSeriesData {
  name: string
  value: number
}

export type ChartKeyValueData = {
  Key: string;
  Value: string | number;
}

export interface MetricsRequestBase {
  startDateTime: string;
  endDateTime: string;
  pageIndex: number;
  pageSize: number;
}

export const MODULE_MAP : { [key: string]: string } = {
  PRV: "Provider",
  MEM: "Member",
  TPL: "Third Party Liability",
  CAR: "Care Management",
  CLM: "Claims",
  PBM: "Pharmacy Benefit Management",
  MCA: "Managed Care Administration",
  EVV: "Electronic Visit Verification",
};

export const EXCHANGE_METHOD_MAP : { [key: string]: string} = {
  NRT: "Near Real Time",
  RT: "Real Time"
}
