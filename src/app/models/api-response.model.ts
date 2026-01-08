export interface ApiResponse<T = any> {
  Data: T;
  Message: string;
}
export interface PaginatedResponse<T = any> {
  Data: T[];
  Message: string;
  TotalCount: number;
  PageIndex: number;
  PageSize: number;
}
