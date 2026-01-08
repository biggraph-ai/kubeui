import { AfterContentInit, Component, ContentChild, ElementRef, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'gwt-title-bar',
  templateUrl: './title-bar.component.html',
  styleUrls: ['./title-bar.component.scss'],
  standalone: true
})
export class TitleBarComponent implements AfterContentInit  {
  @Input() title!: string;
  @Input() showBackNavigation = false;
  @Output() backClick = new EventEmitter<void>();

  @ContentChild('customBack', { static: false }) customBack?: ElementRef;
  hasCustomBack = false;

  ngAfterContentInit(): void {
    this.hasCustomBack = !!this.customBack;
  }
}
