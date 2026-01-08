import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TransactionTraceService } from './transaction-trace.service';
import { environment } from '@environments/environment.testing';
import { TransactionTraceResponse } from '@models/transaction-trace/transaction-trace.model';
import dayjs from 'dayjs';
import { ModuleDashboardService } from '@services/application-metrics/module-dashboard.service';
import { AUTH_SERVICE } from '@shared/service/auth-service.token';

export const mockTxnKey = 'txn123';
export const mockModule = 'prv';
export const mockTxnTimeStamp = dayjs('2023-08-12T12:00:00.000Z');

export const mockTransactionTraceResponse: TransactionTraceResponse = {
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

describe('TransactionTraceService', () => {
  let service: TransactionTraceService;
  let httpMock: HttpTestingController;
  let moduleDashboardService: jasmine.SpyObj<ModuleDashboardService>;
  const baseUrl = `${environment.envDashboardServiceUrl}/api/${environment.envServerVersionPrefix}`;
  let mockAuthService = {
    AccessToken: jasmine.createSpy('AccessToken')
  }
  beforeEach(() => {
    const spy = jasmine.createSpyObj('ModuleDashboardService', ['transformErrorResponse']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TransactionTraceService,
        { provide: ModuleDashboardService, useValue: spy },
        { provide: AUTH_SERVICE, useValue: mockAuthService }
      ]
    });

    service = TestBed.inject(TransactionTraceService);
    httpMock = TestBed.inject(HttpTestingController);
    moduleDashboardService = TestBed.inject(ModuleDashboardService) as jasmine.SpyObj<ModuleDashboardService>;
    moduleDashboardService.transformErrorResponse.and.returnValue([]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getTransactionTraceByKey', () => {
    it('should fetch transaction traces and calculate time differences', () => {
      service.getTransactionTraceByKey(mockTxnKey).subscribe(response => {
        expect(response).toBeTruthy();
        expect(response.txnTraces.length).toBe(7);
        expect(response.txnTraces[1].timeDifferenceMs).toBeGreaterThan(0);
      });

      const req = httpMock.expectOne(`${baseUrl}/si/dashboard/txn_trace?si_txn_key=${mockTxnKey}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTransactionTraceResponse);
    });

    it('should handle missing traces gracefully', () => {
      const noTracesResponse = { txnTraces: [] };

      service.getTransactionTraceByKey(mockTxnKey).subscribe(response => {
        expect(response.txnTraces.length).toBe(0);
      });

      const req = httpMock.expectOne(`${baseUrl}/si/dashboard/txn_trace?si_txn_key=${mockTxnKey}`);
      req.flush(noTracesResponse);
    });

    it('should handle error response', () => {
      service.getTransactionTraceByKey(mockTxnKey).subscribe({
        next: () => fail('Expected error'),
        error: error => {
          expect(error.status).toBe(500);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/si/dashboard/txn_trace?si_txn_key=${mockTxnKey}`);
      req.flush({ message: 'Internal server error' }, { status: 500, statusText: 'Server Error' });
    });
  });

  describe('getTransactionDetailsForKey', () => {
    it('should make three API calls for REQ, RES, and ERR', () => {
      service.getTransactionDetailsForKey(mockTxnKey, mockTxnTimeStamp, mockModule).subscribe(result => {
        expect(result.requests).toEqual([]);
        expect(result.responses).toEqual([]);
        expect(result.errors).toEqual([]);
        expect(moduleDashboardService.transformErrorResponse).toHaveBeenCalledWith('ERR', []);
      });

      ['REQ', 'RES', 'ERR'].forEach(logType => {
        const req = httpMock.expectOne(
          request =>
            request.method === 'GET' &&
            request.url === `${baseUrl}/si/dashboard/${mockModule}/details` &&
            request.params.get('logType') === logType
        );
        req.flush([]);
      });
    });

    it('should handle error in one of the requests', () => {
      service.getTransactionDetailsForKey(mockTxnKey, mockTxnTimeStamp, mockModule).subscribe({
        next: () => fail('Should not succeed on error'),
        error: error => {
          expect(error.status).toBe(404);
        }
      });

      // Simulate REQ success
      const reqReq = httpMock.expectOne(req =>
        req.params.get('logType') === 'REQ'
      );
      reqReq.flush([]);

      // Simulate RES success
      const resReq = httpMock.expectOne(req =>
        req.params.get('logType') === 'RES'
      );
      resReq.flush([]);

      // Simulate ERR failure
      const errReq = httpMock.expectOne(req =>
        req.params.get('logType') === 'ERR'
      );
      errReq.flush({}, { status: 404, statusText: 'Not Found' });
    });
  });

  describe('updateTransactionTimeDifferences', () => {
    it('should calculate time difference between traces', () => {
      const result = service.updateTransactionTimeDifferences(mockTransactionTraceResponse.txnTraces);
      expect(result[0].timeDifferenceMs).toBeUndefined();
      expect(result[1].timeDifferenceMs).toBe(25); // 487692 - 462915 = 24.777 ms
    });

    it('should return empty array if no traces', () => {
      const result = service.updateTransactionTimeDifferences([]);
      expect(result).toEqual([]);
    });

    it('should return array with no timeDifferenceMs if only one trace', () => {
      const singleTrace = [mockTransactionTraceResponse.txnTraces[0]];
      const result = service.updateTransactionTimeDifferences(singleTrace);
      expect(result.length).toBe(1);
      expect(result[0].timeDifferenceMs).toBeUndefined();
  });
});

});
