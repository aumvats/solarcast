"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";
import { searchAddress, GeoResult } from "@/lib/api/geocode";
import type { Location } from "@/types";

interface AddressSearchProps {
  onSelect: (location: Location) => void;
  defaultValue?: string;
}

export default function AddressSearch({ onSelect, defaultValue = "" }: AddressSearchProps) {
  const [query, setQuery] = useState(defaultValue);
  const [results, setResults] = useState<GeoResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showManual, setShowManual] = useState(false);
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLDivElement>(null);

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 3) {
      setResults([]);
      setIsOpen(false);
      return;
    }
    setLoading(true);
    setError("");
    // QA: fixed — searchAddress now throws on service failure; catch distinguishes
    // "service unavailable" from "no results" (spec requires different messages)
    try {
      const data = await searchAddress(q);
      setLoading(false);
      if (data.length === 0) {
        setError("No results. Try including your city and state.");
        setResults([]);
        setIsOpen(false);
      } else {
        setResults(data);
        setIsOpen(true);
      }
    } catch {
      setLoading(false);
      setError("Location search unavailable. Enter your coordinates manually.");
      setResults([]);
      setIsOpen(false);
    }
  }, []);

  const handleChange = (value: string) => {
    setQuery(value);
    setError("");
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => doSearch(value), 400);
  };

  const handleSelect = (result: GeoResult) => {
    const location: Location = {
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      address: result.display_name,
    };
    setQuery(result.display_name);
    setIsOpen(false);
    setResults([]);
    onSelect(location);
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const location: Location = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
        };
        setQuery(location.address);
        onSelect(location);
      },
      () => {
        setError("Location access denied. Type your address instead.");
      }
    );
  };

  const handleManualSubmit = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setError("Enter valid coordinates (lat: -90 to 90, lng: -180 to 180).");
      return;
    }
    const location: Location = { lat, lng, address: `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
    setQuery(location.address);
    setShowManual(false);
    onSelect(location);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Enter your address..."
          className="w-full h-12 pl-10 pr-4 rounded-md bg-surface border border-border text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/[.12] text-base transition-all duration-normal"
        />
        {loading && (
          <Loader2
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary animate-spin"
          />
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute z-20 mt-1 w-full bg-surface border border-border rounded-md shadow-lg overflow-hidden">
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => handleSelect(r)}
              className="flex items-start gap-2 w-full px-3 py-2.5 text-left hover:bg-bg transition-colors duration-fast"
            >
              <MapPin size={16} className="text-primary mt-0.5 shrink-0" />
              <span className="text-sm text-text-primary line-clamp-2">
                {r.display_name}
              </span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-1.5 text-sm text-error">{error}</p>
      )}

      <div className="flex items-center gap-3 mt-2">
        <button
          type="button"
          onClick={handleGeolocate}
          className="text-sm text-primary hover:underline transition-colors duration-fast"
        >
          Use my location
        </button>
        <span className="text-text-secondary text-sm">or</span>
        <button
          type="button"
          onClick={() => setShowManual(!showManual)}
          className="text-sm text-text-secondary hover:text-text-primary transition-colors duration-fast"
        >
          Enter coordinates manually
        </button>
      </div>

      {showManual && (
        <div className="flex items-end gap-2 mt-2">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-text-secondary">Latitude</label>
            <input
              type="number"
              step="any"
              value={manualLat}
              onChange={(e) => setManualLat(e.target.value)}
              className="h-9 w-28 px-2 rounded-sm border border-border text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/[.12] transition-all duration-normal"
              placeholder="e.g. 30.27"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-text-secondary">Longitude</label>
            <input
              type="number"
              step="any"
              value={manualLng}
              onChange={(e) => setManualLng(e.target.value)}
              className="h-9 w-28 px-2 rounded-sm border border-border text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/[.12] transition-all duration-normal"
              placeholder="e.g. -97.74"
            />
          </div>
          <button
            type="button"
            onClick={handleManualSubmit}
            className="h-9 px-3 rounded-sm bg-primary text-white text-sm font-semibold transition-colors duration-normal hover:bg-[#C2690A] active:bg-[#A85A08] active:scale-[0.98]"
          >
            Go
          </button>
        </div>
      )}
    </div>
  );
}
