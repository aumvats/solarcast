import { NextRequest, NextResponse } from "next/server";

const cache = new Map<string, { data: unknown; expiresAt: number }>();
const CACHE_TTL = 3 * 60 * 60 * 1000; // 3 hours server-side

function roundCoord(c: number): number {
  return Math.round(c * 100) / 100;
}

export async function GET(request: NextRequest) {
  const lat = request.nextUrl.searchParams.get("lat");
  const lng = request.nextUrl.searchParams.get("lng");

  if (!lat || !lng) {
    return NextResponse.json(
      { error: "lat and lng are required" },
      { status: 400 }
    );
  }

  const roundedLat = roundCoord(parseFloat(lat));
  const roundedLng = roundCoord(parseFloat(lng));
  const cacheKey = `${roundedLat}_${roundedLng}`;

  const cached = cache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json(cached.data);
  }

  try {
    const params = new URLSearchParams({
      latitude: roundedLat.toString(),
      longitude: roundedLng.toString(),
      hourly:
        "shortwave_radiation,direct_radiation,diffuse_radiation,sunshine_duration,cloud_cover,temperature_2m",
      forecast_days: "7",
      timezone: "auto",
    });

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
      { signal: AbortSignal.timeout(8000) }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Weather data unavailable" },
        { status: 502 }
      );
    }

    const data = await res.json();
    cache.set(cacheKey, { data, expiresAt: Date.now() + CACHE_TTL });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Weather data request failed" },
      { status: 502 }
    );
  }
}
