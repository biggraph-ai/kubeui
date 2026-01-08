import {
  AfterContentChecked,
  AfterViewChecked,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  Input,
  OnInit,
  TemplateRef,
} from '@angular/core';
import {
  Router,
  RouteConfigLoadStart,
  RouteConfigLoadEnd,
} from '@angular/router';
import { Observable, of } from 'rxjs';
import { LoaderService } from '../service/loader.service';
import { tap } from 'rxjs/operators';
import { NgTemplateOutlet, AsyncPipe } from '@angular/common';

@Component({
    selector: 'app-loader',
    templateUrl: './loader.component.html',
    styleUrls: ['./loader.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [NgTemplateOutlet, AsyncPipe]
})
export class LoaderComponent implements OnInit, AfterViewChecked {
  loading$!: Observable<boolean>;

  @Input()
  detectRouteTransitions = false;

  @ContentChild('loading')
  customLoadingIndicator: TemplateRef<any> | null = null;

  constructor(private loadingService: LoaderService, private router: Router,private cdrf: ChangeDetectorRef) {
      this.loading$ = this.loadingService.loading$;
  }

  ngAfterViewChecked(): void {
    this.cdrf.detectChanges();
  }

  ngOnInit() {
    if (this.detectRouteTransitions) {
      this.router.events
        .pipe(
          tap((event) => {
            if (event instanceof RouteConfigLoadStart) {
              this.loadingService.show();
            } else if (event instanceof RouteConfigLoadEnd) {
              this.loadingService.hide();
            }
          })
        )
        .subscribe();
    }
    this.cdrf.detectChanges();
  }

}
