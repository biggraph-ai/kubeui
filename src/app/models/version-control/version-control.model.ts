import { ApiResponse, PaginatedResponse } from '@models/api-response.model';
import { ApiResponseFactory } from '@util/api-response.factory';
import { formatDate } from '@util/formatting';

export const VERSION_CONTROL_CONSTANTS = {
  CATEGORY_ENDPOINT: `/versionControl/filterOptions`,
  DETAILS_ENDPOINT: `/versionControl/details`,
  PRODUCT_CONFIG_DETAILS_ENDPOINT: `/productConfiguration/details`,
  PRODUCT_CONFIG_OPTIONS_ENDPOINT: `/productConfiguration/filterOptions`,
} as const;

export const EMPTY_DETAILS_RESPONSE: VersionControlDetailsResponse =
  ApiResponseFactory.createEmptyPaginatedResponse<VersionInfo>('Error fetching data');

export const EMPTY_CATEGORY_RESPONSE: MasterDataTree[] = [];

export const EMPTY_CONFIG_VERSIONS_RESPONSE: ProductConfigDetailsResponse =
  ApiResponseFactory.createEmptyPaginatedResponse<ProductConfigVersionInfo>('Error fetching data');

export const EMPTY_CONFIG_OPTIONS_RESPONSE: ProductConfigFiltersResponse = ApiResponseFactory.createEmptyResponse<ProductConfigFilterOptions>(
  { ConfigKeys: [], Modules: [], BusinessFlows: null },
  'Error fetching data'
);

interface IVersionControlRequest {
  startDateTime: string;
  endDateTime: string;
  offset: number;
  limit: number;
  key?: string;
  value?: string;
}

/* istanbul ignore next */
export class VersionControlRequest implements IVersionControlRequest {
  startDateTime: string;
  endDateTime: string;
  category: string;
  subCategory: string;
  subCategoryType?: string;
  offset: number;
  limit: number;
  key?: string;
  value?: string;

  constructor(init?: Partial<VersionControlRequest>) {
    this.startDateTime = '';
    this.endDateTime = '';
    this.category = '';
    this.subCategory = '';
    this.offset = 1;
    this.limit = 10;
    Object.assign(this, init);
  }

  /**
   * Static factory method to create a new request with required dates.
   */
  static createNew(startDate: string, endDate: string, category: string, subCategory: string): VersionControlRequest {
    const request = new VersionControlRequest();
    request.startDateTime = startDate;
    request.endDateTime = endDate;
    request.category = category;
    request.subCategory = subCategory;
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
    this.offset = 1;
    this.limit = 10;
  }
}

export type MasterDataTree = {
  category: string;
  subCategories: {
    subCategory: string;
    types: string[];
  }[];
};

export type MasterDataRow = {
  Category: string;
  SubCategory: string;
  SubCategoryType: string;
};

/* istanbul ignore next */
export class VersionInfo {
  Category: string = '';
  SubCategory: string = '';
  SubCategoryType: string = '';
  Version: string = '';
  CreatedBy: string = '';
  VersionChange: string = '';
  Environment: string = '';
  Details: string = '';
  private _activityTimeStamp?: string;
  private _text1?: Record<string, string>;
  private _text2?: Record<string, string>;
  private _text3?: Record<string, string>;
  private _text4?: Record<string, string>;
  private _text5?: Record<string, string>;

  get ActivityTimeStamp(): string | undefined {
    return this._activityTimeStamp;
  }

  set ActivityTimeStamp(value: string) {
    this._activityTimeStamp = formatDate(value);
  }

  get Text1(): Record<string, string> | undefined {
    return this._text1;
  }

  set Text1(value: string | undefined) {
    this._text1 = value ? keyValueStringToRecord(value) : {};
  }

  get Text2(): Record<string, string> | undefined {
    return this._text2;
  }

  set Text2(value: string | undefined) {
    this._text2 = value ? keyValueStringToRecord(value) : {};
  }

  get Text3(): Record<string, string> | undefined {
    return this._text3;
  }

  set Text3(value: string | undefined) {
    this._text3 = value ? keyValueStringToRecord(value) : {};
  }

  get Text4(): Record<string, string> | undefined {
    return this._text4;
  }

  set Text4(value: string | undefined) {
    this._text4 = value ? keyValueStringToRecord(value) : {};
  }

  get Text5(): Record<string, string> | undefined {
    return this._text5;
  }

  set Text5(value: string | undefined) {
    this._text5 = value ? keyValueStringToRecord(value) : {};
  }

  constructor(init?: Partial<VersionInfo>) {
    Object.assign(this, init);
  }
}

export type VersionControlDetailsResponse = PaginatedResponse<VersionInfo>;

export type VersionControlMasterResponse = ApiResponse<MasterDataRow[]>;

export type ConfigurationFilterEvents = {
  category: string;
  subCategory: string;
  subCategoryType?: string;
  startDate: string;
  endDate: string;
};

export type ProductConfigFilterEvents = {
  module: string;
  businessFlow: string;
  configKey: string;
  startDate: string;
  endDate: string;
};

/**
 * Converts a string like '"github_comment": "ba20024a"' to a Record<string, string>
 */
export function keyValueStringToRecord(input: string): Record<string, string> {
  // Use regex to extract key and value
  const match = input.match(/"([^"]+)"\s*:\s*"([^"]+)"/);
  if (!match) return {};
  const [, key, value] = match;
  return { [key]: value };
}

/* istanbul ignore next */
export class ProductConfigurationRequest implements IVersionControlRequest {
  startDateTime: string;
  endDateTime: string;
  module: string;
  configKey: string;
  businessFlow: string;
  offset: number;
  limit: number;
  user?: string;
  key?: string;
  value?: string;

  constructor(init?: Partial<ProductConfigurationRequest>) {
    this.startDateTime = '';
    this.endDateTime = '';
    this.module = '';
    this.configKey = '';
    this.businessFlow = '';
    this.offset = 1;
    this.limit = 10;
    Object.assign(this, init);
  }

  /**
   * Static factory method to create a new request with required dates.
   */
  static createNew(
    startDate: string = '',
    endDate: string = '',
    module: string = '',
    configKey: string = '',
    businessFlow: string = ''
  ): ProductConfigurationRequest {
    const request = new ProductConfigurationRequest();
    request.startDateTime = startDate;
    request.endDateTime = endDate;
    request.module = module;
    request.configKey = configKey;
    request.businessFlow = businessFlow;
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
    this.offset = 1;
    this.limit = 10;
  }
}

export interface ProductConfigVersionInfo {
  SiModule: string;
  ConfigKey: string;
  BusinessFlow: string;
  ConfigPayload: string;
  ConfigAddKey: string;
  Version: number;
  CreateTs: string;
  UserId: string;
  ConfigTxnKey: string;
}

export interface ProductConfigFilterOptions {
  ConfigKeys: string[];
  Modules: string[];
  BusinessFlows: Record<string, string[]> | null;
}

export type ProductConfigDetailsResponse = PaginatedResponse<ProductConfigVersionInfo>;
export type ProductConfigFiltersResponse = ApiResponse<ProductConfigFilterOptions>;
