import {
  Component,
  OnDestroy,
  AfterViewInit,
  computed,
  signal,
  viewChild,
  ElementRef,
  inject,
  ChangeDetectorRef,
  input,
} from '@angular/core';
import { DashboardService } from '@shared/service/dashboard.service';
import { interval, Subscription } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { Announcement, Navigation } from '@models/notifications.model';
import { toSignal } from '@angular/core/rxjs-interop';
import { environment } from '@environments/environment.prod';
import { PopoverModule } from 'ngx-bootstrap/popover';

@Component({
    selector: 'app-user-announcements',
    templateUrl: './user-announcements.component.html',
    styleUrls: ['./user-announcements.component.scss'],
    imports: [PopoverModule]
})
export class UserAnnouncementsComponent implements OnDestroy, AfterViewInit {
  readonly current = signal(0);
  intervalTime = Number(environment.envNotificationAutoScrollInterval);
  Navigation = Navigation;
  private timerSubscription!: Subscription;
  stopInterval = false;
  announcements = input<Announcement[]>([]);
  private readonly alertBodyElement = viewChild<ElementRef<HTMLElement>>('alertBody');
  private readonly changeRef = inject(ChangeDetectorRef)

  readonly isTextTruncated = signal(false);

  readonly currentAnnouncement = computed(() => {
    const announcements = this.announcements();
    const currentIndex = this.current();
    return announcements[currentIndex];
  });

  ngAfterViewInit(): void {
    this.setUpAutoScroll();
  }

  navigateAnnouncement(step: Navigation) {
    const announcements = this.announcements();
    if (announcements.length === 0) return;

    let newCurrent = this.current();

    if (step === Navigation.next) {
      newCurrent = (newCurrent + 1) % announcements.length;
    } else {
      newCurrent = newCurrent === 0 ? announcements.length - 1 : newCurrent - 1;
    }
    this.current.set(newCurrent);
    this.changeRef.detectChanges();
    this.checkTextTruncation();
  }

  setUpAutoScroll() {
    const source = interval(this.intervalTime * 1000);
    this.timerSubscription = source.pipe(takeWhile(() => !this.stopInterval)).subscribe(() => {
      this.navigateAnnouncement(Navigation.next);
    });
  }

  onMouseOver() {
    this.stopInterval = true;
  }

  onMouseOut() {
    this.stopInterval = false;
    this.resetTimer();
  }

  private resetTimer() {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
    this.setUpAutoScroll();
  }

  private checkTextTruncation(): void {
    const element = this.alertBodyElement()?.nativeElement;
    if (element) {
      const isTruncated = element.scrollHeight > element.clientHeight;
      this.isTextTruncated.set(isTruncated);
    }
  }

  ngOnDestroy(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }
}
