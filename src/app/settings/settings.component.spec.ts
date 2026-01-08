import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { MatSelect } from '@angular/material/select';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { of, throwError } from 'rxjs';
import { DashboardService } from '../shared/service/dashboard.service';
import { SettingsComponent } from './settings.component';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Location } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import {AUTH_SERVICE} from "../shared/service/auth-service.token";
import {AuthService} from "../shared/service/auth.service";
import { testRoutes } from '../application-metrics/daily-summary/daily-summary.component.spec';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

class MockMatSelect extends MatSelect {
  // Rename the property to avoid conflict with the base class
  mockValue: any;

  selectValue(value: any) {
    // Update the renamed property instead
    this.mockValue = value;
  }
}

describe('SettingsComponent', () => {
  let component: SettingsComponent;
  let fixture: ComponentFixture<SettingsComponent>;
  let dashboardService: DashboardService;
  let toastrService: ToastrService;
  let router: Router;
  let location: Location;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['getAccessToken', 'getEmail']);
    authServiceSpy.getEmail.and.returnValue(of('test@example.com'));
    await TestBed.configureTestingModule({
    schemas: [NO_ERRORS_SCHEMA],
    imports: [ToastrModule.forRoot(), RouterTestingModule.withRoutes(testRoutes), SettingsComponent],
    providers: [
        { provide: MatSelect, useClass: MockMatSelect },
        { provide: AUTH_SERVICE, useValue: authServiceSpy },
        { provide: AuthService, useValue: authServiceSpy }, DashboardService,
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        provideAnimationsAsync()
    ]
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingsComponent);
    component = fixture.componentInstance;

    dashboardService = TestBed.inject(DashboardService);
    toastrService = TestBed.inject(ToastrService);
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    authService = TestBed.inject(AUTH_SERVICE) as jasmine.SpyObj<AuthService>;

    fixture.detectChanges();
    router.initialNavigation();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set settingsData, call onFirstStepClick, and set secondStep on ngOnInit', () => {
    // Mock the response from the getData() method
    const mockData = {
      /* your mock data here */
    };
    spyOn(dashboardService, 'getData').and.returnValue(of(mockData));

    // Spy on the methods to check if they are called
    spyOn(component, 'onFirstStepClick');
    spyOn(component, 'setSecondStep');

    // Call ngOnInit
    component.ngOnInit();

    // Expectations
    expect(dashboardService.getData).toHaveBeenCalled();
    expect(component.settingsData).toEqual(mockData);
    expect(component.onFirstStepClick).toHaveBeenCalledWith(
      component.firstStep[0]
    );
    expect(component.setSecondStep).toHaveBeenCalled();
  });

  it('should update selectedSecondStep and secondStep correctly', () => {
    // Arrange
    const mockEvent = { value: 2, label: 'test', selected: true };

    component.secondStep = [
      { id: 1, label: 'Label 1', selected: false },
      { id: 2, label: 'Label 2', selected: true },
      { id: 3, label: 'Label 3', selected: false },
    ];
    // Act
    component.onSecondStepClick(mockEvent);

    // Assert
    expect(component.selectedThirdStep).toBeNull();
    expect(component.radioModel).toBe('');

    const expectedSelectedSecondStep = component.secondStep.find(
      (item) => item.id === mockEvent.value
    );
    expect(component.selectedSecondStep).toEqual(expectedSelectedSecondStep);

    const expectedSecondStep = component.secondStep.map((x) => {
      return {
        ...x,
        selected: x.label === expectedSelectedSecondStep.label,
      };
    });
    expect(component.secondStep).toEqual(expectedSecondStep);
  });

  it('should update selectedThirdStep and thirdStep', () => {
    component.selectedFirstStep.id = 'as';
    const item = {
      label: 'Inquiry',
      id: 'Inquire',
      selected: false,
    };

    component.thirdStep = [
      {
        label: 'Inquiry',
        id: 'Inquire',
        selected: false,
      },
      {
        label: 'Create',
        selected: false,
        id: 'Create',
      },
      {
        label: 'Update',
        id: 'Update',
        selected: false,
      },
    ];
    component.onThirdStepClick(item);

    expect(component.selectedThirdStep).toEqual(item);

    const expectedThirdStep = component.thirdStep.map((x) => {
      return {
        ...x,
        selected: x.label === item.label,
      };
    });

    expect(component.thirdStep).toEqual(expectedThirdStep);
  });

  it('should call onRefineClick', () => {
    spyOn(component, 'onRefineClick');

    const item = {
      label: 'Inquiry',
      id: 'Inquire',
      selected: false,
    };

    component.onThirdStepClick(item);

    expect(component.onRefineClick).toHaveBeenCalled();
  });

  it('should set allowEdit to false and call onThirdStepClick', () => {
    spyOn(component, 'onThirdStepClick');

    const title = 'Inquiry';
    const item = {
      label: title,
      id: 'Inquire',
      selected: false,
    };

    component.onButtonClick(title);

    expect(component.allowEdit).toBe(false);
    expect(component.onThirdStepClick).toHaveBeenCalledWith(item);
  });

  it('should call firstSetpCall with the appropriate config based on selectedFirstStep', () => {
    spyOn(component, 'firstSetpCall');

    // Test case 1: selectedFirstStep.id === 'df'
    component.selectedFirstStep = { id: 'df' };
    component.onRefineClick();
    expect(component.firstSetpCall).toHaveBeenCalledWith('filterList');

    // Test case 2: selectedFirstStep.id === 'log'
    component.selectedFirstStep = { id: 'log' };
    component.onRefineClick();
    expect(component.firstSetpCall).toHaveBeenCalledWith('logFieldList');

    // Test case 3: selectedFirstStep.id === 'er'
    component.selectedFirstStep = { id: 'er' };
    component.onRefineClick();
    expect(component.firstSetpCall).toHaveBeenCalledWith('errorCodeList');
  });

  it('should not call firstSetpCall if selectedFirstStep.id is not valid', () => {
    spyOn(component, 'firstSetpCall');

    // selectedFirstStep.id !== 'df', 'log', 'er'
    component.selectedFirstStep = { id: 'invalid' };
    component.onRefineClick();
    expect(component.firstSetpCall).not.toHaveBeenCalled();
  });

  it('should call dashboardService.getLoggingInquiry when selectedThirdStep is "Inquire"', () => {
    // Arrange
    component.selectedThirdStep = { id: 'Inquire' };

    // Set up the service response
    const mockResponse = { FilterList: [{}, {}, {}] };

    const spy = spyOn(dashboardService, 'getLoggingInquiry').and.returnValue(
      of(mockResponse)
    );

    // Act
    component.secondStepCall();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.filterList).toEqual(mockResponse);
    expect(component.filterData).toEqual(mockResponse.FilterList);
    expect(component.showError).toBeFalse();
  });

  it('should call dashboardService.getLoggingCreate when selectedThirdStep is "Create"', () => {
    // Arrange
    component.selectedThirdStep = { id: 'Create' };

    // Set up the service response
    const mockResponse = { FilterList: [{}, {}, {}] };

    spyOn(dashboardService, 'getLoggingCreate').and.returnValue(
      of(mockResponse)
    );

    // Act
    component.secondStepCall();

    // Assert
    expect(dashboardService.getLoggingCreate).toHaveBeenCalled();
    expect(component.filterList).toEqual(mockResponse);
    expect(component.filterData).toEqual(mockResponse.FilterList);
    expect(component.showError).toBeFalse();
  });

  it('should call dashboardService.getLoggingCreate when selectedThirdStep is "Update"', () => {
    // Arrange
    component.selectedThirdStep = { id: 'Update' };

    // Set up the service response
    const mockResponse = { FilterList: [{}, {}, {}] };

    const getLoggingCreateSpy = spyOn(
      dashboardService,
      'getLoggingUpdate'
    ).and.returnValue(of(mockResponse));

    // Act
    component.secondStepCall();

    // Assert
    expect(getLoggingCreateSpy).toHaveBeenCalled(); // Check if the spy was called
    expect(component.filterList).toEqual(mockResponse);
    expect(component.filterData).toEqual(mockResponse.FilterList);
    expect(component.showError).toBeFalse();
  });

  describe('getChanges', () => {
    it('should return the filtered data with changes', () => {
      // Arrange
      component.filterData = [
        { Filter: 'A' },
        { Filter: 'B' },
        { Filter: 'C' },
      ];
      component.filterList = {
        FilterList: [{ Filter: 'A' }, { Filter: 'D' }, { Filter: 'C' }],
      };

      // Act
      const result = component.getChanges();

      // Assert
      expect(result).toEqual([
        { Filter: 'B' }, // The second element has changed from 'B' to 'D'
      ]);
    });
  });

  it('should call dashboardService.getLoggingInquiry when selectedThirdStep is "Inquire"', () => {
    // Arrange
    component.selectedThirdStep = { id: 'Inquire' };

    // Set up the service response
    const mockResponse = { FilterList: [{}, {}, {}] };

    const spy = spyOn(dashboardService, 'getErrorMocksInquire').and.returnValue(
      of(mockResponse)
    );

    // Act
    component.thirdSetpCall();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.filterList).toEqual(mockResponse);
    expect(component.filterData).toEqual(mockResponse.FilterList);
    expect(component.showError).toBeFalse();
  });

  it('should call dashboardService.getLoggingInquiry when selectedThirdStep is "Create"', () => {
    // Arrange
    component.selectedThirdStep = { id: 'Create' };

    // Set up the service response
    const mockResponse = { FilterList: [{}, {}, {}] };

    const spy = spyOn(dashboardService, 'getErrorMocksCreate').and.returnValue(
      of(mockResponse)
    );

    // Act
    component.thirdSetpCall();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.filterList).toEqual(mockResponse);
    expect(component.filterData).toEqual(mockResponse.FilterList);
    expect(component.showError).toBeFalse();
  });

  it('should call dashboardService.getLoggingInquiry when selectedThirdStep is "Update"', () => {
    // Arrange
    component.selectedThirdStep = { id: 'Update' };

    // Set up the service response
    const mockResponse = { FilterList: [{}, {}, {}] };

    const spy = spyOn(dashboardService, 'getErrorMocksUpdate').and.returnValue(
      of(mockResponse)
    );

    // Act
    component.thirdSetpCall();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.filterList).toEqual(mockResponse);
    expect(component.filterData).toEqual(mockResponse.FilterList);
    expect(component.showError).toBeFalse();
  });

  describe('isMatch', () => {
    it('should return true if there is a match between source and array2', () => {
      // Arrange
      const source = [1, 2, 3, 4, 5];
      const array2 = [2, 4, 6, 8];

      // Act
      const result = component.isMatch(source, array2);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false if there is no match between source and array2', () => {
      // Arrange
      const source = [1, 2, 3, 4, 5];
      const array2 = [6, 8, 10];

      // Act
      const result = component.isMatch(source, array2);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false if source is an empty array', () => {
      // Arrange
      const source: any[] = [];
      const array2 = [1, 2, 3];

      // Act
      const result = component.isMatch(source, array2);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false if array2 is an empty array', () => {
      // Arrange
      const source = [1, 2, 3];
      const array2: any[] = [];

      // Act
      const result = component.isMatch(source, array2);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false if both source and array2 are empty arrays', () => {
      // Arrange
      const source: any[] = [];
      const array2: any[] = [];

      // Act
      const result = component.isMatch(source, array2);

      // Assert
      expect(result).toBe(false);
    });
  });

  it('should return email from AuthService', () => {
    const email = 'test@example.com';
    let result = '';


    authService.getEmail().subscribe((emailValue) => {
      result = emailValue;
      expect(result).toBe(email);
    });


  });

  it('should return an empty string if email is not available', () => {
    let result;

    authService.getEmail.and.returnValue(of(''));
    authService.getEmail().subscribe(emailValue => {
      result = emailValue;
      expect(result).toBe('');
    });
  });

  it('should make API call and update variables on firstSetpCall', () => {
    // Set up test data
    const config = 'logFieldList';
    const mockResponse = {
      LogOptionalFields: [{ module1: 'Filter1' }, { module2: 'Filter2' }],
    };

    // Configure dashboardService.getSettings to return a mock response
    spyOn(dashboardService, 'getSettings').and.returnValue(of(mockResponse));

    // Set initial values
    component.selectedSecondStep = { id: 'secondStepId', label: 'Second Step' };
    component.selectedThirdStep = { id: 'thirdStepId' };
    component.showError = true;

    // Call the function being tested
    component.firstSetpCall(config);

    // Verify that dashboardService.getSettings is called with the correct arguments
    expect(dashboardService.getSettings).toHaveBeenCalledWith(
      component.selectedSecondStep.id,
      component.selectedThirdStep.id + component.selectedSecondStep.label,
      config
    );

    // Verify that variables are updated correctly
    expect(component.filterList).toEqual(mockResponse);
    expect(component.filterData).toEqual([
      { Filter: 'Filter1', Module: 'module1' },
    ]);
    expect(component.showError).toBe(false);
  });

  it('should handle error and update variables on firstSetpCall', () => {
    // Set up test data
    const config = 'logFieldList';
    const mockError = { error: { BusinessFlow: 'SomeBusinessFlow' } };

    // Configure dashboardService.getSettings to throw an error

    spyOn(dashboardService, 'getSettings').and.returnValue(
      throwError(mockError)
    );

    // Set initial values
    component.selectedSecondStep = { id: 'secondStepId', label: 'Second Step' };
    component.selectedThirdStep = { id: 'thirdStepId' };
    component.showError = false;

    // Call the function being tested
    component.firstSetpCall(config);

    // Verify that dashboardService.getSettings is called with the correct arguments
    expect(dashboardService.getSettings).toHaveBeenCalledWith(
      component.selectedSecondStep.id,
      component.selectedThirdStep.id + component.selectedSecondStep.label,
      config
    );

    // Verify that variables are updated correctly
    expect(component.showError).toBe(true);
    expect(component.errorMessage).toBe(
      `${mockError.error.BusinessFlow} Business flow is not configured. Please complete setup in SI-Config table.`
    );
  });

  describe('disableSubmit', () => {
    it('should return true if any filterData item has a non-empty Filter or Message', () => {
      // Arrange
      component.filterData = [
        { Filter: '', Message: '' }, // empty Filter and Message
        { Filter: 'value', Message: '' }, // non-empty Filter
        { Filter: '', Message: 'message' }, // non-empty Message
        { Filter: 'value', Message: 'message' }, // non-empty Filter and Message
      ];

      // Act
      const result = component.disableSubmit();

      // Assert
      expect(result).toBe(true);
    });

    it('should return true if all filterData items have empty Filter and Message', () => {
      // Arrange
      component.filterData = [
        { Filter: '', Message: '' },
        { Filter: '', Message: '' },
      ];

      // Act
      const result = component.disableSubmit();

      // Assert
      expect(result).toBe(true);
    });
  });

  it('navigate to home on back button click', () => {
    const spy = spyOn(router, 'navigate');
    component.onBackClick();
    expect(spy.calls.first().args[0]).toContain('home');
  });

  it('navigate to home takes you to /si/home', fakeAsync(() => {
    router.navigate(["/si/home"]).then(() => {
      expect(location.path()).toBe("/si/home");
    });
    flush();
  }));


});
