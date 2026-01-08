import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RowDetailsComponent } from './row-details.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Component, DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MatIconModule } from '@angular/material/icon';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('RowDetailsComponent', () => {
  let component: RowDetailsComponent;
  let fixture: ComponentFixture<RowDetailsComponent>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<RowDetailsComponent>>;

  const mockData = {
    title: 'Test Title',
    keys: ['name', 'email', 'errors', 'errorTimestamp'],
    rowData: {
      name: 'John Doe',
      email: 'john@example.com',
      errors: [
        { responseCode: '400', responseMessage: 'Bad Request', responseMessageDetails: 'Missing field X' }
      ],
      errorTimestamp: new Date('2023-10-10T10:00:00Z')
    }
  };

  beforeEach(async () => {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [RowDetailsComponent, MatIconModule, NoopAnimationsModule],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: mockData },
        { provide: MatDialogRef, useValue: dialogRefSpy }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA] // Ignore unknown elements like mat-icon
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RowDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component and render title', () => {
    expect(component).toBeTruthy();
    const titleEl = fixture.debugElement.query(By.css('.modal__title')).nativeElement;
    expect(titleEl.textContent).toContain('More Details: Test Title');
  });

  it('should call dialogRef.close() when onClose is triggered', () => {
    const closeBtn = fixture.debugElement.query(By.css('button'));
    closeBtn.triggerEventHandler('click', null);
    expect(dialogRefSpy.close).toHaveBeenCalled();
  });

  it('should display default content when no projected content exists', () => {
    component.projectedContent = { length: 0 } as any;
    component.ngAfterContentInit();
    fixture.detectChanges();

    const labelEls = fixture.debugElement.queryAll(By.css('.text-info'));
    expect(labelEls.length).toBeGreaterThan(0);
    expect(labelEls.some(el => el.nativeElement.textContent.includes('name'))).toBeTrue();
  });

  it('should render default case values like name/email', () => {
    const valueEls = fixture.debugElement.queryAll(By.css('.text-light-emphasis'));
    const nameValue = valueEls.find(el => el.nativeElement.textContent.includes('John Doe'));
    const emailValue = valueEls.find(el => el.nativeElement.textContent.includes('john@example.com'));
    expect(nameValue).toBeTruthy();
    expect(emailValue).toBeTruthy();
  });

  it('should render "No errors found." if errors array is empty', () => {
    component.rowData['errors'] = [];
    fixture.detectChanges();

    const noErrorRow = fixture.debugElement.query(By.css('table tbody tr td.text-center'));
    expect(noErrorRow.nativeElement.textContent.trim()).toBe('No errors found.');
  });

  it('should format the errorTimestamp as a date string', () => {
    const timestampEl = fixture.debugElement.queryAll(By.css('.text-light-emphasis')).find(el =>
      el.nativeElement.textContent.includes('October')
    );
    expect(timestampEl).toBeTruthy();
  });

});
