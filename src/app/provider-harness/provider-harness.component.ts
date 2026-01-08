import { Component, Inject, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { DashboardService } from '../shared/service/dashboard.service';
import { Router } from '@angular/router';

import { BreakpointObserver } from '@angular/cdk/layout';
import { distinctUntilChanged, map, shareReplay } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { AuthService } from '../shared/service/auth.service';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';
import { AccordionModule } from 'ngx-bootstrap/accordion';

import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-provider-harness',
    templateUrl: './provider-harness.component.html',
    styleUrls: ['./provider-harness.component.scss'],
    imports: [
        FormsModule,
        AccordionModule
    ]
})
export class ProviderHarnessComponent implements OnInit {
  settingsData: any;
  isCollapsedDemo = false;

  provider = { id: '' };
  isMobile: boolean = false;
  isMobileScreen$!: Observable<any>;

  constructor(
    private dashboardService: DashboardService,
    private toastr: ToastrService,
    private router: Router,
    private breakpointObserver: BreakpointObserver,
    @Inject(AUTH_SERVICE) private authService: AuthService,
  ) {}
  ngOnInit(): void {
    this.setUpBreakpointObserver();
  }

  setUpBreakpointObserver() {
    this.isMobileScreen$ = this.breakpointObserver
    .observe(['(max-width: 878px) and (orientation: portrait)',
              '(max-width: 1200px) and (orientation: landscape)']).pipe(map(({matches}) => matches),
              distinctUntilChanged(),
              shareReplay())
    this.isMobileScreen$.subscribe((match=> this.isMobile = match));
  }

  toKeyValuePair(data: any) {
    return Object.keys(data)
      .filter((key) => !key.includes('KEY'))
      .map((key) => {
        const result = key.replace(/([A-Z])/g, ' $1');
        let finalResult = result.charAt(0).toUpperCase() + result.slice(1);
        if (finalResult === ' S I Transaction Key') {
          finalResult = 'Transaction Key';
        }

        return {
          label: finalResult,
          key: key,
          value: data[key],
        };
      });
  }

  forMultipleItems(data: any[]) {
    const rows = data.map((item) => {
      return this.toKeyValuePair(item);
    });
    return rows;
  }

  onSubmit() {
    this.settingsData = null;
    this.dashboardService.getDemographics(this.provider.id).subscribe(
      (res: any) => {
        this.settingsData = {
          sections: [
            {
              title: 'Request Details',
              id: 'default',
              collapse: this.isCollapsedDemo,

              fields: this.toKeyValuePair({
                SITransactionKey: res.SITransactionKey,
                ModuleTransactionId: res.SITransactionKey,
                ResponseCode: res.ResponseCode,
                ResponseType: res.ResponseType,
                ResponseSource: res.ResponseSource,
                ResponseMessage: res.ResponseMessage,
                ResponseDetails: res.ResponseDetails,
                BusinessFlow: res.BusinessFlow,
                StateCode: res.StateCode,
                RequestorSystem: res.RequestorSystem,
                RequestTimestamp: res.RequestTimestamp,
              }),
            },

            {
              id: 'default',

              title: 'Provider Demographics',
              fields: this.toKeyValuePair(
                res.ProviderInformation.ProviderDemographics
              ),
            },

            {
              id: 'ProviderAddress',
              title: 'Provider Address',
              rows: this.forMultipleItems(
                res.ProviderInformation.ProviderAddress.Address
              ),
              fields: [],
            },
            {
              id: 'default',
              title: 'Provider Contact',
              fields: this.toKeyValuePair(
                res.ProviderInformation.ProviderContact.Contact[0]
              ),
            },
            {
              id: 'default',
              title: 'Provider Application',
              fields: this.toKeyValuePair(
                res.ProviderInformation.ProviderApplication.Application[0]
              ),
            },
          ],
        };

        if(!this.isMobile){
          this.showToasts();
        }

      },
      (error) => {
        if (error.status === 401) {
          this.logout();
        }
        const warnings = error.error.ErrorMessage.split(';') // create the array of errors (delimited by ;)
          .map((el: any) => {
            // normalizing the error messages begins
            // strip " and :
            const trimmed = el.replace('"', '').split(':');
            // get the element after the : (or return the original if it didn't split) and trim the result
            let target;

            if (trimmed.length > 0) {
              if (trimmed[0] === 'string expected R0002') {
                target = trimmed.slice(1, trimmed.length).join('');
              } else {
                target = trimmed[trimmed.length - 1].trim();
              }
            } else {
              target = trimmed[0];
            }

            // capitalize the first letter and remove any extra " chars
            const sentence = target.length
              ? target.charAt(0).toUpperCase() +
                target.slice(1)?.replace('"', '')
              : '';
            // add punctuation to the end if it's not already there
            return sentence.charAt(sentence.length - 1) === '.'
              ? sentence
              : `${sentence}.`;
          });
        const message = warnings.join('\n\n'); // join back to new string with line breaks and return

        this.toastr.error(message, 'ERROR', {
          timeOut: 6000,
          progressBar: true,
          newestOnTop: true,
        });
      }
    );
  }

  async logout() {
    await this.authService.logout(); // Logout through AuthFacadeService
  }

  onBackClick(){
    this.router.navigate(['si','home']);
  }

  showToasts(){
    this.toastr.success('Security Check Completed', 'SUCCESS', {
      timeOut: 6000,
      progressBar: true,
      newestOnTop: true,
    });
    this.toastr.success('Validation Check Completed', 'SUCCESS', {
      timeOut: 6000,
      progressBar: true,
      newestOnTop: true,
    });
    this.toastr.success('Logging Information Updated', 'SUCCESS', {
      timeOut: 6000,
      progressBar: true,
      newestOnTop: true,
    });
    this.toastr.success('Filtering Rules Applied', 'SUCCESS', {
      timeOut: 6000,
      progressBar: true,
      newestOnTop: true,
    });
    this.toastr.success('Masking Rules Applied', 'SUCCESS', {
      timeOut: 6000,
      progressBar: true,
      newestOnTop: true,
    });
  }
}
