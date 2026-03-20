export interface GeoResult {
  lat: string;
  lon: string;
  display_name: string;
}

// QA: fixed — errors are now thrown instead of silently returning [];
// callers must distinguish "service unavailable" from "no results found"
export async function searchAddress(query: string): Promise<GeoResult[]> {
  const res = await fetch(
    `/api/geocode?q=${encodeURIComponent(query)}`,
    { signal: AbortSignal.timeout(5000) }
  );
  if (!res.ok) throw new Error(`Geocode returned ${res.status}`);
  return await res.json();
}
