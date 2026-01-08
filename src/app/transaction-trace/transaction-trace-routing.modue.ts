import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TransactionTraceComponent } from './transaction-trace.component';
import { dashboardConfigResolver } from '../application-metrics/resolvers/configuration.resolver';

const routes: Routes = [
  {
    path: '',
    component: TransactionTraceComponent,
    resolve: {
      config: dashboardConfigResolver,
    },
    data: {
      dashboardId: 'transaction-trace',
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TransactionTraceRoutingModule {}
