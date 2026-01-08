import { TestBed } from '@angular/core/testing';
import { OktaAuthService } from './okta-auth.service';
import { OKTA_AUTH } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';
import { of } from 'rxjs';
import { SessionIdleService } from './session.idle.service';

describe('OktaAuthService', () => {
  let service: OktaAuthService;
  let oktaAuthSpy: jasmine.SpyObj<OktaAuth>;
  let sessionIdleServiceSpy: jasmine.SpyObj<SessionIdleService>;

  beforeEach(() => {
    oktaAuthSpy = jasmine.createSpyObj('OktaAuth', [
      'isAuthenticated',
      'signInWithRedirect',
      'signOut',
      'getUser',
      'getAccessToken'
    ]);

    sessionIdleServiceSpy = jasmine.createSpyObj('SessionIdleService', ['enableIdleTimeout', 'disableIdleTimeout']);

    oktaAuthSpy.token = {
      decode: jasmine.createSpy().and.returnValue({ payload: { roles: ['admin', 'user'] } })
    } as any;

    TestBed.configureTestingModule({
      providers: [
        OktaAuthService,
        { provide: OKTA_AUTH, useValue: oktaAuthSpy },
        { provide: SessionIdleService, useValue: sessionIdleServiceSpy }
      ]
    });

    service = TestBed.inject(OktaAuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call signInWithRedirect() on login', async () => {
    await service.login();
    expect(oktaAuthSpy.signInWithRedirect).toHaveBeenCalledWith({ originalUri: '/', loginHint: undefined });
  });

  it('should call signOut() on logout and disable session idle timeout', async () => {
    spyOn(service, 'setIsAuthenticated');
    await service.logout();
    expect(oktaAuthSpy.signOut).toHaveBeenCalled();
    expect(sessionIdleServiceSpy.disableIdleTimeout).toHaveBeenCalled();
    expect(service.setIsAuthenticated).toHaveBeenCalledWith(false);
  });

  it('should check authentication status and enable session timeout if authenticated', async () => {
    spyOn(service, 'setIsAuthenticated');
    oktaAuthSpy.isAuthenticated.and.returnValue(Promise.resolve(true));

    service.isAuthenticated().subscribe((isAuth) => {
      expect(isAuth).toBeTrue();
      expect(service.setIsAuthenticated).toHaveBeenCalledWith(true);
      expect(sessionIdleServiceSpy.enableIdleTimeout).toHaveBeenCalled();
    });
  });

  it('should return user email from Okta getUser()', async () => {
    const mockUser = { sub: '1234', email: 'test@example.com' };
    oktaAuthSpy.getUser.and.returnValue(Promise.resolve(mockUser));

    service.getEmail().subscribe((email) => {
      expect(email).toBe('test@example.com');
    });
  });

  it('should return an empty string when username is not found in localStorage', () => {
    spyOn(service, 'updateUsername');
    spyOn(localStorage, 'getItem').and.returnValue(null);

    service.getUserName().subscribe((username) => {
      expect(username).toBe('');
      expect(service.updateUsername).toHaveBeenCalledWith('');
    });
  });

  it('should return username from localStorage if present', () => {
    spyOn(localStorage, 'getItem').and.returnValue(JSON.stringify({ idToken: { claims: { name: 'Test User' } } }));
    spyOn(service, 'updateUsername');

    service.getUserName().subscribe((username) => {
      expect(username).toBe('Test User');
      expect(service.updateUsername).toHaveBeenCalledWith('Test User');
    });
  });

  it('should return an empty array when no roles are found', async () => {
    (oktaAuthSpy.token.decode as jasmine.Spy).and.returnValue({ payload: { roles: [] } });
    oktaAuthSpy.getAccessToken.and.returnValue('mockAccessToken');

    const roles = await service.getRoles();
    expect(roles).toEqual([]);
  });

  it('should return roles from decoded token if present', async () => {
    (oktaAuthSpy.token.decode as jasmine.Spy).and.returnValue({ payload: { roles: ['admin', 'user'] } });
    oktaAuthSpy.getAccessToken.and.returnValue('mockAccessToken');

    const roles = await service.getRoles();
    expect(roles).toEqual(['admin', 'user']);
  });

  it('should return AccessToken from localStorage', () => {
    spyOn(localStorage, 'getItem').and.returnValue(JSON.stringify({ accessToken: { accessToken: 'mockAccessToken' } }));
    expect(service.AccessToken).toBe('mockAccessToken');
  });

  it('should return an empty string if AccessToken is not found', () => {
    spyOn(localStorage, 'getItem').and.returnValue(null);
    expect(service.AccessToken).toBe('');
  });

  it('should enable session idle timeout when user is authenticated', () => {
    spyOn(service, 'setIsAuthenticated');
    oktaAuthSpy.isAuthenticated.and.returnValue(Promise.resolve(true));

    service.isAuthenticated().subscribe(() => {
    expect(sessionIdleServiceSpy.enableIdleTimeout).toHaveBeenCalled();
    });
  });

  it('should disable session idle timeout on logout', async () => {
    await service.logout();
    expect(sessionIdleServiceSpy.disableIdleTimeout).toHaveBeenCalled();
  });

});
