import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Idle, DEFAULT_INTERRUPTSOURCES } from '@ng-idle/core';
import { MatDialog } from '@angular/material/dialog';
import { SessionIdleDialogComponent } from '../../session-idle-dialog/session-idle-dialog.component';
import { environment } from 'src/environments/environment.prod';

@Injectable({
providedIn: 'root',
})
export class SessionIdleService {
private isIdleEnabled = false;
private sessionIdleTimeout = '';

constructor(private idle: Idle, private dialog: MatDialog, private http: HttpClient) {
    this.isIdleEnabled = environment.envShowSessionIdle
    this.sessionIdleTimeout = environment.envSessionIdleTimeout;
  }

  enableIdleTimeout() {
    if (!this.isIdleEnabled) return;
    this.idle.setIdle(Number(this.sessionIdleTimeout) * 60);
    this.idle.setTimeout(30); // 30 seconds warning
    this.idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);

    this.idle.onTimeout.subscribe(() => {
      this.openTimeoutPopup();
      this.idle.stop();
    });

    this.idle.watch();
  }

  disableIdleTimeout() {
    this.idle.stop();
  }

  private openTimeoutPopup() {
    const dialogRef = this.dialog.open(SessionIdleDialogComponent, {
      width: '350px',
      disableClose: true, // User cannot close manually
    });

    dialogRef.afterClosed().subscribe(() => {
      if (this.isIdleEnabled) {
        this.idle.watch();
      }
    });
  }
}
