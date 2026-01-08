import { Routes } from '@angular/router';
import { environment } from '@environments/environment.prod';
import { OktaCallbackComponent } from '@okta/okta-angular';
import { DashboardFrameComponent } from './dashboard-frame/dashboard-frame.component';
import { ErrorComponent } from './error/error.component';
import { LogoutComponent } from './logout/logout.component';
import { OidcCallbackComponentComponent } from './oidc-callback-component/oidc-callback-component.component';
import { RoleGuardService } from './role-guard-service';
import { RootComponent } from './root/root.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'si/home',
    pathMatch: 'full',
  },
  { path: 'login/callback', component: environment.envAuthProvider === 'okta' ? OktaCallbackComponent : OidcCallbackComponentComponent },
  {
    path: 'si',
    component: RootComponent,
    children: [
      {
        path: 'home',
        loadComponent: () => import('./home/home.component').then(mod => mod.HomeComponent),
      },
      {
        path: 'settings-page',
        loadComponent: () => import('./settings/settings.component').then(mod => mod.SettingsComponent),
        data: {
          moduleCodes: ['SETTINGS'],
        },
        canActivate: [RoleGuardService],
      },
      {
        path: 'provider-harness-page',
        loadComponent: () => import('./provider-harness/provider-harness.component').then(mod => mod.ProviderHarnessComponent),
        data: {
          moduleCodes: ['PROVIDER_HARNESS'],
        },
        canActivate: [RoleGuardService],
      },
      {
        path: 'logout',
        component: LogoutComponent,
      },
      {
        path: 'support',
        loadChildren: () => import('./support/support.module').then(m => m.SupportModule),
      },
      {
        path: 'application-metrics',
        loadChildren: () => import('./application-metrics/application-metrics.module').then(m=> m.ApplicationMetricsModule),
        canActivate: [RoleGuardService],
        data: {
          title: 'Application Metrics',
          moduleCodes: ['APP_METRICS', 'DAILY_SUMMARY'],  // Combines roles from both modules
        }
      },
      {
        path: 'platform-metrics',
        component: DashboardFrameComponent,
        data: { 
          title: 'Platform Metrics', 
          moduleCodes: ['PLATFORM_METRICS'] 
        },
        canActivate: [RoleGuardService],
      },
      {
        path: 'transaction-trace',
        loadChildren: () => import('./transaction-trace/transaction-trace.module').then(m=> m.TransactionTraceModule),
        data: { 
          title: 'Transaction Tracing', 
          moduleCodes: ['TRANSACTION_TRACE'] 
        },
        canActivate: [RoleGuardService],
      },
      {
        path: 'version-control',
        loadChildren: () => import('./version-control/version-control.routes').then(m=> m.VERSION_CONTROL_ROUTES),
        data: { 
          title: 'Version Control', 
          moduleCodes: ['VERSION_CONTROL'] 
        },
        canActivate: [RoleGuardService],
      },
    ],
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(mod => mod.LoginComponent)
  },
  {
    path: 'si/error',
    loadComponent: () => import('./error/error.component').then(mod => mod.ErrorComponent)
  }
];
