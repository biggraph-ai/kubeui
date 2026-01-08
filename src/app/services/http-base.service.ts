import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { inject, Inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AUTH_SERVICE } from 'src/app/shared/service/auth-service.token';
import { AuthService } from 'src/app/shared/service/auth.service';
import { environment } from 'src/environments/environment.prod';

@Injectable({
  providedIn: 'root',
})
export class HttpBaseService {
  envGatewayAppId = environment.envGatewayAppId;
  envGatewayAppKey = environment.envGatewayAppKey;
  envServerVersion = environment.envServerVersionPrefix;

  protected readonly _http = inject(HttpClient);
  protected readonly _authService = inject(AUTH_SERVICE) as AuthService;

  get<T>(apiUrl: string, queryParams?: Record<string, string | number | undefined>): Observable<T> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      App_id: this.envGatewayAppId,
      App_key: this.envGatewayAppKey,
      ...(this.envServerVersion === 'v2' ? { Authorization: `Bearer ${this._authService.AccessToken}` } : {})
    });

    const options = {
      headers,
      params: queryParams ? Object.fromEntries(
        Object.entries(queryParams)
          .filter(([_, value]) => value !== undefined)
          .map(([key, value]) => [key, String(value)])
      ) : {}
    };

    return this._http.get<T>(apiUrl, options).pipe(
      catchError(this.handleError) // Global error handling
    );
  }

  // Error handling for HTTP requests
  private handleError(error: HttpErrorResponse): Observable<never> {
    if (error.status === 0) {
      console.error('An error occurred:', error.error);
    } else {
      console.error(
        `Backend returned code ${error.status}, body was:`,
        error.error
      );
    }
    return throwError(() => error);
  }
}
