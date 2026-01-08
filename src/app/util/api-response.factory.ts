/* istanbul ignore file */

import { ApiResponse, PaginatedResponse } from "@models/api-response.model";
/**
 * Factory class for creating consistent empty responses
 */
export class ApiResponseFactory {
  /**
   * Creates an empty paginated response with default error message
   */
  static createEmptyPaginatedResponse<T>(
    message: string = 'Error fetching data',
    pageIndex: number = 1,
    pageSize: number = 10
  ): PaginatedResponse<T> {
    return {
      Data: [] as T[],
      Message: message,
      TotalCount: 0,
      PageIndex: pageIndex,
      PageSize: pageSize
    };
  }

  /**
   * Creates an empty simple response with default error message
   */
  static createEmptyResponse<T>(
    defaultData: T,
    message: string = 'Error fetching data'
  ): ApiResponse<T> {
    return {
      Data: defaultData,
      Message: message
    };
  }

  /**
   * Creates a success response
   */
  static createSuccessResponse<T>(
    data: T,
    message?: string
  ): ApiResponse<T> {
    return {
      Data: data,
      Message: message || 'Success',
    };
  }

  /**
   * Creates a success paginated response
   */
  static createSuccessPaginatedResponse<T>(
    data: T[],
    totalCount: number,
    pageIndex: number,
    pageSize: number,
    message?: string
  ): PaginatedResponse<T> {
    return {
      Data: data,
      Message: message || 'Success',
      TotalCount: totalCount,
      PageIndex: pageIndex,
      PageSize: pageSize
    };
  }

  /**
   * Creates an error response
   */
  static createErrorResponse<T>(
    message: string,
    data: T
  ): ApiResponse<T> {
    return {
      Data: data,
      Message: message
    };
  }
}

/**
 * Type guard to check if response is paginated
 */
export function isPaginatedResponse<T>(
  response: ApiResponse<T> | PaginatedResponse<T>
): response is PaginatedResponse<T> {
  return 'TotalCount' in response && 'PageIndex' in response && 'PageSize' in response;
}
