import type { HourlyForecast } from "@/types";
import { getCache, setCache, getStaleCache } from "../storage";
import { roundCoord } from "../utils";

const FORECAST_CACHE_TTL_FREE = 6 * 60 * 60 * 1000; // 6 hours
const FORECAST_CACHE_TTL_PRO = 2 * 60 * 60 * 1000; // 2 hours

function getCacheKey(lat: number, lng: number): string {
  return `sc_forecast_${roundCoord(lat)}_${roundCoord(lng)}`;
}

export async function fetchForecast(
  lat: number,
  lng: number,
  isPro: boolean = false
): Promise<{ data: HourlyForecast | null; stale: boolean }> {
  const cacheKey = getCacheKey(lat, lng);
  const ttl = isPro ? FORECAST_CACHE_TTL_PRO : FORECAST_CACHE_TTL_FREE;

  // Check fresh cache
  const cached = getCache<HourlyForecast>(cacheKey);
  if (cached) return { data: cached, stale: false };

  // Fetch from API
  const params = new URLSearchParams({
    latitude: roundCoord(lat).toString(),
    longitude: roundCoord(lng).toString(),
    hourly:
      "shortwave_radiation,direct_radiation,diffuse_radiation,sunshine_duration,cloud_cover,temperature_2m",
    forecast_days: "7",
    timezone: "auto",
  });

  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) throw new Error(`Open-Meteo returned ${res.status}`);
    const json = await res.json();
    // QA: fixed unsafe cast — validate response shape before trusting it;
    // mismatched array lengths silently corrupt all downstream PV calculations
    const hourly = json?.hourly;
    if (
      !hourly ||
      !Array.isArray(hourly.time) ||
      !Array.isArray(hourly.shortwave_radiation) ||
      !Array.isArray(hourly.temperature_2m) ||
      hourly.shortwave_radiation.length !== hourly.time.length ||
      hourly.temperature_2m.length !== hourly.time.length
    ) {
      throw new Error("Open-Meteo response has unexpected shape");
    }
    const data: HourlyForecast = hourly;
    setCache(cacheKey, data, ttl);
    return { data, stale: false };
  } catch {
    // Return stale cache if available
    const stale = getStaleCache<HourlyForecast>(cacheKey);
    if (stale) return { data: stale, stale: true };
    return { data: null, stale: false };
  }
}
