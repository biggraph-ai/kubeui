import dayjs, { Dayjs } from "dayjs";
import utc from 'dayjs/plugin/utc';
import { DateRanges } from "../shared/dashboard-widgets/widget.model";
dayjs.extend(utc);

export const TIME_FILTERS = [
  {
    label: 'Past Hour',
    value: '1h',
  },
  {
    label: 'Past 1 Day',
    value: '1d',
  },
  {
    label: 'Past 1 Week',
    value: '7d',
  },
  {
    label: 'Past 1 Month',
    value: '30d',
  },
];

type TimeRange = [Dayjs, Dayjs];

const dayjsRef = dayjs();

export const APM_TIME_RANGE_FILTERS_DEFAULT : DateRanges = {
  ['Last 1 Hour']: [dayjsRef.subtract(1, 'hours').utc(true), dayjsRef.utc(true)],
  ['Last 1 Day']: [dayjsRef.subtract(1, 'days').utc(true), dayjsRef.utc(true)],
  ['Last 7 Days']: [dayjsRef.subtract(6, 'days').utc(true).startOf('day'), dayjsRef.utc(true).endOf('day')],
  ['Last 1 Month']: [dayjsRef.subtract(1, 'month').utc(true).startOf('day'), dayjsRef.utc(true).endOf('day')]
};

/* istanbul ignore next */
const timeRangeHandler = {
  get: (target: any, prop: string): TimeRange => {
    const now = dayjs.utc();

    const ranges: Record<string, () => TimeRange> = {
      // Shorthand keys
      '1h': () => [now.subtract(1, 'hour'), now],
      '1d': () => [now.subtract(1, 'day'), now],
      '7d': () => [now.subtract(6, 'days').startOf('day'), now.endOf('day')],
      '1M': () => [now.subtract(1, 'month').startOf('day'), now.endOf('day')],
      'prev-1h': () => [now.subtract(2, 'hour'), now.subtract(1, 'hour')],
      'prev-1d': () => [now.subtract(2, 'day'), now.subtract(1, 'day')],
      'prev-7d': () => [
        now.subtract(14, 'days').startOf('day'),
        now.subtract(7, 'days').endOf('day')
      ],
      'prev-1M': () => [
        now.subtract(2, 'month').startOf('day'),
        now.subtract(1, 'month').endOf('day')
      ],

      // Verbose keys
      'Last 1 Hour': () => [now.subtract(1, 'hour'), now],
      'Last 1 Day': () => [now.subtract(1, 'day'), now],
      'Last 7 Days': () => [now.subtract(6, 'days').startOf('day'), now.endOf('day')],
      'Last 1 Month': () => [now.subtract(1, 'month').startOf('day'), now.endOf('day')],
      'Previous 1 Hour': () => [now.subtract(2, 'hour'), now.subtract(1, 'hour')],
      'Previous 1 Day': () => [now.subtract(2, 'day'), now.subtract(1, 'day')],
      'Previous 7 Days': () => [
        now.subtract(14, 'days').startOf('day'),
        now.subtract(7, 'days').endOf('day')
      ],
      'Previous 1 Month': () => [
        now.subtract(2, 'month').startOf('day'),
        now.subtract(1, 'month').endOf('day')
      ]
    };

    const fn = ranges[prop];
    if (fn) {
      return fn();
    }

    throw new Error(`Unknown time range: ${prop}`);
  }
};

export const APM_TIME_RANGE_FILTERS = new Proxy({}, timeRangeHandler);
export const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss.SSSSSS'

export const SiRoutes = {
  applicationMetrics: "si/application-metrics",
  platformMetrics: "si/platform-metrics",
  support: "si/support",
} as const

type SiRouteValues = typeof SiRoutes[keyof typeof SiRoutes];

export const SI_ROUTE_VALUES: SiRouteValues[] = Object.values(SiRoutes);

export const AUTH_PROVIDERS = {
  Okta : "okta",
  AzureB2C: "b2c"
} as const

export const DASHBOARD_URLS_STORAGE_KEY = '__dash-urls'
export const NOT_FOUND_MAGNIFYING_GLASS = '/assets/images/no-records-mag.png';
export const ICON_SEARCH_MAGNIFYING_GLASS = '/assets/images/icons/search-magnifying.svg';
export const MODULE_MAP: Map<string, string> = new Map([
  ['PRV', 'Provider'],
  ['MEM', 'Member'],
  ['TPL', 'Third Party Liability'],
  ['CAR', 'Care Management'],
  ['CLM', 'Claims'],
  ['PBM', 'Pharmacy Benefit Management'],
  ['MCA', 'Managed Care Administration'],
  ['EVV', 'Electronic Visit Verification'],
]);

export const DASHBOARD_CONFIGURATION_PATH = '/assets/config/application-metrics.configuration.json'
export const ROLE_MODULE_MAP_PATH = 'assets/config/roleMappings/module-role-map.json';
export const APP_CONFIG_PATH = '/assets/config/app.config.json';
export const INTERNAL_ROLE_MAPPING_FILE = '/assets/config/roles.json'
export const APP_CONFIG_STORAGE_KEY = '__app-settings';