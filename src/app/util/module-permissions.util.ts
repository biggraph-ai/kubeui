/**
 * Determines allowed modules for a user based on their roles and a role-module map.
 * If user has 'gwt_int_si_appmetrics_batch_user' role, they get access to all modules.
 * @param userRoles Array of roles assigned to the user.
 * @param roleModuleMap Object mapping module codes to arrays of role names.
 * @returns Array of allowed module codes.
 */
export function getAllowedModulesForUser(
  userRoles: readonly string[],
  roleModuleMap: Record<string, readonly string[]>
): readonly string[] {

  // Convert user roles to lowercase for case insensitive comparison
  const userRolesLowerCase = userRoles.map(role => role.toLowerCase());
  const allowedModules: string[] = [];

  for (const [moduleCode, moduleRoles] of Object.entries(roleModuleMap)) {
    // Convert module roles to lowercase for case insensitive comparison
    const moduleRolesLowerCase = moduleRoles.map(role => role.toLowerCase());

    // Check if user has any role that grants access to this module (case insensitive)
    const hasModuleAccess = moduleRolesLowerCase.some(role =>
      userRolesLowerCase.includes(role)
    );

    if (hasModuleAccess) {
      allowedModules.push(moduleCode);
    }
  }

  return allowedModules;
}

