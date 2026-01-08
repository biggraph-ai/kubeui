import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  SecurityContext,
  ViewChild,
} from '@angular/core';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { DashboardService } from '../shared/service/dashboard.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { TIME_FILTERS } from '../util/app.constants';
import { environment } from 'src/environments/environment.prod';
import { RoleService } from '../shared/service/role.service';
import { generateSHA256 } from '../util/hashing';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { MatButton } from '@angular/material/button';
import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { MatDivider } from '@angular/material/divider';
import { NgClass } from '@angular/common';
import { CdkOverlayOrigin, CdkConnectedOverlay } from '@angular/cdk/overlay';
import { AppConfigService } from '@shared/service/app-config.service';
dayjs.extend(utc);

@Component({
    selector: 'gwt-metrics-dashboards',
    templateUrl: './dashboard-frame.component.html',
    styleUrls: ['./dashboard-frame.component.scss'],
    imports: [
        CdkOverlayOrigin,
        NgClass,
        CdkConnectedOverlay,
        MatDivider,
        MatRadioGroup,
        MatRadioButton,
        MatButton
    ]
})
export class DashboardFrameComponent implements OnInit, OnDestroy {
  currentDashboardUrl: SafeUrl;
  dashboardId = '';
  defaultFilter = '1d';
  externalDashboardUrls: any;
  subscriptions: Subscription[] = [];
  detailsOpen = false;
  public dateRanges: any = TIME_FILTERS;
  selectedFilterLabel: string = '';
  currentFilter: any;
  pageTitle = '';
  showIframe = false;
  showFilters = true;
  proxyUrl: SafeUrl;
  dashboardProxyServiceUrl = environment.envDashboardProxyUrl;
  isProxyEnabled = !!environment.envDashboardProxyUrl;
  //  New properties to track proxy availability and user-facing error message
  proxyAvailableError = false;
  proxyErrorMessage: string = '';


  @ViewChild('iframeRef', { static: false }) iframe!: ElementRef;
  appId: any = '';

  constructor(
    private _router: Router,
    private _route: ActivatedRoute,
    private _dashService: DashboardService,
    private _domSanitizer: DomSanitizer,
    private _roleService: RoleService,
    private _appConfig: AppConfigService
  ) {
    this.currentFilter = this.defaultFilter;
    this.currentDashboardUrl = this.getSanitizedUrl('');
    this.proxyUrl = this.getSanitizedUrl('');
  }

  async ngOnInit() {
    this.subscriptions.push(
      this._route.queryParams.subscribe((params) => {
        this.dashboardId = params['dashboard'];
        this.appId = params['appId'] ? atob(params['appId']) : '';
      })
    );
    this.subscriptions.push(
      this._route.data.subscribe((data) => {
        this.pageTitle = data['title'] || '';
      })
    );
    if (!this._roleService.validateUserRole(this._appConfig.getPermissionsByModuleCode(this.appId))) {
      this._router.navigate(['si', 'error']);
    } else {

      // Perform the proxy health check and receive an object with availability and optional message
      const proxyCheck = await this._dashService.isProxyServerAvailable();
      //Use the result to determine if proxy is enabled and should be used
      this.isProxyEnabled = proxyCheck.available && !!this.dashboardProxyServiceUrl;
      // If proxy is unavailable, set flags and show error in the UI
      if (!this.isProxyEnabled) {
        this.proxyAvailableError = true;
        this.proxyErrorMessage = proxyCheck.message || 'Unable to fetch Dashboard data. Please try again later.';
        return; // Stop further execution to prevent fallback iframe loading
      }

      this.getExternalDashboardUrls();
      this.selectedFilterLabel =
        this.dateRanges.find(
          (x: { value: string; label: string }) =>
            x.value === this.defaultFilter
        )?.label || '';
    }
  }

  ngOnDestroy() {
    if (this.subscriptions && this.subscriptions.length) {
      this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
  }

  getExternalDashboardUrls() {
    this.subscriptions.push(
      this._dashService
        .getMonitoringDashboardUrls()
        .subscribe(async (data: any) => {
          if (data) {
            this.externalDashboardUrls = data;

            const dashboardUrl =
              this.externalDashboardUrls[this.dashboardId][this.defaultFilter];
            this.currentDashboardUrl = this.getSanitizedUrl(dashboardUrl);
            if(this.isProxyEnabled){
              const proxySafeUrl = await this.getProxyUrl(dashboardUrl);
              this.proxyUrl = this.getSanitizedUrl(proxySafeUrl);
            }
            this.showFilters = this.dashboardId !== '_dailySummary';
          }
        })
    );
    this.showIframe = true;
  }

  setDateRange(filterValue: string) {
    this.currentFilter = filterValue;
  }

  async onFilterApply() {
    this.currentDashboardUrl = '';
    this.showIframe = false;
    this.detailsOpen = false;
    this.selectedFilterLabel =
      this.dateRanges.find(
        (x: { value: string; label: string }) => x.value === this.currentFilter
      )?.label || '';
    const dashboardUrl =
      this.externalDashboardUrls[this.dashboardId][this.currentFilter];
    this.currentDashboardUrl = this.getSanitizedUrl(dashboardUrl);
    if(this.isProxyEnabled){
      const proxySafeUrl = await this.getProxyUrl(dashboardUrl);
      this.proxyUrl = this.getSanitizedUrl(proxySafeUrl);
    }
    this.showFilters = this.dashboardId !== '_dailySummary';
    this.showIframe = true;
  }

  getSanitizedUrl(url: string) {
    return this._domSanitizer.bypassSecurityTrustResourceUrl(
      this._domSanitizer.sanitize(SecurityContext.URL, url) || ''
    );
  }

  onBackClick() {
    this._router.navigate(['si', 'home']);
  }

  async getProxyUrl(currentDashboardUrl: string) {
    const nbfStamp = dayjs().add(1, 'minute').toISOString();
    const encodedUri = encodeURIComponent(btoa(currentDashboardUrl));
    const hashSource = `${currentDashboardUrl}|${nbfStamp}`;
    const hash = await generateSHA256(hashSource);
    const proxyEndpoint = `${this.dashboardProxyServiceUrl}/proxy?ref=${encodedUri}&nbf=${nbfStamp}&nonce=${hash}`;
    return proxyEndpoint;
  }
}
