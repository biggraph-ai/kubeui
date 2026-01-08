import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';

import { TransactionTraceComponent } from './transaction-trace.component';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TransactionTraceService } from '@services/transaction-trace/transaction-trace.service';
import { of, throwError } from 'rxjs';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { MatSort } from '@angular/material/sort';
import { TransactionTraceResponse } from '@models/transaction-trace/transaction-trace.model';
import { detailsResponse } from '../application-metrics/module-detail-dashboard/module-detail-dashboard.component.spec';
import { DashboardConfig } from '@services/application-metrics/dashboard-configuration.service';

const mockTxnResponseSuccess: TransactionTraceResponse = {
  "siTxnKey": "e1510b93-2cf3-4ae9-b70f-89c64e1fa104",
  "message": "Data Exists",
  "publisherSystem": "PRV",
  "createTs": "2025-04-02T19:43:04.462915",
  "txnTraces": [
    {
      "txnSeqId": 100,
      "siTxnKey": "e1510b93-2cf3-4ae9-b70f-89c64e1fa104",
      "businessFlow": "UpdateProvider",
      "txnState": "Request_Received",
      "module": "PRV",
      "targetSystem": "N/A",
      "createTs": "2025-04-02T19:43:04.462915"
    },
    {
      "txnSeqId": 200,
      "siTxnKey": "e1510b93-2cf3-4ae9-b70f-89c64e1fa104",
      "businessFlow": "UpdateProvider",
      "txnState": "Schema_Validated_for_Request",
      "module": "PRV",
      "targetSystem": "N/A",
      "createTs": "2025-04-02T19:43:04.487692"
    },
    {
      "txnSeqId": 300,
      "siTxnKey": "e1510b93-2cf3-4ae9-b70f-89c64e1fa104",
      "businessFlow": "UpdateProvider",
      "txnState": "Business_Rules_Validated_for_Request",
      "module": "PRV",
      "targetSystem": "N/A",
      "createTs": "2025-04-02T19:43:04.505452"
    },
    {
      "txnSeqId": 700,
      "siTxnKey": "e1510b93-2cf3-4ae9-b70f-89c64e1fa104",
      "businessFlow": "UpdateProvider",
      "txnState": "Response_Sent",
      "module": "PRV",
      "targetSystem": "PRV",
      "createTs": "2025-04-02T19:43:04.781632"
    },
    {
      "txnSeqId": 500,
      "siTxnKey": "e1510b93-2cf3-4ae9-b70f-89c64e1fa104",
      "businessFlow": "UpdateProvider",
      "txnState": "Filter_Applied",
      "module": "PRV",
      "targetSystem": "CLM",
      "createTs": "2025-04-02T19:43:04.894751"
    },
    {
      "txnSeqId": 600,
      "siTxnKey": "e1510b93-2cf3-4ae9-b70f-89c64e1fa104",
      "businessFlow": "UpdateProvider",
      "txnState": "Mask_Applied",
      "module": "PRV",
      "targetSystem": "CLM",
      "createTs": "2025-04-02T19:43:04.982778"
    },
    {
      "txnSeqId": 700,
      "siTxnKey": "e1510b93-2cf3-4ae9-b70f-89c64e1fa104",
      "businessFlow": "UpdateProvider",
      "txnState": "Response_Sent",
      "module": "PRV",
      "targetSystem": "CLM",
      "createTs": "2025-04-02T19:43:05.094838"
    }
  ]
}
const mockDetailsResponseSuccesss: any = {
  requests: {
    ...detailsResponse
  },
  responses: {
    ...detailsResponse
  },
  errors: {
    ...detailsResponse
  }
}
const mockTxnTraceServiceResponeInvalid = {
  "message": "Transaction information not available",
  "txnKey": "please check the txn key",
  "txnTraces": []
}

