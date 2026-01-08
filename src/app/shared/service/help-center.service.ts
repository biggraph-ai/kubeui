import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { shareReplay, tap } from 'rxjs/operators';

const fileNameMap: Map<string, string> = new Map([
  ['main_dashboard', '/assets/support/manifest/main_dashboard.json'],
  ['mft_dashboard', '/assets/support/manifest/mft_dashboard.json'],
  [
    'product_configuration',
    '/assets/support/manifest/product_configuration.json',
  ],
  [
    'provider_counts_dashboard',
    '/assets/support/manifest/provider_counts.json',
  ],
  ['member_count_dashboard', '/assets/support/manifest/member_counts.json'],
  [
    'provider_details_dashboard',
    '/assets/support/manifest/provider_details.json',
  ],
  ['member_details_dashboard', '/assets/support/manifest/member_details.json'],
  [
    'subscriber_errors_dashboard',
    '/assets/support/manifest/subscriber_errors.json',
  ],
  ['daily_summary', '/assets/support/manifest/daily_summary.json'],
  ['kafka_dashboard', '/assets/support/manifest/kafka_monitoring.json'],
  ['rum_dashboard', '/assets/support/manifest/rum_dashboard.json'],
  ['apm_dashboard', '/assets/support/manifest/apm_dashboard.json'],
  ['infra_dashboard', '/assets/support/manifest/infra_dashboard.json'],
  ['provider_harness','/assets/support/manifest/provider_harness.json'],
  ['subscriber_errors_member_dashboard','/assets/support/manifest/subscriber_errors_member.json']
]);

@Injectable({
  providedIn: 'root',
})
export class HelpCenterService {
  private configFilePath = '/assets/support/dashboard_configuration.json';
  private configSubject = new BehaviorSubject<any>([]);
  private readonly guideCache: Map<string, Observable<any>> = new Map<
    string,
    Observable<any>
  >();
  constructor(private _http: HttpClient) {}

  getHelpContent(code: string): Observable<any> {
    if (this.guideCache.has(code)) {
      return this.guideCache.get(code) ?? of([]);
    } else {
      const filePath = fileNameMap.get(code);
      if (filePath) {
        const helpContentObs = this.getHelpContentFromFile(filePath).pipe(
          shareReplay(1)
        );
        this.guideCache.set(code, helpContentObs);
      }
      return this.guideCache.get(code) ?? of([]);
    }
  }

  private getHelpContentFromFile(filePath: string) {
    return this._http.get<any>(filePath);
  }

  getDashboardConfiguration() {
    return this.configSubject.asObservable();
  }

  initDashboardConfig() {
    this._http
      .get(this.configFilePath)
      .pipe(
        tap((data) => {
          this.configSubject.next(data);
        })
      )
      .subscribe();
  }

  clearCache() {
    this.guideCache.clear();
  }
}
