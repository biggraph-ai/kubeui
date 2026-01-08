import { Component, inject, Inject, OnInit, ViewChild } from '@angular/core';
import { MatSelect } from '@angular/material/select';
import { cloneDeep, trim } from 'lodash-es';
import { ToastrService } from 'ngx-toastr';
import { DashboardService } from '../shared/service/dashboard.service';
import { RoleService } from '../shared/service/role.service';
import { Router } from '@angular/router';
import { AUTH_SERVICE } from "../shared/service/auth-service.token";
import { AuthService } from "../shared/service/auth.service";
import { FooterComponent } from '../shared/footer/footer.component';
import { FormsModule } from '@angular/forms';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { MatOption } from '@angular/material/core';
import { MatFormField } from '@angular/material/form-field';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { NgClass } from '@angular/common';
import { DtrumApi } from '@dynatrace/dtrum-api-types/dtrum';

interface ITab {
  title: string;
  content: string;
  removable: boolean;
  disabled: boolean;
  active?: boolean;
  customClass?: string;
  id: string;
}

@Component({
    selector: 'app-settings',
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.scss'],
    imports: [
        NgClass,
        BsDropdownModule,
        MatFormField,
        MatSelect,
        MatOption,
        ButtonsModule,
        FormsModule,
        FooterComponent
    ]
})
export class SettingsComponent implements OnInit {
  @ViewChild(MatSelect, { static: false }) matSelect!: MatSelect;
  toastr = inject(ToastrService);
  tabs: ITab[] = [
    {
      title: 'Data Filtering',
      content: '',
      removable: false,
      disabled: false,
      active: true,
      id: 'data-filtering',
    },
    {
      title: 'Logging',
      content: '',
      removable: false,
      disabled: false,
      id: 'logging',
    },
    {
      title: 'Error Messages',
      content: '',
      removable: false,
      disabled: false,
      id: 'error-messages',
    },
  ];

  radioModel = '';

  settingsData: any;
  selectedFirstStep: any;
  selectedSecondStep: any;
  selectedThirdStep: any;
  showFilterPanel: boolean = true;
  finalResult: any[] = [];
  filterList: any;
  allowEdit = false;
  filterData: any[] = [];
  showError = false;
  errorMessage: any;
  firstStep: {
    label: string;
    id: string;
    selected: boolean;
  }[] = [
      {
        label: 'Data Filtering',
        id: 'df',
        selected: true,
      },
      {
        label: 'Logging',
        id: 'log',
        selected: false,
      },
      {
        label: 'Error Messages',
        id: 'er',
        selected: false,
      },
    ];

