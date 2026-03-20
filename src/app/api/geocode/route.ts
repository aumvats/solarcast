import { NextRequest, NextResponse } from "next/server";

let lastRequestTime = 0;
const cache = new Map<string, { data: unknown; expiresAt: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");
  if (!q || q.trim().length < 2) {
    return NextResponse.json([], { status: 200 });
  }

  const normalized = q.trim().toLowerCase();

  // Check cache
  const cached = cache.get(normalized);
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json(cached.data);
  }

  // Rate limit: 1 request per second
  const now = Date.now();
  const waitMs = Math.max(0, 1000 - (now - lastRequestTime));
  if (waitMs > 0) await sleep(waitMs);
  lastRequestTime = Date.now();

  try {
    const params = new URLSearchParams({
      q: q.trim(),
      format: "json",
      limit: "5",
    });

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      {
        headers: {
          "User-Agent": "SolarCast/1.0 (contact@solarcast.app)",
        },
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Geocoding service unavailable" },
        { status: 502 }
      );
    }

    const data = await res.json();
    const results = data.map(
      (r: { lat: string; lon: string; display_name: string }) => ({
        lat: r.lat,
        lon: r.lon,
        display_name: r.display_name,
      })
    );

    cache.set(normalized, { data: results, expiresAt: Date.now() + CACHE_TTL });

    return NextResponse.json(results);
  } catch {
    return NextResponse.json(
      { error: "Geocoding request failed" },
      { status: 502 }
    );
  }
}
