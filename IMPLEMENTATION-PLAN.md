# SolarCast — Implementation Plan

## Tech Stack
- Framework: Next.js 14 (App Router, TypeScript)
- Styling: Tailwind CSS v3 (custom tokens from spec)
- Charting: Recharts (dynamic import, SSR disabled)
- Database: Supabase (user config persistence only)
- Auth: NextAuth.js v4 + Google OAuth provider
- APIs: Open-Meteo Forecast, Nominatim geocoding (all free, no keys)
- Deployment: Vercel

## Project Setup
- Package manager: npm
- Key dependencies:
  - `next@14`, `react@18`, `typescript`
  - `tailwindcss@3`, `postcss`, `autoprefixer`
  - `recharts@2`
  - `next-auth@4`
  - `@supabase/supabase-js@2`
  - `lucide-react` (SVG icons — sun, cloud, zap, leaf, battery, settings, etc.)
- Environment variables (`.env.local`):
  ```
  NEXTAUTH_URL=http://localhost:3000
  NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>
  GOOGLE_CLIENT_ID=<from Google Cloud Console OAuth 2.0>
  GOOGLE_CLIENT_SECRET=<from Google Cloud Console>
  NEXT_PUBLIC_SUPABASE_URL=<Supabase project URL>
  NEXT_PUBLIC_SUPABASE_ANON_KEY=<Supabase anon key>
  SUPABASE_SERVICE_ROLE_KEY=<Supabase service role key>
  ```

## File Structure
```
src/
├── app/
│   ├── page.tsx                        # Landing + inline forecast tool
│   ├── layout.tsx                      # Root layout (providers, fonts)
│   ├── globals.css                     # Tailwind directives
│   ├── dashboard/page.tsx              # Authenticated dashboard
│   ├── settings/page.tsx               # Panel/battery/TOU config editor
│   ├── pricing/page.tsx                # Pricing page (Free/Pro/Business)
│   └── api/
│       ├── auth/[...nextauth]/route.ts # NextAuth handler
│       ├── geocode/route.ts            # Nominatim proxy (rate-limited server-side)
│       ├── forecast/route.ts           # Open-Meteo proxy (shared cache)
│       └── user/config/route.ts        # GET/POST user config (Supabase)
├── components/
│   ├── ui/
│   │   ├── Button.tsx                  # Primary/secondary/ghost variants
│   │   ├── Input.tsx                   # Text input with focus ring
│   │   ├── Card.tsx                    # White surface with border+shadow
│   │   ├── Badge.tsx                   # Production quality pill (Great/Good/Low)
│   │   ├── Toggle.tsx                  # On/off switch (amber on state)
│   │   └── Toast.tsx                   # Bottom-right toast (green/red/amber)
│   └── features/
│       ├── AddressSearch.tsx           # Debounced Nominatim search + dropdown
│       ├── PanelConfigForm.tsx         # System kW, tilt, azimuth, efficiency
│       ├── BatteryConfigForm.tsx       # Capacity, reserve %, charge rate
│       ├── TOURateForm.tsx             # Flat rate or peak/off-peak/shoulder windows
│       ├── ForecastChart.tsx           # 7-day bar chart (Recharts, dynamic)
│       ├── HourlyChart.tsx             # Hourly line chart (Recharts, dynamic)
│       ├── ActionPlanPanel.tsx         # Optimization action cards
│       ├── SavingsCalculator.tsx       # kWh rate input → weekly dollar value
│       ├── TodayCard.tsx               # Large kWh estimate + badge + weather
│       └── WeatherIcon.tsx             # Sun/cloud/rain SVG from lucide-react
├── lib/
│   ├── pv-model.ts                     # Client-side PV calculation
│   ├── optimization-engine.ts          # Client-side scheduling engine
│   ├── tou-templates.ts                # 10 US utility TOU presets
│   ├── storage.ts                      # localStorage with TTL helpers
│   ├── api/
│   │   ├── openmeteo.ts                # fetch wrapper for Open-Meteo
│   │   └── geocode.ts                  # Client caller → /api/geocode
│   └── utils.ts                        # formatKwh, formatCurrency, clamp, etc.
└── types/index.ts                      # All shared TypeScript interfaces
```

## Supabase Schema
```sql
create table user_configs (
  id uuid default gen_random_uuid() primary key,
  user_id text not null unique,           -- NextAuth session user.email
  location jsonb,                          -- { lat, lng, address }
  panel_config jsonb,                      -- { system_kw, tilt, azimuth, efficiency }
  battery_config jsonb,                    -- { enabled, capacity_kwh, reserve_pct, charge_rate_kw }
  tou_config jsonb,                        -- { enabled, flat_rate, schedule: [{label,hours,rate}] }
  plan text default 'free',                -- 'free' | 'pro'
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
-- Enable RLS; API routes use service role key, bypassing RLS
alter table user_configs enable row level security;
```

