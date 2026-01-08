import { Component, Inject, OnInit } from '@angular/core';
import { AuthService } from '../shared/service/auth.service';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';
import { environment } from 'src/environments/environment.prod';


@Component({
    selector: 'app-logout',
    templateUrl: './logout.component.html',
    styleUrls: ['./logout.component.scss'],
    standalone: true,
})
export class LogoutComponent implements OnInit {

  envB2CPostLogoutHomePage = environment.envB2CPostLogoutHomePage;


  constructor(
    @Inject(AUTH_SERVICE) private authService: AuthService,
  ) {}

  async ngOnInit() {
    this.authService.postLogout();
    window.location.href  = this.envB2CPostLogoutHomePage;
  }

}
