import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Inject, Injectable } from '@angular/core';
import { environment } from '@environments/environment.prod';
import { ClinicalDashboardCharts, ClinicalDashboardDetailsResponse, ClinicalDashboardRequest, ClinicalDashboardSummary, ClinicalDashboardSummaryResponse, TransactionDetails } from '@models/application-metrics/clinical-dashboard.model';
import { ErrorLog } from '@models/application-metrics/module-dashboard.model';
import { HttpBaseService } from '@services/http-base.service';
import { WidgetGroup, Widget, createWidget, WidgetType, WidgetValueType, createWidgetGroup, buildComboChartInputFromKeyValue, convertToChartSeries } from '@shared/dashboard-widgets/widget.model';
import { formatDecimal } from '@util/formatting';
import { ToastrService } from 'ngx-toastr';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { GetLabelFunction } from './dashboard-configuration.service';

@Injectable({
  providedIn: 'root'
})
export class ClinicalDashboardService extends HttpBaseService {
  private summaryEndpointRoute = `/clinicalService/summary`;
  private rawDataEndpointRoute = `/clinicalService/details`;
  private dashboardApiVersion = environment.envServerVersionPrefix;
  private dashboardApiBaseUrl = `${environment.envDashboardServiceUrl}/api/${this.dashboardApiVersion}/si/dashboard`;
  colorMap = {
    SUCCESS: '#099A76',
    FAILURE: '#FF3F6F',
  };
  toastrConifg = {
    preventDuplicates: true,
    countDuplicates: true
  }
  private toastr = inject(ToastrService);

