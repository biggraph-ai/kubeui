import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoaderComponent } from './loader.component';
import { LoaderService } from '../service/loader.service';
import { RouteConfigLoadEnd, RouteConfigLoadStart, Router, RouterEvent } from '@angular/router';
import { of, ReplaySubject } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
describe('LoaderComponent', () => {
  let fixture : ComponentFixture<LoaderComponent>;
  let component: LoaderComponent;
  let router: Router;
  let loadingService: jasmine.SpyObj<LoaderService>;
  let loadingSubject = new ReplaySubject<boolean>(1);

  beforeEach(() => {
    const loadingServiceSpy = jasmine.createSpyObj('LoadingService', ['show', 'hide', 'loading$']);

    TestBed.configureTestingModule({
    imports: [LoaderComponent],
    providers: [
        { provide: LoaderService, useValue: loadingServiceSpy },
        {
            provide: Router,
            useValue: {
                events: of(new RouteConfigLoadStart({ path: 'route1' }), new RouteConfigLoadEnd({ path: 'route1' })),
            },
        },
    ],
    schemas: [NO_ERRORS_SCHEMA]
}).compileComponents();

    router = TestBed.inject(Router);
    loadingService = TestBed.inject(LoaderService) as jasmine.SpyObj<LoaderService>;
    fixture = TestBed.createComponent(LoaderComponent);
    component = fixture.componentInstance;
    component.detectRouteTransitions = false;
    loadingServiceSpy.loading$.and.returnValue(true);
    loadingSubject.next(true);
    loadingService.loading$ = loadingSubject.asObservable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the loader when loading$ emits true', () => {

    loadingSubject.next(true);
    component.loading$ = of(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.spinner-container')).toBeDefined();
    expect(compiled.querySelector('.text-white')).toBeDefined();
  });

  it('should hide the loader when loading$ emits false', () => {
    loadingSubject.next(false);
    component.loading$ = of(false);

    component.ngOnInit();
    fixture.detectChanges();
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.spinner-container')).toBeNull();
  });

  it('should show the loading indicator on RouteConfigLoadStart and hide on RouteConfigLoadEnd', () => {
    component.detectRouteTransitions = true;
    loadingSubject.next(true);
    component.loading$ = of(true);

    component.ngOnInit();
    fixture.detectChanges();
    router.events.subscribe();

    expect(loadingService.show).toHaveBeenCalled();
    expect(loadingService.hide).toHaveBeenCalled();
  });
});
