# SolarCast — Product Specification

> Stop guessing, start scheduling — AI-powered solar optimization for battery owners and TOU rate planners.

---

## Section 1 — Product Overview

SolarCast turns solar production forecasts into actionable scheduling decisions. Instead of showing a chart and leaving users to interpret it (like every existing forecasting tool), SolarCast tells you *what to do and when*: "Charge your battery tonight — tomorrow's production drops 60%" or "Run the EV charger between 11am–2pm Thursday for maximum solar offset."

Enter your address, panel setup, battery capacity, and electricity rate plan (including time-of-use tiers). SolarCast combines Open-Meteo's solar radiation forecasts with a client-side photovoltaic model and a rule-based optimization engine to produce a daily action plan — not just a production number.

**Why this exists alongside competitors:**

Solar homeowners today have two categories of tools, and both leave a gap:

1. **Inverter monitoring apps** (Enphase Enlighten, SolarEdge, Tesla app, SMA Sunny Portal) — These show *actual past production* from the hardware. They're excellent at "what happened" but weak at "what's coming." Enphase has begun adding forecast features, but they're tied to Enphase hardware and lack TOU-aware scheduling advice. SolarCast is brand-agnostic and works with any panel system.

2. **Existing forecast tools** (forecast.solar, Solcast free tier, PVGIS, PVWatts/NREL) — These provide raw production estimates. forecast.solar is well-known in the Home Assistant community but offers a static chart with no personalization beyond panel config. Solcast limits free users to 2 sites and 10 API calls/day. PVGIS and PVWatts are government calculators designed for system sizing, not daily operational decisions. None of these tools incorporate your electricity rate plan, battery state, or appliance scheduling.

**SolarCast's unique mechanism:** The *Optimization Layer*. Raw forecasts are a commodity — every tool above provides them. SolarCast's value is in the layer on top: matching your production forecast against your TOU rate schedule, battery capacity, and usage patterns to produce specific, timed recommendations. This is the gap between "you'll produce 34 kWh tomorrow" and "charge your battery from grid at 11pm tonight ($0.08/kWh off-peak) because tomorrow's solar covers only 60% of your daily usage — then discharge battery 4pm–9pm to avoid $0.38/kWh peak rates."

The alternative today is manually cross-referencing a weather app, an inverter app, and a utility rate schedule — or just guessing. SolarCast collapses that into one screen with one action plan.

---

## Section 2 — Target Personas

### Persona 1 — The Battery + TOU Optimizer

- **Role:** Homeowner with solar + battery storage (e.g., Tesla Powerwall, Enphase IQ Battery) on a time-of-use rate plan
- **Core pain:** "If I misjudge tomorrow's production, I either waste cheap off-peak grid power charging a battery I didn't need, or my battery dies during peak hours and I'm paying $0.38/kWh. I spend 15 minutes every evening cross-referencing weather, my inverter app, and my utility schedule to decide when to charge."
- **Price sensitivity:** Already invested $40–80K in solar + battery. Pays $150–400/mo in electricity on a TOU plan. $9/mo is trivial if it prevents even one $15 peak-rate mistake per month. The ROI math is straightforward.
- **First "aha" moment:** Seeing "Tomorrow: 40% below average production. Recommendation: Pre-charge battery tonight (off-peak, $0.08/kWh). Discharge 4pm–9pm to avoid peak rates. Estimated savings vs. no action: $6.20." This is advice they can't get from any other free tool.

### Persona 2 — The Savvy Solar Homeowner

- **Role:** Homeowner who installed a 5–10 kW rooftop system 1–3 years ago, no battery, standard rate plan
- **Core pain:** "I spent $25,000 on panels and I have no idea if I should run the dryer today or wait until Thursday when it's sunny. My inverter app shows yesterday's production but nothing about tomorrow."
- **Price sensitivity:** Currently pays $0 for monitoring (barely uses inverter app). Adjacent spend: $100–250/yr on electricity. Would pay $9/mo if it demonstrably saves $20+/mo in optimized usage timing (shifting heavy loads to high-production days).
- **First "aha" moment:** The 7-day forecast loads and shows Thursday at 38 kWh vs. today's 14 kWh — with a callout: "Best day for heavy appliances: Thursday. Expected surplus: 22 kWh above your daily average." Immediate actionable insight.

