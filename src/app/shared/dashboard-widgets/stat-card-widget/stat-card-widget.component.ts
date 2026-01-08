import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgStyle } from '@angular/common';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';

@Component({
    selector: 'app-stat-card-widget',
    templateUrl: './stat-card-widget.component.html',
    styleUrls: [
        './stat-card-widget.component.scss',
        '../dashboard-widgets.shared.css',
    ],
    imports: [
        MatCard,
        MatCardHeader,
        MatCardTitle,
        MatCardContent,
        NgStyle
    ]
})
export class StatCardWidgetComponent {
  @Input('label') set setLabel(input: string) {
    this.label = input || '';
    this.id = this.getIdFromLabel();
  }
  @Input('color') color: string = '';
  @Input('prevStatValue') prevStatValue: number = -1;
  @Input('timeFilter') timeFilter: string = '';
  @Input('value') mainStatValue: number = 0;
  @Input('diffColorMap') colorMap? : {
    lt: string,
    gt: string
  }
  @Input('refColumnName') colRef : any;
  @Output('onClick') onCardClick : EventEmitter<any> = new EventEmitter();

  label: string = '';
  id: string = '';

  constructor() {

  }

  getTimeFilterText() {
    let timeFilterText = '';
    switch(this.timeFilter.toLowerCase()){
      case "last 1 hour":
        timeFilterText = 'Previous hour'; break;
      case "last 1 day":
        timeFilterText = 'Previous 1 day'; break;
      case "last 7 days":
        timeFilterText = 'Previous week'; break;
      case "last 1 month":
        timeFilterText = 'Previous month'; break;
      default:
        timeFilterText = 'Previous'
    }
    return timeFilterText;
  }

  getDifference(){
    return this.mainStatValue - this.prevStatValue;
  }

  getIdFromLabel() {
    return `tile-${this.label.replace(/\s+/g, '').toLowerCase()}`;
  }

  onCardContentClick(){
    this.onCardClick.emit(this.colRef);
  }
}
