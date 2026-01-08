import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardGuidesComponent } from './dashboard-guides.component';
import { HelpCenterService } from 'src/app/shared/service/help-center.service';
import { of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('DashboardGuidesComponent', () => {
  let component: DashboardGuidesComponent;
  let fixture: ComponentFixture<DashboardGuidesComponent>;
  let helpCenterService: jasmine.SpyObj<HelpCenterService>;

  beforeEach(async () => {
    const helpCenterSpy = jasmine.createSpyObj('HelpCenterService', ['getDashboardConfiguration', 'getHelpContent']);

    await TestBed.configureTestingModule({
    imports: [DashboardGuidesComponent],
    providers: [
        { provide: HelpCenterService, useValue: helpCenterSpy }
    ],
    schemas: [NO_ERRORS_SCHEMA]
})
    .compileComponents();

    fixture = TestBed.createComponent(DashboardGuidesComponent);
    component = fixture.componentInstance;
    helpCenterService = TestBed.inject(HelpCenterService) as jasmine.SpyObj<HelpCenterService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getDashboardConfig on init', () => {
    helpCenterService.getDashboardConfiguration.and.returnValue(of([]));
    fixture.detectChanges();
    expect(helpCenterService.getDashboardConfiguration).toHaveBeenCalled();
  });

  it('should reset dashboard', () => {
    helpCenterService.getDashboardConfiguration.and.returnValue(of([]));
    fixture.detectChanges(); // Trigger initial change detection

    component.resetDashboard();
    fixture.detectChanges(); // Trigger change detection after method call

    expect(component.showGuideCard).toBeFalse();
    expect(component.currentGuide).toBeNull();
    expect(component.dashboards.length).toBe(0);
    expect(helpCenterService.getDashboardConfiguration).toHaveBeenCalled();
  });


  it('should handle card click with children', () => {
    const guide = { children: [{ id: 1 }], hasChildren : false };
    component.onCardClick(guide);
    expect(component.showGuideCard).toBeFalse();
    expect(component.dashboards).toEqual(guide.children);
    expect(guide['hasChildren']).toBeTrue();
  });

  it('should handle card click without children', () => {
    const guide = { code: 'test' };
    const helpContent = [{ type: 'faq' }, { type: 'summary' }];
    helpCenterService.getHelpContent.and.returnValue(of(helpContent));
    component.onCardClick(guide);
    expect(component.showGuideCard).toBeTrue();
    expect(component.currentGuideContent.faqs.length).toBe(1);
    expect(component.currentGuideContent.summary.length).toBe(1);
  });

  it('should handle no content on card click', () => {
    const guide = { code: 'test' };
    helpCenterService.getHelpContent.and.returnValue(of([]));
    component.onCardClick(guide);
    expect(component.showNoContent).toBeTrue();
  });

  it('should close card', () => {
    component.onCardClose();
    expect(component.showGuideCard).toBeFalse();
    expect(component.currentGuideContent).toBeNull();
    expect(component.showNoContent).toBeFalse();
  });

  it('should set previewImageSrc and showImagePreview on image click', () => {
    // Create a mock image element and append it to the component's host element
    const mockSummary = document.createElement('div')
    mockSummary.classList.add('card-summary')
    const mockContainer = document.createElement('div');
    mockContainer.classList.add('snapshot');
    const mockImage = document.createElement('img');
    mockImage.src = 'test-image.jpg';
    mockContainer.appendChild(mockImage);
    mockSummary.appendChild(mockContainer);
    fixture.nativeElement.appendChild(mockSummary);

    component.setUpImageClick();

      // Trigger the click event on the image
    mockImage.click();

    // Extract the filename from the full URL if necessary
    const expectedSrc = 'test-image.jpg';
    const actualSrc = component.previewImageSrc.split('/').pop() || '';

    // Assert that previewImageSrc is updated correctly and showImagePreview is true
    expect(actualSrc).toBe(expectedSrc);
    expect(component.showImagePreview).toBeTrue();
  });

  it('should hide the image preview and clear the image source on close', () => {
    component.previewImageSrc = 'test-image.jpg';
    component.showImagePreview = true;

    component.onPreviewClose();

    expect(component.previewImageSrc).toBe('');
    expect(component.showImagePreview).toBeFalse();
  });
});
