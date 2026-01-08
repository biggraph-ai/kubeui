import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImagePreviewComponent } from './image-preview.component';
import { By } from '@angular/platform-browser';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('ImagePreviewComponent', () => {
  let component: ImagePreviewComponent;
  let fixture: ComponentFixture<ImagePreviewComponent>;
  let closeLightboxSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [ImagePreviewComponent],
    schemas: [NO_ERRORS_SCHEMA],
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ImagePreviewComponent);
    component = fixture.componentInstance;
    closeLightboxSpy = spyOn(component.closeLightbox, 'emit');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default @Input values', () => {
    expect(component.currentImage).toBe('');
    expect(component.isVisible).toBeFalse();
  });

  it('should update @Input properties', () => {
    component.currentImage = 'test-image.jpg';
    component.isVisible = true;
    fixture.detectChanges();

    expect(component.currentImage).toBe('test-image.jpg');
    expect(component.isVisible).toBeTrue();
  });

  it('should emit closeLightbox event when close() is called', () => {
    component.close();
    expect(closeLightboxSpy).toHaveBeenCalled();
  });

  it('should show lightbox overlay when isVisible is true', () => {
    component.isVisible = true;
    fixture.detectChanges();
    const overlay: HTMLElement = fixture.debugElement.query(By.css('.lightbox-overlay')).nativeElement;
    expect(overlay).toBeTruthy();
  });

  it('should hide lightbox overlay when isVisible is false', () => {
    component.isVisible = false;
    fixture.detectChanges();
    const overlay = fixture.debugElement.query(By.css('.lightbox-overlay'))
    expect(overlay).toBeFalsy();
  });

  it('should emit closeLightbox event when the close button is clicked', () => {
    component.isVisible = true;
    fixture.detectChanges();
    const closeButton: HTMLElement = fixture.debugElement.query(By.css('.close')).nativeElement;
    closeButton.click();
    expect(closeLightboxSpy).toHaveBeenCalled();
  });

  it('should emit closeLightbox event when the overlay is clicked', () => {
    component.isVisible = true;
    fixture.detectChanges();
    const overlay: HTMLElement = fixture.debugElement.query(By.css('.lightbox-overlay')).nativeElement;
    overlay.click();
    expect(closeLightboxSpy).toHaveBeenCalled();
  });

});