### Persona 3 — The Prospective Installer Customer

- **Role:** Small solar installation company (1–5 employees) managing 20–50 residential systems
- **Core pain:** "Customers call me panicking that their panels 'stopped working' every time it's cloudy. I waste hours explaining weather affects output."
- **Price sensitivity:** Currently uses $50–200/mo fleet monitoring from inverter manufacturers. $29/mo for a supplementary tool is reasonable only if it reduces customer support calls and adds a client-facing deliverable.
- **First "aha" moment:** Generating a branded weekly forecast report for their top 10 customers — proactively emailing "here's what to expect this week" before the panicked calls arrive.

---

## Section 3 — API Integrations

### 3.1 Open-Meteo Forecast API

- **Base URL:** `https://api.open-meteo.com/v1`
- **Auth:** None — no API key, no signup, no account
- **Rate limits:** Unlimited (fair use policy — no published hard cap)
- **Data provided:** Hourly weather forecasts for any global coordinate. SolarCast uses these specific parameters:
  - `shortwave_radiation` (W/m²) — total solar radiation reaching the surface. Primary input for production calculation.
  - `direct_radiation` (W/m²) — direct beam component. Combined with panel tilt/azimuth to compute plane-of-array irradiance.
  - `diffuse_radiation` (W/m²) — scattered light from the sky. Added to direct component for total irradiance on the panel.
  - `sunshine_duration` (seconds per hour) — displayed as a summary metric ("6.2 hours of sunshine expected").
  - `cloud_cover` (%) — drives the weather icon displayed on each day of the forecast chart.
  - `temperature_2m` (°C) — used for temperature derating: panel efficiency drops ~0.4% per degree above 25°C.
- **How SolarCast uses it:** On page load (or location change), the app requests a 7-day hourly forecast for the user's coordinates with the above parameters. Client-side code sums hourly `shortwave_radiation` values (converted from W/m² to kWh/m²), applies the user's panel configuration (area, efficiency, tilt factor, temperature coefficient), and produces a daily kWh estimate. The Optimization Layer then cross-references these estimates with the user's TOU rate schedule and battery capacity to generate scheduling recommendations. Results are cached in localStorage with a 3-hour TTL.
- **Failure mode:** If the API is unreachable or returns an error, display the last cached forecast with a yellow banner: "Using forecast from [time]. Live data temporarily unavailable." If no cache exists (first visit), show a friendly error: "Weather data is temporarily unavailable. Please try again in a few minutes." with a manual retry button.

### 3.2 Open-Meteo Historical Weather API

- **Base URL:** `https://archive-api.open-meteo.com/v1`
- **Auth:** None
- **Rate limits:** Unlimited (fair use)
- **Data provided:** Historical weather data back to 1940. SolarCast uses:
  - `shortwave_radiation` (historical) — to estimate what panels would have produced on past days.
  - `sunshine_duration` (historical) — for trend comparisons ("This March vs. last March").
