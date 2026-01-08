import { Pipe, PipeTransform, inject } from '@angular/core';
import { DashboardConfigurationService } from '@services/application-metrics/dashboard-configuration.service';
@Pipe({
  name: 'dashboardLabel',
  standalone: true
})
export class DashboardLabelPipe implements PipeTransform {
  private readonly configService = inject(DashboardConfigurationService);

  transform(key: string, dashboardId: string, fallback?: string): string {
    return this.configService.getLabel(dashboardId, key, fallback);
  }

}
