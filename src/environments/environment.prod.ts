import { VERSION_INFO } from "src/versioning/version";

declare global {
  interface Window {
    env: {
      envProviderServiceUrl: string;
      envConfigServiceUrl: string;
      envEnableAllRoles: string;
      envBaseUrl: string;
      envGatewayAppId: string;
      envGatewayAppKey: string;
      envServerVersionPrefix: string;
      envOidcIssuer: string;
      envOidcClientId: string;
      envLogoUrl:string;
      envB2CPostLogoutHomePage:string;
      envLogoSize:string;
      envDeploymentEnv: string;
      envHeaderMessage: string;
      envFooterMessage: string;
      envSkipSiRedirect: string;
      envShowNotificationBar: string;
      envAuthProvider: string;
      envB2CTokenExpiry: string;
      envB2CAuthority: string;
      envB2CAuthWellKnownEndpointUrl: string;
      envB2CScope: string;
      envB2CClientId: string;
      envB2CPostLogoutRedirectUri: string;
      envB2CRedirectUrl: string;
      envDashboardServiceUrl: string;
      envReleaseVersion: string;
      envBuildDate: string;
      envShowSessionIdle: string;
      envSessionIdleTimeout: string;
      envDashboardProxyUrl: string;
      envBrandingName: string;
      envBrowserRefreshRedirectUrl: string;
      envVersionControlServiceUrl: string;
      envShowClinicalDashboards: string;
      envNotificationServiceUrl: string;
      envNotificationAutoScrollInterval: string;
    };
  }
}

const envOidcIssuer = (window['env']['envOidcIssuer'] as string) || '';
const envOidcClientId = (window['env']['envOidcClientId'] as string) || '';
const envHeaderMessage = (window['env']['envHeaderMessage'] as string) || '';
const envFooterMessage = (window['env']['envFooterMessage'] as string) || '';
const envSkipSiRedirect = (window['env']['envSkipSiRedirect'] as string) || '';
const envShowNotificationBar = (window['env']['envShowNotificationBar'] as string) || '';
const envB2CScope = (window['env']['envB2CScope'] as string) || '';
const envB2CClientId = (window['env']['envB2CClientId'] as string) || '';
const envB2CPostLogoutRedirectUri = (window['env']['envB2CPostLogoutRedirectUri'] as string) || '';
const envB2CRedirectUrl = (window['env']['envB2CRedirectUrl'] as string) || '';
const envB2CAuthWellKnownEndpointUrl = (window['env']['envB2CAuthWellKnownEndpointUrl'] as string) || '';
const envB2CAuthority = (window['env']['envB2CAuthority'] as string) || '';
const envReleaseVersion = (window['env']['envReleaseVersion'] as string) || '';
const envBuildDate = (window['env']['envBuildDate'] as string) || '';
const envB2CTokenExpiry = (window['env']['envB2CTokenExpiry'] as string) || '';
const envShowSessionIdle = (window['env']['envShowSessionIdle'] as string) || '';
const envSessionIdleTimeout = (window['env']['envSessionIdleTimeout'] as string) || '';
const envShowClinicalDashboards = (window['env']['envShowClinicalDashboards'] as string) || ''

