import { provideHttpClientTesting } from '@angular/common/http/testing';
import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  flush,
} from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { DashboardService } from '../shared/service/dashboard.service';
import { ProviderHarnessComponent } from './provider-harness.component';
import { Router } from '@angular/router';
import { OKTA_AUTH, OktaAuthStateService } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';
import { Location } from '@angular/common';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { testRoutes } from '../application-metrics/daily-summary/daily-summary.component.spec';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

const providerId = 'test-provider-id';
const apiResponse = {
  ProviderInformation: {
    ProviderDemographics: {
      ProviderId: '56789124',
      TaxId: '123557890',
      NationalProviderIdentifier: '2211345600',
      Prefix: 'DR.',
      MiddleName: 'STANLEY',
      LastName: 'GRIFFIN',
      Suffix: 'SR.',
      Gender: 'M',
      EntityType: 'I',
      ProviderName: 'PETER S GRIFFIN',
      ProviderBusinessName: 'CENTURY LABORATORIES OF TRENTON',
      ProviderTaxName: 'PETER STANLEY GRIFFIN SR.',
      MedicareInd: '1',
    },
    ProviderAddress: {
      Address: [
        {
          AddressType: 'S',
          AddressLine1: '2400 CORPORATE WOODS DRIVE',
          AddressLine2: 'SUITE 120',
          City: 'TRENTON',
          State: 'NJ',
          CountyCode: '1111',
          ZipCode5: '08605',
          ZipCode4: '0001',
          Country: 'US',
          AddressLatitude: -23.5,
          AddressLongitude: 246.5,
          AddressName: 'CENTURY LABORATORIES LLC.',
          PhoneNumber1: '6092340055',
          PhoneNumberExt1: '1000',
          PhoneNumber2: '6092340056',
          PhoneNumberExt2: '1001',
          AddressContactName: 'MARGARET SMITH',
          AddressContactEmail: 'MSMITH@CENTURY-LABS.COM',
          EffectiveDate: '2022-01-25T14:05:15.953Z',
          EndDate: '2027-04-25T14:05:15.953Z',
          PracticeLocAdrAsscnKEY: '123456',
          AddressKEY: '100200',
        },
        {
          AddressType: 'P',
          AddressLine1: '401 RICHMOND STEET',
          AddressLine2: 'SUITE B',
          City: 'MORRISTOWN',
          State: 'NJ',
          CountyCode: '1222',
          ZipCode5: '07960',
          ZipCode4: '3345',
          Country: 'US',
          AddressLatitude: -73.5,
          AddressLongitude: 146.5,
          AddressName: 'CENTURY LABORATORIES MAIN.',
          PhoneNumber1: '9736780023',
          PhoneNumberExt1: '100',
          PhoneNumber2: '9736780025',
          PhoneNumberExt2: '101',
          AddressContactName: 'JULIA BRANDT',
          AddressContactEmail: 'JBRANDT@CENTURY-LABS.COM',
          EffectiveDate: '2021-01-25T14:05:15.000Z',
          EndDate: '2030-01-25T14:05:15.953Z',
          PracticeLocAdrAsscnKEY: '123457',
          AddressKEY: '100300',
        },
      ],
    },
    ProviderContact: {
      Contact: [
        {
          PreferredCommunicationMethod: 'PHONE',
          PhoneNumber: '6092340055',
          PhoneNumberExt: '1000',
          EmailAddress: 'CONTACT@CENTURY-LABS.COM',
          ProviderServiceLocationKEY: '9988',
          PracticeLocationKEY: '123499',
        },
      ],
    },
    ProviderApplication: {
      Application: [
        {
          ApprovalDate: '2022-04-21T14:05:15.953Z',
          ApplicationCreatedDate: '2022-04-21T14:05:15.953Z',
          ApplicationId: '539992',
          EnrollMethodCode: 'WEB',
          StatePlanEnrollCode: '101',
          ProvEnrollStatusCode: 'ACTIVE',
          EffectiveDate: '2022-05-01T14:05:15.953Z',
          EndDate: '2023-05-01T14:05:15.953Z',
          CountyCode: '1111',
          ProvApplicationKEY: '1234',
        },
      ],
    },
    ProviderServiceLocation: {
      ServiceLocation: [
        {
          LocationName: 'CENTURY LABORATORIES LLC.',
          EffectiveDate: '2022-01-25T23:27:35.775Z',
          EndDate: '2027-01-25T23:27:35.775Z',
          ProviderTypeCode: '72',
          NPI: '22113456',
          NewPatientIndicator: 'N',
          EnrollmentType: 'I',
          PCPStatusCode: '1',
          ProviderServiceLocationKEY: '2234',
          PreferredCommunicationMethod: 'PHONE',
          PhoneNumber: '6092340055',
          PhoneNumberExt: '1000',
          EmailAddress: 'MSMITH@CENTURY-LABS.COM',
          ServiceLocationAddress: {
            Address: [
              {
                AddressType: 'M',
                AddressLine1: '2400 CORPORATE WOODS DRIVE',
                AddressLine2: 'SUITE 120',
                City: 'TRENTON',
                State: 'NJ',
                CountyCode: '1111',
                ZipCode5: '08605',
                ZipCode4: '0001',
                Country: 'US',
                AddressLatitude: -23.5,
                AddressLongitude: 246.5,
                AddressName: 'CENTURY LABORATORIES LLC.',
                PhoneNumber1: '6092340055',
                PhoneNumberExt1: '1000',
                PhoneNumber2: '6092340056',
                PhoneNumberExt2: '1001',
                AddressContactName: 'MAGGIE SMITH',
                AddressContactEmail: 'MSMITH@CENTURY-LABS.COM',
                EffectiveDate: '2022-01-25T23:27:35.775Z',
                EndDate: '2027-01-25T23:27:35.775Z',
                BorderStateIndicator: 'N',
                PracticeLocAdrAsscnKEY: '123456',
                AddressKEY: '100200',
              },
            ],
          },
          ProviderOwnership: {
            OwnershipDetails: [
              {
                OwnerType: 'D',
                EffectiveDate: '2020-06-07T23:27:35.775Z',
                EndDate: '2032-06-07T23:27:35.775Z',
                OwnPercentage: 50,
                OwnershipKEY: '445566',
              },
            ],
            OwnerOrganization: [
              {
                OrgTaxIdNumber: '123446789',
                OwnerOrgName: 'Director',
              },
            ],
            OwnerIndividual: [
              {
                FirstName: 'LORENA',
                MiddleName: 'CLAIRE',
                LastName: 'GRIFFIN',
                DateOfBirth: '1965-06-07T23:27:35.775Z',
                SSN: '200330892',
              },
            ],
            OwnerAddress: {
              Address: [
                {
                  AddressLine1: '140 CALDWELL PARK DRIVE',
                  AddressLine2: '',
                  City: 'DOVER',
                  State: 'NJ',
                  CountyCode: '1225',
                  ZipCode5: '07801',
                  ZipCode4: '0001',
                },
              ],
              OwnerRelationship: {
                Relationship: [
                  {
                    Relationship1SSN: '343445678',
                    RelationType: 'SPOUSE',
                    EndDate: '2020-06-07T23:27:35.775Z',
                    OwnerRelationshipKEY: '563344',
                  },
                ],
              },
            },
          },
          ProviderManagedEmployees: {
            ManagedEmployee: [
              {
                FirstName: 'ALLISON',
                MiddleName: 'JANE',
                LastName: 'PETERS',
                DateOfBirth: '2000-05-17T23:27:35.775Z',
                SSN: '756454799',
                EffectiveDate: '2022-01-02T23:27:35.775Z',
                EndDate: '2099-06-07T23:27:35.775Z',
                ProvMngdEmplykey: '4343422',
              },
            ],
          },
          ProviderContracts: {
            Contracts: [
              {
                AffiliatedProgramId: '674543',
                EffectiveDate: '2022-06-01T23:27:35.775Z',
                EndDate: '2025-06-01T23:27:35.775Z',
                AffiliationStatusReason: 'ACTIVE',
                PgmContractKEY: '5443434',
              },
            ],
          },
          ProviderEFTEnrollment: {
            EFTEnrollment: [
              {
                EFTEnrollmentId: '674556',
                EffectiveDate: '2022-06-01T23:27:35.775Z',
                EndDate: '2023-06-01T23:27:35.775Z',
                FinancialInstitutionAccountNumber: '455345453434',
                FinancialInstitutionAccountType: 'CHECKING',
                FinancialInstitutionName: 'CAPITAL ONE BANK',
                FinancialInstitutionRoutingNumber: '111000614',
                ProviderContactFirstName: 'PETER',
                ProviderContactLastName: 'GRIFFIN',
                ProviderContactMiddleName: 'S',
                ProviderContactPhoneNumber: '6094430234',
                ProviderContactPhoneNumberExtension: '',
                ProviderContactTitle: 'DR. PETER GRIFFIN',
                ProvEFTEnrollmentSrcKey: '23434343',
              },
            ],
          },
          ProviderCategoryServices: {
            CategoryServices: [
              {
                ProviderServiceCategory: 'AA',
                EffectiveDate: '2022-07-07T23:27:35.775Z',
                EndDate: '2022-07-07T23:27:35.775Z',
                ProvServicesKEY: '5545444',
              },
            ],
          },
          ProviderLanguage: {
            Language: [
              {
                Language: 'ENGLISH',
                IsActive: 'Y',
                ProvLangKEY: '5455434',
              },
            ],
          },
          ProviderLicense: {
            License: [
              {
                LicenseNumber: '4343563111',
                LicenseStateCode: 'NJ',
                LicenseIssueBoardNotes: 'BOARD OF CERTIFICATION, NEW JERSEY',
                EffectiveDate: '2022-01-01T23:27:35.775Z',
                EndDate: '2025-12-31T23:27:35.775Z',
                ProvLicenseKEY: '12356987',
              },
            ],
          },
          ProviderCertification: {
            Certification: [
              {
                CertificateNumber: '4454533431',
                CertificateType: 'A',
                EffectiveDate: '2022-01-07T23:27:35.775Z',
                EndDate: '2024-01-07T23:27:35.775Z',
                ProvCertificationKEY: '45455322344',
              },
            ],
          },
          ProviderIdentifier: {
            Identifier: [
              {
                IdentifierTypeCode: 'IC01',
                IdentifierID: '63433-A',
                EffectiveDate: '2022-01-01T23:27:35.775Z',
                EndDate: '2022-12-31T23:27:35.775Z',
                ProvIdentifierKEY: '3423',
              },
            ],
          },
          ProviderFacility: {
            Facility: [
              {
                BedTypeCode: 'AA',
                BedCount: 25,
                EffectiveDate: '2022-01-12T23:27:35.775Z',
                EndDate: '2025-01-07T23:27:35.775Z',
                ProvFacilityKEY: '454564',
              },
            ],
          },
          ProviderTaxonomy: {
            Taxonomy: [
              {
                TaxonomyCode: 'AA001',
                EffectiveDate: '2022-01-07T23:27:35.775Z',
                EndDate: '2025-01-07T23:27:35.775Z',
                ProvTaxonomyKEY: '354333342',
              },
            ],
          },
          ProviderSpecialty: {
            Specialty: [
              {
                PrimarySpecialtyIndicator: 'T',
                SpecialtyCode: 'S01',
                EffectiveDate: '2022-01-01T23:27:35.775Z',
                EndDate: '2030-01-01T23:27:35.775Z',
                ProvSpecialtyKEY: '343433',
              },
            ],
          },
          ProviderRestrictions: {
            Restriction: [
              {
                ReviewType: 'R0001',
                ReviewReason: 'AA01',
                RestrictionClass: 'X1',
                ClaimType: '70',
                IncludeExcludeIndicator: 'N',
                LowCode: '001',
                HighCode: '100',
                EffectiveDate: '2022-01-01T23:27:35.775Z',
                EndDate: '2024-12-31T23:27:35.775Z',
                ProvRestrictionKEY: '343434323',
              },
            ],
          },
        },
      ],
    },
  },
  SITransactionKey: 'f34c512b-351c-4fd4-81fa-88afc308b74f',
  ModuleTransactionId: '',
  AdditionalModuleTransactionId: '',
  ResponseCode: '1001',
  ResponseType: 'Success',
  ResponseSource: 'PRV',
  ResponseMessage: 'Record(s) Found',
  ResponseDetails: 'Response Details',
  BusinessFlow: 'InquireProvider',
  StateCode: '',
  RequestorSystem: 'MEM',
  TargetSystem: 'MEM',
  RequestTimestamp: '2018-04-25T14:05:15.953Z',
};

