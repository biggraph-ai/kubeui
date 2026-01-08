import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable, InjectionToken } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from 'src/environments/environment.prod';
import { AuthService } from './auth.service';
import { AUTH_SERVICE } from './auth-service.token';
import { DASHBOARD_URLS_STORAGE_KEY } from 'src/app/util/app.constants';
import { Announcement, AnnouncementsResponse } from '@models/notifications.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly API_VERSION_V2 = 'v2';

  url = window.location.origin;
  configUrl: string = '';
  providerUrl: string = '';
  enableAllRoles: string = '';

  envGatewayAppId: string = '';

  envGatewayAppKey: string = '';

  envServerVersionPrefix: string = '';
  dashboardProxyServiceUrl: string = '';
  notificationServiceUrl: string = '';
  constructor(
    private httpService: HttpClient,
    @Inject(AUTH_SERVICE) private authService: AuthService
  ) {
    this.configUrl = environment.envConfigServiceUrl;
    this.providerUrl = environment.envProviderServiceUrl;
    this.enableAllRoles = environment.envEnableAllRoles;

    this.envGatewayAppId = environment.envGatewayAppId;
    this.envGatewayAppKey = environment.envGatewayAppKey;
    this.envServerVersionPrefix = environment.envServerVersionPrefix;
    this.dashboardProxyServiceUrl = environment.envDashboardProxyUrl;
    this.notificationServiceUrl = environment.envNotificationServiceUrl;
  }

  private _pageInfo = new BehaviorSubject<any>({});
  pageDetails$ = this._pageInfo.asObservable();

  private _jsonURL = '../../../assets/mocks/mock.json';
  private _jsonURL2 = '../../../assets/mocks/errorMocks.json';
  private _jsonURL3 = '../../../assets/mocks/errorMocksCreate.json';
  private _jsonURL4 = '../../../assets/mocks/errorMocksUpdate.json';

  private _jsonURL5 = '../../../assets/mocks/errorLogMocks.json';
  private _jsonURL6 = '../../../assets/mocks/errorLogCreate.json';
  private _jsonURL7 = '../../../assets/mocks/errorLogUpdate.json';
  private summaryUrlConfig = 'assets/config/summary_url_config.json'
  private _metricsUrlsPath = 'assets/config/metrics_dashboard_urls.json';
  getLoggingInquiry() {
    return this.httpService.get(this._jsonURL5);
  }

  getLoggingCreate() {
    return this.httpService.get(this._jsonURL6);
  }
  getLoggingUpdate() {
    return this.httpService.get(this._jsonURL7);
  }

  getData() {
    return this.httpService.get(this._jsonURL);
  }

  getErrorMocksInquire() {
    return this.httpService.get(this._jsonURL2);
  }

  getErrorMocksCreate() {
    return this.httpService.get(this._jsonURL3);
  }

  getErrorMocksUpdate() {
    return this.httpService.get(this._jsonURL4);
  }

  handleError(error: HttpErrorResponse) {
    return throwError(error);
  }

  setPageInfo(pageDetails: any) {
    this._pageInfo.next(pageDetails);
  }

  getSettings(id: string, label: string, config: string) {
    let headers = new HttpHeaders({
      App_id: this.envGatewayAppId,
      App_key: this.envGatewayAppKey,
      ...(this.envServerVersionPrefix === this.API_VERSION_V2 ? { authorization: 'Bearer ' + this.getToken() } : {})
    });

    const url = `${this.configUrl}/api/${this.envServerVersionPrefix}/si/config/${config}?module=${id}&businessFlow=${label}`;

    return this.httpService
      .get(url, {
        headers: headers,
      })
      .pipe(catchError(this.handleError));
  }

  setSettings(module: string, flow: string, saveSettings: any, id: string) {
    let headers = new HttpHeaders({
      App_id: this.envGatewayAppId,
      App_key: this.envGatewayAppKey,
      ...(this.envServerVersionPrefix === this.API_VERSION_V2 ? { authorization: 'Bearer ' + this.getToken() } : {})
    });

    let config = 'filterList';

    if (id === 'log') {
      config = 'logFieldList';
    }

    if (id === 'er') {
      config = 'errorCodeList';
    }

    const url = `${this.configUrl}/api/${this.envServerVersionPrefix}/si/config/${config}?module=${module}&businessFlow=${flow}`;

    return this.httpService
      .put(url, saveSettings, {
        headers: headers,
      })
      .pipe(catchError(this.handleError));
  }

  getEnvironment(url: string): string {
    const match = url.match(/(dev|beta|test)/);
    return match ? match[0] : 'local';
  }
  getDemographics(id: string) {
    let headers = new HttpHeaders({
      App_id: this.envGatewayAppId,
      App_key: this.envGatewayAppKey,
      ...(this.envServerVersionPrefix === this.API_VERSION_V2 ? { authorization: 'Bearer ' + this.getToken() } : {})
    });

    const url = `/api/${this.envServerVersionPrefix}/si/provider/inquireProvider?NationalProviderIdentifier&ServiceLocationID&TaxId&ProviderBusinessName&FirstName&LastName&LocationStatusCode&InputOffset=1&InputLimit=1&SITransactionKey&BusinessFlow=InquireProvider&StateCode=NJ&PublisherSystem=PRV&RequestorSystem=PRV&ModuleTransactionId=SIUI&AdditionalModuleTransactionId&RequestTimestamp=2018-04-25T14:05:15.953Z`;

    const providerId = `&ProviderId=${id}`;

    return this.httpService
      .get(`${this.providerUrl}${url}${id ? providerId : ''}`, {
        headers: headers,
      })
      .pipe(catchError(this.handleError));
  }

  getToken() {
    return this.authService.AccessToken;
  }

  getSummaryUrls(){
    return this.httpService.get(this.summaryUrlConfig)
    .pipe(catchError(this.handleError));
  }

  getMonitoringDashboardUrls() {
    if (sessionStorage.getItem(DASHBOARD_URLS_STORAGE_KEY)) {
      const urls = sessionStorage.getItem(DASHBOARD_URLS_STORAGE_KEY) || '{}';
      return of(JSON.parse(urls));
    }
    return this.httpService.get(this._metricsUrlsPath).pipe(
      map((data: any) => {
        sessionStorage.setItem(DASHBOARD_URLS_STORAGE_KEY, JSON.stringify(data));
        return data;
      }),
      catchError(this.handleError)
    );
  }

  isProxyServerAvailable(): Promise<{ available: boolean, message?: string }> {
    return this.httpService
      .get(`${this.dashboardProxyServiceUrl}/hc`)
      .pipe(
        map((data: any) => {
          return {
            available: !!(data && data.status === 'OK'),
          };
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('Proxy server not available:', error.message);
          return of({
            available: false,
            message: 'Unable to fetch Dashboard data. Please try again later.',
          });
        })
      )
      .toPromise()
      .then(result => result ?? { available: false, message: 'Unknown error occurred.' });
  }

  getAnnouncements(): Observable<Announcement[]> {
    let headers = new HttpHeaders({
      App_id: this.envGatewayAppId,
      App_key: this.envGatewayAppKey,
      ...(this.envServerVersionPrefix === this.API_VERSION_V2 ? { authorization: 'Bearer ' + this.getToken() } : {})
    });
    const requestUri = `${this.notificationServiceUrl}/api/${this.envServerVersionPrefix}/si/notification/read/details`;
    return this.httpService.get<AnnouncementsResponse>(requestUri, { headers }).pipe(
      map((response: AnnouncementsResponse) => {
        if (response && response.Data && response.Data.length) {
          return response.Data;
        } else {
          return [];
        }
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('Error fetching announcements:', error);
        return of([]);
      })
    );
  }
}
