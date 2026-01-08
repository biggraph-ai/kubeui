import { TestBed } from '@angular/core/testing';

import { LoaderService } from './loader.service';

describe('LoaderService', () => {
  let service: LoaderService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoaderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initially have loading state as false', (done) => {
    service.loading$.subscribe((loading) => {
      expect(loading).toBe(false);  // The initial state should be false
      done();
    });
  });

  it('should set loading state to true when show() is called', (done) => {
    service.loading$.subscribe((loading) => {
      if (loading) {
        expect(loading).toBe(true);  // After calling show(), it should be true
        done();
      }
    });

    service.show();  // Call the show method to change the state to true
  });

  it('should set loading state to false when hide() is called', (done) => {
    service.loading$.subscribe((loading) => {
      if (!loading) {
        expect(loading).toBe(false);  // After calling hide(), it should be false
        done();
      }
    });

    service.hide();  // Call the hide method to change the state to false
  });

});
