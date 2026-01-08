// this file contains service urls and values set dynamically at docker image run time.

(function (window) {
  window.env = window.env || {};

  // Environment variables
  window["env"]["envConfigServiceUrl"] = "${SI_CFG_SERVICE_URL}";
  window["env"]["envProviderServiceUrl"] = "${SI_PRV_SERVICE_URL}";
  window["env"]["envEnableAllRoles"] = "${SI_UI_ENABLE_ALL_ROLES}";
  window["env"]["envBaseUrl"] = "${SI_DD_BASE_URL}";
  window["env"]["envGatewayAppId"] = "${SI_GATEWAY_APP_ID}";
  window["env"]["envGatewayAppKey"] = "${SI_GATEWAY_APP_KEY}";
  window["env"]["envServerVersionPrefix"] = "${SI_SERVER_VERSION_PREFIX}";
  window["env"]["envOidcIssuer"] = "${SI_ENV_OIDC_ISSUER}";
  window["env"]["envOidcClientId"] = "${SI_ENV_OIDC_CLIENT_ID}";
  window['env']['envLogoUrl'] = "${SI_ENV_LOGO_URL}"
  window['env']['envLogoSize'] = "${SI_ENV_LOGO_SIZE}"
  window['env']['envDeploymentEnv'] = "${SI_DEPLOYMENT_ENV}"
  window['env']['envHeaderMessage'] = "${SI_HEADER_MSG}"
  window['env']['envFooterMessage'] = "${SI_FOOTER_MSG}"
  window['env']['envSkipSiRedirect'] = "${SI_SKIP_SI_LOGIN}";
  window['env']['envSiVisibleTiles'] = "${SI_VISIBLE_TILES}";
  window['env']['envShowNotificationBar'] = "${SI_SHOW_NOTIFICATION_BAR}";
  window['env']['envShowProductHarness'] = "${SI_SHOW_PRODUCT_HARNESS}";
  window['env']['envShowSessionIdle'] = "${SI_SHOW_SESSION_IDLE}";
  window['env']['envSessionIdleTimeout'] = "${SI_SESSION_IDLE_TIMEOUT}";
  window['env']['envAuthProvider'] = "${SI_AUTH_PROVIDER}";
  window['env']['envB2CTokenExpiry'] = "${SI_B2C_TOKEN_EXPIRY}";
  window['env']['envB2CAuthority'] = "${SI_B2C_AUTHORITY}";
  window['env']['envB2CAuthWellKnownEndpointUrl'] = "${SI_B2C_AUTH_WELL_KNOWN_ENDPOINT_URL}";
  window['env']['envB2CRedirectUrl'] = "${SI_B2C_REDIRECT_URL}";
  window['env']['envB2CPostLogoutRedirectUri'] = "${SI_B2C_POST_LOGOUT_URL}";
  window['env']['envB2CPostLogoutHomePage'] = "${SI_B2C_POST_LOGOUT_HOME_PAGE_URL}";
  window['env']['envB2CClientId'] = "${SI_B2C_CLIENT_ID}";
  window['env']['envB2CScope'] = "${SI_B2C_SCOPE}";
  window['env']['envEnableSIMetricsDashboards']= "${SI_ENABLE_METRICS_DASHBOARDS}";
  window['env']['envDashboardServiceUrl']= "${SI_DASHBOARD_SERVICE_URL}";
  window['env']['envReleaseVersion']='${SI_RELEASE_VERSION}'
  window['env']['envBuildDate']='${SI_BUILD_DATE}'
  window['env']['envDashboardProxyUrl']="${SI_UI_PROXY_SERVICE_URL}"
  window['env']['envBrandingName']="${SI_BRANDING_NAME}"
  window['env']['envBrowserRefreshRedirectUrl']="${SI_BROWSER_REFRESH_REDIRECT_URL}"
  window['env']['envVersionControlServiceUrl']="${SI_VERSION_CONTROL_SERVICE_URL}"
  window['env']['envShowClinicalDashboards']="${SI_SHOW_CLINICAL_DASHBOARDS}"
  window['env']['envNotificationServiceUrl']="${SI_NOTIFICATION_SERVICE_URL}"
  window['env']['envNotificationAutoScrollInterval']="${SI_NOTIFICATION_AUTO_SCROLL_INTERVAL}"
})(this);