## TypeScript Types (`src/types/index.ts`)
```typescript
interface Location { lat: number; lng: number; address: string }
interface PanelConfig { system_kw: number; tilt: number; azimuth: number; efficiency: number }
interface BatteryConfig { enabled: boolean; capacity_kwh: number; reserve_pct: number; charge_rate_kw: number }
interface TOURateWindow { label: string; hours: number[]; rate: number }
interface TOUConfig { enabled: boolean; flat_rate: number; schedule: TOURateWindow[] }
interface UserConfig { location?: Location; panel: PanelConfig; battery: BatteryConfig; tou: TOUConfig; plan: 'free' | 'pro' }
interface HourlyForecast { time: string[]; shortwave_radiation: number[]; direct_radiation: number[]; diffuse_radiation: number[]; sunshine_duration: number[]; cloud_cover: number[]; temperature_2m: number[] }
interface DayForecast { date: string; dayName: string; kwh: number; cloudCover: number; temp: number; qualityBadge: 'Great' | 'Good' | 'Low' }
interface ActionItem { time_window: string; action: string; reason: string; estimated_savings?: number }
interface OptimizationResult { action_plan: ActionItem[]; weekly_savings_estimate: number }
```

## API Integration Details

### Nominatim Proxy (`/api/geocode`)
- Method: GET `?q=<address>`
- Server fetches: `https://nominatim.openstreetmap.org/search?q=...&format=json&limit=5`
- Headers sent to Nominatim: `User-Agent: SolarCast/1.0 (contact@solarcast.app)`
- Rate limit: module-level `let lastRequestTime = 0`; before fetch, `await sleep(Math.max(0, 1000 - (Date.now() - lastRequestTime)))` then set `lastRequestTime = Date.now()`
- Response cache: `Map<string, {data, expiresAt}>` keyed by normalized address, 24-hour TTL
- Returns: `[{ lat: string, lon: string, display_name: string }]`

### Open-Meteo (`/api/forecast` or direct from `lib/api/openmeteo.ts`)
- GET `https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lng}&hourly=shortwave_radiation,direct_radiation,diffuse_radiation,sunshine_duration,cloud_cover,temperature_2m&forecast_days=7&timezone=auto`
- No auth. Returns `{ hourly: { time[], shortwave_radiation[], ... } }`
- Cache in localStorage (key: `forecast_${lat2d}_${lng2d}`) with 6hr TTL (free) or 2hr (pro flag in config)
- On error: return cached data with stale flag; if no cache, return null (trigger error UI)

### User Config (`/api/user/config`)
- GET: reads from Supabase by `session.user.email`
- POST: upserts Supabase row. Body: `Partial<UserConfig>`
- Uses `SUPABASE_SERVICE_ROLE_KEY` (server-side only, never exposed to client)

## PV Model (`src/lib/pv-model.ts`)
```
For each hour h of 7-day forecast (168 values):
  GHI_kwh = shortwave_radiation[h] / 1000           // W/m² → kWh/m²
  A = (system_kw * 1000) / (efficiency * 1000)      // panel area m²
  TempLoss = max(0, (temperature_2m[h] - 25) * 0.004)
  TiltFactor = TILT_TABLE[latBucket][tiltBucket]     // lookup table
  hourly_kwh[h] = GHI_kwh * A * efficiency * (1 - TempLoss) * TiltFactor * 0.80

TiltFactor lookup (latBucket × tiltBucket):
  lat 0-20:  [1.00, 1.02, 1.03, 1.02]  (tilt 0,15,30,45)
  lat 20-35: [0.98, 1.02, 1.05, 1.04]
  lat 35-50: [0.95, 1.02, 1.07, 1.06]
  lat 50+:   [0.91, 1.00, 1.06, 1.07]

Daily totals: sum hourly for each day
Quality badge: Great if > 75% of 7-day avg, Low if < 40%, else Good
```

## Optimization Engine (`src/lib/optimization-engine.ts`)
```
Inputs: hourly_kwh[168], battery, tou, daily_usage_estimate (default 30 kWh)

For each day:
1. net[h] = hourly_kwh[h] - (daily_usage / 24)  // positive = surplus
2. Best appliance window: top 3 consecutive surplus hours
3. If battery enabled:
   a. Cheap charge hours = TOU off-peak hours where net[h] < 0
   b. Expensive discharge hours = TOU peak hours where battery covers deficit
   c. Flag day if total_kwh < 0.5 * 7day_avg → "pre-charge recommended"
4. Savings estimate: (discharged_kwh × peak_rate) - (charged_kwh × off_peak_rate)

Output: ActionItem[] with time_window, action, reason, estimated_savings
```

