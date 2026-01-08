import { Component,Inject } from '@angular/core';
import { MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AuthService } from '../shared/service/auth.service';
import { AUTH_SERVICE } from '../shared/service/auth-service.token';

@Component({
    selector: 'app-session-idle-dialog',
    templateUrl: './session-idle-dialog.component.html',
    styleUrls: ['./session-idle-dialog-component.scss'],
    imports: [MatDialogTitle, MatDialogContent, MatDialogActions]
})
export class SessionIdleDialogComponent {
constructor(
    private dialogRef: MatDialogRef<SessionIdleDialogComponent>,
    private router: Router,
    @Inject(AUTH_SERVICE) public authService: AuthService,
  ) {}

  login() {
    this.dialogRef.close();
    this.authService.login();
  }
}
