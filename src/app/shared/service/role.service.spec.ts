import { TestBed } from '@angular/core/testing';
import { RoleService } from './role.service';
import {  provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

describe('RoleService', () => {
  let roleService: RoleService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
              RoleService,
              provideHttpClient(withInterceptorsFromDi()),
              provideHttpClientTesting(),],
    });
    roleService = TestBed.inject(RoleService);
  });

  it('should convert roles to internal roles', () => {
    const data = ['admin', 'user'];
    const intRoles = {
      'internal-role-1': 'admin',
      'internal-role-2': 'user',
    };
    const expectedRoles = ['internal-role-1', 'internal-role-2'];

    const result = roleService.convertRolesToInternalRoles(data, intRoles);

    expect(result).toEqual(expectedRoles);
  });

  it('should set roles', () => {
    const data = ['admin', 'user'];
    const intRoles = {
      'internal-role-1': 'admin',
      'internal-role-2': 'user',
    };

    roleService.setRoles(data, intRoles);

    expect(roleService.getRoles()).toEqual([
      'internal-role-1',
      'internal-role-2',
    ]);
  });

  it('should validate user role', () => {
    roleService.setRoles(['admin', 'user'], {
      'internal-role-1': 'admin',
      'internal-role-2': 'user',
    });

    expect(roleService.validateUserRole(['internal-role-1'])).toBe(true);
    expect(roleService.validateUserRole(['internal-role-2'])).toBe(true);
    expect(roleService.validateUserRole(['internal-role-3'])).toBe(false);
    expect(roleService.validateUserRole([])).toBe(false);
  });
});
