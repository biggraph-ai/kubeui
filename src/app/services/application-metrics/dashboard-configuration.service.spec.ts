import { TestBed } from '@angular/core/testing';

import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DASHBOARD_CONFIGURATION_PATH } from '@util/app.constants';
import { DashboardConfigurationService, DashboardConfig } from './dashboard-configuration.service';

describe('DashboardConfigurationService', () => {
  let service: DashboardConfigurationService;
  let httpMock: HttpTestingController;

  const mockConfigs: Record<string, DashboardConfig> = {
    'dashboard-1': {
      id: 'dashboard-1',
      title: 'Test Dashboard',
      subtitle: 'Test Subtitle',
      module: 'TestModule',
      moduleCode: 'test',
      filters: [
        {
          key: 'businessFlow',
          label: 'Business Flow',
          options: [
            { id: 'flow1', name: 'Flow 1' },
            { id: 'flow2', name: 'Flow 2' }
          ],
          defaultValue: 'all',
          placeholder: 'Select flow',
          searchable: true
        }
      ],
      labels: {
        'test.label': 'Test Label',
        'another.label': 'Another Label'
      }
    },
    'dashboard-2': {
      id: 'dashboard-2',
      title: 'Second Dashboard',
      filters: [],
      labels: {}
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DashboardConfigurationService]
    });
    service = TestBed.inject(DashboardConfigurationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadConfigs', () => {
    it('should load configurations from API and update signals', async () => {
      expect(service.getLoadingState()).toBeFalse();

      const loadPromise = service.loadConfigs();

      expect(service.getLoadingState()).toBeTrue();

      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      expect(req.request.method).toBe('GET');
      req.flush(mockConfigs);

      await loadPromise;

      expect(service.getLoadingState()).toBeFalse();
      expect(service.getConfig('dashboard-1')).toEqual(mockConfigs['dashboard-1']);
      expect(service.getConfig('dashboard-2')).toEqual(mockConfigs['dashboard-2']);
      expect(service.isCacheValid()).toBeTrue();
    });

    it('should handle null response gracefully', async () => {
      const loadPromise = service.loadConfigs();

      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(null);

      await loadPromise;

      expect(service.getLoadingState()).toBeFalse();
      expect(service.getConfig('dashboard-1')).toBeUndefined();
    });

    it('should handle HTTP errors gracefully', async () => {
      const loadPromise = service.loadConfigs();

      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.error(new ProgressEvent('Network error'), { status: 500, statusText: 'Server Error' });

      try {
        await loadPromise;
        fail('Expected error to be thrown');
      } catch (error) {
        expect(service.getLoadingState()).toBeFalse();
      }
    });

    it('should not make concurrent requests when already loading', async () => {
      const loadPromise1 = service.loadConfigs();
      const loadPromise2 = service.loadConfigs();

      expect(service.getLoadingState()).toBeTrue();

      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(mockConfigs);

      await Promise.all([loadPromise1, loadPromise2]);

      expect(service.getLoadingState()).toBeFalse();
      httpMock.expectNone(DASHBOARD_CONFIGURATION_PATH);
    });

    it('should force refresh cache when forceRefresh is true', async () => {
      // First load
      const loadPromise1 = service.loadConfigs();
      const req1 = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req1.flush(mockConfigs);
      await loadPromise1;

      expect(service.isCacheValid()).toBeTrue();

      // Force refresh should make new request even with valid cache
      const loadPromise2 = service.loadConfigs(true);
      const req2 = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req2.flush(mockConfigs);
      await loadPromise2;

      expect(service.getLoadingState()).toBeFalse();
    });

    it('should refresh cache when cache duration has expired', async () => {
      // Mock Date.now to control time
      const originalDateNow = Date.now;
      let mockTime = 1000000;
      spyOn(Date, 'now').and.callFake(() => mockTime);

      // First load
      const loadPromise1 = service.loadConfigs();
      const req1 = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req1.flush(mockConfigs);
      await loadPromise1;

      expect(service.isCacheValid()).toBeTrue();

      // Advance time beyond cache duration (5 minutes + 1ms)
      mockTime += (5 * 60 * 1000) + 1;

      // Should make new request due to expired cache
      const loadPromise2 = service.loadConfigs();
      const req2 = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req2.flush(mockConfigs);
      await loadPromise2;

      Date.now = originalDateNow;
    });

    it('should use cached data when cache is still valid', async () => {
      // First load
      const loadPromise1 = service.loadConfigs();
      const req1 = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req1.flush(mockConfigs);
      await loadPromise1;

      expect(service.isCacheValid()).toBeTrue();

      // Second load should use cache
      const loadPromise2 = service.loadConfigs();
      await loadPromise2;

      // No new HTTP request should be made
      httpMock.expectNone(DASHBOARD_CONFIGURATION_PATH);
    });
  });

  describe('getConfig', () => {
    beforeEach(async () => {
      const loadPromise = service.loadConfigs();
      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(mockConfigs);
      await loadPromise;
    });

    it('should return config for existing dashboard ID', () => {
      const config = service.getConfig('dashboard-1');
      expect(config).toEqual(mockConfigs['dashboard-1']);
    });

    it('should return undefined for non-existing dashboard ID', () => {
      const config = service.getConfig('non-existing');
      expect(config).toBeUndefined();
    });

    it('should return undefined when no configs are loaded', () => {
      service.clearCache();
      const config = service.getConfig('dashboard-1');
      expect(config).toBeUndefined();
    });
  });

  describe('getLabel', () => {
    beforeEach(async () => {
      const loadPromise = service.loadConfigs();
      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(mockConfigs);
      await loadPromise;
    });

    it('should return label for existing dashboard and key', () => {
      const label = service.getLabel('dashboard-1', 'test.label');
      expect(label).toBe('Test Label');
    });

    it('should return fallback when label key does not exist', () => {
      const label = service.getLabel('dashboard-1', 'missing.label', 'Fallback');
      expect(label).toBe('Fallback');
    });

    it('should return key when no fallback is provided and label does not exist', () => {
      const label = service.getLabel('dashboard-1', 'missing.label');
      expect(label).toBe('missing.label');
    });

    it('should return fallback when dashboard does not exist', () => {
      const label = service.getLabel('non-existing', 'any.label', 'Fallback');
      expect(label).toBe('Fallback');
    });

    it('should return key when dashboard does not exist and no fallback provided', () => {
      const label = service.getLabel('non-existing', 'any.label');
      expect(label).toBe('any.label');
    });
  });

  describe('getLoadingState', () => {
    it('should return false initially', () => {
      expect(service.getLoadingState()).toBeFalse();
    });

    it('should return true during loading', () => {
      service.loadConfigs();
      expect(service.getLoadingState()).toBeTrue();

      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(mockConfigs);
    });
  });

  describe('isCacheValid', () => {
    it('should return false when no data has been loaded', () => {
      expect(service.isCacheValid()).toBeFalse();
    });

    it('should return true when cache is within duration', async () => {
      const loadPromise = service.loadConfigs();
      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(mockConfigs);
      await loadPromise;

      expect(service.isCacheValid()).toBeTrue();
    });

    it('should return false when cache has expired', async () => {
      const originalDateNow = Date.now;
      let mockTime = 1000000;
      spyOn(Date, 'now').and.callFake(() => mockTime);

      const loadPromise = service.loadConfigs();
      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(mockConfigs);
      await loadPromise;

      expect(service.isCacheValid()).toBeTrue();

      // Advance time beyond cache duration
      mockTime += (5 * 60 * 1000) + 1;
      expect(service.isCacheValid()).toBeFalse();

      Date.now = originalDateNow;
    });
  });

  describe('clearCache', () => {
    it('should clear cached data and reset signals', async () => {
      const loadPromise = service.loadConfigs();
      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(mockConfigs);
      await loadPromise;

      expect(service.getConfig('dashboard-1')).toBeDefined();
      expect(service.isCacheValid()).toBeTrue();

      service.clearCache();

      expect(service.getConfig('dashboard-1')).toBeUndefined();
      expect(service.isCacheValid()).toBeFalse();
    });

    it('should force fresh load after cache clear', async () => {
      // Initial load
      const loadPromise1 = service.loadConfigs();
      const req1 = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req1.flush(mockConfigs);
      await loadPromise1;

      service.clearCache();

      // Next load should make new request
      const loadPromise2 = service.loadConfigs();
      const req2 = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req2.flush(mockConfigs);
      await loadPromise2;
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete configuration workflow', async () => {
      // Initial state
      expect(service.getLoadingState()).toBeFalse();
      expect(service.isCacheValid()).toBeFalse();
      expect(service.getConfig('dashboard-1')).toBeUndefined();

      // Load configurations
      const loadPromise = service.loadConfigs();
      expect(service.getLoadingState()).toBeTrue();

      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      expect(req.request.method).toBe('GET');
      req.flush(mockConfigs);

      await loadPromise;

      // Verify final state
      expect(service.getLoadingState()).toBeFalse();
      expect(service.isCacheValid()).toBeTrue();

      // Test config retrieval
      const config = service.getConfig('dashboard-1');
      expect(config).toBeDefined();
      expect(config?.title).toBe('Test Dashboard');
      expect(config?.filters.length).toBe(1);

      // Test label retrieval
      expect(service.getLabel('dashboard-1', 'test.label')).toBe('Test Label');
      expect(service.getLabel('dashboard-1', 'missing.label', 'Default')).toBe('Default');
    });

    it('should handle multiple dashboards and complex filters', async () => {
      const complexConfigs: Record<string, DashboardConfig> = {
        'provider-dashboard': {
          id: 'provider-dashboard',
          title: 'Provider Dashboard',
          module: 'Provider',
          moduleCode: 'prv',
          filters: [
            {
              key: 'businessFlows',
              label: 'Business Flows',
              options: [
                { id: 'create', name: 'Create Provider' },
                { id: 'update', name: 'Update Provider' },
                { id: 'inquire', name: 'Inquire Provider' }
              ],
              defaultValue: 'all',
              searchable: true
            },
            {
              key: 'targetSystems',
              label: 'Target Systems',
              options: [
                { id: 'mem', name: 'Member System' },
                { id: 'prov', name: 'Provider System' }
              ],
              searchable: false
            }
          ],
          labels: {
            'table:col.siTransactionKey': 'SI Transaction Key',
            'table:col.businessFlow': 'Business Flow',
            'table:col.timestamp': 'Create Timestamp'
          }
        }
      };

      const loadPromise = service.loadConfigs();
      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(complexConfigs);
      await loadPromise;

      const config = service.getConfig('provider-dashboard');
      expect(config).toBeDefined();
      expect(config?.filters.length).toEqual(2);
      expect(config?.filters[0].options?.length).toEqual(3);
      expect(config?.labels['table:col.siTransactionKey']).toBe('SI Transaction Key');

      expect(service.getLabel('provider-dashboard', 'table:col.businessFlow')).toBe('Business Flow');
    });

    it('should maintain signal reactivity throughout operations', async () => {
      const loadingStates: boolean[] = [];
      const cacheValidStates: boolean[] = [];

      // Track signal changes
      const trackStates = () => {
        loadingStates.push(service.getLoadingState());
        cacheValidStates.push(service.isCacheValid());
      };

      trackStates(); // Initial state

      const loadPromise = service.loadConfigs();
      trackStates(); // During loading

      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(mockConfigs);
      await loadPromise;

      trackStates(); // After loading

      service.clearCache();
      trackStates(); // After cache clear

      expect(loadingStates).toEqual([false, true, false, false]);
      expect(cacheValidStates).toEqual([false, false, true, false]);
    });

    it('should handle concurrent operations gracefully', async () => {
      const promises = [
        service.loadConfigs(),
        service.loadConfigs(),
        service.loadConfigs()
      ];

      expect(service.getLoadingState()).toBeTrue();

      const req = httpMock.expectOne(DASHBOARD_CONFIGURATION_PATH);
      req.flush(mockConfigs);

      await Promise.all(promises);

      expect(service.getLoadingState()).toBeFalse();
      expect(service.getConfig('dashboard-1')).toBeDefined();

      // Verify only one request was made
      httpMock.expectNone(DASHBOARD_CONFIGURATION_PATH);
    });
  });
});
