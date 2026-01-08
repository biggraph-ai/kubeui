import { Component, inject, Inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../shared/service/auth.service';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';
import { Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../shared/header/header.component';
import { AsyncPipe } from '@angular/common';
import { environment } from '@environments/environment';
import { Subject, takeUntil } from 'rxjs';
import { DynatraceRumService } from '@shared/service/dynatrace-rum.service';

@Component({
    selector: 'app-root',
    templateUrl: './root.component.html',
    imports: [
        HeaderComponent,
        RouterOutlet,
        AsyncPipe
    ]
})
export class RootComponent implements OnInit, OnDestroy {
  isHamburgerEnabled: boolean = false;
  isNavClosedClicked: boolean = false;
  isMouseEnteredClicked: boolean = false;
  router = inject(Router);
  skipSILoginRedirection = environment.envSkipSiRedirect;
  private destroy$ = new Subject<void>();
  dtRumService = inject(DynatraceRumService)

  constructor(@Inject(AUTH_SERVICE) public authService: AuthService) {
  }

  ngOnInit() {
    this.authService.isAuthenticated()
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (isAuthenticated) => {
        if (!isAuthenticated) {
          this.skipSILoginRedirection
            ? this.authService.login()
            : this.router.navigateByUrl('/login');
          return;
        }
        this.dtRumService.identifyUser();
      });
  }

  menuSlide(): void {
    this.isHamburgerEnabled = !this.isHamburgerEnabled ? true : false;
  }

  navSlide() {
    this.isNavClosedClicked = !this.isNavClosedClicked ? true : false;
  }

  mouseSlide() {
    this.isMouseEnteredClicked = !this.isMouseEnteredClicked ? true : false;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
