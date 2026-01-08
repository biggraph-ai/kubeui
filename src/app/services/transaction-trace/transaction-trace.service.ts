import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@environments/environment.prod';
import { TransactionTrace, TransactionTraceResponse } from '@models/transaction-trace/transaction-trace.model';
import { ModuleDashboardService } from '@services/application-metrics/module-dashboard.service';
import { HttpBaseService } from '@services/http-base.service';
import { DATE_TIME_FORMAT } from '@util/app.constants';
import dayjs, { Dayjs } from 'dayjs';
import { forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class TransactionTraceService extends HttpBaseService {
  dashboardServiceBase = `${environment.envDashboardServiceUrl}/api/`;
  dashboardServiceVersion = environment.envServerVersionPrefix;
  transactionTraceEndpoint = '/si/dashboard/txn_trace';
  moduleDashboardEndpoint = '/si/dashboard/'
  moduleDetails = inject(ModuleDashboardService)

  getTransactionTraceByKey(transactionKey: string) {
    return this.get<TransactionTraceResponse>(`${this.dashboardServiceBase}${this.dashboardServiceVersion}${this.transactionTraceEndpoint}?si_txn_key=${transactionKey.trim()}`)
    .pipe(map((response: TransactionTraceResponse) => {
        if(response && response.txnTraces){
          response.txnTraces = this.updateTransactionTimeDifferences(response.txnTraces)
        }
        return response;
    }))
  }

  getTransactionDetailsForKey(transactionKey: string, transactionTimeStamp: dayjs.Dayjs, module: string) {
    const request = {
      startDateTime: transactionTimeStamp.startOf('day').format(DATE_TIME_FORMAT),
      endDateTime: transactionTimeStamp.endOf('day').format(DATE_TIME_FORMAT),
      logType: 'REQ',
      key: 'si_txn_key',
      value: transactionKey
    }
    const buildParams = (logType: string) => ({
      ...request,
      logType
    });
    const reqDetails$ = this.get(`${this.dashboardServiceBase}${this.dashboardServiceVersion}${this.moduleDashboardEndpoint}${module}/details`, buildParams('REQ'));
    const resDetails$ = this.get(`${this.dashboardServiceBase}${this.dashboardServiceVersion}${this.moduleDashboardEndpoint}${module}/details`, buildParams('RES'));
    const errDetails$ = this.get(`${this.dashboardServiceBase}${this.dashboardServiceVersion}${this.moduleDashboardEndpoint}${module}/details`, buildParams('ERR')).pipe(
      map(responseData => this.moduleDetails.transformErrorResponse('ERR', responseData))
    );

    return forkJoin({
      requests: reqDetails$,
      responses: resDetails$,
      errors: errDetails$
    })
  }

  updateTransactionTimeDifferences(txnTraces: TransactionTrace[]) {
    return txnTraces.map((txn: TransactionTrace, index: number, arr: TransactionTrace[]) => {
      // Skip the first transaction, since there's no previous transaction to compare
      if (index === 0) {
        return txn; // Return the first transaction as is
      }

      // Get the previous transaction's timestamp
      const prevTimestamp = dayjs(arr[index - 1].createTs);
      const currTimestamp = dayjs(txn.createTs);

      // Calculate the time difference in milliseconds
      const timeDiff = currTimestamp.diff(prevTimestamp); // Difference in milliseconds

      // Return a new transaction with the time difference properties
      return {
        ...txn,
        timeDifferenceMs: timeDiff,
      };
    });
  }
}
