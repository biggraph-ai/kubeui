import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MetricsDashboardBase } from './metrics-dashboard-base';
import { DashboardConfig } from '@services/application-metrics/dashboard-configuration.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';

class TestMetricsDashboardBase extends MetricsDashboardBase {
  // Expose protected methods for testing
  public getLabelPublic(key: string, fallback?: string) {
    return this.getLabel(key, fallback);
  }
  public hasErrorPublic() {
    return this.hasError();
  }
  public clearErrorPublic() {
    this.clearError();
  }
  public labelsPublic() {
    return this.labels();
  }
  public dashboardIdPublic() {
    return this.dashboardId();
  }

  public errorPublic(){
    return this.error();
  }

  public isLoadingPublic(){
    return this.isLoading();
  }
}

describe('MetricsDashboardBase', () => {
  let instance: TestMetricsDashboardBase;
  let mockActivatedRoute: jasmine.SpyObj<ActivatedRoute>;
  const mockLabels = { foo: 'Foo Label', bar: 'Bar Label' };
  const mockConfig: DashboardConfig = { labels: mockLabels, title: '', filters: [] } as DashboardConfig;
  const defaultDashboardId = 'default-id';

  beforeEach(() => {
    mockActivatedRoute = jasmine.createSpyObj('ActivatedRoute', [], {
      snapshot: { data: { config: [mockConfig, 'dashboard-123'] } }
    });
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    });
    instance = TestBed.runInInjectionContext(() => new TestMetricsDashboardBase());
    (instance as any)._activatedRoute = mockActivatedRoute;
  });

  describe('initializeDashboardConfig', () => {
    it('should initialize config and dashboardId from route data', () => {
      instance.initializeDashboardConfig('dashboard-123');
      expect(instance.config).toEqual(mockConfig);
      expect(instance.dashboardIdPublic()).toBe('dashboard-123');
      expect(instance.errorPublic()).toBeNull();
      expect(instance.isLoadingPublic()).toBeFalse();
    });

    it('should set error if route data is missing', () => {
      mockActivatedRoute.snapshot.data = undefined as any;
      instance.initializeDashboardConfig(defaultDashboardId);
      expect(instance.errorPublic()).toContain('Failed to initialize dashboard: No route data available');
      expect(instance.dashboardIdPublic()).toBe(defaultDashboardId);
      expect(instance.isLoadingPublic()).toBeFalse();
    });

    it('should set error if config format is invalid', () => {
      mockActivatedRoute.snapshot.data = { config: [] };
      instance.initializeDashboardConfig(defaultDashboardId);
      expect(instance.errorPublic()).toContain('Failed to initialize dashboard: Invalid configuration data format');
      expect(instance.dashboardIdPublic()).toBe(defaultDashboardId);
    });

    it('should set error if config is missing', () => {
      mockActivatedRoute.snapshot.data = { config: [undefined, 'dashboard-123'] };
      instance.initializeDashboardConfig(defaultDashboardId);
      expect(instance.errorPublic()).toContain('Failed to initialize dashboard: Dashboard configuration is missing');
      expect(instance.dashboardIdPublic()).toBe(defaultDashboardId);
    });

    it('should always set isLoading to false after initialization', () => {
      mockActivatedRoute.snapshot.data = { config: [mockConfig, 'dashboard-123'] };
      instance.initializeDashboardConfig(defaultDashboardId);
      expect(instance.isLoadingPublic()).toBeFalse();

      mockActivatedRoute.snapshot.data = undefined as any;
      instance.initializeDashboardConfig(defaultDashboardId);
      expect(instance.isLoadingPublic()).toBeFalse();
    });

    it('should handle unknown error thrown', () => {
      // Reset the existing spy and create a new one that throws an error
      const originalSnapshot = mockActivatedRoute.snapshot;

      // Override the snapshot property to throw an error when accessed
      Object.defineProperty(mockActivatedRoute, 'snapshot', {
        get: jasmine.createSpy('snapshot getter').and.throwError('Unknown error'),
        configurable: true
      });

      instance.initializeDashboardConfig(defaultDashboardId);

      expect(instance.errorPublic()).toContain('Failed to initialize dashboard: Unknown error');
      expect(instance.dashboardIdPublic()).toBe(defaultDashboardId);
      expect(instance.isLoadingPublic()).toBeFalse();

      // Restore original snapshot for other tests
      Object.defineProperty(mockActivatedRoute, 'snapshot', {
        get: () => originalSnapshot,
        configurable: true
      });
    });
  });

  describe('labels computed signal', () => {
    it('should return labels from config', () => {
      instance.config = { labels: { foo: 'Foo', bar: 'Bar' }, title: 'Test Dashboard', filters:[] } as DashboardConfig;
      expect(instance.labelsPublic()).toEqual({ foo: 'Foo', bar: 'Bar' });
    });
  });

  describe('getLabel', () => {
    beforeEach(() => {
      instance.config = { labels: { foo: 'Foo Label', bar: 'Bar Label' }, title: 'Test Dashboard', filters:[] } as DashboardConfig;
    });

    it('should return label for existing key', () => {
      expect(instance.getLabelPublic('foo')).toBe('Foo Label');
    });

    it('should return fallback if key does not exist', () => {
      expect(instance.getLabelPublic('baz', 'Fallback')).toBe('Fallback');
    });

    it('should return key if not found and no fallback', () => {
      expect(instance.getLabelPublic('baz')).toBe('baz');
    });

    it('should return "Invalid Key" for invalid key', () => {
      expect(instance.getLabelPublic(null as any)).toBe('Invalid Key');
      expect(instance.getLabelPublic(undefined as any)).toBe('Invalid Key');
    });

  });

    // Integration: simulate dashboard config initialization and label lookup
  describe('integration: dashboard config and label lookup', () => {
    it('should initialize config and resolve label', () => {
      mockActivatedRoute.snapshot.data = { config: [mockConfig, 'dashboard-123'] };
      instance.initializeDashboardConfig(defaultDashboardId);
      expect(instance.getLabelPublic('foo')).toBe('Foo Label');
      expect(instance.getLabelPublic('bar')).toBe('Bar Label');
      expect(instance.getLabelPublic('baz', 'Fallback')).toBe('Fallback');
    });

    it('should handle error state and fallback label', () => {
      mockActivatedRoute.snapshot.data = undefined as any;
      instance.initializeDashboardConfig(defaultDashboardId);
      expect(instance.hasErrorPublic()).toBeTrue();
      expect(instance.getLabelPublic('foo', 'Fallback')).toBe('Fallback');
    });
  });
});

