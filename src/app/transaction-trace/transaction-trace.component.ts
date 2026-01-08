import { CommonModule, DatePipe, NgClass, NgTemplateOutlet } from '@angular/common';
import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ActivatedRoute, Data, Router } from '@angular/router';
import { ICON_MAP, STATE_MAP } from '@models/transaction-trace/transaction-trace.constants';
import { EventItem, TransactionTrace, TransactionTraceResponse } from '@models/transaction-trace/transaction-trace.model';
import { TransactionTraceService } from '@services/transaction-trace/transaction-trace.service';
import { RowDetailsComponent } from '@shared/dashboard-widgets/row-details/row-details.component';
import { TableOptions } from '@shared/dashboard-widgets/widget.model';
import dayjs from 'dayjs';
import { ToastrService } from 'ngx-toastr';
import { of, Subscription } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { PrimeTemplate } from 'primeng/api';
import { TimelineModule } from 'primeng/timeline';
import { TableWidgetComponent } from '../shared/dashboard-widgets/table-widget/table-widget.component';
import { MatCard, MatCardTitle } from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';
import { MatSort } from '@angular/material/sort';
import { DashboardLabelPipe } from '@shared/pipes/dashboard-label.pipe';
import { MetricsDashboardBase } from '../application-metrics/metrics-dashboard-base';
import { MODULE_MAP } from '@util/app.constants';

@Component({
    selector: 'app-transaction-trace',
    templateUrl: './transaction-trace.component.html',
    styleUrls: ['./transaction-trace.component.scss', '../application-metrics/application-metrics.shared.css'],
    imports: [
        FormsModule,
        MatDivider,
        MatCard,
        MatCardTitle,
        NgTemplateOutlet,
        TableWidgetComponent,
        TimelineModule,
        PrimeTemplate,
        CommonModule,
        DashboardLabelPipe,
    ],
    providers: [MatSort]
})
export class TransactionTraceComponent extends MetricsDashboardBase implements OnInit {
  subscriptions : Subscription[] = [];
  siTxnKey = '';
  transactionResponse: any = {};
  transactionDetail: any;
  moduleMap = MODULE_MAP;
  iconMap = ICON_MAP;
  stateMap = STATE_MAP;
  events: EventItem[] = [];
  currentView: number = 1;
  requestDetails:any = []
  responseDetails:any = []
  errorDetails:any = []
  pageTitle: string = '';
  traceTable = new TableOptions();
  requestTable= new TableOptions();
  responseTable= new TableOptions();
  errorsTable= new TableOptions();
  traceCards: any = [];
  @ViewChild('transactionKeyTemp', { static: true }) transactionKeyTemp!: TemplateRef<any>;
  @ViewChild('errorTemp', { static: true }) errorTemp!: TemplateRef<any>;

  constructor(
              private _router: Router,
              private _transactionTrace: TransactionTraceService,
              private _toaster: ToastrService,
              public dialog: MatDialog
  ) {
    super();
    this.initializeDashboardConfig('transaction-trace');
  }

  ngOnInit(): void {
    this.pageTitle = this.config?.title || this.getLabel('dashboard:title', 'Transaction Tracing');
    this.setupTableOptions();
    this.setupTraceCards();
  }

