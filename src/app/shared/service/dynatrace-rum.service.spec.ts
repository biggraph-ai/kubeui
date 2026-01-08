import { TestBed } from '@angular/core/testing';
import { DynatraceRumService } from './dynatrace-rum.service';
import { AuthService } from './auth.service';
import { AUTH_SERVICE } from './auth-service.token';
import { of, throwError } from 'rxjs';

describe('DtrumService', () => {
  let service: DynatraceRumService;
  let mockAuthService: jasmine.SpyObj<AuthService>;

  const mockDtrum = {
    identifyUser: jasmine.createSpy('identifyUser')
  };

  beforeEach(() => {
    mockAuthService = jasmine.createSpyObj<AuthService>('AuthService', ['getEmail']);

    TestBed.configureTestingModule({
      providers: [
        DynatraceRumService,
        { provide: AUTH_SERVICE, useValue: mockAuthService }
      ]
    });

    service = TestBed.inject(DynatraceRumService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('identifyUser', () => {
    beforeEach(() => {
      (window as any).dtrum = mockDtrum;
      mockDtrum.identifyUser.calls.reset();
    });

    afterEach(() => {
      delete (window as any).dtrum;
    });

    it('should call identifyUser with email when dtrum is defined and getEmail succeeds', () => {
      const testEmail = 'test@example.com';
      mockAuthService.getEmail.and.returnValue(of(testEmail));

      service.identifyUser();

      expect(mockAuthService.getEmail).toHaveBeenCalled();
      expect(mockDtrum.identifyUser).toHaveBeenCalledWith(testEmail);
    });

    it('should log error and not call identifyUser when getEmail fails', () => {
      const consoleSpy = spyOn(console, 'error');
      const error = new Error('Email fetch failed');
      // Changed from throwError(() => error) to throwError(error)
      mockAuthService.getEmail.and.returnValue(throwError(error));

      service.identifyUser();

      expect(mockAuthService.getEmail).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Error fetching user email for Dynatrace:', error);
      expect(mockDtrum.identifyUser).not.toHaveBeenCalled();
    });

    it('should do nothing when dtrum is undefined', () => {
      delete (window as any).dtrum;
      mockAuthService.getEmail.and.returnValue(of('test@example.com'));

      service.identifyUser();

      expect(mockAuthService.getEmail).not.toHaveBeenCalled();
      expect(mockDtrum.identifyUser).not.toHaveBeenCalled();
    });
  });

  describe('destroy', () => {
    it('should unsubscribe from emailSubscription when it exists', () => {
      const mockSubscription = jasmine.createSpyObj('Subscription', ['unsubscribe']);
      (service as any).emailSubscription = mockSubscription;

      service.destroy();

      expect(mockSubscription.unsubscribe).toHaveBeenCalled();
    });

    it('should do nothing when emailSubscription is undefined', () => {
      (service as any).emailSubscription = undefined;

      expect(() => service.destroy()).not.toThrow();
    });
  });
});
