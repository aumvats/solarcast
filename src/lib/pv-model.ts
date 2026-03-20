import type { PanelConfig, HourlyForecast, DayForecast, ForecastResult } from "@/types";
import { getQualityBadge, getDayName } from "./utils";

// Tilt factor lookup: [latBucket][tiltBucket]
// tilt buckets: 0°, 15°, 30°, 45°
const TILT_TABLE: Record<string, number[]> = {
  "0-20": [1.0, 1.02, 1.03, 1.02],
  "20-35": [0.98, 1.02, 1.05, 1.04],
  "35-50": [0.95, 1.02, 1.07, 1.06],
  "50+": [0.91, 1.0, 1.06, 1.07],
};

function getLatBucket(lat: number): string {
  const absLat = Math.abs(lat);
  if (absLat < 20) return "0-20";
  if (absLat < 35) return "20-35";
  if (absLat < 50) return "35-50";
  return "50+";
}

function getTiltBucket(tilt: number): number {
  if (tilt < 7.5) return 0;
  if (tilt < 22.5) return 1;
  if (tilt < 37.5) return 2;
  return 3;
}

function getTiltFactor(lat: number, tilt: number): number {
  const bucket = getLatBucket(lat);
  const tiltIdx = getTiltBucket(tilt);
  return TILT_TABLE[bucket][tiltIdx];
}

// QA: fixed efficiency cancellation — panelArea * efficiency reduced to system_kw
// (A = system_kw/η, then A*η = system_kw), so the efficiency slider had no effect.
// Now uses efficiency as a relative modifier vs. the reference STC efficiency (0.18),
// making the slider meaningful for modeling panel degradation or premium panels.
const STC_EFFICIENCY = 0.18;

export function calculateHourlyProduction(
  forecast: HourlyForecast,
  config: PanelConfig,
  lat: number
): number[] {
  const { system_kw, efficiency, tilt } = config;
  const efficiencyFactor = efficiency / STC_EFFICIENCY;
  const tiltFactor = getTiltFactor(lat, tilt);
  const systemLoss = 0.8;

  return forecast.shortwave_radiation.map((ghi, h) => {
    const ghiKwh = ghi / 1000;
    const temp = forecast.temperature_2m[h];
    const tempLoss = Math.max(0, (temp - 25) * 0.004);
    return ghiKwh * system_kw * efficiencyFactor * (1 - tempLoss) * tiltFactor * systemLoss;
  });
}

export function buildForecastResult(
  forecast: HourlyForecast,
  config: PanelConfig,
  lat: number
): ForecastResult {
  const hourlyKwh = calculateHourlyProduction(forecast, config, lat);
  const hoursPerDay = 24;
  const numDays = Math.floor(forecast.time.length / hoursPerDay);

  const days: DayForecast[] = [];

  for (let d = 0; d < numDays; d++) {
    const startIdx = d * hoursPerDay;
    const endIdx = startIdx + hoursPerDay;
    const dayHourlyKwh = hourlyKwh.slice(startIdx, endIdx);
    const dayKwh = dayHourlyKwh.reduce((sum, v) => sum + v, 0);
    const peakKw = Math.max(...dayHourlyKwh);
    const dayCloudCover = forecast.cloud_cover.slice(startIdx, endIdx);
    const dayTemp = forecast.temperature_2m.slice(startIdx, endIdx);
    const avgCloud =
      dayCloudCover.reduce((s, v) => s + v, 0) / dayCloudCover.length;
    const avgTemp = dayTemp.reduce((s, v) => s + v, 0) / dayTemp.length;

    // Extract date from timestamp (e.g. "2024-03-20T00:00")
    const dateStr = forecast.time[startIdx].split("T")[0];

    days.push({
      date: dateStr,
      dayName: getDayName(dateStr),
      kwh: dayKwh,
      peakKw,
      cloudCover: avgCloud,
      temp: avgTemp,
      qualityBadge: "Good", // set after computing average
      hourlyKwh: dayHourlyKwh,
      hourlyCloudCover: dayCloudCover,
      hourlyTemp: dayTemp,
    });
  }

  const weeklyTotalKwh = days.reduce((s, d) => s + d.kwh, 0);
  // QA: fixed divide-by-zero — API can return < 24 hours making days empty
  const avgKwh = days.length > 0 ? weeklyTotalKwh / days.length : 0;

  // Assign quality badges
  let bestDayIndex = 0;
  days.forEach((day, i) => {
    day.qualityBadge = getQualityBadge(day.kwh, avgKwh);
    if (day.kwh > days[bestDayIndex].kwh) bestDayIndex = i;
  });

  return { days, hourlyKwh, bestDayIndex, weeklyTotalKwh };
}
