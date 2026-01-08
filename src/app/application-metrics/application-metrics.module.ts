import { FrequencyPipe } from '@shared/pipes/frequency.pipe';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe, UpperCasePipe } from '@angular/common';

import { ApplicationMetricsRoutingModule } from './application-metrics-routing.module';
import { MftDashboardComponent } from './mft-dashboard/mft-dashboard.component';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { ModuleDetailsDashboardComponent } from './module-detail-dashboard/module-detail-dashboard.component';
import { SubscriberErrorsComponent } from './subscriber-errors/subscriber-errors.component';
import { DailySummaryComponent } from './daily-summary/daily-summary.component';
import { ClinicalTransformationComponent } from './clinical-transformation/clinical-transformation.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ApplicationMetricsRoutingModule,
    MatGridListModule,
    MatCardModule,
    MatMenuModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatSelectModule
  ],
  providers: [
    FrequencyPipe,
    DatePipe,
    DecimalPipe,
    UpperCasePipe
  ]
})
export class ApplicationMetricsModule { }
