import { Component, Inject, OnInit } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Observable } from 'rxjs';
import { distinctUntilChanged, map, shareReplay } from 'rxjs/operators';
import { environment } from 'src/environments/environment.prod';
import { AuthService } from '../shared/service/auth.service';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';
import { AlertModule } from 'ngx-bootstrap/alert';
import { FormsModule } from '@angular/forms';
import { NgTemplateOutlet, NgClass } from '@angular/common';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';

const DEFAULT_LOGO_URL = 'assets/images/Gainwell_Logo.svg';
const DEFAULT_LOGO_SIZE = 'medium';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
    imports: [
        NgTemplateOutlet,
        NgClass,
        FormsModule,
        AlertModule,
        SafeHtmlPipe
    ]
})
export class LoginComponent implements OnInit {
  userName: any;
  isMobile = false;
  isMobileScreen$!: Observable<boolean>;
  logoSize!: string;
  logoUrl!: string;
  bannerMessages: {
    headerMessage: string;
    footerMessage: string;
    isHeaderEnabled: boolean;
    isFooterEnabled: boolean;
  }
  isAuthenticated$: boolean = false;
  skipSILoginRedirection = environment.envSkipSiRedirect;
  siBrandingName = environment.envBrandingName;

  constructor(
    @Inject(AUTH_SERVICE) private authService: AuthService,
    private breakpointObserver: BreakpointObserver
  ) {
    this.bannerMessages = environment.envBannerMessages;
  }

  initLogo() {
    this.logoUrl = environment.envLogoUrl.trim() || DEFAULT_LOGO_URL;
    this.logoSize = environment.envLogoSize.trim() || DEFAULT_LOGO_SIZE;
  }

  ngOnInit() {
    if (this.skipSILoginRedirection) {
      this.loginCall('');
    }
    this.initLogo();
    this.setUpBreakpointObserver();
  }

  setUpBreakpointObserver() {
    this.isMobileScreen$ = this.breakpointObserver
      .observe([
        '(max-width: 878px) and (orientation: portrait)',
        '(max-width: 1200px) and (orientation: landscape)',
      ])
      .pipe(
        map(({ matches }) => matches),
        distinctUntilChanged(),
        shareReplay()
      );
    this.isMobileScreen$.subscribe((match) => (this.isMobile = match));
  }

  loginCall(id: string) {
    this.authService.login(id);
  }

  handleLogoError() {
    this.logoUrl = DEFAULT_LOGO_URL;
  }
}