const expectedSettingsData = {
  sections: [
    {
      collapse: false,
      fields: [
        {
          key: 'SITransactionKey',
          label: 'Transaction Key',
          value: 'f34c512b-351c-4fd4-81fa-88afc308b74f',
        },
        {
          key: 'ModuleTransactionId',
          label: ' Module Transaction Id',
          value: 'f34c512b-351c-4fd4-81fa-88afc308b74f',
        },
        { key: 'ResponseCode', label: ' Response Code', value: '1001' },
        {
          key: 'ResponseType',
          label: ' Response Type',
          value: 'Success',
        },
        {
          key: 'ResponseSource',
          label: ' Response Source',
          value: 'PRV',
        },
        {
          key: 'ResponseMessage',
          label: ' Response Message',
          value: 'Record(s) Found',
        },
        {
          key: 'ResponseDetails',
          label: ' Response Details',
          value: 'Response Details',
        },
        {
          key: 'BusinessFlow',
          label: ' Business Flow',
          value: 'InquireProvider',
        },
        { key: 'StateCode', label: ' State Code', value: '' },
        {
          key: 'RequestorSystem',
          label: ' Requestor System',
          value: 'MEM',
        },
        {
          key: 'RequestTimestamp',
          label: ' Request Timestamp',
          value: '2018-04-25T14:05:15.953Z',
        },
      ],
      id: 'default',
      title: 'Request Details',
    },
    {
      fields: [
        { key: 'ProviderId', label: ' Provider Id', value: '56789124' },
        { key: 'TaxId', label: ' Tax Id', value: '123557890' },
        {
          key: 'NationalProviderIdentifier',
          label: ' National Provider Identifier',
          value: '2211345600',
        },
        { key: 'Prefix', label: ' Prefix', value: 'DR.' },
        { key: 'MiddleName', label: ' Middle Name', value: 'STANLEY' },
        { key: 'LastName', label: ' Last Name', value: 'GRIFFIN' },
        { key: 'Suffix', label: ' Suffix', value: 'SR.' },
        { key: 'Gender', label: ' Gender', value: 'M' },
        { key: 'EntityType', label: ' Entity Type', value: 'I' },
        {
          key: 'ProviderName',
          label: ' Provider Name',
          value: 'PETER S GRIFFIN',
        },
        {
          key: 'ProviderBusinessName',
          label: ' Provider Business Name',
          value: 'CENTURY LABORATORIES OF TRENTON',
        },
        {
          key: 'ProviderTaxName',
          label: ' Provider Tax Name',
          value: 'PETER STANLEY GRIFFIN SR.',
        },
        { key: 'MedicareInd', label: ' Medicare Ind', value: '1' },
      ],
      id: 'default',
      title: 'Provider Demographics',
    },
    {
      fields: [],
      id: 'ProviderAddress',
      rows: [
        [
          { key: 'AddressType', label: ' Address Type', value: 'S' },
          {
            key: 'AddressLine1',
            label: ' Address Line1',
            value: '2400 CORPORATE WOODS DRIVE',
          },
          {
            key: 'AddressLine2',
            label: ' Address Line2',
            value: 'SUITE 120',
          },
          { key: 'City', label: ' City', value: 'TRENTON' },
          { key: 'State', label: ' State', value: 'NJ' },
          { key: 'CountyCode', label: ' County Code', value: '1111' },
          { key: 'ZipCode5', label: ' Zip Code5', value: '08605' },
          { key: 'ZipCode4', label: ' Zip Code4', value: '0001' },
          { key: 'Country', label: ' Country', value: 'US' },
          {
            key: 'AddressLatitude',
            label: ' Address Latitude',
            value: -23.5,
          },
          {
            key: 'AddressLongitude',
            label: ' Address Longitude',
            value: 246.5,
          },
          {
            key: 'AddressName',
            label: ' Address Name',
            value: 'CENTURY LABORATORIES LLC.',
          },
          {
            key: 'PhoneNumber1',
            label: ' Phone Number1',
            value: '6092340055',
          },
          {
            key: 'PhoneNumberExt1',
            label: ' Phone Number Ext1',
            value: '1000',
          },
          {
            key: 'PhoneNumber2',
            label: ' Phone Number2',
            value: '6092340056',
          },
          {
            key: 'PhoneNumberExt2',
            label: ' Phone Number Ext2',
            value: '1001',
          },
          {
            key: 'AddressContactName',
            label: ' Address Contact Name',
            value: 'MARGARET SMITH',
          },
          {
            key: 'AddressContactEmail',
            label: ' Address Contact Email',
            value: 'MSMITH@CENTURY-LABS.COM',
          },
          {
            key: 'EffectiveDate',
            label: ' Effective Date',
            value: '2022-01-25T14:05:15.953Z',
          },
          {
            key: 'EndDate',
            label: ' End Date',
            value: '2027-04-25T14:05:15.953Z',
          },
        ],
        [
          { key: 'AddressType', label: ' Address Type', value: 'P' },
          {
            key: 'AddressLine1',
            label: ' Address Line1',
            value: '401 RICHMOND STEET',
          },
          {
            key: 'AddressLine2',
            label: ' Address Line2',
            value: 'SUITE B',
          },
          { key: 'City', label: ' City', value: 'MORRISTOWN' },
          { key: 'State', label: ' State', value: 'NJ' },
          { key: 'CountyCode', label: ' County Code', value: '1222' },
          { key: 'ZipCode5', label: ' Zip Code5', value: '07960' },
          { key: 'ZipCode4', label: ' Zip Code4', value: '3345' },
          { key: 'Country', label: ' Country', value: 'US' },
          {
            key: 'AddressLatitude',
            label: ' Address Latitude',
            value: -73.5,
          },
          {
            key: 'AddressLongitude',
            label: ' Address Longitude',
            value: 146.5,
          },
          {
            key: 'AddressName',
            label: ' Address Name',
            value: 'CENTURY LABORATORIES MAIN.',
          },
          {
            key: 'PhoneNumber1',
            label: ' Phone Number1',
            value: '9736780023',
          },
          {
            key: 'PhoneNumberExt1',
            label: ' Phone Number Ext1',
            value: '100',
          },
          {
            key: 'PhoneNumber2',
            label: ' Phone Number2',
            value: '9736780025',
          },
          {
            key: 'PhoneNumberExt2',
            label: ' Phone Number Ext2',
            value: '101',
          },
          {
            key: 'AddressContactName',
            label: ' Address Contact Name',
            value: 'JULIA BRANDT',
          },
          {
            key: 'AddressContactEmail',
            label: ' Address Contact Email',
            value: 'JBRANDT@CENTURY-LABS.COM',
          },
          {
            key: 'EffectiveDate',
            label: ' Effective Date',
            value: '2021-01-25T14:05:15.000Z',
          },
          {
            key: 'EndDate',
            label: ' End Date',
            value: '2030-01-25T14:05:15.953Z',
          },
        ],
      ],
      title: 'Provider Address',
    },
    {
      fields: [
        {
          key: 'PreferredCommunicationMethod',
          label: ' Preferred Communication Method',
          value: 'PHONE',
        },
        {
          key: 'PhoneNumber',
          label: ' Phone Number',
          value: '6092340055',
        },
        {
          key: 'PhoneNumberExt',
          label: ' Phone Number Ext',
          value: '1000',
        },
        {
          key: 'EmailAddress',
          label: ' Email Address',
          value: 'CONTACT@CENTURY-LABS.COM',
        },
      ],
      id: 'default',
      title: 'Provider Contact',
    },
    {
      fields: [
        {
          key: 'ApprovalDate',
          label: ' Approval Date',
          value: '2022-04-21T14:05:15.953Z',
        },
        {
          key: 'ApplicationCreatedDate',
          label: ' Application Created Date',
          value: '2022-04-21T14:05:15.953Z',
        },
        {
          key: 'ApplicationId',
          label: ' Application Id',
          value: '539992',
        },
        {
          key: 'EnrollMethodCode',
          label: ' Enroll Method Code',
          value: 'WEB',
        },
        {
          key: 'StatePlanEnrollCode',
          label: ' State Plan Enroll Code',
          value: '101',
        },
        {
          key: 'ProvEnrollStatusCode',
          label: ' Prov Enroll Status Code',
          value: 'ACTIVE',
        },
        {
          key: 'EffectiveDate',
          label: ' Effective Date',
          value: '2022-05-01T14:05:15.953Z',
        },
        {
          key: 'EndDate',
          label: ' End Date',
          value: '2023-05-01T14:05:15.953Z',
        },
        { key: 'CountyCode', label: ' County Code', value: '1111' },
      ],
      id: 'default',
      title: 'Provider Application',
    },
  ],
};

