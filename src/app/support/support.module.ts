import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SupportRoutingModule } from './support-routing.module';
import { HelpCenterComponent } from './help-center/help-center.component';
import { DashboardGuidesComponent } from './dashboard-guides/dashboard-guides.component';
import { HelpCenterService } from '../shared/service/help-center.service';
import { SharedModule } from '../shared/shared.module';
import { FaqSectionComponent } from './faq-section/faq-section.component';


@NgModule({
    imports: [
        CommonModule,
        SupportRoutingModule,
        HelpCenterComponent,
        DashboardGuidesComponent,
        FaqSectionComponent
    ],
    providers: [
        HelpCenterService
    ]
})
export class SupportModule { }
