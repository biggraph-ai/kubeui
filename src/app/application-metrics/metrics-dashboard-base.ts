import { computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DashboardConfig } from '@services/application-metrics/dashboard-configuration.service';
import { ConfigResolverType } from './resolvers/configuration.resolver';

/**
 * Abstract base class for metrics dashboard components.
 * Provides common functionality for dashboard configuration management,
 * error handling, and label resolution.
 *
 * @abstract
 */
export abstract class MetricsDashboardBase {
  private readonly _activatedRoute = inject(ActivatedRoute);
  protected readonly dashboardId = signal<string>('');
  protected readonly error = signal<string | null>(null);
  protected readonly isLoading = signal<boolean>(false);

  /**
   * Dashboard configuration object set during initialization.
   * Kept as regular property since it's set once and doesn't need reactivity.
   */
  public config: DashboardConfig | undefined;

  /**
   * Computed signal that derives labels from the dashboard configuration.
   * Memoized for performance and includes error handling to prevent template crashes.
   */
  protected readonly labels = computed(() => {
    try {
      return this.config?.labels ?? {};
    } catch (error) {
      console.error('Error computing labels:', error);
      this.error.set('Failed to load dashboard labels');
      return {};
    }
  });

  /**
   * Initializes the dashboard configuration from route resolver data.
   * Sets up the dashboard config and ID from route data with comprehensive error handling.
   *
   * @param defaultDashboardId - Fallback dashboard ID to use if none found in route
   */
  public initializeDashboardConfig(defaultDashboardId: string): void {
    try {
      this.isLoading.set(true);
      this.error.set(null);

      const routeData = this._activatedRoute.snapshot.data;

      if (!routeData) {
        throw new Error('No route data available');
      }

      const configData = routeData['config'] as ConfigResolverType;

      if (!configData || configData.length < 2) {
        throw new Error('Invalid configuration data format');
      }

      const [config, dashboardIdFromRoute] = configData;

      if (!config) {
        throw new Error('Dashboard configuration is missing');
      }

      this.config = config;
      this.dashboardId.set(dashboardIdFromRoute || defaultDashboardId);

    } catch (error) {
      // Handle and log initialization errors with user-friendly messages
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Error initializing dashboard config:', error);
      this.error.set(`Failed to initialize dashboard: ${errorMessage}`);

      this.dashboardId.set(defaultDashboardId);
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Retrieves a localized label for the given key with robust error handling.
   * Falls back to the provided fallback or the key itself if label not found.
   *
   * @param key - The label key to look up
   * @param fallback - Optional fallback text if label not found
   * @returns The localized label or fallback text
   */
  protected getLabel(key: string, fallback?: string): string {
    try {
      if (!key || typeof key !== 'string') {
        console.warn('Invalid label key provided:', key);
        return fallback ?? 'Invalid Key';
      }

      const labelsMap = this.labels();
      const label = labelsMap[key];

      if (label !== undefined && label !== null) {
        return String(label);
      }

      return fallback ?? key;
    } catch (error) {
      console.error('Error getting label for key:', key, error);
      return fallback ?? key;
    }
  }

  /**
   * Helper method to check if the dashboard is currently in an error state.
   *
   * @returns true if there is an active error, false otherwise
   */
  protected hasError(): boolean {
    return this.error() !== null;
  }

  /**
   * Helper method to clear any current error state.
   * Useful for retry operations or manual error dismissal.
   */
  protected clearError(): void {
    this.error.set(null);
  }
}
