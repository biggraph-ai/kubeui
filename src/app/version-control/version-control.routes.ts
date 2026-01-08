import { Routes } from '@angular/router';

/* istanbul ignore next */
export const VERSION_CONTROL_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./version-control.component').then(c => c.VersionControlComponent),
    children: [
      {
        path: '',
        redirectTo: 'product-configurations',
        pathMatch: 'full',
      },
      {
        path: 'product-configurations',
        loadComponent: () => import('./product-configurations/product-configurations.component').then(c => c.ProductConfigurationsComponent),
        data: {
          label: 'Product Configurations',
          categoryCode: 'product-configurations',
        },
      },
      /*
      Not required for phase 1:
      {
        path: 'system-configurations',
        loadComponent: () => import('./system-configurations/system-configurations.component').then(c => c.SystemConfigurationsComponent),
        data: {
          label: 'System Configurations',
          categoryCode: 'Configurations',
        },
      },
      {
        path: 'code-deployments',
        loadComponent: () => import('./system-configurations/system-configurations.component').then(c => c.SystemConfigurationsComponent),
        data: {
          label: 'Code Deployments',
          categoryCode: 'Code',
        },
      },
      {
        path: 'software-versions',
        loadComponent: () => import('./system-configurations/system-configurations.component').then(c => c.SystemConfigurationsComponent),
        data: {
          label: 'Software Versions',
          categoryCode: 'Software Versions',
        },
      },
      {
        path: 'patching-upgrades',
        loadComponent: () => import('./system-configurations/system-configurations.component').then(c => c.SystemConfigurationsComponent),
        data: {
          label: 'Patching & Upgrades',
          categoryCode: 'Patching & Upgrade',
        },
      },
      */
    ],
  },
];
