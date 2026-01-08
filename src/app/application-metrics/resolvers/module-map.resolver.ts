import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ModuleRoleMap } from '@models/application-metrics/mft.model';
import { MftDashboardService } from '@services/application-metrics/mft-dashboard.service';

export const moduleMapResolver: ResolveFn<ModuleRoleMap> = async route => {
  const mftService = inject(MftDashboardService);
  return mftService._roleModuleMap();
};