- **How SolarCast uses it:** When an authenticated Pro user views the /history page, the app fetches historical solar radiation data for their location over the selected period (default: past 30 days). Client-side code applies the same PV model to produce estimated historical production. This enables "this month vs. last month" and "this March vs. last March" comparisons, along with accuracy tracking (compare SolarCast's past forecasts against what the historical weather data says actually happened). Historical data is cached in localStorage with a 24-hour TTL.
- **Failure mode:** If unavailable, the history section displays: "Historical data temporarily unavailable" with a retry button. The rest of the app (forecast + recommendations) continues working normally.

### 3.3 Nominatim (OpenStreetMap Geocoding)

- **Base URL:** `https://nominatim.openstreetmap.org`
- **Auth:** None
- **Rate limits:** 1 request per second (hard limit enforced by server)
- **Data provided:** Forward geocoding — converts an address string into latitude, longitude, and a formatted display name.
- **How SolarCast uses it:** When the user types an address in the location search box, the app debounces input (400ms) then calls Nominatim's `/search` endpoint with `format=json&limit=5`. Results populate a dropdown showing formatted addresses. On selection, the latitude and longitude are stored and used for all Open-Meteo calls. Geocoding happens once per location setup and the result is cached permanently in localStorage.
- **Failure mode:** If Nominatim is unreachable, show: "Location search unavailable. Enter your coordinates manually." with latitude/longitude input fields below the search box. A tooltip explains: "Find your coordinates at maps.google.com — right-click your location."

---

## Section 4 — Core User Flows

### Onboarding Flow (3 steps to value)

1. **Enter location:** User types their address into the search bar (or clicks "Use my location" for browser geolocation). Nominatim returns suggestions; user picks one. System shows a small map confirmation.
2. **Configure system:** A pre-filled card shows default values: 6.5 kW system, 30° tilt, 180° azimuth (south-facing). An optional "I have a battery" toggle reveals battery capacity input (default: 13.5 kWh). An optional "I'm on a TOU plan" toggle reveals rate schedule input. User adjusts if they know their specs, or leaves defaults. One click: "Show my forecast."
3. **See forecast + action plan:** 7-day production chart appears with daily kWh totals. Below it, the Optimization Panel shows today's action plan: when to run heavy appliances, whether to pre-charge battery, and estimated savings.

No signup. No email. No credit card. Value delivered in ~30 seconds.

### Flow 1 — First Visit Forecast

| Step | User Action | System Action |
|------|-------------|---------------|
| 1 | Lands on `/` | Hero section renders with address search bar and a sample action plan animation |
| 2 | Types "1234 Oak Street, Austin TX" | Debounces 400ms, calls Nominatim, shows 5 address suggestions |
| 3 | Selects correct address | Stores lat/lng, shows map pin confirmation, reveals panel config card |
| 4 | Sees defaults (6.5 kW, 30°, south). Optionally toggles "I have a battery" and enters 13.5 kWh. Clicks "Show my forecast" | Fetches Open-Meteo 7-day hourly forecast, runs PV model + optimization engine client-side |
| 5 | Views 7-day bar chart with daily totals | Chart animates in, "Best day" callout appears, hourly detail for today auto-expands |
| 6 | Reads the Optimization Panel below the chart | Panel shows: "Today's plan: Run heavy appliances 10am–2pm (peak solar). Best day this week: Thursday (38 kWh)." |
| 7 | Scrolls down, enters electricity rate ($0.12/kWh) or selects a TOU template | System calculates weekly savings estimate: "Estimated value this week: $28.40. Following recommendations could save an additional $4.80." |
| 8 | Clicks "Save my setup" | Auth modal appears (Google OAuth or email magic link). After auth, config persists to account. |

### Flow 2 — Returning User Daily Check

| Step | User Action | System Action |
|------|-------------|---------------|
| 1 | Opens `/dashboard` (authenticated) | Fetches fresh forecast for saved location, runs optimization engine |
| 2 | Sees "Today: 32.4 kWh expected — Great day for heavy usage" | Today card shows production bar at 85% of system peak capacity |
| 3 | Reads today's Action Plan card | "Run EV charger 11am–2pm (peak solar, avoid $0.38/kWh peak grid). Pre-charge battery tonight if tomorrow is overcast." |
| 4 | Scans 7-day chart for the week ahead | Chart shows Friday is low (12 kWh, overcast). Banner: "Friday production drops 60%. Pre-charge battery Thursday evening." |
| 5 | Taps Wednesday bar on chart | Hourly breakdown expands: peak 11am–2pm at 4.8 kW. Action note: "Good EV charging window." |
| 6 | Checks savings tracker | "This month: $47.20 estimated production value. Optimization savings: $12.30 (from following recommendations)." |

---

## Section 5 — Design System

SolarCast targets mainstream homeowners, not developers. The design is warm, trustworthy, and optimistic — evoking sunlight and clean energy. Light mode default.

```
Colors:
  primary:       #D97706
  bg:            #FAFAF9
  surface:       #FFFFFF
  border:        #E7E5E4
  text-primary:  #1C1917
  text-secondary:  #78716C
  accent:        #059669
  success:       #10B981
  error:         #EF4444
  warning:       #F59E0B

Typography:
  heading-font:  DM Sans
  body-font:     Inter
  h1: 32px/2rem, weight 700
  h2: 24px/1.5rem, weight 600
  h3: 18px/1.125rem, weight 600
  body: 16px/1rem, line-height 1.6

Spacing:
  base-unit: 4px
  scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

Border Radius:
  sm: 6px
  md: 10px
  lg: 16px
  full: 9999px

Animation:
  fast:   120ms ease-out
  normal: 200ms ease-out
  slow:   350ms ease-out

Mode: light
```

**Color rationale:** Primary amber (#D97706) evokes solar energy and warmth — this is a sunshine product, not a code editor. Accent emerald (#059669) represents clean energy and savings. Background warm stone (#FAFAF9) with pure white surfaces (#FFFFFF) creates clean card elevation without feeling clinical. Text uses warm stone tones (#1C1917, #78716C) for a friendly, approachable feel.

**Chart-specific colors (not in base tokens, defined in chart config):**
- High production bars: #D97706 (primary amber)
- Medium production bars: #FBBF24 (lighter gold)
- Low production bars: #D6D3D1 (warm gray)
- Hourly line: #059669 (accent green)
- Grid lines: #F5F5F4 (near-invisible stone)

**Optimization Panel colors:**
- Action card background: #FFFBEB (warm amber tint, 4% opacity of primary)
- Action card left border: 4px solid #D97706
- Savings highlight: #059669 text on #ECFDF5 background
- Warning action: 4px solid #F59E0B left border on #FFFBEB background

**Component conventions:**
- **Buttons:** Primary: #D97706 fill, white text, 40px height, 6px radius, 600 weight. Secondary: #FFFFFF fill, #E7E5E4 border, #1C1917 text. Ghost: transparent, #78716C text.
- **Inputs:** White bg, #E7E5E4 border, 40px height, 6px radius. Focus: #D97706 border with box-shadow `0 0 0 3px rgba(217, 119, 6, 0.12)`.
- **Cards:** White bg, #E7E5E4 border, 10px radius, box-shadow `0 1px 3px rgba(28, 25, 23, 0.06)`.
- **Action Plan cards:** #FFFBEB bg, 4px left border (#D97706 for solar actions, #F59E0B for warnings, #059669 for savings tips), 10px radius, no shadow.
- **Toasts:** Bottom-right. White bg, 6px radius, colored left border (4px): green for success, red for error, amber for warning. Auto-dismiss 3 seconds.
- **Badges/Pills:** 24px height, 9999px radius, colored bg at 10% opacity with matching text. Used for production level indicators (Great/Good/Low).
- **Toggle switches:** 20px height, 36px width, #E7E5E4 off state, #D97706 on state, 9999px radius, 200ms ease-out transition.

---

## Section 6 — Routes

| Path | Page Name | Auth Required | Description |
|------|-----------|---------------|-------------|
| `/` | Landing + Forecast | No | Marketing hero section with inline forecast tool. Enter address → see 7-day forecast + action plan. No auth needed for first forecast. |
| `/dashboard` | Dashboard | Yes | Personal production dashboard. Today's estimate, action plan, 7-day forecast, savings tracker, optimization history. |
| `/history` | History | Yes (Pro) | Historical production analysis using Open-Meteo archive data. Monthly/yearly charts, period comparisons, forecast accuracy tracking. |
| `/settings` | Settings | Yes | Account settings, panel configuration editor, battery configuration, TOU rate schedule editor, location management, notification preferences, billing/plan management. |

---

## Section 7 — Pricing

### Free — $0/mo

- 1 saved location
- 7-day production forecast
- Hourly and daily breakdown view
- Basic weather overlay (cloud cover, temperature)
- Production quality badges (Great / Good / Low)
- "Best day this week" callout
- Simple savings estimate (enter flat electricity rate)
- No account required for first forecast (localStorage only)

**Who it's for:** Homeowners without batteries or TOU plans who want a quick weekly glance. Curious users evaluating whether SolarCast is useful before committing.

**Upgrade trigger:** User toggles "I have a battery" or "I'm on a TOU plan" — these features require Pro. A gentle upsell appears: "Battery optimization and TOU scheduling are available on Pro. See how much you could save."

### Pro — $9/mo

Everything in Free, plus:

- **Battery charge scheduling:** Daily recommendations for when to charge from grid (off-peak) vs. solar, and when to discharge (peak hours). Based on your battery capacity and tomorrow's production forecast.
- **TOU rate optimization:** Input your utility's rate schedule (templates for major US utilities pre-loaded). SolarCast cross-references production forecast with rate windows to maximize savings.
- **Daily Action Plan:** Specific, timed recommendations — "Run EV charger 11am–2pm", "Pre-charge battery tonight", "Avoid heavy loads Friday."
- **Optimization savings tracker:** Track how much you've saved by following SolarCast's recommendations vs. naive usage.
- 3 saved locations
- 14-day extended forecast
- Historical production analysis (up to 12 months via Open-Meteo archive)
- Forecast accuracy tracking (compare past forecasts to actual weather data)
- CSV data export (daily production estimates + recommendations log)
- Forecast refreshes every 2 hours (vs. 6 hours on Free)

**Who it's for:** Battery owners on TOU plans who lose real money from suboptimal charging decisions. The $9/mo pays for itself if it prevents a single peak-rate mistake per month.

### Business — $29/mo

Everything in Pro, plus:

- Up to 50 locations (portfolio monitoring)
- Portfolio overview dashboard: all locations on one screen with color-coded production status and alerts
- Customer-facing weekly forecast emails: auto-generated branded reports sent to homeowners ("This week's solar outlook for your system")
- Bulk CSV export across all locations
- Shareable forecast links (installer sends link to homeowner showing their system's forecast)
- Priority support via email (24-hour response)

**Who it's for:** Small solar installers who want to reduce "my panels are broken" support calls by proactively communicating production forecasts to customers. This tier is a customer communication tool, not a fleet monitoring replacement — it complements (not replaces) inverter-level monitoring from Enphase/SolarEdge portals.

---

## Section 8 — Key User Flows (Detailed)

### Flow 1 — First Visitor to First Forecast

1. User lands on `/`. Hero section shows: headline "Stop guessing. Start scheduling.", subheadline "AI-powered solar optimization for battery owners and TOU rate planners", and a prominent address search bar. Below the fold, a sample Action Plan card shows what the output looks like.
2. User types their address. After 400ms debounce, Nominatim returns 5 suggestions in a dropdown below the search bar.
3. User clicks the correct address. A small confirmation map pins the location. Below it, a panel configuration card appears with defaults: System Size = 6.5 kW, Tilt = 30°, Orientation = South (180°).
4. Two optional toggles appear below panel config: "I have a battery" (reveals: Battery Capacity input, default 13.5 kWh) and "I'm on a TOU plan" (reveals: rate schedule selector with "Flat rate" pre-selected). If user toggles either, a subtle note appears: "Battery scheduling and TOU optimization available on Pro. You'll see a preview today."
5. User clicks the amber "Show My Forecast" button.
6. System calls Open-Meteo with the coordinates and solar radiation parameters. Client-side PV model calculates 7-day daily production. If battery/TOU data was entered, optimization engine generates scheduling recommendations.
7. A 7-day bar chart animates in (bars grow from bottom, staggered 60ms per bar). Each bar shows the day name, a weather icon (sun/cloud/rain), and the kWh total. The highest-production day gets a golden highlight and a "Best Day" badge.
8. Below the chart, the **Action Plan Panel** appears:
   - For users WITHOUT battery/TOU: "Today's best window for heavy appliances: 10am–2pm. Best day this week: Thursday (38 kWh)."
   - For users WITH battery/TOU (preview): Full optimization panel with specific charge/discharge times and estimated savings, with a "Pro" badge and "Unlock daily recommendations" CTA.
9. Below the Action Plan, today's hourly breakdown auto-expands as a line chart showing expected kW output hour-by-hour, with peak hours shaded in light amber.
10. A "Savings Estimate" card prompts: "What do you pay per kWh?" with a pre-filled input of $0.12. As the user adjusts, the estimated weekly dollar value updates live: "This week's production value: ~$28.40."
11. A subtle banner at the bottom: "Save your setup to get daily recommendations" with a "Create Free Account" button.

**Error states:**
- **Nominatim timeout:** Toast (amber): "Location search is slow. Try a more specific address, or enter coordinates manually." Manual lat/lng inputs appear below the search bar.
- **Address not found:** Inline message below search: "No results for that address. Try including your city and state."
- **Open-Meteo timeout:** After 8 seconds, show skeleton chart with message: "Weather data is loading slowly. This usually resolves in a minute." Auto-retry once after 10 seconds. If still failing: "Weather data temporarily unavailable. Please try again shortly." with a retry button.
- **Browser geolocation denied:** If user clicked "Use my location" and denied permission, toast: "Location access denied. Type your address instead."

### Flow 2 — Battery Owner Morning Check (Pro)

1. User opens `/dashboard` from their phone (authenticated, Pro plan, battery + TOU configured).
2. System fetches fresh Open-Meteo forecast (or uses cache if <2 hours old). Optimization engine runs.
3. Dashboard loads with "Today" card at the top: large number "34.2 kWh expected", a production quality badge ("Great" in green), current weather icon and temperature.
4. Below the Today card: **Today's Action Plan**
   - "11am–2pm: Peak solar window. Run EV charger and heavy appliances."
   - "Battery: Full discharge 4pm–9pm (peak TOU). Estimated peak-rate avoidance: $4.20."
   - "Tonight: Pre-charge battery to 80% (off-peak, $0.08/kWh) — tomorrow is overcast."
5. Below: 7-day forecast chart. User scans the week — notices Thursday drops to 12 kWh (overcast).
6. User taps Thursday's bar → hourly breakdown expands. A tip appears: "Low production day. Battery will cover peak hours if pre-charged Wednesday evening. Estimated grid purchase needed: 8 kWh ($1.92 at off-peak)."
7. User scrolls to savings section: "March so far: ~$47.20 production value. Optimization savings from following recommendations: $18.60."
8. User closes the app, plans to run the EV charger today (high production) instead of Thursday.

**Error states:**
- **Stale cache:** If last refresh was >2 hours ago and fresh fetch fails, show forecast with yellow banner: "Showing forecast from 8:42 AM. Unable to refresh — check your connection." Action Plan shows with caveat: "Recommendations based on earlier forecast."
- **Account/auth expired:** Redirect to `/` with the forecast tool accessible anonymously. Toast: "Your session expired. Sign in to access your dashboard."

### Flow 3 — Configuring Panel + Battery Setup

1. User navigates to `/settings` → "System Configuration" section.
2. Three configuration cards are displayed:
   - **Solar Panels:** System Size = 6.5 kW, Tilt Angle = 30°, Orientation = South (180°), Panel Efficiency = 18%.
   - **Battery (optional):** Capacity = 13.5 kWh, Minimum Reserve = 20%, Charge Rate = 5 kW.
   - **Electricity Rate:** Flat rate = $0.12/kWh, or TOU schedule with peak/off-peak/shoulder windows and rates.
3. User clicks "Edit" on the Solar Panels card. Form fields become editable with sliders and number inputs.
4. User changes System Size to 8.2 kW (recently added panels). Adjusts tilt to 25° (actual roof pitch).
5. A live preview card beside the form shows: "With this configuration, estimated peak daily output: ~42 kWh (clear summer day) / ~8 kWh (overcast winter day)."
6. User clicks "Save Changes."
7. System stores new config, recalculates all forecasts and optimization recommendations with updated parameters.
8. Redirect to `/dashboard` with a success toast: "System configuration updated. Forecasts and recommendations recalculated."
9. Dashboard shows new numbers reflecting the 8.2 kW system.

**Error states:**
- **Invalid system size:** Inline validation below field: "System size must be between 0.5 and 100 kW." Input border turns #EF4444. Save button disabled.
- **Invalid tilt angle:** "Tilt angle must be between 0° and 90°."
- **Invalid orientation:** "Orientation must be between 0° and 360°."
- **Invalid battery capacity:** "Battery capacity must be between 1 and 200 kWh."
- **Invalid TOU schedule:** "Rate schedule must have at least one time window defined."

---

## Section 9 — Technical Constraints

### Performance Targets

- **Initial forecast load:** Under 2 seconds from "Show My Forecast" click to chart rendered (includes Nominatim geocoding + Open-Meteo fetch + PV calculation + optimization + chart render). Target: <1.5s on broadband, <3s on 3G.
- **Dashboard load (returning user, cached):** Under 500ms to interactive.
- **Dashboard load (cache miss, fresh fetch):** Under 2 seconds.
- **Chart interactions (tap day, expand hourly):** Under 100ms response.
- **Page transitions:** Under 200ms with route prefetching.
- **Optimization engine (client-side):** Under 50ms for 7-day schedule generation. The engine is rule-based (threshold comparisons and window matching), not computationally intensive.

### Client-Side vs. Server-Side

- **Client-side:** All PV model calculations (irradiance → kWh conversion), optimization engine (production forecast × TOU schedule × battery state → action plan), chart rendering, localStorage caching, panel/battery configuration math. No user data or generated data ever touches a server beyond auth.
- **Server-side (Next.js API routes or edge functions):** Authentication (Google OAuth callback, session management). Nominatim proxy (to add caching layer and respect 1 req/sec rate limit on the server side rather than trusting the client). Open-Meteo proxy (optional, for server-side caching across users at the same location). TOU rate template storage (pre-loaded schedules for major US utilities).
- **Static:** Landing page content, marketing copy, pricing page.

### Rate Limit Strategy

- **Nominatim (1 req/sec):** All geocoding requests route through a Next.js API route that implements a server-side queue with 1-second spacing. Client-side debounce (400ms) prevents rapid-fire calls. Results are cached server-side by address hash (24-hour TTL) so repeated lookups for the same address never re-hit Nominatim.
- **Open-Meteo (fair use):** Forecasts are cached per coordinate (rounded to 2 decimal places for de-duplication) with a server-side cache. Free users: refresh every 6 hours. Pro users: refresh every 2 hours. Multiple users at nearby locations share the same cached forecast.

### Persistence

- **Anonymous users (no account):** Location, panel config, and cached forecasts stored in localStorage. No server persistence.
- **Authenticated users:** Location, panel config, battery config, TOU rate schedule, and account settings stored in Supabase (or equivalent). Forecast data itself is NOT persisted — it's re-fetched and recalculated from Open-Meteo as needed. Only the config is saved.
- **Historical data cache:** Fetched from Open-Meteo Historical API on demand, cached in localStorage for 24 hours. Not persisted server-side per user.

### PV Model (Client-Side Calculation)

The solar production estimate uses a simplified but accurate model:

```
Daily Production (kWh) = Σ(hourly) [ GHI(h) × A × η × (1 - TempLoss(h)) × SystemLoss ]

Where:
  GHI(h) = Global Horizontal Irradiance from Open-Meteo shortwave_radiation, converted from W/m² to kWh/m² (÷1000)
  A = Panel area in m² (derived from system size ÷ panel efficiency ÷ 1000)
  η = Panel efficiency (default 0.18, user-configurable)
  TempLoss(h) = max(0, (temperature_2m(h) - 25) × 0.004) — 0.4% loss per °C above 25°C
  SystemLoss = 0.80 — accounts for inverter losses, wiring, soiling, mismatch (20% total)
```

This model intentionally simplifies tilt/azimuth correction. For v1, we apply a fixed tilt factor lookup table based on latitude and tilt angle. Precise tilt modeling with hourly sun position tracking is deferred to v2.

### Optimization Engine (Client-Side)

The optimization engine is rule-based, not ML. It runs after the PV model produces hourly production estimates:

```
Inputs:
  - hourly_production[168]: kWh per hour for 7 days
  - battery_capacity: kWh (0 if no battery)
  - battery_reserve: % (minimum charge to maintain)
  - tou_schedule: { peak: {hours, rate}, off_peak: {hours, rate}, shoulder: {hours, rate} }
  - daily_usage_estimate: kWh (default 30, user-adjustable)

Logic:
  For each day:
    1. Calculate net production = hourly_production - (daily_usage_estimate / 24)
    2. Identify surplus hours (production > usage) and deficit hours
    3. If battery exists:
       a. Calculate optimal charge window = cheapest rate hours where net production < 0
       b. Calculate optimal discharge window = most expensive rate hours where net production < 0
       c. Generate charge/discharge schedule
    4. Identify best appliance windows = consecutive hours with highest net surplus
    5. Flag low-production days (< 50% of 7-day average) with pre-charge recommendations

Output:
  - action_plan[]: array of {time_window, action, reason, estimated_savings}
  - weekly_optimization_savings: $ estimate
```

This is deterministic and runs in <50ms on any modern device. No API calls needed — it's pure client-side logic applied to the forecast data.

---

## Section 10 — v1 vs v2 Scope

### v1 — Build This Now

- Landing page with inline forecast tool + action plan preview (no auth required)
- Address search via Nominatim with geocoding
- Panel configuration form (system size kW, tilt angle, orientation, efficiency) with sensible defaults
- Battery configuration (optional toggle: capacity, reserve %, charge rate)
- TOU rate schedule input (optional toggle: flat rate default, or peak/off-peak/shoulder windows with rates)
- 7-day hourly + daily production forecast using Open-Meteo solar radiation data
- Interactive bar chart (daily totals) + line chart (hourly breakdown for selected day)
- Weather overlay on forecast (cloud cover icon, temperature)
- Production quality badges per day (Great / Good / Low)
- "Best day this week" callout
- Basic Action Plan for free users: best appliance windows, best day callout
- Full Optimization Panel for Pro users: battery charge/discharge scheduling, TOU-aware recommendations, estimated savings per action
- Savings estimate calculator (flat rate for Free, TOU-aware for Pro)
- Optimization savings tracker (Pro)
- Google OAuth authentication for saving location and config
- Authenticated dashboard at `/dashboard` with saved location forecast + action plan
- Settings page for editing panel config, battery config, and TOU rate schedule
- Pre-loaded TOU rate templates for top 10 US utilities by solar installation count
- Responsive design (mobile-first — most users will check on their phone in the morning)
- localStorage caching for anonymous users
- Server-side Nominatim proxy with rate-limit queue
- Free tier (1 location, basic forecast) and Pro tier ($9/mo, full optimization) pricing page

### v2 — Build After First Users Validate

- Historical production analysis page (`/history`) using Open-Meteo Historical API
- Forecast accuracy tracking (compare past forecasts to historical weather data)
- Monthly and seasonal trend charts with year-over-year comparisons
- Multi-location management (Pro: 3, Business: up to 50)
- Business tier ($29/mo): portfolio dashboard, customer-facing forecast emails, shareable links, bulk export
- Daily email digest with tomorrow's action plan
- Push notifications for significant forecast changes (>30% drop from yesterday's prediction)
- Customer-facing weekly forecast emails (Business tier)
- CSV export (daily production + recommendations log)
- Advanced tilt/azimuth correction with hourly sun position tracking
- Battery charge planning with real-time grid price integration (where available)
- Appliance scheduling integration (connect smart home devices)
- Annual billing option

### Scope Boundary

**v1 ships when:** A user can enter their address and panel setup (optionally with battery and TOU config), see a 7-day solar production forecast with actionable scheduling recommendations, create an account, and return to a saved dashboard with daily action plans — with the full flow working on mobile and desktop.

**v2 begins when:** At least 100 users create accounts and at least 20 activate battery or TOU configuration within the first 60 days.
