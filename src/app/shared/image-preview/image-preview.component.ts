import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';


@Component({
    selector: 'app-image-preview',
    templateUrl: './image-preview.component.html',
    styleUrls: ['./image-preview.component.css'],
    imports: []
})
export class ImagePreviewComponent implements OnInit {
  constructor() {}

  @Input() currentImage: string = '';
  @Input() isVisible: boolean = false;
  @Output() closeLightbox = new EventEmitter<void>();


  ngOnInit(): void {}

  close() {
    this.closeLightbox.emit();
  }
}