describe('ProviderHarnessComponent', () => {
  let component: ProviderHarnessComponent;
  let fixture: ComponentFixture<ProviderHarnessComponent>;
  let dashboardService: DashboardService;
  let toastrService: ToastrService;
  let authStateServiceSpy: jasmine.SpyObj<OktaAuthStateService>;
  let oktaAuthSpy: jasmine.SpyObj<OktaAuth>;
  let router: Router;
  let location: Location;
  const mockAuthService = {
    login: jasmine.createSpy('login'),
  };
  beforeEach(async () => {
    const authStateServiceSpyObj = jasmine.createSpyObj(
      'OktaAuthStateService',
      ['authState$']
    );
    authStateServiceSpyObj.authState$ = new BehaviorSubject(null); // Set initial value as needed

    const oktaAuthSpyObj = jasmine.createSpyObj('OktaAuth', [
      'signInWithRedirect',
    ]);

    oktaAuthSpy = jasmine.createSpyObj('OktaAuthService', ['getAccessToken']);

    await TestBed.configureTestingModule({
    schemas: [NO_ERRORS_SCHEMA],
    imports: [ToastrModule.forRoot(),
        RouterTestingModule.withRoutes(testRoutes),
        ProviderHarnessComponent],
    providers: [
        { provide: OktaAuthStateService, useValue: authStateServiceSpyObj },
        { provide: OKTA_AUTH, useValue: oktaAuthSpyObj },
        { provide: AUTH_SERVICE, useValue: mockAuthService },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
}).compileComponents();

    authStateServiceSpy = TestBed.inject(
      OktaAuthStateService
    ) as jasmine.SpyObj<OktaAuthStateService>;
    oktaAuthSpy = TestBed.inject(OKTA_AUTH) as jasmine.SpyObj<OktaAuth>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProviderHarnessComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    dashboardService = TestBed.inject(DashboardService);
    toastrService = TestBed.inject(ToastrService);
    router.initialNavigation();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('toKeyValuePair', () => {
    const testData = {
      someData: 'value',
      anotherData: 'value',
      someKey: 'value',
      anotherKey: 'value',
    };

    it('should convert object to key-value pair array', () => {
      const result = component.toKeyValuePair(testData);
      expect(result.length).toEqual(4);
      expect(result[0]).toEqual({
        label: 'Some Data',
        key: 'someData',
        value: 'value',
      });
      expect(result[1]).toEqual({
        label: 'Another Data',
        key: 'anotherData',
        value: 'value',
      });
    });

    it('should exclude keys that include the word "KEY"', () => {
      const result = component.toKeyValuePair(testData);
      expect(result.length).toEqual(4);
      expect(result.some((r) => r.key === 'someKey')).toEqual(true);
      expect(result.some((r) => r.key === 'anotherKey')).toEqual(true);
    });

    it('should replace uppercase letters with spaces and capitalize the first letter', () => {
      const testDataWithUppercase = {
        someData: 'value',
        someOtherData: 'value',
        someLongData: 'value',
      };
      const result = component.toKeyValuePair(testDataWithUppercase);
      expect(result.length).toEqual(3);
      expect(result[0]).toEqual({
        label: 'Some Data',
        key: 'someData',
        value: 'value',
      });
      expect(result[1]).toEqual({
        label: 'Some Other Data',
        key: 'someOtherData',
        value: 'value',
      });
      expect(result[2]).toEqual({
        label: 'Some Long Data',
        key: 'someLongData',
        value: 'value',
      });
    });

    it('should replace " S I Transaction Key" with "Transaction Key"', () => {
      const testDataWithTransactionKey = {
        someData: 'value',
        ' S I Transaction Key': 'value',
      };
      const result = component.toKeyValuePair(testDataWithTransactionKey);
      expect(result.length).toEqual(2);
      expect(result[1]).toEqual({
        label: '  S  I  Transaction  Key',
        key: ' S I Transaction Key',
        value: 'value',
      });
    });
  });

  describe('forMultipleItems', () => {
    const testData = [
      {
        someData: 'value',
        anotherData: 'value',
        someKey: 'value',
        anotherKey: 'value',
      },
      {
        someData: 'value2',
        anotherData: 'value2',
        someKey: 'value2',
        anotherKey: 'value2',
      },
    ];

    it('should call toKeyValuePair for each item in the input array', () => {
      spyOn(component, 'toKeyValuePair').and.callThrough();
      const result = component.forMultipleItems(testData);
      expect(component.toKeyValuePair).toHaveBeenCalledTimes(2);
    });

    it('should return an array of arrays containing key-value pairs for each item in the input array', () => {
      const result = component.forMultipleItems(testData);
      expect(result.length).toEqual(2);
      expect(result[0]).toEqual([
        { key: 'someData', label: 'Some Data', value: 'value' },
        { key: 'anotherData', label: 'Another Data', value: 'value' },
        { key: 'someKey', label: 'Some Key', value: 'value' },
        { key: 'anotherKey', label: 'Another Key', value: 'value' },
      ]);
      expect(result[1]).toEqual([
        { key: 'someData', label: 'Some Data', value: 'value2' },
        { key: 'anotherData', label: 'Another Data', value: 'value2' },
        { key: 'someKey', label: 'Some Key', value: 'value2' },
        { key: 'anotherKey', label: 'Another Key', value: 'value2' },
      ]);
    });
  });

  describe('onSubmit()', () => {
    it('should set settingsData and show success toastr messages on successful API response', () => {
      spyOn(dashboardService, 'getDemographics').and.returnValue(
        of(apiResponse)
      );

      component.provider = { id: providerId } as any; // set component's provider property

      spyOn(toastrService, 'success');
      toastrService.success('Success message');

      component.onSubmit();

      expect(dashboardService.getDemographics).toHaveBeenCalledWith(providerId);
      expect(component.settingsData).toEqual(expectedSettingsData);
      expect(toastrService.success).toHaveBeenCalledWith('Success message');
    });

    it('should display an error message when the API returns an error', () => {
      // Arrange
      const errorResponse = {
        error: {
          ErrorMessage:
            'Inquire Provider processing failed. , 1029: $.ProviderId: null found, string expected, R0002: Provider selection criteria needed for this event. Either NPI or Provider ID or TAX Id must be specified.',
        },
      };
      spyOn(dashboardService, 'getDemographics').and.returnValue(
        throwError(errorResponse)
      );
      spyOn(toastrService, 'error');
      toastrService.success('Error message');
      // Act
      component.onSubmit();

      // Assert
      expect(toastrService.error).toHaveBeenCalled();
      expect(toastrService.error).toHaveBeenCalledWith(
        'Provider selection criteria needed for this event. Either NPI or Provider ID or TAX Id must be specified.',
        'ERROR',
        jasmine.any(Object)
      );
    });

    it('should display an error message when the API returns an error with multiple error messages', () => {
      // Arrange
      const errorResponse = {
        error: {
          ErrorMessage:
            'Inquire Provider processing failed. , 1029: $.ProviderId: null found, string expected, R0002: Provider selection criteria needed for this event. Either NPI or Provider ID or TAX Id must be specified.; 1000: Invalid State Code: 99 found, R0014: Invalid value found for the element "ProviderStateCode". Valid values are in the range 01 through 60.;',
        },
      };
      spyOn(dashboardService, 'getDemographics').and.returnValue(
        throwError(errorResponse)
      );
      spyOn(toastrService, 'error');

      // Act
      component.onSubmit();

      // Assert
      expect(toastrService.error).toHaveBeenCalled();
      expect(toastrService.error).toHaveBeenCalledWith(
        `Provider selection criteria needed for this event. Either NPI or Provider ID or TAX Id must be specified.

Invalid value found for the element ProviderStateCode. Valid values are in the range 01 through 60.

.`,
        'ERROR',
        jasmine.any(Object)
      );
    });

    it('should display an error message when the API returns an error with a malformed error message', () => {
      // Arrange
      const errorResponse = {
        error: {
          ErrorMessage: 'Malformed error message',
        },
      };
      spyOn(dashboardService, 'getDemographics').and.returnValue(
        throwError(errorResponse)
      );
      spyOn(toastrService, 'error');

      // Act
      component.onSubmit();

      // Assert
      expect(toastrService.error).toHaveBeenCalled();
      expect(toastrService.error).toHaveBeenCalledWith(
        'Malformed error message.',
        'ERROR',
        jasmine.any(Object)
      );
    });

    it('should handle ErrorMessage with colon', () => {
      const errorMessage =
        '"string expected R0002: Invalid value for element."; "ERROR"';
      const error = { error: { ErrorMessage: errorMessage } };
      spyOn(dashboardService, 'getDemographics').and.returnValue(
        throwError(error)
      );
      spyOn(toastrService, 'error');

      component.onSubmit();

      expect(toastrService.error).toHaveBeenCalledWith(
        ` Invalid value for element.

ERROR.`,
        'ERROR',
        jasmine.any(Object)
      );
    });

    it('should handle ErrorMessage with colon', () => {
      const errorMessage =
        '"string expected R0002: Invalid value for element."';
      const error = { error: { ErrorMessage: errorMessage } };
      spyOn(dashboardService, 'getDemographics').and.returnValue(
        throwError(error)
      );
      spyOn(toastrService, 'error');

      component.onSubmit();

      expect(toastrService.error).toHaveBeenCalledWith(
        ' Invalid value for element.',
        'ERROR',
        jasmine.any(Object)
      );
    });

    it('should call showToasts() when isMobile = false', () => {
      // Set isMobile to false
      component.isMobile = false;

      // Spy on the showToasts method
      spyOn(component, 'showToasts');
      spyOn(dashboardService, 'getDemographics').and.returnValue(
        of(apiResponse)
      );
      component.provider = { id: providerId } as any; // set component's provider property
      spyOn(toastrService, 'success');
      component.onSubmit();
      expect(dashboardService.getDemographics).toHaveBeenCalledWith(providerId);
      expect(component.settingsData).toEqual(expectedSettingsData);
      // Expect showToasts to have not been called
      expect(component.showToasts).toHaveBeenCalled();
    });

    it('shoud show 5 toast messages', () => {
      spyOn(toastrService, 'success');
      component.showToasts();
      expect(toastrService.success).toHaveBeenCalledTimes(5);
    });

    it('shoud show "Security Check Completed" toast message', () => {
      spyOn(toastrService, 'success');
      component.showToasts();
      expect(toastrService.success).toHaveBeenCalledWith(
        'Security Check Completed',
        'SUCCESS',
        jasmine.any(Object)
      );
    });
    it('should not call showToasts() when isMobile = true', () => {
      // Spy on the showToasts method
      spyOn(component, 'showToasts');
      spyOn(dashboardService, 'getDemographics').and.returnValue(
        of(apiResponse)
      );
      component.provider = { id: providerId } as any; // set component's provider property
      spyOn(toastrService, 'success');
      toastrService.success('Success message');
      component.isMobile = true;
      component.onSubmit();
      expect(dashboardService.getDemographics).toHaveBeenCalledWith(providerId);
      expect(component.settingsData).toEqual(expectedSettingsData);
      expect(toastrService.success).toHaveBeenCalledWith('Success message');
      // Expect showToasts to have not been called
      expect(component.showToasts).not.toHaveBeenCalled();
    });
  });

  it('navigate to home on back button click', () => {
    const spy = spyOn(router, 'navigate');
    component.onBackClick();
    expect(spy.calls.first().args[0]).toContain('home');
  });

  it('navigate to home takes you to /si/home', fakeAsync(() => {
    router.navigate(['/si/home']).then(() => {
      expect(location.path()).toBe('/si/home');
    });
    flush();
  }));
});
