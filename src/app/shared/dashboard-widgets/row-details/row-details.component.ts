import {
  Component,
  ContentChildren,
  QueryList,
  ElementRef,
  Inject
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { MatIconButton } from '@angular/material/button';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
    selector: 'gwt-row-details',
    templateUrl: './row-details.component.html',
    imports: [MatIconButton,
        CommonModule
    ],
    providers: [
        DatePipe
    ],
    styleUrls: ['./row-details.component.scss']
})
export class RowDetailsComponent {
  title: string;
  keys: string[];
  rowData: { [key: string]: any };
  @ContentChildren('projectedContent', { descendants: true, read: ElementRef })
  projectedContent!: QueryList<ElementRef>;

  hasProjectedContent = false;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<RowDetailsComponent>
  ) {
    this.title = data.title;
    this.keys = data.keys;
    this.rowData = data.rowData;
  }



  ngAfterContentInit() {
    this.hasProjectedContent = this.projectedContent && this.projectedContent.length > 0;
  }
  onClose() {
    this.dialogRef.close();
  }
}
