import { ComponentFixture, fakeAsync, flushMicrotasks, TestBed, tick } from '@angular/core/testing';
import { UserAnnouncementsComponent } from './user-announcements.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { DashboardService } from '@shared/service/dashboard.service';
import { Announcement, Navigation } from '@models/notifications.model';
import { of } from 'rxjs';

const mockAnnouncement : Announcement[] = [
  {
    "Title": "Test Title 1",
    "Body": "Test Message 1",
  },
  {
    "Title": "Test Title 2",
    "Body": "Test Message 2",
  },
  {
    "Title": "Test Title 3",
    "Body": "Test Message 3",
  },
  {
    "Title": "Test Title 4",
    "Body": "Test Message 4",
  },
];

describe('UserAnnouncementsComponent', () => {
  let component: UserAnnouncementsComponent;
  let fixture: ComponentFixture<UserAnnouncementsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UserAnnouncementsComponent],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(UserAnnouncementsComponent);
    fixture.componentRef.setInput('announcements', mockAnnouncement)
    component = fixture.componentInstance;
    fixture.detectChanges(); // This will trigger the toSignal initialization
  });

  afterEach(() => {
    component.stopInterval = true; // Ensure the timer stops
    component.ngOnDestroy(); // Clean up the subscription
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize current index to 0', () => {
    expect(component.current()).toBe(0);
  });

  it('should navigate to the next announcement', () => {
    component.navigateAnnouncement(Navigation.next);
    expect(component.current()).toBe(1);
  });

  it('should navigate to the previous announcement', () => {
    component.navigateAnnouncement(Navigation.next);
    component.navigateAnnouncement(Navigation.prev);
    expect(component.current()).toBe(0);
  });

  it('should wrap around to the first announcement when navigating next from the last', () => {
    component.current.set(component.announcements().length - 1);
    component.navigateAnnouncement(Navigation.next);
    expect(component.current()).toBe(0);
  });

  it('should wrap around to the last announcement when navigating previous from the first', () => {
    component.navigateAnnouncement(Navigation.prev);
    expect(component.current()).toBe(component.announcements().length - 1);
  });

  it('should stop auto-scroll on mouse over', () => {
    component.onMouseOver();
    expect(component.stopInterval).toBeTrue();
  });

  it('should restart auto-scroll on mouse out', () => {
    component.setUpAutoScroll();
    component.onMouseOver();
    component.onMouseOut();
    expect(component.stopInterval).toBeFalse();
  });

  it('should unsubscribe from timer subscription on destroy', () => {
    component.setUpAutoScroll();
    const unsubscribeSpy = spyOn(component['timerSubscription'], 'unsubscribe').and.callThrough();
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should navigate to the next announcement automatically after interval', fakeAsync(() => {
    component.setUpAutoScroll();
    tick(component.intervalTime * 1000); // Fast-forward by the interval time
    expect(component.current()).toBe(1); // After 1 interval, should be at index 1

    tick(component.intervalTime * 1000); // Fast-forward again
    expect(component.current()).toBe(2); // Now at index 2

    component.ngOnDestroy(); // Ensure cleanup after test
  }));

  it('should not change current index when auto-scroll is stopped', fakeAsync(() => {
    component.setUpAutoScroll();
    tick(component.intervalTime * 1000); // Move to index 1
    flushMicrotasks();
    component.onMouseOver(); // Stop scroll
    tick(component.intervalTime * 1000);
    flushMicrotasks();
    expect(component.current()).toBe(1); // Should still be at index 1
  }));

  // New tests for newly added functionality
  describe('Signal-based announcements', () => {
    it('should update announcements signal when input has new data', () => {
      const newMockData = [
        {
          "Title": "New Title",
          "Body": "New Message",
          "announcementDate": "2025-10-15"
        }
      ];


      const newFixture = TestBed.createComponent(UserAnnouncementsComponent);
      newFixture.componentRef.setInput('announcements', newMockData);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();

      expect(newComponent.announcements()).toEqual(newMockData);
    });
  });

  describe('Computed currentAnnouncement signal', () => {
    it('should compute current announcement correctly', () => {
      expect(component.currentAnnouncement()).toEqual(mockAnnouncement[0]);
    });

    it('should update current announcement when current index changes', () => {
      component.current.set(1);
      expect(component.currentAnnouncement()).toEqual(mockAnnouncement[1]);

      component.current.set(2);
      expect(component.currentAnnouncement()).toEqual(mockAnnouncement[2]);
    });

    it('should handle empty announcements array', () => {

      const newFixture = TestBed.createComponent(UserAnnouncementsComponent);
      newFixture.componentRef.setInput('announcements', []);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();

      expect(newComponent.currentAnnouncement()).toBeUndefined();
    });
  });

  describe('Text truncation detection', () => {
    it('should initialize isTextTruncated signal to false', () => {
      expect(component.isTextTruncated()).toBe(false);
    });



    it('should call checkTextTruncation after navigation', () => {
      spyOn(component as any, 'checkTextTruncation');
      component.navigateAnnouncement(Navigation.next);
      expect((component as any).checkTextTruncation).toHaveBeenCalled();
    });
  });

  describe('Navigation with empty announcements', () => {
    it('should not navigate when announcements array is empty', () => {
      const newFixture = TestBed.createComponent(UserAnnouncementsComponent);
      newFixture.componentRef.setInput('announcements', []);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();

      const initialCurrent = newComponent.current();
      newComponent.navigateAnnouncement(Navigation.next);
      expect(newComponent.current()).toBe(initialCurrent);
    });

    it('should not call checkTextTruncation when announcements array is empty', () => {
      const newFixture = TestBed.createComponent(UserAnnouncementsComponent);
      newFixture.componentRef.setInput('announcements', []);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();

      spyOn(newComponent as any, 'checkTextTruncation');
      newComponent.navigateAnnouncement(Navigation.next);
      expect((newComponent as any).checkTextTruncation).not.toHaveBeenCalled();
    });
  });

  describe('Change detection integration', () => {
    it('should trigger change detection after navigation', () => {
      const changeRef = (component as any).changeRef;
      spyOn(changeRef, 'detectChanges');

      component.navigateAnnouncement(Navigation.next);
      expect(changeRef.detectChanges).toHaveBeenCalled();
    });
  });

  describe('Timer reset functionality', () => {
    it('should reset timer on mouse out', () => {
      spyOn(component as any, 'resetTimer');
      component.onMouseOut();
      expect((component as any).resetTimer).toHaveBeenCalled();
    });

    it('should unsubscribe existing timer when resetting', () => {
      component.setUpAutoScroll();
      const unsubscribeSpy = spyOn(component['timerSubscription'], 'unsubscribe');
      (component as any).resetTimer();
      expect(unsubscribeSpy).toHaveBeenCalled();
    });

    it('should set up new auto scroll after reset', () => {
      component.setUpAutoScroll();
      spyOn(component, 'setUpAutoScroll').and.callThrough();
      (component as any).resetTimer();
      expect(component.setUpAutoScroll).toHaveBeenCalled();
    });
  });

  describe('Environment configuration', () => {
    it('should use intervalTime from environment configuration', () => {
      expect(component.intervalTime).toBeGreaterThan(0);
      expect(typeof component.intervalTime).toBe('number');
    });
  });
});