  private setupTableOptions(): void {
    this.traceTable.columns = [
      {
        name: this.getLabel('table:col.sequenceId', 'Sequence ID'),
        columnDef: 'txnSeqId',
      },
      {
        name: this.getLabel('table:col.targetSystem', 'Target System'),
        columnDef: 'targetSystem'
      },
      {
        name: this.getLabel('table:col.transactionTimestamp', 'Transaction Timestamp'),
        columnDef: 'createTs',
        cellRenderer: (data: string) => this.transformDate(data)
      },
      {
        name: this.getLabel('table:col.transactionState', 'Transaction State'),
        columnDef: 'txnState'
      },
    ];

    this.requestTable.columns = [
      {
        name: this.getLabel('table:col.siTransactionKey', 'SI Transaction Key'),
        columnDef: 'siTransactionKey',
        filterKey: 'siTransactionKey',
        template: this.transactionKeyTemp
      },
      {
        name: this.getLabel('table:col.businessFlow', 'Business Flow'),
        columnDef: 'businessFlow',
        filterKey: 'businessFlow',
      },
      {
        name: this.getLabel('table:col.timestamp', 'Timestamp'),
        columnDef: 'createTs',
        filterKey: 'createTs',
        cellRenderer: (data: string) => this.transformDate(data)
      },
      {
        name: this.getLabel('table:col.requestorSystem', 'Requestor System'),
        columnDef: 'requestorSystem',
        filterKey: 'requestorSystem',
      },
      {
        name: this.getLabel('table:col.exchangeMethod', 'Exchange Method'),
        columnDef: 'exchangeMethod',
        filterKey: 'exchangeMethod',
      },
    ];

    this.responseTable.columns = [
      {
        name: this.getLabel('table:col.siTransactionKey', 'SI Transaction Key'),
        columnDef: 'siTransactionKey',
        filterKey: 'siTransactionKey',
        template: this.transactionKeyTemp
      },
      {
        name: this.getLabel('table:col.businessFlow', 'Business Flow'),
        columnDef: 'businessFlow',
        filterKey: 'businessFlow',
      },
      {
        name: this.getLabel('table:col.timestamp', 'Timestamp'),
        columnDef: 'createTs',
        filterKey: 'createTs',
        cellRenderer: (data: string) => this.transformDate(data)
      },
      {
        name: this.getLabel('table:col.requestorSystem', 'Requestor System'),
        columnDef: 'requestorSystem',
        filterKey: 'requestorSystem',
      },
      {
        name: this.getLabel('table:col.targetSystem', 'Target System'),
        columnDef: 'targetSystem',
        filterKey: 'targetSystem',
      },
      {
        name: this.getLabel('table:col.exchangeMethod', 'Exchange Method'),
        columnDef: 'exchangeMethod',
        filterKey: 'exchangeMethod',
      },
    ];

    this.errorsTable.columns = [
      {
        name: this.getLabel('table:col.siTransactionKey', 'SI Transaction Key'),
        columnDef: 'siTransactionKey',
        filterKey: 'siTransactionKey',
      },
      {
        name: this.getLabel('table:col.businessFlow', 'Business Flow'),
        columnDef: 'businessFlow',
        filterKey: 'businessFlow',
      },
      {
        name: this.getLabel('table:col.timestamp', 'Timestamp'),
        columnDef: 'createTs',
        filterKey: 'createTs',
        cellRenderer: (data: string) => this.transformDate(data)
      },
      {
        name: this.getLabel('table:col.requestorSystem', 'Requestor System'),
        columnDef: 'requestorSystem',
        filterKey: 'requestorSystem',
      },
      {
        name: this.getLabel('table:col.exchangeMethod', 'Exchange Method'),
        columnDef: 'exchangeMethod',
        filterKey: 'exchangeMethod',
      },
      {
        name: this.getLabel('table:col.errors', 'Errors'),
        columnDef: 'error',
        filterKey: 'error',
        template: this.errorTemp
      },
    ];
  }

  private setupTraceCards(): void {
    this.traceCards = [
      {
        title: this.getLabel('card:transactionKey', 'Transaction Key'),
        key: 'txnKey'
      },
      {
        title: this.getLabel('card:module', 'Module'),
        key: 'module'
      },
      {
        title: this.getLabel('card:businessFlow', 'Business Flow'),
        key: 'businessFlow'
      },
      {
        title: this.getLabel('card:totalDuration', 'Total Duration'),
        key: 'txnTimeTaken'
      },
    ];
  }

  onBackClick(){
    this._router.navigate(['si', 'home']);
  }

  onFindAction() {
    this.resetTransactionSearch();
    if (!this.siTxnKey) {
      this._toaster.warning(
          this.getLabel('message:transactionKeyRequired',
          'Transaction key field cannot be empty, Please enter a valid transaction key'
        ),
        this.getLabel('message:transactionKeyMissing', 'Transaction Key Missing')
      );
      return;
    }

    this._transactionTrace.getTransactionTraceByKey(this.siTxnKey)
      .pipe(
        catchError((errorResponse: any) => {
          if (errorResponse?.status && errorResponse.error?.message) {
            switch (errorResponse.status) {
              case 400:
                this._toaster.warning(
                  errorResponse.error.message,
                  this.getLabel('message:invalidRequest', 'Invalid request')
                );
                break;
              case 404:
                this._toaster.warning(
                  errorResponse.error.message,
                  this.getLabel('message:noData', 'No data')
                );
                break;
              case 500:
                this._toaster.error(
                  this.getLabel('message:unexpectedError', 'Unable to fetch transaction traces'),
                  'Unexpected error'
                );
                break;
              default:
                this._toaster.error(
                  this.getLabel('message:somethingWentWrong', 'Something went wrong'),
                  'Unexpected error'
                );
            }
          }
          return of(undefined);
        })
      )
      .subscribe((txnResponse: TransactionTraceResponse | undefined) => {
        if (txnResponse) {
          this.processTransactionResponse(txnResponse);
        }
      });
  }