export const environment = {
  production: true,
  envConfigServiceUrl:
    (window['env']['envConfigServiceUrl'] as string) || 'configUrlNotSet',
  envProviderServiceUrl:
    (window['env']['envProviderServiceUrl'] as string) || 'providerUrlNotSet',
  envEnableAllRoles: (window['env']['envEnableAllRoles'] as string) || 'false',
  envBaseUrl: (window['env']['envBaseUrl'] as string) || '',
  envGatewayAppId: (window['env']['envGatewayAppId'] as string) || '',
  envGatewayAppKey: (window['env']['envGatewayAppKey'] as string) || '',
  envServerVersionPrefix:
    (window['env']['envServerVersionPrefix'] as string) || '',
  envOidcIssuer: envOidcIssuer,
  envOidcClientId: envOidcClientId,
  envAuthProvider: (window['env']['envAuthProvider'] as string) || '', // Switch between 'okta' and 'b2c' as needed
  oidc: {
    issuer: envOidcIssuer,
    redirectUri: window.location.origin + '/login/callback',
    clientId: envOidcClientId,
    scopes: ['openid', 'profile', 'email'],
    pkce: true,
  },
  b2c: {
    authority: envB2CAuthority || envOidcIssuer,
    authWellknownEndpointUrl: envB2CAuthWellKnownEndpointUrl && envB2CAuthWellKnownEndpointUrl.trim() ? envB2CAuthWellKnownEndpointUrl : envOidcIssuer + '/.well-known/openid-configuration',
    redirectUrl: envB2CRedirectUrl && envB2CRedirectUrl.trim() ? envB2CRedirectUrl : window.location.origin + '/login/callback',
    postLogoutRedirectUri: envB2CPostLogoutRedirectUri && envB2CRedirectUrl.trim() ? envB2CPostLogoutRedirectUri : window.location.origin,
    clientId: envB2CClientId || envOidcClientId,
    scope: envB2CScope || 'openid profile email'
  },
  envB2CTokenExpiry: (window['env']['envB2CTokenExpiry'] as string) || '',
  envB2CPostLogoutHomePage: (window['env']['envB2CPostLogoutHomePage'] as string) || '',
  envLogoUrl: (window['env']['envLogoUrl'] as string) || '',
  envLogoSize: (window['env']['envLogoSize'] as string) || '',
  envDeploymentEnv: (window['env']['envDeploymentEnv'] as string) || '',
  envBannerMessages: {
    headerMessage : envHeaderMessage,
    footerMessage: envFooterMessage,
    isHeaderEnabled : !!envHeaderMessage && !!envHeaderMessage.trim().length,
    isFooterEnabled : !!envFooterMessage && !!envFooterMessage.trim().length
  },
  envSkipSiRedirect : !!envSkipSiRedirect && envSkipSiRedirect === 'true',
  envShowNotificationBar: !!envShowNotificationBar && envShowNotificationBar === 'true',
  envShowSessionIdle: !!envShowSessionIdle && envShowSessionIdle === 'true',
  envSessionIdleTimeout: (window['env']['envSessionIdleTimeout'] as string) || '',
  envDashboardServiceUrl: window['env']['envDashboardServiceUrl'],
  versionInfo : {
    releaseVersion: envReleaseVersion || VERSION_INFO.releaseVersion,
    buildDate: envBuildDate || VERSION_INFO.buildDate
  },
  envDashboardProxyUrl: window['env']['envDashboardProxyUrl'],
  envBrandingName: window['env']['envBrandingName'] || '',
  envBrowserRefreshRedirectUrl: (window['env']['envBrowserRefreshRedirectUrl'] as string) || '/si/error',
  envVersionControlServiceUrl: (window['env']['envVersionControlServiceUrl'] as string) || '',
  envShowClinicalDashboards: !!envShowClinicalDashboards && envShowClinicalDashboards === 'true',
  envNotificationServiceUrl: window['env']['envNotificationServiceUrl'],
  envNotificationAutoScrollInterval: window['env']['envNotificationAutoScrollInterval'] || 10
};

// oidc: {
//   issuer: 'https://gainwelltechnologies.okta.com/oauth2/aus3an6e23SnKNvBX697',
//   redirectUri: window.location.origin + '/login/callback',
//   clientId: '0oa3anamxnq8dspmw697',
//   scopes: ['openid', 'profile', 'email'],
//   Audience: '983391e0-6d9c-4666-a730-cfca69b8c306',
//   pkce: true,
// },

// oidc: {
//   issuer: 'https://dev-24236525.okta.com/oauth2/aus6vvz4gxm6Nru3R5d7',
//   redirectUri: window.location.origin + '/login/callback',
//   clientId: '0oa6t76bakHadxL8R5d7',
//   scopes: ['openid', 'profile', 'email'],
//   pkce: true,
// },

//uat
// oidc: {
//   issuer:
//     'https://test-gainwelltechnologies.oktapreview.com/oauth2/aus61tliowTVCIGeN1d7',
//   redirectUri: window.location.origin + '/login/callback',
//   clientId: '0oa61ayklgXt25t2M1d7',
//   scopes: ['openid', 'profile', 'email'],
//   pkce: true,
//   Audience: '8ebce31b-2826-4a89-b106-fd5292cdfc57',
// },
