import { Injectable, OnDestroy } from '@angular/core';
import { OidcSecurityService, AuthOptions } from 'angular-auth-oidc-client';
import { environment } from 'src/environments/environment.prod';
import { AuthService } from './auth.service';
import { timer, Subscription, lastValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { Observable, firstValueFrom } from 'rxjs';
import { SessionIdleService } from './session.idle.service';

@Injectable({
  providedIn: 'root',
})
export class B2CAuthService extends AuthService implements OnDestroy {
  private _accessToken = '';
  protected authTimeoutSubscription: Subscription | null = null;
  expiryTimeout = environment.envB2CTokenExpiry;

  constructor(private oidcService: OidcSecurityService,
    private sessionIdleService: SessionIdleService) {
    super();
  }

  async login(): Promise<void> {
    this.oidcService.authorize();
  }

  async logout(): Promise<void> {
    this.sessionIdleService.disableIdleTimeout();
    const logoutAuthOptions: AuthOptions = {
      urlHandler: (url: string) => {
        window.location.href = url;
      },
    };
    this.oidcService.logoff('si-ui-config-id', logoutAuthOptions).subscribe((result: any)=> {
      console.log('OIDC logout response:', result);
      this.postLogout();
    });
  }

  postLogout(): void {
    this.setIsAuthenticated(false); // Update the authentication state
    sessionStorage.clear();
  }

  isAuthenticated(): Observable<boolean> {
    return this.oidcService.checkAuth().pipe(
      map(authResponse => {
        if (authResponse.isAuthenticated) {
          this.setIsAuthenticated(true);
          this.getAccessToken();
          this.getUserName().subscribe();
          this.handleSessionIdleTimeout();
          // Start the timer only if authentication is confirmed
          this.startAuthTimer();
          return true;
        } else {
          this.setIsAuthenticated(false);
        }
        return false;
      })
    );
  }

  getUserName(): Observable<string> {
    return this.oidcService.userData$.pipe(map(userDataResponse => {
      const userName = userDataResponse?.userData?.name || '';
      this.updateUsername(userName);
      return userName;
    }));
  }

  getEmail(): Observable<string> {
    return this.oidcService.userData$.pipe(map(userDataResponse => {
      return userDataResponse?.userData?.email || '';
    }));
  }

  async getRoles(): Promise<string[]> {
    const claims = await lastValueFrom(this.oidcService.getPayloadFromIdToken());
    const data = await lastValueFrom(this.oidcService.getPayloadFromAccessToken(false));
    const roles = claims?.roles || data.roles;
    return roles
      ? Array.isArray(roles)
        ? roles
        : [...roles]
      : [];
  }

  get AccessToken(): string {
    if(!this._accessToken){
      this.getAccessToken();
    }
    return this._accessToken;
  }

  set AccessToken(value) {
    this._accessToken = value;
  }

  private async getAccessToken() {
    this.AccessToken = await lastValueFrom(this.oidcService.getAccessToken());
  }


  protected async startAuthTimer(): Promise<void> {
    // Ensure we have a valid token before proceeding
    const token = this.oidcService.getAccessToken();

    if (!token) {
      this.authTimeoutSubscription?.unsubscribe();
      this.authTimeoutSubscription = timer(5000).subscribe(() => this.startAuthTimer()); // Retry after 5 seconds
      return;
    }

    const payload = await lastValueFrom(this.oidcService.getPayloadFromAccessToken(false));

    if (!payload?.iat || !this.expiryTimeout) {
      return;
    }

    // Convert `iat` to milliseconds (since it's typically in seconds)
    const issuedAt = payload?.iat * 1000;
    const expiryTimeoutInMinutes = Number(this.expiryTimeout);
    const expiryTime = issuedAt + expiryTimeoutInMinutes * 60 * 1000; // Add the external timeout (in minutes)
    const timeoutDuration = expiryTime - Date.now();

    if (this.authTimeoutSubscription) {
      this.authTimeoutSubscription.unsubscribe();
    }
    if (timeoutDuration > 0) {
      this.authTimeoutSubscription = timer(timeoutDuration).subscribe(() => {
        sessionStorage.removeItem('si-ui-config-id'); // Remove token from session storage
        this.oidcService.authorize(); // Trigger re-authentication
      });
    } else {
      sessionStorage.removeItem('si-ui-config-id'); // Remove token from session storage
      this.oidcService.authorize(); // Trigger re-authentication immediately
    }
  }

  ngOnDestroy(): void {
    this.authTimeoutSubscription?.unsubscribe();
  }

  handleSessionIdleTimeout(): void {
    this.sessionIdleService.enableIdleTimeout();
  }

}