const mockDashboardConfig: DashboardConfig = {
  id: 'txn-trace',
  title: 'Transaction Trace',
  filters: [],
  labels: {
    'dashboard:title': 'Transaction Trace',
    'sections:transactionInformation': 'Transaction Information',
    'sections:traces': 'Traces',
    'sections:timeline': 'Timeline',
    'sections:transactionDetails': 'Transaction Details',
    'sections:requestDetails': 'Request Details',
    'sections:responseDetails': 'Response Details',
    'sections:errorDetails': 'Error Details',
    'form:transactionKeyLabel': 'Transaction Key',
    'form:transactionKeyPlaceholder': 'Enter SI Transaction Key',
    'button:findTransaction': 'Find Transaction',
    'button:back': 'Back to home',
    'card:transactionKey': 'Transaction Key',
    'card:module': 'Module',
    'card:businessFlow': 'Business Flow',
    'card:totalDuration': 'Total Duration',
    'table:col.sequenceId': 'Sequence ID',
    'table:col.targetSystem': 'Target System',
    'table:col.transactionTimestamp': 'Transaction Timestamp',
    'table:col.transactionState': 'Transaction State',
    'table:col.siTransactionKey': 'SI Transaction Key',
    'table:col.businessFlow': 'Business Flow',
    'table:col.timestamp': 'Timestamp',
    'table:col.requestorSystem': 'Requestor System',
    'table:col.exchangeMethod': 'Exchange Method',
    'table:col.errors': 'Errors',
    'table:col.detailsKey': 'Column Name',
    'table:col.detailsValue': 'Value',
    'timeline:eventTime': 'Event Time',
    'timeline:targetSystem': 'Target System',
    'modal:title': 'More Details:',
    'modal:ariaLabel': 'More details',
    'message:transactionKeyRequired':
      'Transaction key field cannot be empty, Please enter a valid transaction key',
    'message:transactionKeyMissing': 'Transaction Key Missing',
    'message:invalidRequest': 'Invalid request',
    'message:noData': 'No data',
    'message:unexpectedError': 'Unable to fetch transaction traces',
    'message:somethingWentWrong': 'Something went wrong',
    'message:notAvailable': 'Not Available',
    'label:view': 'View',
    'aria:goBackToHome': 'go back to home',
    'aria:findTransaction': 'Find transaction',
    'aria:transactionInformationSection': 'Transaction information section',
    'aria:transactionInformation': 'Transaction information',
    'aria:transactionTraceGrid': 'Transaction trace grid',
    'aria:transactionTimeline': 'Transaction timeline',
    'aria:transactionTimelineSection': 'Transaction timeline section',
    'aria:transactionDetailsSection': 'Transaction details section',
    'aria:transactionDetails': 'Transaction details',
  },
};

