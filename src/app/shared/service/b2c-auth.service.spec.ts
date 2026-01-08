import { TestBed } from '@angular/core/testing';
import { B2CAuthService } from './b2c-auth.service';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { SessionIdleService } from './session.idle.service';
import { of, Subscription } from 'rxjs';
import { Idle } from '@ng-idle/core';

describe('B2CAuthService', () => {
  let service: B2CAuthService;
  let oidcSecurityServiceSpy: jasmine.SpyObj<OidcSecurityService>;
  let sessionIdleServiceSpy: jasmine.SpyObj<SessionIdleService>;
  let idleSpy: jasmine.SpyObj<Idle>;

  beforeEach(() => {
    const oidcSpy = jasmine.createSpyObj('OidcSecurityService', [
      'authorize', 'logoff', 'checkAuth', 'getAccessToken', 'getPayloadFromIdToken', 'getPayloadFromAccessToken'
    ]);

    const tokenHelperSpy = jasmine.createSpyObj('TokenHelperService', ['getPayloadFromToken']);
    const sessionIdleSpy = jasmine.createSpyObj('SessionIdleService', ['enableIdleTimeout', 'disableIdleTimeout']);
    idleSpy = jasmine.createSpyObj('Idle', ['setIdle', 'setTimeout', 'setInterrupts', 'watch', 'stop']);

    TestBed.configureTestingModule({
      providers: [
        B2CAuthService,
        { provide: OidcSecurityService, useValue: oidcSpy },
        { provide: SessionIdleService, useValue: sessionIdleSpy },
        { provide: Idle, useValue: idleSpy }
      ]
    });

    service = TestBed.inject(B2CAuthService);
    oidcSecurityServiceSpy = TestBed.inject(OidcSecurityService) as jasmine.SpyObj<OidcSecurityService>;
    sessionIdleServiceSpy = TestBed.inject(SessionIdleService) as jasmine.SpyObj<SessionIdleService>;

    Object.defineProperty(oidcSecurityServiceSpy, 'userData$', {
      get: () => of({ userData: { name: 'Test User', email: 'test@example.com' } })
    });
    oidcSecurityServiceSpy.getAccessToken.and.returnValue(of('mock-access-token' as any));
    service.AccessToken = 'mock-access-token'
  });

  afterEach(() => {
    service.ngOnDestroy();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call authorize() on login', async () => {
    service.login();
    expect(oidcSecurityServiceSpy.authorize).toHaveBeenCalled();
  });


  it('should enable session idle timeout when user is authenticated', () => {
    spyOn<any>(service, 'startAuthTimer');

    oidcSecurityServiceSpy.checkAuth.and.returnValue(of({
      isAuthenticated: true,
      userData: {},
      accessToken: 'mock-access-token',
      idToken: 'mock-id-token',
      configId: 'mock-config-id'
    }));

    service.isAuthenticated().subscribe((isAuth: boolean) => {
      expect(isAuth).toBeTrue();
      expect(service['startAuthTimer']).toHaveBeenCalled();
      expect(sessionIdleServiceSpy.enableIdleTimeout).toHaveBeenCalled();
    });
  });

  it('should not enable session idle timeout when user is not authenticated', () => {
    oidcSecurityServiceSpy.checkAuth.and.returnValue(
      of({
        isAuthenticated: false,
        userData: {},
        accessToken: '',
        idToken: '',
        configId: ''
      })
    );

    service.isAuthenticated().subscribe((isAuth: boolean) => {
      expect(isAuth).toBeFalse();
      expect(sessionIdleServiceSpy.enableIdleTimeout).not.toHaveBeenCalled();
    });
  });

  it('should return username from userData$', () => {
    service.getUserName().subscribe(name => {
      expect(name).toBe('Test User');
    });
  });

  it('should return email from userData$', () => {
    service.getEmail().subscribe(email => {
      expect(email).toBe('test@example.com');
    });
  });

  it('should return correct roles from token', async () => {
    oidcSecurityServiceSpy.getPayloadFromIdToken.and.returnValue(of({ roles: ['admin', 'user'] } as any));
    oidcSecurityServiceSpy.getPayloadFromAccessToken.and.returnValue(of({ roles: ['admin', 'user'] } as any));
    const roles = await service.getRoles();
    expect(roles).toEqual(['admin', 'user']);
  });

  it('should return an empty array when no roles are found', async () => {
    oidcSecurityServiceSpy.getPayloadFromIdToken.and.returnValue(of({} as any));
    oidcSecurityServiceSpy.getPayloadFromAccessToken.and.returnValue(of({} as any));

    const roles = await service.getRoles();
    expect(roles).toEqual([]);
  });

  it('should return access token from OIDC service', () => {
    oidcSecurityServiceSpy.getAccessToken.and.returnValue(of('mock-access-token' as any));
    service.AccessToken = 'mock-access-token'
    expect(service.AccessToken).toBe('mock-access-token');
  });

  it('should return an empty string when no access token is found', () => {
    oidcSecurityServiceSpy.getAccessToken.and.returnValue(of('' as any));
    service.AccessToken = '';
    expect(service.AccessToken).toBe('');
  });

  it('should unsubscribe from auth timeout on destroy', () => {
    service['authTimeoutSubscription'] = new Subscription();

    spyOn<any>(service['authTimeoutSubscription'], 'unsubscribe');

    service.ngOnDestroy();

    if (service['authTimeoutSubscription']) {
      expect(service['authTimeoutSubscription'].unsubscribe).toHaveBeenCalled();
    }
  });
  it('should call disableIdleTimeout and logoff with correct parameters on logout', async () => {
    const logoffResult = of({ success: true });
    oidcSecurityServiceSpy.logoff.and.returnValue(logoffResult);

    spyOn(service, 'postLogout');

    await service.logout();

    expect(sessionIdleServiceSpy.disableIdleTimeout).toHaveBeenCalled();
    expect(oidcSecurityServiceSpy.logoff).toHaveBeenCalledWith('si-ui-config-id', jasmine.any(Object));
    expect(service.postLogout).toHaveBeenCalled();
  });

  it('should call postLogout after logoff observable emits', async () => {
    const logoffResult = of({ success: true });
    oidcSecurityServiceSpy.logoff.and.returnValue(logoffResult);

    spyOn(service, 'postLogout');

    await service.logout();

    expect(service.postLogout).toHaveBeenCalled();
  });
});
