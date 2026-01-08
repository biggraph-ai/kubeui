import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { environment } from '@environments/environment.prod';
import { HttpBaseService } from '@services/http-base.service';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';
import { AuthService } from '@shared/service/auth.service';
import {
  SubscriberErrorsSummaryResponse,
  SubscriberErrorsRequest,
  SubscriberErrorsDetailsResponse,
  SubscriberErrorsKeys,
  ErrorsSummary,
  SubscriberErrorsDetails,
} from '@models/application-metrics/subscriber-errors.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  createWidget,
  createWidgetGroup,
  Widget,
  WidgetGroup,
  WidgetType,
  WidgetValueType,
} from '@shared/dashboard-widgets/widget.model';
import { formatDecimal } from '@util/formatting';
import { GetLabelFunction } from './dashboard-configuration.service';

@Injectable({
  providedIn: 'root',
})
export class SubscriberErrorService extends HttpBaseService {
  summaryEndpointRoute = `summary`;
  rawDataEndpointRoute = `details`;
  transactionKeyEndpointRoute = `keys`;
  dashboardApiVersion =  environment.envServerVersionPrefix;
  dashboardApiBaseUrl = `${environment.envDashboardServiceUrl}/api/${this.dashboardApiVersion}/si/dashboard/subscriberError`;

  getSubscriberErrorsSummary(
    module: string,
    request: SubscriberErrorsRequest
  ): Observable<SubscriberErrorsSummaryResponse> {
    let errorRequest = { ...request };
    delete errorRequest.pageIndex;
    delete errorRequest.pageSize;
    if (!request.businessFlow || request.businessFlow == 'All') {
      delete errorRequest.businessFlow;
    }
    const apiUrl = `${this.dashboardApiBaseUrl}/${module}/${
      this.summaryEndpointRoute
    }`;
    return this.get<SubscriberErrorsSummaryResponse>(apiUrl, errorRequest).pipe(
      map((response: any) => {
        return { summary: response };
      })
    );
  }

  getSubscriberErrorDetails(
    module: string,
    request: SubscriberErrorsRequest
  ): Observable<SubscriberErrorsDetailsResponse> {
    let errorRequest = { ...request };
    if (!request.transactionKey) {
      delete errorRequest.transactionKey;
    }
    if (!request.businessFlow || request.businessFlow == 'All') {
      delete errorRequest.businessFlow;
    }
    if (!request.key || !request.value) {
      delete errorRequest.key;
      delete errorRequest.value;
    }
    const apiUrl = `${this.dashboardApiBaseUrl}/${module}/${
      this.rawDataEndpointRoute
    }`;
    return this.get<SubscriberErrorsDetailsResponse>(apiUrl, errorRequest);
  }

  getSubscriberErrorsTransanctionIds(
    module: string,
    request: SubscriberErrorsRequest
  ): Observable<SubscriberErrorsKeys[]> {
    let errorRequest = {
      startDateTime: request.startDateTime,
      endDateTime: request.endDateTime,
      businessFlow: request.businessFlow,
    };
    if (!request.businessFlow || request.businessFlow == 'All') {
      delete errorRequest.businessFlow;
    }

    const apiUrl = `${this.dashboardApiBaseUrl}/${module}/${
      this.transactionKeyEndpointRoute
    }`;
    return this.get<SubscriberErrorsKeys[]>(apiUrl, errorRequest);
  }


  /**
   * Creates error details table widget
   */
  buildErrorDetailsWidget(errorData: SubscriberErrorsDetails[], getLabel: GetLabelFunction): Widget {
    return createWidget(
      getLabel('sections:request', 'Request Details'),
      errorData,
      WidgetType.Table,
      WidgetValueType.Grid,
      'errorDetails'
    );
  }

  /**
   * Creates all summary widgets with labels
   */
  buildSummaryWidgets(
    summaryData: ErrorsSummary,
    previousSummary: ErrorsSummary,
    getLabel: GetLabelFunction
  ): WidgetGroup {
    const widgets: Widget[] = [];

    widgets.push({
      ...createWidget(
        getLabel('summary:receivedFromSubscriber', 'Received from Subscriber'),
        summaryData?.received || 0
      ),
      subText: previousSummary?.received || 0,
    });

    widgets.push({
      ...createWidget(
        getLabel('summary:forwardedToPublisher', 'Forwarded to Publisher'),
        summaryData?.forwarded || 0,
        WidgetType.Card,
        WidgetValueType.Text,
        'SentToPublisher'
      ),
      subText: previousSummary?.forwarded || 0,
    });

    widgets.push({
      ...createWidget(
        getLabel('summary:errorsNotForwarded', 'Errors Not Forwarded'),
        summaryData?.invalid || 0,
        WidgetType.Card,
        WidgetValueType.Text,
        'ErrorsNotForwarded'
      ),
      subText: previousSummary?.invalid || 0,
    });

    const processingRate = formatDecimal(summaryData?.processingRate);
    const prevProcessingRate = formatDecimal(previousSummary?.processingRate);
    widgets.push({
      ...createWidget(
        getLabel('summary:processingRate', 'Processing Rate'),
        processingRate || 0,
        WidgetType.Card,
        WidgetValueType.Percent
      ),
      subText: Number(prevProcessingRate) || 0,
    });

    return createWidgetGroup(getLabel('sections:summary', 'Summary'), WidgetType.Card, widgets);
  }
}
