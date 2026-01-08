// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { environment as envProdTemplate} from "./environment.prod"
export const environment = { ...envProdTemplate, production: false }

// window.location.origin + '/login/callback
