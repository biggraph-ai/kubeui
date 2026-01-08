import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  ErrorLog,
  ErrorSection,
  ModuleErrors,
  ModuleRequest,
  ModuleRequests,
  ModuleResponses,
  ModuleSummary,
  ModuleSummaryResponse,
  RequestSection,
  ResponseSection,
  TransactionKeyResponse,
} from '@models/application-metrics/module-dashboard.model';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';
import { AuthService } from '@shared/service/auth.service';
import { environment } from '@environments/environment.prod';
import { HttpBaseService } from '../http-base.service';
import {
  createWidget,
  createWidgetGroup,
  Widget,
  WidgetGroup,
  WidgetType,
  WidgetValueType,
} from '@shared/dashboard-widgets/widget.model';
import { map } from 'rxjs/operators';
import { ChartSeriesData } from '@models/application-metrics/application-metrics.model';
import { formatDecimal } from '@util/formatting';
import { GetLabelFunction } from './dashboard-configuration.service';

@Injectable({
  providedIn: 'root',
})
export class ModuleDashboardService extends HttpBaseService {
  summaryEndpointRoute = `summary`;
  rawDataEndpointRoute = `details`;
  transactionKeyEndpointRoute = `keys`;
  dashboardApiVersion = environment.envServerVersionPrefix;
  dashboardApiBaseUrl = `${environment.envDashboardServiceUrl}/api/${this.dashboardApiVersion}/si/dashboard`;

  getModuleSummaryAndWidgets(module: string, request: ModuleRequest) {
    let queryParams: any = {
      startDateTime: request.startDateTime,
      endDateTime: request.endDateTime,
    };

    if(request.businessFlow && request.businessFlow != 'All'){
      queryParams['businessFlow'] = request.businessFlow;
    }
    if(request.transactionKey && request.transactionKey.trim()){
      queryParams['transactionKey'] = request.transactionKey;
    }
    const apiUrl = `${this.dashboardApiBaseUrl}/${module}/${this.summaryEndpointRoute}`
    return this.get<ModuleSummaryResponse>(apiUrl,
      {
        ...queryParams,
      }
    );
  }

  getModuleTransactionKeys(module: string, request: ModuleRequest) {
    let queryParams: any = {
      startDateTime: request.startDateTime,
      endDateTime: request.endDateTime
    }

    if(request.businessFlow && request.businessFlow !== 'All'){
      queryParams.businessFlow = request.businessFlow;
    }

    if(request.transactionKey){
      queryParams.transactionKey = request.transactionKey;
    }
    const apiUrl = `${this.dashboardApiBaseUrl}/${module}/${this.transactionKeyEndpointRoute}`
    return this.get<TransactionKeyResponse[]>(apiUrl,
      {
        ...queryParams,
      }
    );
  }

  getModuleTransactionDetails(module: string, request: ModuleRequest) {
    let queryParams: any = {
      startDateTime: request.startDateTime,
      endDateTime: request.endDateTime,
      pageIndex: request.pageIndex,
      pageSize: request.pageSize
    };

    if(request.logType){
      queryParams["logType"] = request.logType;
    }

    if(request.businessFlow && request.businessFlow !== 'All'){
      queryParams.businessFlow = request.businessFlow;
    }

    if(request.key && request.value){
      queryParams.key = request.key;
      queryParams.value = request.value;
    }

    if(request.transactionKey){
      queryParams.key = 'si_txn_key';
      queryParams.value = request.transactionKey;
    }

    const apiUrl = `${this.dashboardApiBaseUrl}/${module}/${this.rawDataEndpointRoute}`
    return this.get<any[]>(
      apiUrl,
      {
        ...queryParams,
      }
    ).pipe(
      map(responseData => this.transformErrorResponse(request.logType, responseData))
    );
  }

  isApiErrorObject(item: any): item is ErrorLog {
    return (
      typeof item === 'object' &&
      item !== null &&
      typeof item.responseMessageDetails === 'string' &&
      typeof item.responseMessage === 'string' &&
      typeof item.responseCode === 'string' &&
      typeof item.sequenceNumber === 'string'
    );
  }

  isApiErrorArray(data: any): data is ErrorLog[] {
    return Array.isArray(data) && data.every(this.isApiErrorObject);
  }

  parseApiErrorOrMessage(
    response: string
  ): ErrorLog[] | string {
    try {
      const parsed = JSON.parse(response);
      if (this.isApiErrorArray(parsed)) {
        return parsed;
      } else {
        return []; // JSON not in expected structure
      }
    } catch {
      return [this.createErrorLog(response)]; // Exception while parsing JSON, Ex. Malformed JSON, Incomplete JSON's etc.
    }
  }

  createErrorLog(errorDetails: string): ErrorLog {
    return {
      responseMessageDetails: errorDetails,
      responseCode: 'NA',
      responseMessage: 'NA',
      sequenceNumber: "1"
    }
  }

  transformErrorResponse(logType: string | undefined, responseData: any) {
    if (responseData && logType === 'ERR' && responseData?.data?.some((x: any) => x.errorMessage)) {
      responseData.data = responseData.data.map((row: any) => ({
        ...row,
        errors: this.parseApiErrorOrMessage(row.errorMessage),
      }));
    }
    return responseData;
  }

