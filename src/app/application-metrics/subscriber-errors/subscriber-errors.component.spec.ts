import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SubscriberErrorsComponent } from './subscriber-errors.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { SubscriberErrorService } from '@services/application-metrics/subscriber-error.service';
import { of } from 'rxjs';
import { DecimalPipe, DatePipe } from '@angular/common';
import {
  WidgetType,
  WidgetValueType,
} from '@shared/dashboard-widgets/widget.model';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  SubscriberErrorsDetailsResponse,
  SubscriberErrorsKeys,
} from '@models/application-metrics/subscriber-errors.model';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { DashboardConfig } from '@services/application-metrics/dashboard-configuration.service';

const mockDashboardConfig: DashboardConfig = {
    "id": "test-mock",
    "title": "Subscriber Errors For Provider",
    "moduleCode": "prv",
    "moduleName": "Provider",
    "filters": [
      {
        "key": "businessFlows",
        "label": "Business Flow",
        "options": [
          {
            "id": "All",
            "name": "All"
          },
          {
            "id": "CreateProvider",
            "name": "Create Provider"
          },
          {
            "id": "UpdateProvider",
            "name": "Update Provider"
          }
        ],
        "defaultValue": "All"
      }
    ],
    "labels": {
      "dashboard:title": "Subscriber Errors For Provider",
      "sections:summary": "Top Level Summary",
      "sections:request": "Request Details",
      "select:businessFlows": "Business Flow",
      "select:siTransactionKey": "Original SI Transaction Key",
      "select:errorTransactionKey": "Error SI Transaction Key",
      "button:clearFilters": "Clear filters",
      "summary:receivedFromSubscriber": "Received from Subscriber",
      "summary:forwardedToPublisher": "Forwarded to Publishers",
      "summary:errorsNotForwarded": "Errors Not Forwarded",
      "summary:processingRate": "Errors Processing Rate",
      "table:col.siTransactionKey": "SI Original Transaction Key",
      "table:col.errorTransactionKey": "SI Error Transaction Key",
      "table:col.businessFlow": "Business Flow",
      "table:col.timestamp": "Create Timestamp",
      "table:col.subscriberSystem": "Subscriber System",
      "table:col.status": "Status",
      "table:col.error": "Errors",
      "table:col.detailsKey": "Key",
      "table:col.detailsValue": "Value",
      "table:col.errorCode": "Error Code",
      "table:col.errorMessage": "Error Message",
      "table:col.errorDetails": "Error Details",
      "message:noRecords": "No records available for the selected time range",
      "label:view": "View",
      "modal:title": "More Details:"
    }
  }

const mockErrorSummaryResponse = {
  summary: {
    received: 100,
    forwarded: 50,
    invalid: 10,
    processingRate: 75,
  },
};

const mockTransactionKeyResp = [
  {
    businessFlow: 'UpdateProvider',
    createTs: '2024-05-17 02:19:07.000007',
    siTransactionKey: '16cb0d7f-6f44-4043-924d-ea79c19b9a5f',
    siErrorTransactionKey: '09d17db9-451f-4cc8-b4e6-71d5be1af3db',
  },
  {
    businessFlow: 'CreateProvider',
    createTs: '2024-12-04 13:45:30.000030',
    siTransactionKey: '8e1c6cf6-b499-461d-95e3-7eb74472d54b',
    siErrorTransactionKey: '76223909-6171-4638-a640-f8d2b3d93dd3',
  },

  {
    businessFlow: 'UpdateProvider',
    createTs: '2024-10-06 15:22:27.000027',
    siTransactionKey: '18a778f5-a648-4751-a4bd-f6cfee69bf50',
    siErrorTransactionKey: '6b968f93-fd1c-4b83-b8ff-c752236ae466',
  },
  {
    businessFlow: 'CreateProvider',
    createTs: '2024-11-14 22:30:35.000035',
    siTransactionKey: '3b50cafb-1aae-4589-91c7-180573ccc182',
    siErrorTransactionKey: '4d5b2f28-466e-4b14-bc0c-e2a0b22eddc8',
  },
  {
    businessFlow: 'UpdateProvider',
    createTs: '2025-01-20 03:07:38.000038',
    siTransactionKey: 'edd1e3f5-24ce-4900-aa6c-2adcf6686d4d',
    siErrorTransactionKey: '91e2ba28-dfdf-4c75-b5df-d5d4912132c0',
  },
];

