import { TestBed } from '@angular/core/testing';
import { DashboardLabelPipe } from './dashboard-label.pipe';
import { DashboardConfigurationService } from '@services/application-metrics/dashboard-configuration.service';

describe('DashboardLabelPipe', () => {
  let pipe: DashboardLabelPipe;
  let mockConfigService: jasmine.SpyObj<DashboardConfigurationService>;

  beforeEach(() => {
    const configServiceSpy = jasmine.createSpyObj('DashboardConfigurationService', ['getLabel']);

    TestBed.configureTestingModule({
      providers: [
        DashboardLabelPipe,
        { provide: DashboardConfigurationService, useValue: configServiceSpy }
      ]
    });

    pipe = TestBed.inject(DashboardLabelPipe);
    mockConfigService = TestBed.inject(DashboardConfigurationService) as jasmine.SpyObj<DashboardConfigurationService>;
  });

  it('should create', () => {
    expect(pipe).toBeTruthy();
  });

  describe('transform', () => {
    it('should return label from config service when found', () => {
      // Arrange
      const key = 'title';
      const dashboardId = 'dashboard-1';
      const expectedLabel = 'Dashboard Title';
      mockConfigService.getLabel.and.returnValue(expectedLabel);

      // Act
      const result = pipe.transform(key, dashboardId);

      // Assert
      expect(result).toBe(expectedLabel);
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, undefined);
    });

    it('should return label with fallback when provided', () => {
      // Arrange
      const key = 'subtitle';
      const dashboardId = 'dashboard-2';
      const fallback = 'Default Subtitle';
      const expectedLabel = 'Custom Subtitle';
      mockConfigService.getLabel.and.returnValue(expectedLabel);

      // Act
      const result = pipe.transform(key, dashboardId, fallback);

      // Assert
      expect(result).toBe(expectedLabel);
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, fallback);
    });

    it('should return fallback when label is not found and fallback is provided', () => {
      // Arrange
      const key = 'nonexistent';
      const dashboardId = 'dashboard-3';
      const fallback = 'Fallback Text';
      mockConfigService.getLabel.and.returnValue(fallback);

      // Act
      const result = pipe.transform(key, dashboardId, fallback);

      // Assert
      expect(result).toBe(fallback);
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, fallback);
    });

    it('should handle empty string key', () => {
      // Arrange
      const key = '';
      const dashboardId = 'dashboard-4';
      const expectedLabel = '';
      mockConfigService.getLabel.and.returnValue(expectedLabel);

      // Act
      const result = pipe.transform(key, dashboardId);

      // Assert
      expect(result).toBe(expectedLabel);
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, undefined);
    });

    it('should handle empty string dashboardId', () => {
      // Arrange
      const key = 'title';
      const dashboardId = '';
      const expectedLabel = '';
      mockConfigService.getLabel.and.returnValue(expectedLabel);

      // Act
      const result = pipe.transform(key, dashboardId);

      // Assert
      expect(result).toBe(expectedLabel);
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, undefined);
    });

    it('should handle null/undefined values gracefully', () => {
      // Arrange
      const key = null as any;
      const dashboardId = undefined as any;
      const fallback = 'Safety Fallback';
      mockConfigService.getLabel.and.returnValue(fallback);

      // Act
      const result = pipe.transform(key, dashboardId, fallback);

      // Assert
      expect(result).toBe(fallback);
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, fallback);
    });

    it('should handle service returning empty string', () => {
      // Arrange
      const key = 'missing-label';
      const dashboardId = 'dashboard-5';
      mockConfigService.getLabel.and.returnValue('');

      // Act
      const result = pipe.transform(key, dashboardId);

      // Assert
      expect(result).toBe('');
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, undefined);
    });

    it('should handle service returning null/undefined', () => {
      // Arrange
      const key = 'null-label';
      const dashboardId = 'dashboard-6';
      const fallback = 'Backup Label';
      mockConfigService.getLabel.and.returnValue(null as any);

      // Act
      const result = pipe.transform(key, dashboardId, fallback);

      // Assert
      expect(result).toBeNull();
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, fallback);
    });

    it('should pass through special characters in key and dashboardId', () => {
      // Arrange
      const key = 'special-key_with@symbols';
      const dashboardId = 'dashboard-with-special_chars@123';
      const expectedLabel = 'Special Label';
      mockConfigService.getLabel.and.returnValue(expectedLabel);

      // Act
      const result = pipe.transform(key, dashboardId);

      // Assert
      expect(result).toBe(expectedLabel);
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, undefined);
    });

    it('should handle very long strings', () => {
      // Arrange
      const key = 'a'.repeat(1000);
      const dashboardId = 'b'.repeat(1000);
      const fallback = 'c'.repeat(1000);
      const expectedLabel = 'Long String Label';
      mockConfigService.getLabel.and.returnValue(expectedLabel);

      // Act
      const result = pipe.transform(key, dashboardId, fallback);

      // Assert
      expect(result).toBe(expectedLabel);
      expect(mockConfigService.getLabel).toHaveBeenCalledWith(dashboardId, key, fallback);
    });
  });
});
