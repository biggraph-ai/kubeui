import {
  Component,
  ElementRef,
  Input,
  OnInit,
  AfterViewInit,
  Renderer2,
} from '@angular/core';
import { TypeCheckPipe } from '../../shared/pipes/type-check.pipe';
import { SafeHtmlPipe } from '../../shared/pipes/safe-html.pipe';
import { ImagePreviewComponent } from '../../shared/image-preview/image-preview.component';

import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle } from '@angular/material/expansion';

@Component({
    selector: 'app-faq-section',
    templateUrl: './faq-section.component.html',
    styleUrls: ['./faq-section.component.scss'],
    imports: [
        MatAccordion,
        MatExpansionPanel,
        MatExpansionPanelHeader,
        MatExpansionPanelTitle,
        ImagePreviewComponent,
        SafeHtmlPipe,
        TypeCheckPipe
    ]
})
export class FaqSectionComponent implements OnInit, AfterViewInit {
  @Input('faqs')
  faqContent: any[] = [];

  showImagePreview = false;
  previewImageSrc = '';

  constructor(private elementRef: ElementRef, private renderer: Renderer2) {}
  ngAfterViewInit(): void {
    this.setUpImageClick();
  }

  ngOnInit(): void {}

  setUpImageClick() {
    const elements =
      this.elementRef.nativeElement.querySelectorAll('.snapshot > img');
    elements.forEach((element: any) => {
      this.renderer.listen(element, 'click', (event) => {
        this.previewImageSrc = element.src;
        this.showImagePreview = true;
      });
    });
  }

  onPreviewClose() {
    this.showImagePreview = false;
    this.previewImageSrc = '';
  }
}
