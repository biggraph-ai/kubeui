import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import { from, Observable, of, Subject } from 'rxjs';
import { DashboardService } from '../service/dashboard.service';
import { environment } from 'src/environments/environment.prod';
import { BreakpointObserver } from '@angular/cdk/layout';
import { distinctUntilChanged, map, shareReplay } from 'rxjs/operators';
import { AuthService } from '../service/auth.service';
import { AUTH_SERVICE } from '../service/auth-service.token';
import { NavigationExtras, Router } from '@angular/router';
import { SiRoutes } from '@util/app.constants';
import { InitialsPipe } from '@shared/pipes/initials.pipe';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';
import { AsyncPipe, CommonModule, UpperCasePipe } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { MatDivider } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';

const DEFAULT_LOGO_URL = 'assets/images/Gainwell_Logo.svg';
const DEFAULT_LOGO_SIZE = 'medium';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    imports: [CommonModule, InitialsPipe, SafeHtmlPipe, MatMenuModule, AsyncPipe, UpperCasePipe, MatDivider, MatButtonModule]
})
export class HeaderComponent implements OnInit {
  @Output() hamburger = new EventEmitter();

  userInitials$: Observable<any> | undefined;
  environments: string = '';

  pageTitle: string = '';

  isNotificationClicked: boolean = false;
  private onDestroy$ = new Subject<boolean>();
  isCollapsed = false;
  isMobileScreen$!: Observable<boolean>;
  logoSize!: string;
  logoUrl!: string;
  siBrandingName = environment.envBrandingName;

  notificationIconClicked(): void {
    this.isNotificationClicked = this.isNotificationClicked ? false : true;
  }

  resetNotification() {
    this.isNotificationClicked = false;
  }

  hamburgerMenu(): void {
    this.hamburger.emit();
  }

  constructor(
    @Inject(AUTH_SERVICE) public authService: AuthService,
    private service: DashboardService,
    private breakpointObserver: BreakpointObserver,
    private _router: Router
  ) {
    const currentEnv = environment.envDeploymentEnv.trim();
    this.environments = currentEnv || 'DEV'
  }

  logout() {
    this.authService.logout();
  }

  initLogo() {
    this.logoUrl = environment.envLogoUrl.trim() || DEFAULT_LOGO_URL;
    this.logoSize = environment.envLogoSize.trim() || DEFAULT_LOGO_SIZE;
  }

  async ngOnInit() {
    this.initLogo();
    this.service.pageDetails$.subscribe((res) => (this.pageTitle = res.title));
    this.isMobileScreen$ = this.breakpointObserver
    .observe(['(max-width: 843.98px) and (orientation: portrait)', '(max-width: 1157.02px) and (orientation: landscape)']).pipe(map(({matches}) => matches ),distinctUntilChanged(),shareReplay(1))
  }

  //This method is not being used anywhere
  getUserInitials(): Observable<string | null> {
    const data = JSON.parse(localStorage.getItem('okta-token-storage') || '{}');
    if(data){
      const userInitials = data.idToken.claims.name;
      return of(userInitials);
    }
    return of(null)
  }

  handleLogoError() {
    this.logoUrl = DEFAULT_LOGO_URL;
  }

  menuClick(code: string) {
    const actions: { [key: string]: () => void } = {
      logout: () => this.logout(),
      'help-center': () => this.navigateToRoute(SiRoutes.support),
    };

    actions[code]?.();
  }

  navigateToRoute(link: string, params: NavigationExtras = {}) {
    this._router.navigate([link], params);
  }
}