describe('TransactionTraceComponent', () => {
  let component: TransactionTraceComponent;
  let fixture: ComponentFixture<TransactionTraceComponent>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockTxnTraceService: jasmine.SpyObj<TransactionTraceService>
  let mockToastrService: jasmine.SpyObj<ToastrService>;
  let mockActivatedRoute: jasmine.SpyObj<ActivatedRoute>;
  beforeEach(async () => {
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockTxnTraceService = jasmine.createSpyObj('TransactionTraceService', ['getTransactionTraceByKey', 'getTransactionDetailsForKey']);
    mockToastrService = jasmine.createSpyObj('ToastrService', ['warning', 'info', 'error']);
    mockActivatedRoute = {
      snapshot: {
        data: {
          config: [mockDashboardConfig, 'transaction-trace'],
          title: 'Transaction Trace'
        }
      }
    } as any;
    await TestBed.configureTestingModule({
    schemas: [NO_ERRORS_SCHEMA],
    imports: [RouterTestingModule.withRoutes([]), MatDialogModule, ToastrModule.forRoot(), TransactionTraceComponent],
    providers: [
        { provide: Router, useValue: mockRouter },
        {
            provide: ActivatedRoute,
            useValue: mockActivatedRoute,
        },
        { provide: TransactionTraceService, useValue: mockTxnTraceService },
        { provide: ToastrService, useValue: mockToastrService },
        DatePipe,
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        MatSort
    ]
})
      .compileComponents();
  });

  beforeEach(() => {
    mockTxnTraceService.getTransactionTraceByKey.and.returnValue(of(mockTxnResponseSuccess));
    mockTxnTraceService.getTransactionDetailsForKey.and.returnValue(of(mockDetailsResponseSuccesss));
    fixture = TestBed.createComponent(TransactionTraceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to home page on back click', () => {
    spyOn(component, 'onBackClick').and.callThrough();
    const backButton = fixture.debugElement.nativeElement.querySelector('.back-button');
    backButton.click();
    fixture.detectChanges();
    expect(component.onBackClick).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['si', 'home']);
  });


  it('should set page title correctly when title is provided', fakeAsync(() => {
    tick();
    fixture.detectChanges();
    const titleDiv = fixture.debugElement.nativeElement.querySelector('.page__title');
    expect(component.pageTitle).toEqual('Transaction Trace');
    expect(titleDiv.textContent).toContain('Transaction Trace');
  }));

  it('should show toaster message when txnKey input is empty', () => {
    component.siTxnKey = '';
    spyOn(component, 'onFindAction').and.callThrough();
    const findButton = fixture.debugElement.nativeElement.querySelector('#btnFindTxn');
    findButton.click();
    expect(component.onFindAction).toHaveBeenCalled();
    expect(mockToastrService.warning).toHaveBeenCalledWith('Transaction key field cannot be empty, Please enter a valid transaction key', 'Transaction Key Missing')
  });

  it('should process the transaction data correctly', () => {
    component.siTxnKey = 'valid-txn-key';
    component.onFindAction();
    fixture.detectChanges();
    expect(component.transactionResponse.txnTraces.length).toEqual(mockTxnResponseSuccess.txnTraces.length);
  });

  it('should show a warning if txnKey is invalid (404)', () => {
    const txnKey = 'invalidKey';
    const errorResponse = {
      status: 404,
      error: mockTxnTraceServiceResponeInvalid
    };

    component.siTxnKey = txnKey;
    spyOn(component,'resetTransactionSearch').and.callThrough();
    mockTxnTraceService.getTransactionTraceByKey.and.returnValue(throwError(errorResponse));

    component.onFindAction();

    expect(component.resetTransactionSearch).toHaveBeenCalled();
    expect(mockToastrService.warning).toHaveBeenCalledWith(
      'Transaction information not available',
      'No data'
    );

    expect(component.transactionResponse).toEqual({});
    expect(component.transactionDetail).toBeNull();
  });

  it('should show a warning if txnKey is invalid (400)', () => {
    const txnKey = 'invalidKey';
    const errorResponse = {
      status: 400,
      error: mockTxnTraceServiceResponeInvalid
    };

    component.siTxnKey = txnKey;

    mockTxnTraceService.getTransactionTraceByKey.and.returnValue(throwError(errorResponse));
    spyOn(component,'resetTransactionSearch').and.callThrough();
    component.onFindAction();

    expect(component.resetTransactionSearch).toHaveBeenCalled();

    expect(mockToastrService.warning).not.toHaveBeenCalledWith(
      'Please try again using valid or a different transaction key',
      'No data'
    );

    expect(component.transactionResponse).toEqual({});
    expect(component.transactionDetail).toBeNull();
  });

  it('should get module name from moduleMap for valid moduleName', ()=> {
    const moduleName = component.getModuleName('PRV');
    expect(moduleName).toEqual('Provider');
  });


  it('should get moduleCode as module name for invalid moduleName', ()=> {
    const moduleName = component.getModuleName('test');
    expect(moduleName).toEqual('test');
  });

  it('should return icon class from icon map for valid state', ()=> {
    const iconClass = component.getIcon('Request_Received');
    expect(iconClass).toEqual('fa-solid fa-cloud-arrow-down');
  })

  it('should not return any icon class when invalid state', ()=> {
    const iconClass = component.getIcon('Invalid_State_Test');
    expect(iconClass).toEqual('');
  })

  it('should fetch transaction details when transaction traces are available', ()=> {
    component.siTxnKey = 'valid-txn-key';
    spyOn(component,'getTransactionDetails').and.callThrough();
    component.onFindAction();
    fixture.detectChanges();
    expect(component.transactionResponse.txnTraces.length).toEqual(mockTxnResponseSuccess.txnTraces.length);
    expect(component.getTransactionDetails).toHaveBeenCalled();
  });


  it('should fetch transaction details when transaction is valid, but traces are not available', ()=> {
    const mockResponse = {...mockTxnResponseSuccess, txnTraces: []}
    mockTxnTraceService.getTransactionTraceByKey.and.returnValue(of(mockResponse));
    component.siTxnKey = 'valid-txn-key';
    spyOn(component,'getTransactionDetails').and.callThrough();
    component.onFindAction();
    fixture.detectChanges();
    expect(mockToastrService.info).toHaveBeenCalled();
    expect(component.transactionResponse.txnTraces.length).toEqual(0);
    expect(component.getTransactionDetails).toHaveBeenCalled();
  });

  it('should show a error toast for 500 response', () => {
    const txnKey = 'invalidKey';
    const errorResponse = {
      status: 500,
      error: new Error("Error Response Mock")
    };

    component.siTxnKey = txnKey;

    mockTxnTraceService.getTransactionTraceByKey.and.returnValue(throwError(errorResponse));
    spyOn(component, 'resetTransactionSearch').and.callThrough();
    component.onFindAction();

    expect(component.resetTransactionSearch).toHaveBeenCalled();

    expect(mockToastrService.error).toHaveBeenCalledWith('Unable to fetch transaction traces', 'Unexpected error');
  });

    it('should show a error toast for unexpected response', () => {
    const txnKey = 'invalidKey';
    const errorResponse = {
      status: 429,
      error: new Error("Unexpected Response Mock")
    };

    component.siTxnKey = txnKey;

    mockTxnTraceService.getTransactionTraceByKey.and.returnValue(throwError(errorResponse));
    spyOn(component, 'resetTransactionSearch').and.callThrough();
    component.onFindAction();

    expect(component.resetTransactionSearch).toHaveBeenCalled();

    expect(mockToastrService.error).toHaveBeenCalledWith('Something went wrong', 'Unexpected error')
  });

});
