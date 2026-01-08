import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { DASHBOARD_CONFIGURATION_PATH } from '@util/app.constants';
import { lastValueFrom, shareReplay } from 'rxjs';

export interface DashboardConfigBase {
  id?: string;
  filters: FilterConfig[];
  labels: Record<string, string>;
}

export interface DashboardConfig extends DashboardConfigBase {
  title: string;
  subtitle?: string;
  module?: string;
  moduleCode?: string;
  moduleName?: string;
}

export interface FilterConfig {
  key: string;
  label: string;
  options?: FilterOption[];
  defaultValue?: any;
  placeholder?: string;
  searchable?: boolean;
}

export type FilterOption = { id: string; name: string }
export type GetLabelFunction = (key: string, fallback?: string) => string;

@Injectable({
  providedIn: 'root',
})
export class DashboardConfigurationService {
  private readonly http = inject(HttpClient);
  private readonly configs = signal<Record<string, DashboardConfig>>({});
  private readonly isLoading = signal(false);
  private readonly lastLoadTime = signal<number | null>(null);

  // Cache configuration
  private readonly CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes
  private configsCache$ = this.http
    .get<Record<string, DashboardConfig>>(DASHBOARD_CONFIGURATION_PATH)
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));

  async loadConfigs(forceRefresh = false): Promise<void> {
    const now = Date.now();
    const lastLoad = this.lastLoadTime();

    // Check if we need to refresh the cache
    if (forceRefresh || !lastLoad || now - lastLoad > this.CACHE_DURATION_MS) {
      // Refresh the cache by creating a new observable
      this.configsCache$ = this.http
        .get<Record<string, DashboardConfig>>(DASHBOARD_CONFIGURATION_PATH)
        .pipe(shareReplay({ bufferSize: 1, refCount: false }));
    }

    // Avoid concurrent loads
    if (this.isLoading()) {
      return;
    }

    try {
      this.isLoading.set(true);
      const data = await lastValueFrom(this.configsCache$);
      this.configs.set(data || {});
      this.lastLoadTime.set(now);
    } finally {
      this.isLoading.set(false);
    }
  }

  getConfig(dashboardId: string): DashboardConfig | undefined {
    return this.configs()[dashboardId];
  }

  getLabel(dashboardId: string, key: string, fallback?: string): string {
    return this.configs()[dashboardId]?.labels[key] || fallback || key;
  }

  /**
   * Gets the current loading state
   */
  getLoadingState(): boolean {
    return this.isLoading();
  }

  /**
   * Checks if the cache is still valid
   */
  isCacheValid(): boolean {
    const lastLoad = this.lastLoadTime();
    if (!lastLoad) return false;

    const now = Date.now();
    return now - lastLoad <= this.CACHE_DURATION_MS;
  }

  /**
   * Clears the cache and forces a fresh load on next request
   */
  clearCache(): void {
    this.lastLoadTime.set(null);
    this.configs.set({});
  }
}