  secondStep: any[] = [];
  thirdStep = [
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
  private email: string | undefined;
  constructor(
    private dashboardService: DashboardService,
    private roleService: RoleService,
    private _router: Router, @Inject(AUTH_SERVICE) private authService: AuthService
  ) { }

  ngOnInit() {
    this.authService.getEmail().subscribe((email) => {
      this.email = email;
    });
    this.dashboardService.getData().subscribe((res) => {
      this.settingsData = res;
    });
    this.onFirstStepClick(this.firstStep[0]);
    this.secondStep = this.setSecondStep();
    if (typeof window.dtrum !== 'undefined') {
      (window.dtrum as DtrumApi).enterAction('loading of page /si/settings-page');
    }
  }

  /* istanbul ignore next */
  onTabClick(tab: any) {
    this.selectedSecondStep = null;
    this.selectedThirdStep = null;
    this.radioModel = '';
    this.matSelect.value = null;

    const k = this.firstStep.find((item) => item.label === tab.title);
    this.tabs = this.tabs.map((k) => {
      return {
        ...k,
        active: k.id === tab.id,
      };
    });
    this.onFirstStepClick(k);
  }

  onFirstStepClick(item: any) {
    this.selectedFirstStep = item;
    this.firstStep = this.firstStep.map((x) => {
      return {
        ...x,
        selected: x.label === item.title,
      };
    });
  }

  onSecondStepClick(e: any) {
    this.selectedThirdStep = null;
    this.radioModel = '';

    const item = this.secondStep.find((item) => item.id === e.value);

    this.selectedSecondStep = item;
    this.secondStep = this.secondStep.map((x) => {
      return {
        ...x,
        selected: x.label === item.label,
      };
    });
  }

  onThirdStepClick(item: any) {
    this.selectedThirdStep = item;
    this.thirdStep = this.thirdStep.map((x) => {
      return {
        ...x,
        selected: x.label === item.label,
      };
    });
    this.onRefineClick();
  }

  onButtonClick(title: any) {
    this.allowEdit = false;
    const k = this.thirdStep.find((item) => item.label === title);
    this.onThirdStepClick(k);
  }

  onRefineClick() {
    if (this.selectedFirstStep.id === 'df') {
      this.firstSetpCall('filterList');
    }
    if (this.selectedFirstStep.id === 'log') {
      this.firstSetpCall('logFieldList');
    }
    if (this.selectedFirstStep.id === 'er') {
      this.firstSetpCall('errorCodeList');
    }
  }

  secondStepCall() {
    if (this.selectedThirdStep.id === 'Inquire') {
      this.dashboardService.getLoggingInquiry().subscribe((res: any) => {
        this.filterList = res;
        this.filterData = cloneDeep(res.FilterList);
        this.showError = false;
      });
    }

    if (this.selectedThirdStep.id === 'Create') {
      this.dashboardService.getLoggingCreate().subscribe((res: any) => {
        this.filterList = res;
        this.filterData = cloneDeep(res.FilterList);
        this.showError = false;
      });
    }

    if (this.selectedThirdStep.id === 'Update') {
      this.dashboardService.getLoggingUpdate().subscribe((res: any) => {
        this.filterList = res;
        this.filterData = cloneDeep(res.FilterList);
        this.showError = false;
      });
    }
  }

  thirdSetpCall() {
    if (this.selectedThirdStep.id === 'Inquire') {
      this.dashboardService.getErrorMocksInquire().subscribe((res: any) => {
        this.filterList = res;
        this.filterData = cloneDeep(res.FilterList);
        this.showError = false;
      });
    }

    if (this.selectedThirdStep.id === 'Create') {
      this.dashboardService.getErrorMocksCreate().subscribe((res: any) => {
        this.filterList = res;
        this.filterData = cloneDeep(res.FilterList);
        this.showError = false;
      });
    }

    if (this.selectedThirdStep.id === 'Update') {
      this.dashboardService.getErrorMocksUpdate().subscribe((res: any) => {
        this.filterList = res;
        this.filterData = cloneDeep(res.FilterList);
        this.showError = false;
      });
    }
  }

  firstSetpCall(config: string) {
    const label = this.selectedThirdStep.id + this.selectedSecondStep.label;
    this.dashboardService
      .getSettings(this.selectedSecondStep.id, label, config)
      .subscribe(
        (res: any) => {
          if (res) {
            this.filterList = res;
            if (config === 'logFieldList') {
              this.filterData = res.LogOptionalFields.map((item: any) => {
                return Object.keys(item).map((key) => {
                  return {
                    Filter: item[key],
                    Module: key,
                  };
                });
              })[0];
            } else if (config === 'errorCodeList') {
              this.filterData = cloneDeep(res.ErrorCodeList);
            } else {
              this.filterData = cloneDeep(res.FilterList);
            }

            this.showError = false;
          }
        },
        (error) => {
          this.showError = true;
          this.errorMessage = `${error.error.BusinessFlow} Business flow is not configured. Please complete setup in SI-Config table.`;
        }
      );

    this.showFilterPanel = false;
  }

  isMatch(source: any[], array2: any[]) {
    // checks whether an element is even
    const even = (element: any) => array2.includes(element);

    return source.some(even);
  }

  setSecondStep() {
    const roles = this.roleService.getRoles();

    const providerRoles = ['gwt_int_si_gwt_internal', 'gwt_int_si_prv_admin'];

    const memberRoles = ['gwt_int_si_gwt_internal', 'gwt_int_si_mem_admin'];

    const claimRoles = ['gwt_int_si_gwt_internal'];

    return [
      {
        label: 'Provider',
        id: 'PRV',
        selected: false,
        show: this.isMatch(roles, providerRoles),
      },
      {
        label: 'Member',
        id: 'MEM',
        selected: false,
        show: this.isMatch(roles, memberRoles),
      },
      {
        label: 'Claim',
        id: 'CLM',
        selected: false,
        show: this.isMatch(roles, claimRoles),
      },
    ];
  }

  shouldAllowEdit(event: Event) {
    this.allowEdit = true;
  }


  /* istanbul ignore next */
  onSubmit() {
    const payload: any = {
      Module: this.filterList.Module,
      BusinessFlow: this.filterList.BusinessFlow,
      FilterList: this.filterData,
      Version: this.filterList.Version,
      UserEmail: this.email,
    };

    if (this.selectedFirstStep.id === 'log') {
      payload.ConfigFields = [
        {
          Request: payload.FilterList[0].Filter,
          Response: payload.FilterList[1].Filter,
        },
      ];

      delete payload.FilterList;
    }

    if (this.selectedFirstStep.id === 'er') {
      payload.ErrorCodeList = this.filterData;
      delete payload.FilterList;
    }

    this.dashboardService
      .setSettings(
        this.selectedSecondStep.id,
        this.selectedThirdStep.id,
        payload,
        this.selectedFirstStep.id
      )
      .subscribe((res) => {
        this.onRefineClick();
        this.allowEdit = false;

        if (this.selectedFirstStep.id === 'df') {
          this.toastr.success(
            'Data Filtering Rules submitted successfully',
            'SUCCESS',
            {
              timeOut: 6000,
              progressBar: true,
              newestOnTop: true,
            }
          );
        }

        if (this.selectedFirstStep.id === 'log') {
          this.toastr.success(
            'Additional Logging Values submitted successfully',
            'SUCCESS',
            {
              timeOut: 6000,
              progressBar: true,
              newestOnTop: true,
            }
          );
        }

        if (this.selectedFirstStep.id === 'er') {
          this.toastr.success(
            'Error Messages Customizations submitted successfully',
            'SUCCESS',
            {
              timeOut: 6000,
              progressBar: true,
              newestOnTop: true,
            }
          );
        }
      },
        (error) => {
          // Handle stale data response.
          if (error && error.status === 409 && error.error) {
            const message = error.error['ResponseMessage'] || 'Error';
            this.toastr.warning(message, 'FAILURE', {
              timeOut: 6000,
              progressBar: true,
              newestOnTop: true,
            });
          }
          if (error && error.status === 500) {
            const message = 'An unexpected issue occurred while processing your request. Please refresh the current page and try again.'
            this.toastr.warning(message, 'FAILURE', {
              timeOut: 6000,
              progressBar: true,
              newestOnTop: true,
            });
          }
        }
      );
  }

  getChanges() {
    return this.filterData.filter(
      (res, index) => res.Filter !== this.filterList.FilterList[index].Filter
    );
  }

  disableSubmit() {
    if (this.filterData && this.filterData.length) {
      const k = this.filterData.filter((res) => {
        return !!trim(res.Filter) || !!trim(res.Message);
      });

      return k.length !== this.filterData.length;
    } else return null;
  }

  onBackClick() {
    this._router.navigate(['si', 'home']);
  }
}
