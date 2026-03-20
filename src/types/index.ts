export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface PanelConfig {
  system_kw: number;
  tilt: number;
  azimuth: number;
  /** Decimal fraction (0–1), not percent. Default: 0.18 = 18% STC efficiency. */
  efficiency: number;
}

export interface BatteryConfig {
  enabled: boolean;
  capacity_kwh: number;
  reserve_pct: number;
  charge_rate_kw: number;
}

export interface TOURateWindow {
  label: string;
  hours: number[];
  rate: number;
}

export interface TOUConfig {
  enabled: boolean;
  flat_rate: number;
  schedule: TOURateWindow[];
}

export interface UserConfig {
  location?: Location;
  panel: PanelConfig;
  battery: BatteryConfig;
  tou: TOUConfig;
  plan: "free" | "pro";
}

export interface HourlyForecast {
  time: string[];
  shortwave_radiation: number[];
  direct_radiation: number[];
  diffuse_radiation: number[];
  sunshine_duration: number[];
  cloud_cover: number[];
  temperature_2m: number[];
}

export interface DayForecast {
  date: string;
  dayName: string;
  kwh: number;
  peakKw: number;
  cloudCover: number;
  temp: number;
  qualityBadge: "Great" | "Good" | "Low";
  hourlyKwh: number[];
  hourlyCloudCover: number[];
  hourlyTemp: number[];
}

export interface ActionItem {
  time_window: string;
  action: string;
  reason: string;
  estimated_savings?: number;
  type: "solar" | "warning" | "savings";
}

export interface OptimizationResult {
  action_plan: ActionItem[];
  weekly_savings_estimate: number;
}

export interface ForecastResult {
  days: DayForecast[];
  hourlyKwh: number[];
  bestDayIndex: number;
  weeklyTotalKwh: number;
  stale?: boolean;
}

export const DEFAULT_PANEL_CONFIG: PanelConfig = {
  system_kw: 6.5,
  tilt: 30,
  azimuth: 180,
  efficiency: 0.18,
};

export const DEFAULT_BATTERY_CONFIG: BatteryConfig = {
  enabled: false,
  capacity_kwh: 13.5,
  reserve_pct: 20,
  charge_rate_kw: 5,
};

export const DEFAULT_TOU_CONFIG: TOUConfig = {
  enabled: false,
  flat_rate: 0.12,
  schedule: [],
};

export const DEFAULT_USER_CONFIG: UserConfig = {
  panel: DEFAULT_PANEL_CONFIG,
  battery: DEFAULT_BATTERY_CONFIG,
  tou: DEFAULT_TOU_CONFIG,
  plan: "free",
};
