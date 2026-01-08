/**
 * Represents a category used for organizing tiles in the application.
 * 
 * @interface TileCategory
 */
export interface TileCategory {
    id: string;
    name: string;
    description: string;
}

/**
 * Represents a module within the application configuration system.
 * 
 * A module can contain sub-modules and is used to organize application functionality
 * into logical groups with associated permissions and navigation links.
 */
export class Module {
    id!: string;
    name!: string;
    code!: string;
    isEnabled: boolean = true;
    categoryId!: string;
    description?: string;
    link: string = ''
    subModules?: Module[];
    moduleGroup?: string = ''
    showModuleGroup?: boolean;
    icon?: string;
}

/**
 * Configuration interface for application branding settings.
 * 
 * @interface BrandingConfig
 */
export interface BrandingConfig {
    appName?: string;
    logoPath?: string;
    logoSize?: string;
}

/**
 * Individual role/permission string
 */
export type Role = string;

/**
 * Array of roles for a specific module
 */
export type ModulePermissions = Role[];

/**
 * Permissions mapping object where keys are module codes and values are arrays of roles
 */
export type Permissions = Record<string, ModulePermissions>;

/**
 * Application configuration interface that defines the structure for configuring
 * the entire application including tiles, modules, branding, and permissions.
 * 
 * @interface AppConfig
 */
export interface AppConfig {
    tileCategories: TileCategory[];
    modules: Module[];
    branding?: BrandingConfig;
    permissions: Permissions;
}
