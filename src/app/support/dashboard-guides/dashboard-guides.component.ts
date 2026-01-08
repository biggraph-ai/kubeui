import { AfterViewChecked, Component, ElementRef, EventEmitter, OnInit, Output, Renderer2, SimpleChanges } from '@angular/core';
import { HelpCenterService } from 'src/app/shared/service/help-center.service';
import { TypeCheckPipe } from '../../shared/pipes/type-check.pipe';
import { SafeHtmlPipe } from '../../shared/pipes/safe-html.pipe';
import { ImagePreviewComponent } from '../../shared/image-preview/image-preview.component';
import { FaqSectionComponent } from '../faq-section/faq-section.component';
import { NgTemplateOutlet } from '@angular/common';

@Component({
    selector: 'app-dashboard-guides',
    templateUrl: './dashboard-guides.component.html',
    styleUrls: ['./dashboard-guides.component.scss'],
    imports: [
        NgTemplateOutlet,
        FaqSectionComponent,
        ImagePreviewComponent,
        SafeHtmlPipe,
        TypeCheckPipe
    ]
})
export class DashboardGuidesComponent implements OnInit, AfterViewChecked {
  dashboards: any = [];
  showGuideCard = false;
  currentGuideContent: any;
  dashboardGuidesContent: any = [];
  currentGuide: any;
  showNoContent = false;
  breadcrumbs: any[] = [];
  showImagePreview = false;
  previewImageSrc = '';
  @Output() hasChildren = new EventEmitter<any>();
  @Output() updateBreadcrumbs = new EventEmitter<any>();
  constructor(private _helpCenter: HelpCenterService,private elementRef: ElementRef, private renderer: Renderer2) {
  }

  ngAfterViewChecked(): void {
    if(this.showGuideCard) this.setUpImageClick();
  }

  ngOnInit(): void {
    this.getDashboards();
  }

  resetDashboard(){
    this.showGuideCard = false;
    this.currentGuide = null;
    this.currentGuideContent = null;
    this.showNoContent = false;
    this.dashboards = [];
    this.breadcrumbs = [];
    this.updateBreadcrumbs.emit(this.breadcrumbs);
    this.getDashboards();
  }

  getDashboards() {
    this._helpCenter.getDashboardConfiguration().subscribe((data)=> {
      this.dashboards = data ? data : [];
    })
  }

  onCardClick(guide: any): void {
    this.currentGuide = guide;
    this.breadcrumbs.push({label: this.currentGuide.label,code: this.currentGuide.code});
    if(guide.children && guide.children.length > 0){
      this.showGuideCard = false;
      this.dashboards = guide.children;
      guide['hasChildren'] = true;
      this.hasChildren.emit({ clicked: true});
      this.updateBreadcrumbs.emit({breadcrumbs: this.breadcrumbs})
      return;
    }

    this._helpCenter.getHelpContent(guide.code).subscribe((data) => {
      this.showGuideCard = true;
      if (data && data.length > 0) {
        this.dashboardGuidesContent = data;
        this.currentGuideContent = {
          faqs: this.dashboardGuidesContent.filter(
            (x: any) => x.type === 'faq'
          ),
          summary: this.dashboardGuidesContent.filter(
            (x: any) => x.type === 'summary'
          ),
        };
        this.updateBreadcrumbs.emit({breadcrumbs: this.breadcrumbs})
      } else {
        this.showNoContent = true;
      }
    });
  }

  onCardClose(guide_code: string = '') {
    this.showGuideCard = false;
    this.currentGuideContent = null;
    this.showNoContent = false;
    if (guide_code && this.breadcrumbs) {
      this.breadcrumbs = this.breadcrumbs.filter((x: any) => x.code !== guide_code);
      this.updateBreadcrumbs.emit({breadcrumbs: this.breadcrumbs})
    }
  }

  setUpImageClick() {
    const elements =
      this.elementRef.nativeElement.querySelectorAll('.card-summary .snapshot > img');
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
