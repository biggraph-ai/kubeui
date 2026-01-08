(function (window) {
  window["env"] = window["env"] || {};

  // Environment variables
  window["env"]["envConfigServiceUrl"] =
    "https://si-config-nj-svc-si-dev.apps.si-product-nonprod.sinp.pgwcloud.net";
  window["env"]["envProviderServiceUrl"] =
    "https://si-provider-nj-svc-si-dev.apps.si-product-nonprod.sinp.pgwcloud.net";
  window["env"]["envEnableAllRoles"] = "false";
  window["env"]["envGatewayAppId"] = "380a4d09";
  window["env"]["envGatewayAppKey"] = "414d8f9cb35ab9d7ffacba59d87983ab";
  window["env"]["envServerVersionPrefix"] = "v2";
  window["env"]["envOidcIssuer"] =
    "https://dev-24236525.okta.com/oauth2/aus6vvz4gxm6Nru3R5d7";
  window["env"]["envOidcClientId"] = "0oa6t76bakHadxL8R5d7";
  window["env"]["envLogoUrl"] = "assets/images/Gainwell_Logo.svg";
  window["env"]["envLogoSize"] = "medium";
  window["env"]["envDeploymentEnv"] = "DEV";
  window["env"]["envFooterMessage"] = ""
  window["env"]["envHeaderMessage"] = ""
  window['env']['envSkipSiRedirect'] = "false"
  window['env']['envShowNotificationBar'] = "true"
  window['env']['envShowSessionIdle'] = "false" //Whether to enable Idle Session timeout
  window['env']['envSessionIdleTimeout'] = "30" //In minutes
  window['env']['envAuthProvider'] = "okta"
  window['env']['envB2CTokenExpiry'] = "60" // In minutes
  window['env']['envB2CAuthority'] = "https://dev-24236525.okta.com/oauth2/aus6vvz4gxm6Nru3R5d7"
  window['env']['envB2CAuthWellKnownEndpointUrl'] = "https://dev-24236525.okta.com/oauth2/aus6vvz4gxm6Nru3R5d7/.well-known/openid-configuration"
  window['env']['envB2CRedirectUrl'] = "http://localhost:4200/login/callback"
  window['env']['envB2CPostLogoutRedirectUri'] = "http://localhost:4200"
  window['env']['envB2CPostLogoutHomePage'] = "http://localhost:4200"
  window['env']['envB2CClientId'] = "0oa6t76bakHadxL8R5d7"
  window['env']['envB2CScope'] = "openid profile"
  window['env']['envDashboardServiceUrl']='https://si-dashboard-svc-si-dev.apps.si-product-nonprod.sinp.pgwcloud.net'
  window['env']['envReleaseVersion']=''
  window['env']['envBuildDate']=''
  window['env']['envDashboardProxyUrl']='https://si-ui-nj-proxy-si-dev.apps.si-product-nonprod.sinp.pgwcloud.net'
  window['env']['envBrandingName']='Connect&#x2122; Integration Platform'
  window['env']['envBrowserRefreshRedirectUrl']='/si/error'
  window['env']['envVersionControlServiceUrl']='https://si-version-control-svc-si-dev-poc.apps.si-product-nonprod.sinp.pgwcloud.net'
  window['env']['envShowClinicalDashboards']='true'
  window['env']['envNotificationServiceUrl']='https://si-notification-svc-si-dev-poc.apps.si-product-nonprod.sinp.pgwcloud.net'
  window['env']['envNotificationAutoScrollInterval']=20
})(this);
