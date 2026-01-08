import { NgModule } from '@angular/core';
import { AuthModule, LogLevel } from 'angular-auth-oidc-client';
import { environment } from 'src/environments/environment.prod';

@NgModule({
  imports: [
    AuthModule.forRoot({
      config: {
        configId: 'si-ui-config-id', // Define configId explicitly
        authority: environment.b2c.authority,
        authWellknownEndpointUrl: environment.b2c.authWellknownEndpointUrl,
        redirectUrl: environment.b2c.redirectUrl,
        postLogoutRedirectUri: environment.b2c.postLogoutRedirectUri,
        clientId: environment.b2c.clientId,
        scope: environment.b2c.scope,
        responseType: 'code',
        silentRenew: false,
        useRefreshToken: false,
        ignoreNonceAfterRefresh: true,
        maxIdTokenIatOffsetAllowedInSeconds: 600,
        issValidationOff: false, // this needs to be true if using a common endpoint in Azure
        autoUserInfo: false,
        logLevel: LogLevel.Error,
        customParamsAuthRequest: {
          prompt: 'select_account', // login, consent
        },
      },
    }),
  ],
  exports: [AuthModule],
})
export class B2CAuthConfigModule {}
