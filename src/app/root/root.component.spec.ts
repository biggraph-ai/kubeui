import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RootComponent } from './root.component';
import { OktaAuth } from '@okta/okta-auth-js';
import { OKTA_AUTH } from '@okta/okta-angular';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';
import { NO_ERRORS_SCHEMA } from '@angular/core';

class MockOktaAuth {
  isAuthenticated() {
    return Promise.resolve(false);
  }
}

describe('RootComponent', () => {
  let component: RootComponent;
  let fixture: ComponentFixture<RootComponent>;
  let oktaAuthService: OktaAuth;

  const mockAuthService = {
    login: jasmine.createSpy('login'),
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [RootComponent]
})
    .compileComponents();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [RootComponent],
    providers: [
        { provide: OKTA_AUTH, useClass: MockOktaAuth },
        { provide: AUTH_SERVICE, useValue: mockAuthService },
    ],
    schemas: [NO_ERRORS_SCHEMA]
}).compileComponents();

    fixture = TestBed.createComponent(RootComponent);
    component = fixture.componentInstance;
    oktaAuthService = TestBed.inject(OKTA_AUTH);
  });

  it('should have initial values', () => {
    expect(component.isHamburgerEnabled).toBeFalse();
    expect(component.isNavClosedClicked).toBeFalse();
    expect(component.isMouseEnteredClicked).toBeFalse();
  });

  it('should toggle isHamburgerEnabled when menuSlide is called', () => {
    // Initially isHamburgerEnabled is false
    expect(component.isHamburgerEnabled).toBeFalse();

    // Call the menuSlide method
    component.menuSlide();

    // isHamburgerEnabled should be true after calling menuSlide
    expect(component.isHamburgerEnabled).toBeTrue();

    // Call the menuSlide method again
    component.menuSlide();

    // isHamburgerEnabled should be false again after calling menuSlide
    expect(component.isHamburgerEnabled).toBeFalse();
  });

  it('should toggle isNavClosedClicked when navSlide is called', () => {
    // Initially isNavClosedClicked is false
    expect(component.isNavClosedClicked).toBeFalse();

    // Call the navSlide method
    component.navSlide();

    // isNavClosedClicked should be true after calling navSlide
    expect(component.isNavClosedClicked).toBeTrue();

    // Call the navSlide method again
    component.navSlide();

    // isNavClosedClicked should be false again after calling navSlide
    expect(component.isNavClosedClicked).toBeFalse();
  });

  it('should toggle isMouseEnteredClicked when mouseSlide is called', () => {
    // Initially isMouseEnteredClicked is false
    expect(component.isMouseEnteredClicked).toBeFalse();

    // Call the mouseSlide method
    component.mouseSlide();

    // isMouseEnteredClicked should be true after calling mouseSlide
    expect(component.isMouseEnteredClicked).toBeTrue();

    // Call the mouseSlide method again
    component.mouseSlide();

    // isMouseEnteredClicked should be false again after calling mouseSlide
    expect(component.isMouseEnteredClicked).toBeFalse();
  });

});