  getSummaryAndCharts(request: ClinicalDashboardRequest) {
    const { pageIndex, pageSize, ...queryParams } = request;

    return this.get<ClinicalDashboardSummaryResponse>(
      `${this.dashboardApiBaseUrl}${this.summaryEndpointRoute}`,
      { ...queryParams }
    ).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle errors and returns default data if the API call fails.
        this.handleClinicalApiError(error);
        return of({ SiClinicalSummary: new ClinicalDashboardSummary(), Charts: new ClinicalDashboardCharts() });
      })
    );
  }

  getClinicalTransactionDetails(request: ClinicalDashboardRequest) {
    const queryParams = {
      ...ClinicalDashboardRequest.createNew(request.startDateTime, request.endDateTime),
      pageSize: request.pageSize,
      pageIndex: request.pageIndex,
      ...(request.key?.trim() && request.value?.trim()
        ? { key: request.key, value: request.value }
        : {})
    };

    return this.get<ClinicalDashboardDetailsResponse>(
      `${this.dashboardApiBaseUrl}${this.rawDataEndpointRoute}`,
      queryParams
    ).pipe(
      map((response: ClinicalDashboardDetailsResponse) => this.transformDetailsResponse(response)),
      map((response: ClinicalDashboardDetailsResponse) => ({
        ...response,
        PageIndex: request.pageIndex,
        PageSize: request.pageSize
      })),
      catchError(error => {
        // Handle errors and returns default data if the API call fails.
        this.handleClinicalApiError(error);
        return of({
          Data: [],
          PageIndex: request.pageIndex,
          PageSize: request.pageSize,
          TotalCount: 0
        });
      })
    );
  }
  /**
   * Builds the summary widgets for the clinical dashboard.
   * @param summary The clinical dashboard summary data.
   * @param getLabel Function to get localized labels.
   * @returns A WidgetGroup containing the summary widgets.
   */
  buildSummaryWidgets(summary: ClinicalDashboardSummary, getLabel: GetLabelFunction): WidgetGroup {
    const widgets: Widget[] = [];

    widgets.push(
      createWidget(
        getLabel('summary:totalTransformations', 'Transactions Received'),
        summary?.Received || 0
      )
    );

    widgets.push(
      createWidget(
        getLabel('summary:successfulTransformations', 'Success'),
        summary?.Success || 0,
        WidgetType.Card,
        WidgetValueType.Text,
        'status'
      )
    );

    widgets.push(
      createWidget(
        getLabel('summary:failedTransformations', 'Errors'),
        summary?.Failure || 0,
        WidgetType.Card,
        WidgetValueType.Text,
        'status'
      )
    );

    widgets.push(
      createWidget(
        getLabel('summary:resourcesGenerated', 'Resources Created'),
        summary?.ResourcesGenerated || 0
      )
    );

    widgets.push(
      createWidget(
        getLabel('summary:processingRate', 'Processing Rate'),
        `${formatDecimal(summary?.ProcessRate) || 0}%`,
        WidgetType.Card,
        WidgetValueType.Percent
      )
    );

    return createWidgetGroup(
      getLabel('sections:summary', 'Top Level Summary'),
      WidgetType.Card,
      widgets,
      'clinical-dashboard-summary'
    );
  }

  /**
   * Builds the charts widgets for the clinical dashboard.
   * @param charts The clinical dashboard charts data.
   * @param getLabel Function to get localized labels.
   * @returns A WidgetGroup containing the charts widgets.
   */
  buildChartsWidgets(charts: ClinicalDashboardCharts, getLabel: GetLabelFunction): WidgetGroup {
    const widgets: Widget[] = [];

    const transformedTransactionDurationsAverage = charts.TransactionDurationsAverage.map(item => ({
      ...item,
      Value: Number(item.Value) * 1000
    }));

    const avgDuration =
      transformedTransactionDurationsAverage && transformedTransactionDurationsAverage.length > 0
        ? transformedTransactionDurationsAverage.reduce((sum, curr) => sum + Number(curr.Value), 0) /
        transformedTransactionDurationsAverage.length
        : 0;

    const transactionsOverTimeTitle = getLabel('chart:transactionsOverTime', 'Transactions Received Over Time');
    widgets.push(
      createWidget(
        transactionsOverTimeTitle,
        buildComboChartInputFromKeyValue(transactionsOverTimeTitle, [
          {
            name: getLabel('chart:total', 'Total'),
            type: 'bar',
            data: charts.TransactionsReceivedOverTime,
            color: '#5928ED'
          }, {
            name: getLabel('chart:success', 'Success'),
            type: 'line',
            data: charts.TransactionsReceivedOverTimeSuccess,
            color: '#099A76',
            lineStyle: 'dashed',
            smooth: true
          }]),
        WidgetType.BarLineCombo,
        WidgetValueType.KeyValuePairs,
        'transformation_status'
      )
    );

    const txnReceivedByStatusChart = createWidget(
      getLabel('chart:transactionsByStatus', 'Transaction Received By Status'),
      convertToChartSeries(charts.TransactionReceivedByStatus),
      WidgetType.Pie,
      WidgetValueType.KeyValuePairs,
      'transformation_status'
    );
    txnReceivedByStatusChart.colorMap = this.colorMap;
    widgets.push(txnReceivedByStatusChart);

    const durationChartTitle = getLabel('chart:transactionDurations', `Transaction Durations Average - ${formatDecimal(avgDuration)}ms`);
    widgets.push(
      createWidget(
        durationChartTitle,
        buildComboChartInputFromKeyValue(durationChartTitle, [
          {
            name: getLabel('chart:duration', 'Duration'),
            type: 'line',
            data: transformedTransactionDurationsAverage,
            color: '#5928ED',
            lineStyle: 'solid'
          }]),
        WidgetType.LineChart,
        WidgetValueType.KeyValuePairs
      )
    );

    const errorsByFormatTitle = getLabel('chart:errorsByFormat', 'Error Count By Format');
    widgets.push(
      createWidget(
        errorsByFormatTitle,
        buildComboChartInputFromKeyValue(errorsByFormatTitle, [
          {
            name: getLabel('chart:errors', 'Errors'),
            type: 'bar',
            data: charts.ErrorsByFormat,
            color: '#FF3F6F'
          }]),
        WidgetType.BarChart,
        WidgetValueType.KeyValuePairs
      )
    );

    const resourcesOverTimeTitle = getLabel('chart:resourcesOverTime', 'Resources Generated Over Time');
    widgets.push(
      createWidget(
        resourcesOverTimeTitle,
        buildComboChartInputFromKeyValue(resourcesOverTimeTitle, [
          {
            name: getLabel('chart:resourcesGenerated', 'Resources Generated'),
            type: 'line',
            data: charts.ResourcesGeneratedTotal,
            color: '#5928ED'
          }]),
        WidgetType.BarLineCombo,
        WidgetValueType.KeyValuePairs
      )
    );

    widgets.push(
      createWidget(
        getLabel('chart:resourcesByFormat', 'Resources Generated By Format'),
        convertToChartSeries(charts.ResourcesGeneratedByFormat),
        WidgetType.Pie,
        WidgetValueType.KeyValuePairs,
        'format'
      )
    );

    return createWidgetGroup('', WidgetType.Charts, widgets, 'clinical-dashboard-charts');
  }

  /**
   * Builds the transaction details widget for the clinical dashboard.
   * @param transactions The clinical dashboard transaction details data.
   * @param getLabel Function to get localized labels.
   * @returns A Widget containing the transaction details.
   */
  buildTransactionDetailsWidget(transactions: TransactionDetails[], getLabel: GetLabelFunction): Widget {
    return createWidget(
      getLabel('sections:details', 'Request Details'),
      transactions,
      WidgetType.Table,
      WidgetValueType.Grid,
      'errorDetails'
    );
  }

  parseApiErrorOrMessage = (errorMessage: string): ErrorLog[] => {
    try {
      if(!errorMessage || errorMessage.trim() === '') {
        return [];
      }
      const parsed = JSON.parse(errorMessage);
      return [{
        responseCode: parsed?.code ?? 'NA',
        responseMessage: parsed?.message ?? 'NA',
        responseMessageDetails: parsed?.details ?? errorMessage,
        sequenceNumber: "1"
      }];
    } catch (error) {
      console.error('Failed to parse error message:', error, 'Original error message:', errorMessage);
      return [this.createErrorLog(errorMessage)];
    }
  }

  createErrorLog(errorMessage: string): ErrorLog {
    return {
      responseMessageDetails: errorMessage || 'NA',
      responseCode: 'NA',
      responseMessage: 'NA',
      sequenceNumber: "1" // Does not serve a purpose in this context, but included for consistency
    }
  }

  transformDetailsResponse(responseData: ClinicalDashboardDetailsResponse): ClinicalDashboardDetailsResponse {
    if (responseData && responseData?.Data?.some((x: TransactionDetails) => x.ErrorMessage)) {
      responseData.Data = responseData.Data.map((row: TransactionDetails) => ({
        ...row,
        Errors: this.parseApiErrorOrMessage(row.ErrorMessage || ''), // Ensure ErrorMessage is always a string
      }));
    }
    return responseData;
  }

  /**
   * Handles API errors specific to clinical dashboard requests by displaying appropriate toast notifications.
   *
   * - Shows a warning toast for 400 Bad Request errors with a custom message.
   * - Shows an error toast for 500 Internal Server Error with a custom message.
   * - Shows a generic error toast for all other error cases.
   *
   * @param error The HTTP error response received from the clinical dashboard API.
   */
  handleClinicalApiError(error: HttpErrorResponse): void {
    if (error?.status === 400 && error?.error?.Message) {
      this.toastr.warning(error.error.Message, 'Invalid Request');
    } else if (error?.status === 500 && error?.error?.Message) {
      this.toastr.error(error.error.Message, 'Server Error');
    } else {
      this.toastr.error('Failed to fetch clinical dashboard data.', 'Error');
    }
  }
}
