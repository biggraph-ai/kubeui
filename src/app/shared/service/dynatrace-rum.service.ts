import {Inject, Injectable} from '@angular/core';
import { AuthService } from './auth.service'; // Adjust the import path as needed
import { Subscription } from 'rxjs';
import {AUTH_SERVICE} from "./auth-service.token";
import { DtrumApi } from '@dynatrace/dtrum-api-types/dtrum';

// Augment Window to include the Dynatrace RUM API reference injected at runtime.
declare global {
  interface Window {
    dtrum?: DtrumApi;
  }
}

@Injectable({
  providedIn: 'root',
})
// This service is responsible for integrating with Dynatrace RUM (Real User Monitoring) and logging.
export class DynatraceRumService {
  private emailSubscription: Subscription | undefined;

  constructor(@Inject(AUTH_SERVICE) public authService: AuthService) {}

  identifyUser(): void {
    if (typeof window.dtrum !== 'undefined') {
      this.emailSubscription = this.authService.getEmail().subscribe(
        (userEmail: string) => {
          window.dtrum?.identifyUser(userEmail);
        },
        (error) => {
          console.error('Error fetching user email for Dynatrace:', error);
        }
      );
    }
  }

  destroy(): void {
    if (this.emailSubscription) {
      this.emailSubscription.unsubscribe();
    }
  }
}
