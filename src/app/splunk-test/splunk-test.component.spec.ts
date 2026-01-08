import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplunkTestComponent } from './splunk-test.component';

describe('SplunkTestComponent', () => {
  let component: SplunkTestComponent;
  let fixture: ComponentFixture<SplunkTestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [SplunkTestComponent]
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SplunkTestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
