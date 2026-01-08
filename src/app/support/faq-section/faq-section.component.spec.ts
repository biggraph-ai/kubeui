import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, Renderer2 } from '@angular/core';
import { FaqSectionComponent } from './faq-section.component';

describe('FaqSectionComponent', () => {
  let component: FaqSectionComponent;
  let fixture: ComponentFixture<FaqSectionComponent>;
  let renderer: Renderer2;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [FaqSectionComponent],
    providers: [Renderer2],
    schemas: [NO_ERRORS_SCHEMA]
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FaqSectionComponent);
    component = fixture.componentInstance;
    renderer = TestBed.inject(Renderer2);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setUpImageClick after view initialization', () => {
    spyOn(component, 'setUpImageClick').and.callThrough();
    component.ngAfterViewInit();
    expect(component.setUpImageClick).toHaveBeenCalled();
  });

  it('should set previewImageSrc and showImagePreview on image click', () => {
    // Create a mock image element and append it to the component's host element
    const mockContainer = document.createElement('div');
    mockContainer.classList.add('snapshot');
    const mockImage = document.createElement('img');
    mockImage.src = 'test-image.jpg';
    mockContainer.appendChild(mockImage);
    fixture.nativeElement.appendChild(mockContainer);

    // Trigger ngAfterViewInit to set up event listeners
    component.ngAfterViewInit();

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
