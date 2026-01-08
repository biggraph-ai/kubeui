import { inject, Provider, InjectionToken, provideAppInitializer } from "@angular/core";
import { AppConfig } from "@models/application-configuration/app-config.model";
import { AppConfigService } from "@shared/service/app-config.service";

export const SI_APP_CONFIG = new InjectionToken<AppConfig>('SI_APP_CONFIG');

export async function initializeAppConfig(configService: AppConfigService) {
    return await configService.loadConfig();
}

export function provideAppConfigInitializer(): Provider {
    return [
        provideAppInitializer(() => {
        const initializerFn = (() => {
                const appConfigService = inject(AppConfigService);
                return () => initializeAppConfig(appConfigService);
            })();
        return initializerFn();
      }),
        {
            provide: SI_APP_CONFIG,
            useFactory: () => {
                const appConfigService = inject(AppConfigService);
                return appConfigService.getConfig();
            },
            deps: [AppConfigService]
        }
    ];
}