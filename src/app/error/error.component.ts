import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';

@Component({
    selector: 'app-error',
    templateUrl: './error.component.html',
    styleUrls: ['./error.component.scss']
})
export class ErrorComponent {
  settingsData: any;
  authService = inject(AUTH_SERVICE);
  isAuthenticated$ = this.authService.isAuthenticated$;
  constructor(private router: Router) {}
  returnToHome() {
    this.router.navigate(['/si/home']);
  }
}