  /**
   * Creates top level summary widgets
   */
  buildSummaryWidgets(
    summaryData: ModuleSummary,
    getLabel: GetLabelFunction
  ): WidgetGroup {
    const widgets: Widget[] = [];

    widgets.push(
      createWidget(
        getLabel('summary:transactionReceived'),
        summaryData?.transactionReceived || 0
      )
    );

    widgets.push(createWidget(getLabel('summary:success'), summaryData?.success || 0));

    widgets.push(createWidget(getLabel('summary:errors'), summaryData?.errors || 0));

    const successRate = formatDecimal(summaryData?.successRate);
    widgets.push(
      createWidget(
        getLabel('summary:successRate'),
        successRate || 0,
        WidgetType.Card,
        WidgetValueType.Percent
      )
    );

    return createWidgetGroup(getLabel('sections:summary', 'Summary'), WidgetType.Card, widgets);
  }

  /**
   * Creates request chart widgets
   */
  buildRequestChartWidgets(
    chartsData: RequestSection,
    moduleName: string,
    currentModule: string,
    getLabel: GetLabelFunction
  ): WidgetGroup {
    const widgets: Widget[] = [];

    const addWidget = (
      title: string,
      data: ChartSeriesData[] = [],
      key: string
    ) => {
      widgets.push(
        createWidget(
          title,
          data.filter((x) => x.value !== 0),
          WidgetType.Doughnut,
          WidgetValueType.KeyValuePairs,
          key
        )
      );
    };

    addWidget(getLabel('chart:businessFlow'), chartsData?.businessFlow || [], 'business_flow');
    addWidget(getLabel('chart:exchangeMethod'), chartsData?.exchange || [], 'exchange');

    return createWidgetGroup(
      `${moduleName} - Requests`,
      WidgetType.Doughnut,
      widgets,
      `${currentModule}Requests`
    );
  }

  /**
   * Creates response chart widgets
   */
  buildResponseChartWidgets(
    chartsData: ResponseSection,
    moduleName: string,
    currentModule: string,
    getLabel: GetLabelFunction
  ): WidgetGroup {
    const widgets: Widget[] = [];

    const addWidget = (
      title: string,
      data: ChartSeriesData[] = [],
      key: string
    ) => {
      widgets.push(
        createWidget(
          title,
          data.filter((x) => x.value !== 0),
          WidgetType.Doughnut,
          WidgetValueType.KeyValuePairs,
          key
        )
      );
    };

    addWidget(getLabel('chart:businessFlow'), chartsData?.businessFlow || [], 'business_flow');
    addWidget(getLabel('chart:exchangeMethod'), chartsData?.exchange || [], 'exchange');
    addWidget(getLabel('chart:targetSystem'), chartsData?.targetSystem || [], 'target_system');

    return createWidgetGroup(
      `${moduleName} - Responses`,
      WidgetType.Doughnut,
      widgets,
      `${currentModule}Responses`
    );
  }

  /**
   * Creates error chart widgets
   */
  buildErrorChartWidgets(
    chartsData: ErrorSection,
    moduleName: string,
    currentModule: string,
    getLabel: GetLabelFunction
  ): WidgetGroup {
    const widgets: Widget[] = [];

    const addWidget = (
      title: string,
      data: ChartSeriesData[] = [],
      key: string
    ) => {
      widgets.push(
        createWidget(
          title,
          data.filter((x) => x.value !== 0),
          WidgetType.Doughnut,
          WidgetValueType.KeyValuePairs,
          key
        )
      );
    };

    addWidget(getLabel('chart:businessFlow'), chartsData?.businessFlow || [], 'business_flow');
    addWidget(getLabel('chart:exchangeMethod'), chartsData?.exchange || [], 'exchange');

    return createWidgetGroup(
      `${moduleName} - Errors`,
      WidgetType.Doughnut,
      widgets,
      `${currentModule}Errors`
    );
  }

  /**
   * Creates request details table widget
   */
  buildRequestDetailsWidget(
    requestData: ModuleRequests[],
    getLabel: GetLabelFunction
  ): Widget {
    return createWidget(
      getLabel('sections:requests'),
      requestData,
      WidgetType.Table,
      WidgetValueType.Grid,
      'requestDetails'
    );
  }

  /**
   * Creates response details table widget
   */
  buildResponseDetailsWidget(
    responseData: ModuleResponses[],
    getLabel: GetLabelFunction
  ): Widget {
    return createWidget(
      getLabel('sections:responses'),
      responseData,
      WidgetType.Table,
      WidgetValueType.Grid,
      'responseDetails'
    );
  }

  /**
   * Creates error details table widget
   */
  buildErrorDetailsWidget(
    errorData: ModuleErrors[],
    getLabel: GetLabelFunction
  ): Widget {
    return createWidget(
      getLabel('sections:errors'),
      errorData,
      WidgetType.Table,
      WidgetValueType.Grid,
      'errorDetails'
    );
  }

  /**
   * Creates all summary and chart widgets
   */
  buildSummaryAndChartWidgets(
    data: ModuleSummaryResponse,
    moduleName: string,
    currentModule: string,
    getLabel: GetLabelFunction
  ): WidgetGroup[] {
    const widgets: WidgetGroup[] = [];

    widgets.push(this.buildSummaryWidgets(data.summary, getLabel));
    widgets.push(
      this.buildRequestChartWidgets(data.charts.requests, moduleName, currentModule, getLabel)
    );
    widgets.push(
      this.buildResponseChartWidgets(data.charts.responses, moduleName, currentModule, getLabel)
    );
    widgets.push(
      this.buildErrorChartWidgets(data.charts.errors, moduleName, currentModule, getLabel)
    );

    return widgets;
  }
}
