import { Injectable, Inject } from '@angular/core';
import { OktaAuth } from '@okta/okta-auth-js';
import { OKTA_AUTH } from '@okta/okta-angular';
import { AuthService } from './auth.service';
import { map } from 'rxjs/operators';
import { from, Observable, of } from 'rxjs';
import { SessionIdleService } from './session.idle.service';
import { APP_CONFIG_STORAGE_KEY } from '@util/app.constants';

@Injectable({
providedIn: 'root',
})
export class OktaAuthService extends AuthService {
constructor(@Inject(OKTA_AUTH) private oktaAuth: OktaAuth, private sessionIdleService: SessionIdleService) {
    super();
  }

  async login(id?: string): Promise<void> {
    await this.oktaAuth.signInWithRedirect({ originalUri: '/', loginHint: id });
  }

  async logout(): Promise<void> {
    this.sessionIdleService.disableIdleTimeout();
    await this.oktaAuth.signOut();
    this.setIsAuthenticated(false); // Update the authentication state
    sessionStorage.removeItem(APP_CONFIG_STORAGE_KEY);
  }

  postLogout(): void {}

  isAuthenticated(): Observable<boolean> {
    return from(this.oktaAuth.isAuthenticated()).pipe(map(isAuthenticated=> {
      this.setIsAuthenticated(isAuthenticated)
      if (isAuthenticated) {
          this.getUserName().subscribe();
          this.handleSessionIdleTimeout();
      }
      return isAuthenticated;
    }))
  }

  getUserName(): Observable<string> {
    const data = JSON.parse(localStorage.getItem('okta-token-storage') || '{}');
    if(data){
      const userInitials = data?.idToken?.claims?.name ?? '';
      this.updateUsername(userInitials || '');
      return of(userInitials);
    }
    return of('')
  }
  getEmail(): Observable<string> {
    return from(this.oktaAuth.getUser()).pipe(
      map(user => user.email || '')
    );
  }

  async getRoles(): Promise<string[]> {
    const token = this.oktaAuth.getAccessToken();
    const decodedToken = token ? this.oktaAuth.token.decode(token)?.payload : null;

    if (decodedToken && decodedToken['roles']) {
      return Array.isArray(decodedToken['roles'])
        ? (decodedToken['roles'] as any).map((role: any) => String(role))
        : [String(decodedToken['roles'])];
    }

    return [];
  }

  get AccessToken(): string {
    const token = window.localStorage.getItem('okta-token-storage');

    if (token) {
      const oktaToken = JSON.parse(token);
      return oktaToken.accessToken.accessToken;
    }
    return '';
  }

  handleSessionIdleTimeout(): void {
    this.sessionIdleService.enableIdleTimeout();
  }
}
