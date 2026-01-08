import { OidcSecurityService } from 'angular-auth-oidc-client';
import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'app-oidc-callback-component',
    template: '',
    styles: [``],
    standalone: false
})
export class OidcCallbackComponentComponent implements OnInit {

constructor(private _oidcSecurityService: OidcSecurityService) { }

  ngOnInit(): void {
    this._oidcSecurityService.checkAuth().subscribe();
  }

}
