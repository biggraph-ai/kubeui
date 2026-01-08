import { inject, Injectable, signal } from "@angular/core";
import { AppConfig, Module } from "@models/application-configuration/app-config.model";
import { environment } from "@environments/environment.prod";
import { catchError, firstValueFrom, map, throwError } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { APP_CONFIG_PATH, APP_CONFIG_STORAGE_KEY } from "@util/app.constants";

@Injectable({
  providedIn: 'root'
})
export class AppConfigService {
  private readonly config = signal<AppConfig | null>(null);
  private readonly http = inject(HttpClient);

  async loadConfig(): Promise<void> {
    try {
      // Check session storage first
      const cachedConfig = this.getConfigFromStorage();
      if (cachedConfig) {
        this.config.set(cachedConfig);
        return;
      }

      // Load from assets
      const config = await firstValueFrom(
        this.http.get<AppConfig>(APP_CONFIG_PATH).pipe(
          map(rawConfig => ({
            ...rawConfig,
            modules: rawConfig.modules.map(module => this.applyDefaultsRecursive(module))
          })),
          catchError(error => {
            console.error('Error loading or processing config:', error);
            return throwError(() => error);
          })
        )
      );

      if (!this.isValidConfig(config)) {
        throw new Error('Invalid configuration structure');
      }

      this.config.set(config);
      this.setConfigInStorage(config);
    } catch (error) {
      console.error('Failed to load app configuration:', error);
      this.setFallbackConfig();
    }
  }


  getConfig<T = AppConfig>(): T | null {
    return this.config() as T | null;
  }

  async getConfigAsync<T = AppConfig>(): Promise<T | null> {
    if (!this.config()) {
      await this.loadConfig();
    }
    return this.config() as T | null;
  }

  getModules() {
    const config = this.getConfig();
    return config?.modules || [];
  }

  getPermissions() {
    const config = this.getConfig();
    return config?.permissions || {};
  }

  getPermissionsByModuleCode(moduleCode: string): string[] {
    const permissions = this.getPermissions();
    return permissions[moduleCode] || [];
  }

  private isValidConfig(config: any): boolean {
    return config &&
      config.modules &&
      Array.isArray(config.modules) &&
      config.permissions &&
      typeof config.permissions === 'object';
  }

  private getConfigFromStorage(): AppConfig | null {
    try {
      const storedConfig = sessionStorage.getItem(APP_CONFIG_STORAGE_KEY);
      return storedConfig ? JSON.parse(storedConfig) : null;
    } catch (error) {
      console.warn('Failed to parse config from session storage:', error);
      return null;
    }
  }

  private setConfigInStorage(config: AppConfig): void {
    try {
      sessionStorage.setItem(APP_CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch (error) {
      console.warn('Failed to store config in session storage:', error);
    }
  }

  private setFallbackConfig(): void {
    const fallbackConfig: AppConfig = {
      branding: {
        appName: environment.envBrandingName,
        logoPath: environment.envLogoUrl,
        logoSize: environment.envLogoSize
      },
      tileCategories: [],
      modules: [],
      permissions: {}
    };

    this.config.set(fallbackConfig);
  }

  private applyDefaultsRecursive(module: Module): Module {
    return {
      ...module,
      isEnabled: module.isEnabled ?? true,
      subModules: module.subModules?.map(sub => this.applyDefaultsRecursive(sub))
    };
  }
}