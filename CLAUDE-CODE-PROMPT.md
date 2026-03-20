# Build Constraints — SolarCast

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Recharts (lightweight charting — bar chart for daily totals, line chart for hourly breakdown)

## Design System

```
Colors:
  primary:       #D97706
  bg:            #FAFAF9
  surface:       #FFFFFF
  border:        #E7E5E4
  text-primary:  #1C1917
  text-secondary:#78716C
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

Chart-specific colors:
- High production bars: #D97706
- Medium production bars: #FBBF24
- Low production bars: #D6D3D1
- Hourly line: #059669
- Grid lines: #F5F5F4

Component conventions:
- Buttons — Primary: #D97706 fill, white text, 40px height, 6px radius, 600 weight. Secondary: #FFFFFF fill, #E7E5E4 border, #1C1917 text. Ghost: transparent, #78716C text.
- Inputs — White bg, #E7E5E4 border, 40px height, 6px radius. Focus: #D97706 border + box-shadow 0 0 0 3px rgba(217, 119, 6, 0.12).
- Cards — White bg, #E7E5E4 border, 10px radius, box-shadow 0 1px 3px rgba(28, 25, 23, 0.06).
- Toasts — Bottom-right, white bg, 6px radius, colored left border (4px): green/red/amber. Auto-dismiss 3s.
- Badges — 24px height, 9999px radius, colored bg at 10% opacity with matching text.

## API Integrations

- **Open-Meteo Forecast:** `https://api.open-meteo.com/v1/forecast` — No auth. Parameters: shortwave_radiation, direct_radiation, diffuse_radiation, sunshine_duration, cloud_cover, temperature_2m. Cache per coordinate (2 decimals), 6hr TTL free / 2hr Pro.
- **Open-Meteo Historical:** `https://archive-api.open-meteo.com/v1/archive` — No auth. Same solar radiation parameters. Used for /history page (v2).
- **Nominatim Geocoding:** `https://nominatim.openstreetmap.org/search` — No auth. 1 req/sec hard limit. Route through server-side proxy with queue. Cache results by address hash, 24hr TTL.

## Build Rules

- npm run build MUST pass before you consider any agent done
- No placeholder content (lorem ipsum, "coming soon", fake data)
- No external images unless from a free CDN — use SVG icons (sun, cloud, bolt, leaf, etc.)
- Error states must be visible in the UI, not just console.log
- Mobile-responsive by default (phone is the primary device for morning forecast checks)
- All PV calculations run client-side — no user energy data touches the server
- Nominatim calls MUST go through the server-side proxy, never directly from the client
- Debounce address search input by 400ms minimum
- Include a User-Agent header on Nominatim requests per their usage policy (e.g., "SolarCast/1.0")

## v1 Scope Boundary

- Landing page with inline forecast tool (no auth required)
- Address search via Nominatim with geocoding
- Panel configuration form (system size kW, tilt angle, orientation, efficiency) with sensible defaults
- 7-day hourly + daily production forecast using Open-Meteo solar radiation data
- Interactive bar chart (daily totals) + line chart (hourly breakdown for selected day)
- Weather overlay on forecast (cloud cover icon, temperature)
- Production quality badges per day (Great / Good / Low)
- "Best day this week" callout
- Savings estimate calculator (user enters electricity rate, sees weekly/monthly dollar value)
- Google OAuth authentication for saving location and config
- Authenticated dashboard at /dashboard with saved location forecast
- Settings page for editing panel configuration
- Responsive design (mobile-first)
- localStorage caching for anonymous users
- Server-side Nominatim proxy with rate-limit queue
- Free tier (1 location, 7-day forecast) and Pro tier ($9/mo) pricing page