  processTransactionResponse(txnResponse: TransactionTraceResponse) {
    let timeTaken = 0;
    // If transaction traces are available, calculate the time taken to complete the transaction.
    if(txnResponse.txnTraces.length){
      timeTaken = this.getTransactionTimeInMs(txnResponse.txnTraces);
    } else {
      this._toaster.info(txnResponse.message, 'Not Available');
    }
    this.transactionResponse = txnResponse;
    // Create transaction detail object for displaying trace information
    this.transactionDetail = {
      module: this.getModuleName(txnResponse.publisherSystem),
      businessFlow: txnResponse.txnTraces.length ? txnResponse.txnTraces[0].businessFlow : 'NA',
      txnKey: txnResponse.siTxnKey,
      txnTimeTaken: timeTaken ? `${timeTaken}ms` : 'NA',
    };
    // Fetch all request, response and error details available for the transaction key.
    if(txnResponse.publisherSystem && txnResponse.createTs){
      const txnStartTime = dayjs(txnResponse.createTs);
      this.getTransactionDetails(txnStartTime, txnResponse.publisherSystem);
    }

    this.createTimelineEvents(txnResponse.txnTraces);
  }
  createTimelineEvents(txnTraces: TransactionTrace[]) {
    this.events = [];
    txnTraces.forEach((txn: TransactionTrace) => {
      this.events.push({
        status: this.stateMap.get(txn.txnState),
        date: this.transformDate(txn.createTs),
        icon: this.getIcon(txn.txnState),
        color: '#1cc88a',
        details: txn,
      });
    });
  }

  getModuleName(moduleShort: string) {
    return this.moduleMap.has(moduleShort)
      ? this.moduleMap.get(moduleShort)
      : moduleShort;
  }

  getIcon(txnState: string) {
    return this.iconMap.has(txnState) ? this.iconMap.get(txnState) : '';
  }

  getTransactionDetails(transactionTimeStamp: dayjs.Dayjs, module: string){
    this._transactionTrace.getTransactionDetailsForKey(this.siTxnKey, transactionTimeStamp, module).subscribe((response: any)=> {
      const { requests, responses, errors } = response;
      this.requestDetails = requests.data;
      this.responseDetails = responses.data || [];
      this.errorDetails = errors.data || [];
    })
  }

  transformDate(date: string): string {
    const utcDate = dayjs.utc(date);
    return date && utcDate.isValid()
      ? utcDate.format('MMMM D, YYYY [at] HH:mm:ss.SSS')
      : '';
  }

  resetTransactionSearch() {
    this.transactionResponse = {};
    this.transactionDetail = null;
    this.requestDetails = [];
    this.responseDetails = [];
    this.errorDetails = [];
  }

  getTransactionTimeInMs(transactions: TransactionTrace[]): number{
    const txnLength = transactions.length;
    const txnStartTime = dayjs(transactions[0].createTs);
    const txnEndTime = dayjs(
      transactions[txnLength - 1].createTs
    );
    const timeTaken = txnEndTime.diff(txnStartTime);
    return timeTaken;
  }

  viewMoreDetails(rowData: any, title: string = '') {
    const hiddenKeys = ['errorMessage']
    const keys = Object.entries(rowData)
      .filter(([key, value]) => value !== null && !hiddenKeys.includes(key))
      .map(([key]) => key);
    const config: MatDialogConfig = {
      hasBackdrop: true,
      disableClose: true,
      ariaLabel: 'More details',
      data: {
        keys,
        rowData,
        title: title,
      },
      width: '90%',
      minWidth: 500,
    };
    this.dialog.open(RowDetailsComponent, config);
  }

  closeModal() {
    this.dialog.closeAll();
  }
}