## TOU Templates (`src/lib/tou-templates.ts`)
10 pre-loaded US utility schedules:
1. PG&E E-TOU-C (CA): peak 16-21h $0.38, off-peak $0.12
2. SCE TOU-D-PRIME (CA): peak 16-21h $0.34, super off-peak 9-14h $0.13
3. SDG&E EV-TOU (CA): peak 16-21h $0.60, off-peak $0.14
4. ConEd EV (NY): peak 8-22h summer $0.28, off-peak $0.15
5. FPL EV (FL): peak 6-21h $0.14, off-peak $0.07
6. APS Saver Choice Plus (AZ): peak 16-19h summer $0.26, off-peak $0.07
7. Xcel EV Accelerate (CO): peak 17-21h $0.25, off-peak $0.08
8. Duke EV (NC): peak 6-21h $0.12, off-peak $0.06
9. PSEG Time Advantage (NJ): peak 6-22h weekdays $0.17, off-peak $0.10
10. Ameren TOU (MO): peak 14-20h $0.20, off-peak $0.08

## Pages & Routes

### 1. Landing Page `/` — `app/page.tsx`
Sections (top to bottom):
- **Navbar**: Logo "SolarCast ☀" + "Sign In" ghost button + "Get Started Free" primary button
- **Hero**: H1 "Stop guessing. Start scheduling." / Subhead / AddressSearch component centered
- **Inline Forecast Tool**: After address submit → PanelConfigForm card → "Show My Forecast" button
- **ForecastChart**: 7-day bars with weather icons. Animate bars in (staggered 60ms). "Best Day" badge on highest bar.
- **ActionPlanPanel**: Show basic plan (free) or preview with Pro lock icon
- **HourlyChart**: Today's hourly breakdown, peak hours shaded amber (#FFFBEB background area)
- **SavingsCalculator**: "What do you pay per kWh?" input → live weekly value estimate
- **Save Banner**: "Create Free Account" CTA to trigger auth modal
- **Error states**: See spec Section 8. Skeleton loaders while fetching.

### 2. Dashboard `/dashboard` — `app/dashboard/page.tsx`
- Auth guard: redirect to `/` if no session
- Fetch config from Supabase; if none, redirect to settings onboarding
- Load forecast (check localStorage cache, else fetch via openmeteo.ts)
- Run PV model + optimization engine client-side
- Layout: TodayCard (top), ActionPlanPanel, ForecastChart, HourlyChart (expand on bar click), SavingsTracker

### 3. Settings `/settings` — `app/settings/page.tsx`
- Auth guard
- Three editable card sections: Solar Panels, Battery (optional toggle), Electricity Rate (optional toggle)
- Edit mode: card expands inline with form fields. Live preview panel shows "estimated peak/low output"
- Save → POST /api/user/config → recalculate → redirect to /dashboard with success toast
- Validation: system_kw 0.5-100, tilt 0-90, azimuth 0-360, battery 1-200 kWh

### 4. Pricing `/pricing` — `app/pricing/page.tsx`
- Static page: three pricing cards (Free $0, Pro $9/mo, Business $29/mo)
- Business features listed but tagged "(Coming soon)"
- "Get Started Free" → `/` (address flow), "Upgrade to Pro" → stub (redirects to `/` with toast: "Pro billing coming soon")

## Tailwind Config (`tailwind.config.ts`)
```typescript
extend: {
  colors: {
    primary: '#D97706',
    bg: '#FAFAF9',
    surface: '#FFFFFF',
    border: '#E7E5E4',
    'text-primary': '#1C1917',
    'text-secondary': '#78716C',
    accent: '#059669',
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
  },
  fontFamily: {
    sans: ['Inter', 'sans-serif'],
    heading: ['DM Sans', 'sans-serif'],
  },
  borderRadius: { sm: '6px', md: '10px', lg: '16px', full: '9999px' },
  transitionDuration: { fast: '120ms', normal: '200ms', slow: '350ms' },
}
```
Add Google Fonts in `app/layout.tsx` via `next/font/google`: `DM_Sans` + `Inter`.

