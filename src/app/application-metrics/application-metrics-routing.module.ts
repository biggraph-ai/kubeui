import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { dashboardConfigResolver } from './resolvers/configuration.resolver';
import { moduleMapResolver } from './resolvers/module-map.resolver';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../dashboard-frame/dashboard-frame.component').then(
        mod => mod.DashboardFrameComponent
      ),
  },
  {
    path: 'dashboard',
    children: [
      {
        path: 'mft',
        loadComponent: () =>
          import('./mft-dashboard/mft-dashboard.component').then(mod => mod.MftDashboardComponent),
        resolve: {
          config: dashboardConfigResolver,
          moduleMap: moduleMapResolver
        },
        data: {
          dashboardId: 'mft-dashboard',
        },
      },
      {
        path: 'details',
        children: [
          {
            path: ':module',
            loadComponent: () =>
              import('./module-detail-dashboard/module-detail-dashboard.component').then(
                mod => mod.ModuleDetailsDashboardComponent
              ),
            resolve: {
              config: dashboardConfigResolver,
            },
            data: {
              dashboardId: '{module}-details-dashboard',
            },
          },
        ],
      },
      {
        path: 'errors',
        children: [
          {
            path: ':module',
            loadComponent: () =>
              import('./subscriber-errors/subscriber-errors.component').then(
                mod => mod.SubscriberErrorsComponent
              ),
            resolve: {
              config: dashboardConfigResolver,
            },
            data: {
              dashboardId: 'subscriber-errors-{module}',
            },
          },
        ],
      },
      {
        path: 'daily-summary',
        loadComponent: () =>
          import('./daily-summary/daily-summary.component').then(mod => mod.DailySummaryComponent),
        resolve: {
          config: dashboardConfigResolver,
          moduleMap: moduleMapResolver
        },
        data: {
          dashboardId: 'daily-summary',
        },
      },
      {
        path: 'clinical-transformation',
        loadComponent: () =>
          import('./clinical-transformation/clinical-transformation.component').then(
            mod => mod.ClinicalTransformationComponent
          ),
        resolve: {
          config: dashboardConfigResolver,
        },
        data: {
          title: 'Clinical Transformation Metrics',
          dashboardId: 'clinical-transformation',
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ApplicationMetricsRoutingModule {}
