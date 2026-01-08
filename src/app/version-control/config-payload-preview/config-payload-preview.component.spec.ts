import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigPayloadPreviewComponent } from './config-payload-preview.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ConfigPayloadPreviewComponent', () => {
  let component: ConfigPayloadPreviewComponent;
  let fixture: ComponentFixture<ConfigPayloadPreviewComponent>;
  let mockDialogRef: jasmine.SpyObj<MatDialogRef<ConfigPayloadPreviewComponent>>;
  let mockDialogData: { modalData: Record<string, any> };

  beforeEach(async () => {
    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);
    mockDialogData = {
      modalData: {
        payload: '{"test": "value"}',
      },
    };

    await TestBed.configureTestingModule({
      imports: [ConfigPayloadPreviewComponent, NoopAnimationsModule],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: mockDialogData },
        { provide: MatDialogRef, useValue: mockDialogRef },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfigPayloadPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('isJsonPayload computed signal', () => {
    it('should return true for valid JSON string payload', () => {
      component.modalData.set({ payload: '{"valid": "json"}' });
      expect(component.isJsonPayload()).toBe(true);
    });

    it('should return true for valid JSON array payload', () => {
      component.modalData.set({ payload: '[1, 2, 3]' });
      expect(component.isJsonPayload()).toBe(true);
    });

    it('should return false for invalid JSON string payload', () => {
      component.modalData.set({ payload: 'invalid json string' });
      expect(component.isJsonPayload()).toBe(false);
    });

    it('should return false for non-string payload', () => {
      component.modalData.set({ payload: 123 });
      expect(component.isJsonPayload()).toBe(false);
    });

    it('should return false for null payload', () => {
      component.modalData.set({ payload: null });
      expect(component.isJsonPayload()).toBe(false);
    });

    it('should return false for undefined payload', () => {
      component.modalData.set({ payload: undefined });
      expect(component.isJsonPayload()).toBe(false);
    });

    it('should return false for empty string payload', () => {
      component.modalData.set({ payload: '' });
      expect(component.isJsonPayload()).toBe(false);
    });

    it('should return false for malformed JSON payload', () => {
      component.modalData.set({ payload: '{"incomplete": ' });
      expect(component.isJsonPayload()).toBe(false);
    });
  });

  describe('displayPayload computed signal', () => {
    it('should format valid JSON payload with proper indentation', () => {
      const jsonPayload = '{"name":"test","value":123}';
      component.modalData.set({ payload: jsonPayload });

      const expected = JSON.stringify({ name: 'test', value: 123 }, null, 2);
      expect(component.displayPayload()).toBe(expected);
    });

    it('should return original payload for invalid JSON', () => {
      const invalidPayload = 'not json';
      component.modalData.set({ payload: invalidPayload });

      expect(component.displayPayload()).toBe(invalidPayload);
    });

    it('should return payload as-is for non-string values', () => {
      component.modalData.set({ payload: 123 });
      expect(component.displayPayload()).toBe(123);
    });

    it('should handle complex nested JSON objects', () => {
      const complexJson = '{"user":{"name":"John","preferences":{"theme":"dark","lang":"en"}}}';
      component.modalData.set({ payload: complexJson });

      const expected = JSON.stringify(
        {
          user: {
            name: 'John',
            preferences: {
              theme: 'dark',
              lang: 'en',
            },
          },
        },
        null,
        2
      );
      expect(component.displayPayload()).toBe(expected);
    });
  });

  describe('canParseJson method', () => {
    it('should return true for valid JSON string', () => {
      expect(component.canParseJson('{"valid": true}')).toBe(true);
    });

    it('should return true for valid JSON array string', () => {
      expect(component.canParseJson('[1, 2, 3]')).toBe(true);
    });

    it('should return false for invalid JSON string', () => {
      expect(component.canParseJson('invalid json')).toBe(false);
    });

    it('should return false for non-string input', () => {
      expect(component.canParseJson(123)).toBe(false);
      expect(component.canParseJson({})).toBe(false);
      expect(component.canParseJson([])).toBe(false);
    });

    it('should return false for null input', () => {
      expect(component.canParseJson(null)).toBe(false);
    });

    it('should return false for undefined input', () => {
      expect(component.canParseJson(undefined)).toBe(false);
    });
  });

  describe('onClose method', () => {
    it('should call dialogRef.close when onClose is called', () => {
      component.onClose();
      expect(mockDialogRef.close).toHaveBeenCalled();
    });
  });

  describe('template rendering', () => {
    it('should display formatted JSON payload when payload is valid JSON', () => {
      const jsonPayload = '{"test": "value"}';
      component.modalData.set({ payload: jsonPayload });
      fixture.detectChanges();

      const preElement = fixture.debugElement.nativeElement.querySelector('pre code');
      expect(preElement).toBeTruthy();
      expect(preElement.textContent).toContain('"test": "value"');
    });

    it('should display dialog title correctly', () => {
      const titleElement = fixture.debugElement.nativeElement.querySelector('#dialog-title');
      expect(titleElement).toBeTruthy();
      expect(titleElement.textContent).toBeDefined();
    });

    it('should have close button in header with correct attributes', () => {
      const closeButton = fixture.debugElement.nativeElement.querySelector(
        'button[aria-label="Close payload info dialog"]'
      );
      expect(closeButton).toBeTruthy();

      const matIcon = closeButton.querySelector('mat-icon');
      expect(matIcon.textContent).toBe('close');
    });

    it('should have close button in actions with correct text', () => {
      const actionButtons = fixture.debugElement.nativeElement.querySelectorAll(
        'mat-dialog-actions button'
      );
      const closeButton = Array.from(actionButtons).find(
        (btn: any) => btn.textContent.trim() === 'Close'
      );
      expect(closeButton).toBeTruthy();
    });

    it('should call onClose when header close button is clicked', () => {
      spyOn(component, 'onClose');

      const closeButton = fixture.debugElement.nativeElement.querySelector(
        'button[aria-label="Close payload info dialog"]'
      );
      closeButton.click();

      expect(component.onClose).toHaveBeenCalled();
    });
  });

  describe('edge cases', () => {
    it('should handle payload with special characters', () => {
      const specialPayload = '{"special": "chars!@#$%^&*()"}';
      component.modalData.set({ payload: specialPayload });

      expect(component.isJsonPayload()).toBe(true);
      expect(component.displayPayload()).toContain('chars!@#$%^&*()');
    });

    it('should handle empty object payload', () => {
      component.modalData.set({ payload: '{}' });

      expect(component.isJsonPayload()).toBe(true);
      expect(component.displayPayload()).toBe('{}');
    });

    it('should handle empty array payload', () => {
      component.modalData.set({ payload: '[]' });

      expect(component.isJsonPayload()).toBe(true);
      expect(component.displayPayload()).toBe('[]');
    });

    it('should handle modalData without payload property', () => {
      component.modalData.set({});

      expect(component.isJsonPayload()).toBe(false);
      expect(component.displayPayload()).toBeUndefined();
    });
  });
});