const mockErrorDetailsResp = {
  totalCount: 50,
  data: [
    {
      businessFlow: 'UpdateProvider',
      subscriberSystem: 'MEM',
      publisherSystem: 'PRV',
      createTs: '2025-01-10 21:56:55.000055',
      siTransactionKey: '0ae9033d-8181-4fc3-9183-28d56e0ce46b',
      siErrorTransactionKey: '84aa78cb-fd3e-45bf-9262-e59e20983b2f',
      modTransactionKey: 'd10f05e1-baaa-4195-adc7-851d1e02f349',
      errorStatus: 'SentToPublisher',
      errorTimestamp: '2024-07-11 22:30:34.000034',
      errors:
        '[{"ErrorCode": "1011", "ErrorMessage": "MemberId format incorrect"}]',
      hostname: 'SiPrvApplicationNJ',
      application: 'si-provider-nj-svc-66f6fd547b-sbk8h',
      version: '1.2.0-SNAPSHOT',
    },

    {
      businessFlow: 'UpdateProvider',
      subscriberSystem: 'MEM',
      publisherSystem: 'PRV',
      createTs: '2024-06-15 09:32:26.000026',
      siTransactionKey: '53379994-2efe-4be2-ac3c-a7e3bc36b609',
      siErrorTransactionKey: '6e917fba-e63c-405a-8413-e79c348d1432',
      modTransactionKey: 'd173c1e1-86a1-42f7-a7a3-f2ab91891410',
      errorStatus: 'SendError',
      errorTimestamp: '2024-04-24 03:41:37.000037',
      errors:
        '[{"ErrorCode": "1011", "ErrorMessage": "MemberId format incorrect"}]',
      hostname: 'SiPrvApplicationNJ',
      application: 'si-provider-nj-svc-66f6fd547b-sbk8h',
      version: '1.2.0-SNAPSHOT',
    },

    {
      businessFlow: 'UpdateProvider',
      subscriberSystem: 'MEM',
      publisherSystem: 'PRV',
      createTs: '2024-09-03 05:12:34.000034',
      siTransactionKey: '3a5a0409-4c03-4ec0-b51f-f91b7a087d31',
      siErrorTransactionKey: 'f0c05a94-78e7-4f72-bdaf-ee16192776d1',
      modTransactionKey: '2c1705d8-9490-4c6b-b2e3-37643568f3ba',
      errorStatus: 'SentToPublisher',
      errorTimestamp: '2024-10-24 04:36:40.000040',
      errors:
        '[{"ErrorCode": "1011", "ErrorMessage": "MemberId format incorrect"}]',
      hostname: 'SiPrvApplicationNJ',
      application: 'si-provider-nj-svc-66f6fd547b-sbk8h',
      version: '1.2.0-SNAPSHOT',
    },
  ],
};
describe('SubscriberErrorsComponent', () => {
  let component: SubscriberErrorsComponent;
  let fixture: ComponentFixture<SubscriberErrorsComponent>;
  let mockSubscriberErrorService: jasmine.SpyObj<SubscriberErrorService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockAuthService = {
    AccessToken: jasmine.createSpy('AccessToken'),
  };
  let mockActivatedRoute: jasmine.SpyObj<ActivatedRoute>;
  let toastrServiceSpy: jasmine.SpyObj<ToastrService>;
  beforeEach(async () => {
    mockSubscriberErrorService = jasmine.createSpyObj(
      'SubscriberErrorService',
      [
        'getSubscriberErrorsTransanctionIds',
        'getSubscriberErrorDetails',
        'getSubscriberErrorsSummary',
        'buildErrorDetailsWidget',
        'buildSummaryWidgets'
      ]
    );
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    toastrServiceSpy = jasmine.createSpyObj('ToastrService', ['error']);
        // Mock ActivatedRoute with snapshot.data.config following MFT pattern
    mockActivatedRoute = {
      snapshot: {
        data: {
          config: [mockDashboardConfig, 'subscriber-errors-prv'] // ConfigResolverType format
        }
      },
      params: of({ module: 'prv' })
    } as any;
    await TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [
        RouterTestingModule.withRoutes([]),
        MatDialogModule,
        NoopAnimationsModule,
        SubscriberErrorsComponent,
      ],
      providers: [
        {
          provide: SubscriberErrorService,
          useValue: mockSubscriberErrorService,
        },
        { provide: Router, useValue: mockRouter },
        DatePipe,
        MatDialog,
        DecimalPipe,
        {
          provide: ActivatedRoute,
          useValue: mockActivatedRoute,
        },
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        { provide: ToastrService, useValue: toastrServiceSpy },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubscriberErrorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  beforeEach(() => {
    mockSubscriberErrorService.getSubscriberErrorsSummary.and.returnValue(
      of(mockErrorSummaryResponse)
    );
    mockSubscriberErrorService.getSubscriberErrorDetails.and.returnValue(
      of(mockErrorDetailsResp as SubscriberErrorsDetailsResponse)
    );
    mockSubscriberErrorService.getSubscriberErrorsTransanctionIds.and.returnValue(
      of(mockTransactionKeyResp as SubscriberErrorsKeys[])
    );
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with the correct page title and business flows', () => {
    spyOn(component, 'getDashboardData').and.callThrough();
    expect(component.pageTitle).toBe('Subscriber Errors For Provider');
    expect(component.businessFlows).toEqual([
      { id: 'All', name: 'All' },
      { id: 'CreateProvider', name: 'Create Provider' },
      { id: 'UpdateProvider', name: 'Update Provider' }
    ]);
  });

  it('should call getDashboardData after the component is initialized', () => {
    spyOn(component, 'getDashboardData').and.callThrough();
    component.ngAfterViewInit();
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should handle dashboard filter correctly', () => {
    const filterOptions: any = {
      startTs: {
        format: jasmine.createSpy().and.returnValue('2025-01-01T00:00:00'),
      },
      endTs: {
        format: jasmine.createSpy().and.returnValue('2025-01-01T23:59:59'),
      },
      selectedTimeFilter: 'Last 1 Day',
    };
    spyOn(component, 'getDashboardData');
    component.onApplyDashboardFilter(filterOptions);
    expect(component.selectedTimeFilter).toBe('Last 1 Day');
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should handle dashboard filter correctly when selected filter is not defined', () => {
    const filterOptions: any = {
      startTs: {
        format: jasmine.createSpy().and.returnValue('2025-01-01T00:00:00'),
      },
      endTs: {
        format: jasmine.createSpy().and.returnValue('2025-01-01T23:59:59'),
      },
      selectedTimeFilter: undefined,
    };
    spyOn(component, 'getDashboardData');
    component.onApplyDashboardFilter(filterOptions);
    expect(component.selectedTimeFilter).toBeDefined();
    expect(component.selectedTimeFilter).toBe('');
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should fetch error details when pagination is triggered', () => {
    const paginationEvent = { pageIndex: 1, pageSize: 10 };
    spyOn(component, 'getSubscriberErrorDetails').and.returnValue(
      of({ data: [], totalCount: 0 })
    );
    component.onPaginationAction(paginationEvent);
    expect(component.getSubscriberErrorDetails).toHaveBeenCalledWith(
      jasmine.objectContaining({ pageIndex: 1, pageSize: 10 })
    );
  });

  it('should open a modal with row details', () => {
    const rowData = {
      siErrorTransactionKey: '12345',
      errorStatus: 'Error',
      errors: JSON.stringify([{ message: 'Some error' }]),
    };
    const title = 'Error Details';
    const dialogOpenSpy = spyOn(component.dialog, 'open');
    component.onTableAction(rowData, title);
    expect(dialogOpenSpy).toHaveBeenCalled();
  });

  it('should navigate to home page on back click', () => {
    component.onBackClick();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['si', 'home']);
  });

  it('should close the modal when closeModal is called', () => {
    spyOn(component.dialog, 'closeAll');

    component.closeModal();

    expect(component.dialog.closeAll).toHaveBeenCalled();
  });
  it('should return red color for value below 70%', () => {
    const widget = {
      valueType: WidgetValueType.Percent,
      data: 50,
      title: '',
      type: WidgetType.Card,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('#dc172a');
  });

  it('should return orange color for value between 70% and 90%', () => {
    const widget = {
      valueType: WidgetValueType.Percent,
      data: 75,
      title: '',
      type: WidgetType.Card,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('#BF2520');
  });

  it('should return green color for value above 90%', () => {
    const widget = {
      valueType: WidgetValueType.Percent,
      data: 95,
      title: '',
      type: WidgetType.Card,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('#208230');
  });

  it('should return green color for value above 90%', () => {
    const widget = {
      valueType: WidgetValueType.KeyValuePairs,
      data: 95,
      title: '',
      type: WidgetType.Card,
    };
    const color = component.getStatColor(widget);
    expect(color).toBe('');
  });

  it('should transform date to expected format display in table', ()=> {
    const inputDate = '2024-07-11 22:30:34.000034'
    const formattedDate = component.transformDate(inputDate);
    expect(formattedDate).toBeDefined();
    expect(formattedDate).toBe('July 11, 2024 at 22:30:34.000');
  });

  it('should refresh data on change of transaction key',()=> {
    component.initRequestObject();
    component.selectedTransaction = 'abc-xyz-123';
    spyOn(component,'getSubscriberErrorDetails').and.callThrough();
    fixture.detectChanges();
    component.onTransactionKeyChange({}, 'orig_si_txn_key');
    expect(component.selectedErrorTransaction).toBeUndefined();
    expect(component.getSubscriberErrorDetails).toHaveBeenCalledOnceWith(jasmine.objectContaining({
      key: 'orig_si_txn_key',
      value: 'abc-xyz-123'
    }));
  });

  it('should refresh data on change of error transaction key',()=> {
    component.initRequestObject();
    component.selectedErrorTransaction = 'abc-xyz-123';
    spyOn(component,'getSubscriberErrorDetails').and.callThrough();
    fixture.detectChanges();
    component.onTransactionKeyChange({}, 'si_error_txn_key');
    expect(component.selectedTransaction).toBeUndefined();
    expect(component.getSubscriberErrorDetails).toHaveBeenCalledOnceWith(jasmine.objectContaining({
      key: 'si_error_txn_key',
      value: 'abc-xyz-123'
    }));
  });

  it('should reset data on clear of transaction dropdown',()=> {
    component.initRequestObject();
    component.selectedErrorTransaction = 'abc-xyz-123';
    spyOn(component,'getSubscriberErrorDetails').and.callThrough();
    fixture.detectChanges();
    component.onTransactionKeyChange(undefined, 'si_error_txn_key');
    expect(component.selectedTransaction).toBeUndefined();
    expect(component.getSubscriberErrorDetails).toHaveBeenCalledOnceWith(jasmine.objectContaining({
      key: undefined,
      value: undefined
    }));
  });

  it('should load dashboard data for selected business flow', ()=> {
    component.initRequestObject();
    spyOn(component,'getDashboardData').and.callThrough();
    fixture.detectChanges();
    component.selectedBusinessFlow = 'CreateProvider';
    component.onChangeBusinessFlow({});
    expect(component.selectedTransaction).not.toBeDefined();
    expect(component.selectedErrorTransaction).not.toBeDefined();
    expect(component.getDashboardData).toHaveBeenCalled();
  });

  it('should load filtered details on stat card click when colRef is specified', ()=> {
    component.initRequestObject();
    spyOn(component,'getSubscriberErrorDetails').and.callThrough();
    component.onCardClickFilter('SentToPublisher','err_status', 'SentToPublisher');
    expect(component.getSubscriberErrorDetails).toHaveBeenCalledOnceWith(jasmine.objectContaining({
      key: 'err_status',
      value: 'SentToPublisher'
    }));
  });

  it('should load filtered details on stat card click when colRef is not specified', ()=> {
    component.initRequestObject();
    spyOn(component,'getSubscriberErrorDetails').and.callThrough();
    component.onCardClickFilter(undefined,'err_status', '');
    expect(component.getSubscriberErrorDetails).toHaveBeenCalledOnceWith(jasmine.objectContaining({
      key: undefined,
      value: undefined
    }));
  });

  it('should continue if not subscriptions available onDestroy', ()=> {
    component.subscriptions = [];
    component.ngOnDestroy();

    component.subscriptions.forEach((subscription)=> {
      expect(subscription.unsubscribe).not.toHaveBeenCalled();
    });
  })
});