## Build Order (step-by-step)
1. `npx create-next-app@14 solarcast --typescript --tailwind --app --src-dir --import-alias "@/*"`
2. `npm install recharts next-auth @supabase/supabase-js lucide-react`
3. Extend `tailwind.config.ts` with all design tokens above
4. Import DM Sans + Inter in `app/layout.tsx` via `next/font/google`
5. Write `src/types/index.ts` with all interfaces
6. Write `src/lib/storage.ts` (localStorage TTL helpers)
7. Write `src/lib/pv-model.ts` (PV calculation with tilt table)
8. Write `src/lib/optimization-engine.ts` (rule-based scheduling)
9. Write `src/lib/tou-templates.ts` (10 utility presets)
10. Write `src/lib/utils.ts` (formatKwh, formatCurrency, debounce, sleep, getQualityBadge)
11. Write `src/lib/api/openmeteo.ts` (fetch Open-Meteo, handle errors, return HourlyForecast)
12. Write `src/lib/api/geocode.ts` (client caller to /api/geocode)
13. Build UI primitives: Button, Input, Card, Badge, Toggle, Toast (Context + hook)
14. Write `src/app/api/auth/[...nextauth]/route.ts` (NextAuth Google provider)
15. Write `src/app/api/geocode/route.ts` (Nominatim proxy with rate-limit queue)
16. Write `src/app/api/forecast/route.ts` (Open-Meteo proxy — optional server cache layer)
17. Write `src/app/api/user/config/route.ts` (GET/POST Supabase user_configs)
18. Build WeatherIcon.tsx (sun/cloud/rain/storm from lucide-react based on cloud_cover %)
19. Build AddressSearch.tsx (debounce 400ms, calls /api/geocode, dropdown results, map confirmation text)
20. Build PanelConfigForm.tsx (defaults: 6.5 kW, 30°, 180°, 18%)
21. Build BatteryConfigForm.tsx (toggle → reveals capacity/reserve/charge-rate fields)
22. Build TOURateForm.tsx (flat-rate default + TOU template selector + custom schedule builder)
23. Build ForecastChart.tsx (`dynamic(() => import(...), {ssr:false})` — Recharts BarChart)
24. Build HourlyChart.tsx (`dynamic` — Recharts LineChart with amber reference area for peak hours)
25. Build ActionPlanPanel.tsx (renders ActionItem[] as colored left-border cards)
26. Build SavingsCalculator.tsx (rate input, live kWh × rate × 7day production)
27. Build TodayCard.tsx (large kWh, badge, weather icon, temperature)
28. Build `app/page.tsx` (Landing — compose all feature components, staggered animations)
29. Build `app/dashboard/page.tsx` (auth-guarded, full dashboard layout)
30. Build `app/settings/page.tsx` (auth-guarded, three config cards with edit mode)
31. Build `app/pricing/page.tsx` (static pricing cards)
32. `npm run build` — fix type errors, ensure passes

## Data Flow
- **Anonymous**: config + forecast cached in localStorage. Keys: `sc_config`, `sc_forecast_{lat}_{lng}` (6hr TTL)
- **Auth flow**: Sign in → NextAuth session → POST /api/user/config with localStorage config → data migrates to Supabase
- **Dashboard load**: Check localStorage forecast cache → if fresh, use it. Else fetch /api/forecast → run pv-model + optimization-engine → render
- **Config save**: POST /api/user/config → on success, update localStorage mirror + show toast → redirect to /dashboard

## Known Risks
1. **Recharts SSR**: Must use `dynamic(() => ..., { ssr: false })` for ForecastChart and HourlyChart — otherwise hydration errors in App Router
2. **Nominatim rate limit**: Server-side module-level state (lastRequestTime) resets on Vercel cold starts — acceptable risk for v1; add Redis queue for v2 if needed
3. **Google OAuth setup**: Requires creating OAuth 2.0 credentials in Google Cloud Console. Add `http://localhost:3000` and production URL to authorized redirect URIs. Document in README.
4. **NextAuth + App Router**: Use `next-auth@4` route handler pattern (`/api/auth/[...nextauth]/route.ts`), not the Pages Router pattern
5. **Pro tier**: Spec defines Pro ($9/mo) features but billing is deferred. Implement feature gates client-side via `config.plan === 'pro'` check. "Upgrade" CTA shows toast: "Pro billing coming soon." This is a known placeholder.
6. **Open-Meteo `timezone=auto`**: Include this param so returned `time` values are in local time, not UTC — simplifies day-boundary calculations in PV model

## Plugin Usage Notes
- Builder: Use `/feature-dev` for `app/page.tsx` (landing), `app/dashboard/page.tsx`, `app/api/geocode/route.ts`, `app/api/user/config/route.ts`
- Builder: Use `/frontend-design` with aesthetic direction **"warm amber, light mode, solar energy optimism, clean card layout, DM Sans headlines"** for all feature components
- QA: Run `silent-failure-hunter` on `src/app/api/geocode/route.ts` and `src/lib/api/openmeteo.ts`
- QA: Run `code-reviewer` on `src/lib/pv-model.ts` and `src/lib/optimization-engine.ts`
- Designer: Light mode, primary amber #D97706, warm stone backgrounds, sans-serif Inter body, DM Sans headings. Avoid gradients and shadows beyond spec-defined card shadow.
