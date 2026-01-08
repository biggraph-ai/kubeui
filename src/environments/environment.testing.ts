const envOidcIssuer =
  'https://dev-24236525.okta.com/oauth2/aus6vvz4gxm6Nru3R5d7';
const envOidcClientId = '0oa6t76bakHadxL8R5d7';
const envHeaderMessage = 'Sample header text';
const envFooterMessage = 'Sample footer text';
export const environment = {
  production: false,
  envConfigServiceUrl:
    'https://si-config-svc-si-lohith-poc.apps.oscluster01.devtest.platformgainwell.com',
  envProviderServiceUrl:
    'https://si-provider-nj-svc-si-dev.apps.oscluster01.devtest.platformgainwell.com',
  envBaseUrl : 'http://test-base-url.com',
  envEnableAllRoles: 'false',
  envGatewayAppId: '380a4d09',
  envGatewayAppKey: '414d8f9cb35ab9d7ffacba59d87983ab',
  envServerVersionPrefix: 'v1',
  oidc: {
    issuer: envOidcIssuer,
    redirectUri: envOidcClientId,
    clientId: '0oa6t76bakHadxL8R5d7',
    scopes: ['openid', 'profile', 'email'],
    pkce: true,
  },
  envLogoUrl: 'assets/images/Gainwell_Logo.svg',
  envLogoSize: 'medium',
  envDeploymentEnv : 'DEV',
  envBannerMessages: {
    headerMessage : envHeaderMessage,
    footerMessage: envFooterMessage,
    isHeaderEnabled : !!envHeaderMessage && !!envHeaderMessage.trim().length,
    isFooterEnabled : !!envFooterMessage && !!envFooterMessage.trim().length
  },
  envSkipSiRedirect : true,
  envSiVisibleTiles: 'applicationMetrics,platformMetrics,providerManagement,memberManagement,openTextProvision,settings,help,test,dailySummary',
  envShowNotificationBar: false,
  envShowProductHarness: false,
  envEnableSIMetricsDashboards: 'true',
  envDashboardServiceUrl: 'dashboard-api-url-placeholder',
  envB2CTokenExpiry: '5',
  envShowSessionIdle: false,
  envSessionIdleTimeout: '5',
  envDashboardProxyUrl: 'dashboard-proxy-url-placeholder',
  versionInfo : {
    releaseVersion: '1.0.0',
    buildDate: 'mock-data-value'
  },
  envBrandingName: 'GainwellConnect&#x2122; Integration Platform',
  envBrowserRefreshRedirectUrl: '/si/error',
  envVersionControlServiceUrl: 'version-control-svc-url',
  envShowClinicalDashboards: true,
  envNotificationServiceUrl: 'notification-service-url-placeholder',
  envNotificationAutoScrollInterval: 10
};
