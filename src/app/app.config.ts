import { ApplicationConfig, importProvidersFrom, inject, APP_INITIALIZER } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { OktaAuth } from '@okta/okta-auth-js';
import { environment } from '@environments/environment.prod';
import { OverlayModule } from '@angular/cdk/overlay';
import { MatDialogModule } from '@angular/material/dialog';
import { MatRadioModule } from '@angular/material/radio';
import { NgIdleKeepaliveModule } from '@ng-idle/keepalive';
import { OKTA_CONFIG, OktaAuthModule } from '@okta/okta-angular';
import { SharedModule } from '@shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { AlertModule } from 'ngx-bootstrap/alert';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { CollapseModule } from 'ngx-bootstrap/collapse';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { ToastrModule } from 'ngx-toastr';
import { B2CAuthConfigModule } from './b2c-auth-config.module';
import { provideAnimations } from '@angular/platform-browser/animations';
import { HTTP_INTERCEPTORS, provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';
import { LoadingInterceptor } from './interceptors/loading.interceptor';
import { AUTH_PROVIDERS } from '@util/app.constants';
import { B2CAuthService } from '@shared/service/b2c-auth.service';
import { OktaAuthService } from '@shared/service/okta-auth.service';
import { RoleGuardService } from './role-guard-service';
import { providePrimeNG } from 'primeng/config';
import Material from '@primeng/themes/material';
import { provideAppConfigInitializer } from '@util/app-config.util';

const oktaAuth = new OktaAuth({
  issuer: environment.oidc.issuer,
  clientId: environment.oidc.clientId,
  scopes: environment.oidc.scopes,
  redirectUri: environment.oidc.redirectUri,
});

export const appConfig: ApplicationConfig = {
  providers: [importProvidersFrom(SharedModule, MatDialogModule, BsDropdownModule.forRoot(), AccordionModule.forRoot(), CollapseModule.forRoot(), ToastrModule.forRoot(),
    TabsModule.forRoot(), ButtonsModule.forRoot(), AlertModule.forRoot(), OktaAuthModule, B2CAuthConfigModule, OverlayModule, MatRadioModule, NgIdleKeepaliveModule.forRoot()),
  provideRouter(routes),
  provideAnimationsAsync(),
  provideAnimations(),
  provideHttpClient(withInterceptorsFromDi(), withFetch()),
  provideAppConfigInitializer(),
  providePrimeNG({
    theme: {
      preset: Material
    }
  }),
    RoleGuardService,
  { provide: OKTA_CONFIG, useValue: { oktaAuth } },
  {
    provide: HTTP_INTERCEPTORS,
    useClass: LoadingInterceptor,
    multi: true,
  },
  {
    provide: AUTH_SERVICE,
    useClass: getAuthService()
  }
  ]
};

function getAuthService() {
  const authProvider = environment.envAuthProvider.toLowerCase();
  switch (authProvider) {
    case AUTH_PROVIDERS.Okta:
      return OktaAuthService;
    case AUTH_PROVIDERS.AzureB2C:
      return B2CAuthService;
    default:
      return OktaAuthService;
  }
}
