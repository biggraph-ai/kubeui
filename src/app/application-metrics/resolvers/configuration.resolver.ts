import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import {
  DashboardConfig,
  DashboardConfigurationService,
} from '@services/application-metrics/dashboard-configuration.service';

export const dashboardConfigResolver: ResolveFn<ConfigResolverType> = async route => {
  const configService = inject(DashboardConfigurationService);
  const module = route.paramMap.get('module');
  const dashboardIdTemplate = route.data['dashboardId'] as string;

  // Generate dashboard ID based on whether it should include module prefix
  let dashboardId: string;

  if (dashboardIdTemplate.includes('{module}') && module) {
    dashboardId = dashboardIdTemplate.replace('{module}', module);
  } else {
    dashboardId = dashboardIdTemplate;
  }
  await configService.loadConfigs();
  return [configService.getConfig(dashboardId), dashboardId];
};

export type ConfigResolverType = [DashboardConfig | undefined , string];
