import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { INTERNAL_ROLE_MAPPING_FILE } from '@util/app.constants';

interface Role {
  name: string;
  permsList: string[];
  users: string[];
}

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  public rolesList: Role[] = [];
  roles: string[] = [];
  httpService = inject(HttpClient);
  private internalRoleMapFile$: Observable<any> | null = null;

  convertRolesToInternalRoles(data: string[], intRoles: any): string[] {
    let role: string[] = [];

    const internalRole: any = {};

    Object.keys(intRoles).forEach((key: string) => {
      const value: string[] = intRoles[key].split(',');

      value.forEach((item: string) => {
        internalRole[item] = internalRole[item]
          ? [...internalRole[item], key]
          : [key];
      });
    });

    data.forEach((item) => {
      if (internalRole[item]) {
        role = [...role, ...internalRole[item]];
      }
    });

    return role;
  }

  setRoles(data: string[], intRoles: any): void {
    if (data && data.length) {
      this.roles = this.convertRolesToInternalRoles(data, intRoles);
    }
  }

  getRoles() {
    return this.roles;
  }

  validateUserRole(appRoles: string[]): boolean {
    const roles: string[] = this.roles;

    let isValid = false;

    if (roles && roles.length && appRoles) {
      isValid = roles.some((role) => appRoles.includes(role));
    }

    return isValid;
  }

  getInternalRoleMapFile(): Observable<any> {
    if (!this.internalRoleMapFile$) {
      this.internalRoleMapFile$ = this.httpService.get(INTERNAL_ROLE_MAPPING_FILE)
        .pipe(shareReplay(1));
    }
    return this.internalRoleMapFile$;
  }
}
