import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { OKTA_AUTH, OktaAuthStateService } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';
import { LoginComponent } from './login.component';
import { Observable, of } from 'rxjs';
import { BreakpointObserver } from '@angular/cdk/layout';
import { environment } from 'src/environments/environment.prod';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { SharedModule } from '@shared/shared.module';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let authStateServiceSpy: jasmine.SpyObj<OktaAuthStateService>;
  let oktaAuthSpy: jasmine.SpyObj<OktaAuth>;
  let fixture: ComponentFixture<LoginComponent>;
  let breakpointObserver: BreakpointObserver;
  let isMobileScreen$: Observable<boolean>;
  let defaultLogoUrl = 'assets/images/Gainwell_Logo.svg';
  const mockAuthService = {
    login: jasmine.createSpy('login'),
  };
  beforeEach(() => {
    const authStateServiceSpyObj = jasmine.createSpyObj(
      'OktaAuthStateService',
      ['authState$']
    );
    oktaAuthSpy = jasmine.createSpyObj('OktaAuth', [
      'signInWithRedirect',
      'isAuthenticated'
    ]);

    TestBed.configureTestingModule({
    imports: [RouterTestingModule, LoginComponent],
    providers: [
        { provide: OktaAuthStateService, useValue: authStateServiceSpyObj },
        { provide: OKTA_AUTH, useValue: oktaAuthSpy },
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        {
            provide: BreakpointObserver,
            useValue: jasmine.createSpyObj('BreakpointObserver', ['observe']),
        },
    ],
    schemas: [NO_ERRORS_SCHEMA]
});

    authStateServiceSpy = TestBed.inject(
      OktaAuthStateService
    ) as jasmine.SpyObj<OktaAuthStateService>;
    oktaAuthSpy = TestBed.inject(OKTA_AUTH) as jasmine.SpyObj<OktaAuth>;
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    breakpointObserver = TestBed.inject(BreakpointObserver);
    isMobileScreen$ = component.isMobileScreen$;
  });

  it('should call oktaAuth.signInWithRedirect on loginCall', async () => {

    mockAuthService.login.and.callFake((id: string) => {
      oktaAuthSpy.signInWithRedirect({ originalUri: '/', loginHint: id });
    });

    await component.loginCall('test-id');

    expect(oktaAuthSpy.signInWithRedirect).toHaveBeenCalledWith({
      originalUri: '/',
      loginHint: 'test-id',
    });
  });

  it('should set isMobile to true for mobile breakpoints', () => {
    (breakpointObserver.observe as jasmine.Spy).and.returnValue(
      of({ matches: true })
    );

    component.setUpBreakpointObserver();
    fixture.detectChanges();
    expect(component.isMobile).toBeTrue();
  });

  it('should set isMobile to false for non-mobile breakpoints', () => {
    (breakpointObserver.observe as jasmine.Spy).and.returnValue(
      of({ matches: false })
    );
    component.setUpBreakpointObserver();
    fixture.detectChanges();

    expect(component.isMobile).toBeFalse();
  });

  function setupObserver() {
    (breakpointObserver.observe as jasmine.Spy).and.returnValue(
      of({ matches: false })
    );
    component.setUpBreakpointObserver();
  }
  it('should set default image if imageUrl is empty', () => {
    setupObserver();
    environment.envLogoUrl = '';
    environment.envLogoSize = 'medium';

    component.initLogo();

    fixture.detectChanges();
    const ele = fixture.debugElement.nativeElement.querySelector('.logo-image');
    expect(component.logoUrl).toContain(defaultLogoUrl);
    expect(ele['src']).toContain(defaultLogoUrl);
    expect(ele).toHaveClass('logo-md');
  });

  it('should set default image if imageUrl is whitespace ', () => {
    setupObserver();
    environment.envLogoUrl = '  ';
    environment.envLogoSize = 'medium';
    component.initLogo();
    component.handleLogoError();
    fixture.detectChanges();
    const ele = fixture.debugElement.nativeElement.querySelector('.logo-image');
    expect(component.logoUrl).toContain(defaultLogoUrl);
    expect(ele['src']).toContain(defaultLogoUrl);
    expect(ele).toHaveClass('logo-md');
  });

  it('should set specified logo url and image size to small', () => {
    setupObserver();
    environment.envLogoUrl = 'assets/images/delaware.png';
    environment.envLogoSize = 'small';
    component.initLogo();
    fixture.detectChanges();
    const ele = fixture.debugElement.nativeElement.querySelector('.logo-image');
    expect(component.logoUrl).toContain('assets/images/delaware.png');
    expect(ele['src']).toContain('assets/images/delaware.png');
    expect(ele).toHaveClass('logo-sm');
  });

  it('should set specified logo url and image size to large', () => {
    setupObserver();
    environment.envLogoUrl = 'assets/images/delaware.png';
    environment.envLogoSize = 'large';
    component.initLogo();
    fixture.detectChanges();
    const ele = fixture.debugElement.nativeElement.querySelector('.logo-image');
    expect(component.logoUrl).toContain('assets/images/delaware.png');
    expect(ele['src']).toContain('assets/images/delaware.png');
    expect(ele).toHaveClass('logo-lg');
  });

  it('should set specified logo url and default size to medium', () => {
    setupObserver();
    environment.envLogoSize = ' ';
    environment.envLogoUrl = 'assets/images/Gainwell.svg';
    environment.envLogoSize = 'medium';
    component.initLogo();
    fixture.detectChanges();
    const ele = fixture.debugElement.nativeElement.querySelector('.logo-image');
    expect(component.logoUrl).toContain('assets/images/Gainwell.svg');
    expect(ele['src']).toContain('assets/images/Gainwell.svg');
    expect(ele).toHaveClass('logo-md');
  });

  it('should initialize logo and set up breakpoint observer on init', async () => {
    oktaAuthSpy.isAuthenticated.and.returnValue(Promise.resolve(true));
    spyOn(component, 'setUpBreakpointObserver');
    component.skipSILoginRedirection = false;

    await component.ngOnInit();

    expect(component.isAuthenticated$).toBeFalse();
    expect(component.logoUrl).toBe(environment.envLogoUrl.trim() || 'assets/images/Gainwell_Logo.svg');
    expect(component.logoSize).toBe(environment.envLogoSize.trim() || 'medium');
    expect(component.setUpBreakpointObserver).toHaveBeenCalled();
  });

  it('should call loginCall if skipSILoginRedirection is true', async () => {
    oktaAuthSpy.isAuthenticated.and.returnValue(Promise.resolve(true));
    spyOn(component, 'setUpBreakpointObserver');
    spyOn(component, 'loginCall');
    component.skipSILoginRedirection = true;

    await component.ngOnInit();

    expect(component.loginCall).toHaveBeenCalledWith('');
  });
});
