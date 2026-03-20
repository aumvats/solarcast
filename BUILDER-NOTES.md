# Builder Agent Notes

## Build Status
- npm run build: PASS
- Pages built: `/` (Landing + Forecast), `/dashboard`, `/settings`, `/pricing`
- API routes built: `/api/auth/[...nextauth]`, `/api/geocode`, `/api/forecast`, `/api/user/config`
- Core feature working: YES — Enter address → configure panels → see 7-day forecast + action plan + hourly breakdown + savings estimate

## Architecture
- All PV calculations run client-side (pv-model.ts)
- Optimization engine runs client-side (optimization-engine.ts)
- Nominatim geocoding proxied through /api/geocode with 1 req/sec rate limiting and 24hr cache
- Open-Meteo forecast proxied through /api/forecast with 3hr server cache
- localStorage caching for anonymous users (forecast data + user config)
- Recharts loaded via dynamic import with SSR disabled to avoid hydration errors

## Deferred / Skipped
- Auth flow: NextAuth route handler scaffolded but requires Google OAuth credentials to function
- Supabase persistence: API route scaffolded but requires Supabase project credentials
- Pro billing: "Upgrade to Pro" is a UI-only stub (as specified in plan)
- Historical data page (/history): v2 scope per spec
- Business tier features: v2 scope per spec
- CSV export: v2 scope per spec
- Email notifications: v2 scope per spec

## Known Issues
- None — build passes clean, all pages render, no TypeScript errors

## API Status
- Open-Meteo Forecast: Direct client-side fetch (no auth needed) — working
- Open-Meteo Historical: Not implemented (v2)
- Nominatim Geocoding: Server-side proxy with rate limiting — working
- Supabase: Requires credentials in .env.local
- Google OAuth: Requires credentials in .env.local

## Files Created
### Lib (7 files)
- `src/types/index.ts` — All shared TypeScript interfaces + defaults
- `src/lib/storage.ts` — localStorage with TTL helpers
- `src/lib/pv-model.ts` — Client-side PV calculation with tilt factor lookup
- `src/lib/optimization-engine.ts` — Rule-based scheduling engine
- `src/lib/tou-templates.ts` — 10 US utility TOU presets
- `src/lib/utils.ts` — formatKwh, formatCurrency, debounce, getQualityBadge, etc.
- `src/lib/api/openmeteo.ts` — Open-Meteo fetch wrapper with cache
- `src/lib/api/geocode.ts` — Client-side geocode caller

### UI Components (6 files)
- Button, Input, Card, Badge, Toggle, Toast (with ToastProvider context)

### Feature Components (10 files)
- AddressSearch, PanelConfigForm, BatteryConfigForm, TOURateForm
- ForecastChart, HourlyChart, ActionPlanPanel, SavingsCalculator
- TodayCard, WeatherIcon, Navbar

### Pages (4 routes)
- `/` — Landing page with inline forecast tool
- `/dashboard` — Authenticated dashboard
- `/settings` — Panel/battery/TOU configuration
- `/pricing` — Free/Pro/Business pricing cards

### API Routes (4 routes)
- `/api/auth/[...nextauth]` — NextAuth Google OAuth
- `/api/geocode` — Nominatim proxy with rate limiting
- `/api/forecast` — Open-Meteo proxy with server cache
- `/api/user/config` — Supabase user config CRUD
