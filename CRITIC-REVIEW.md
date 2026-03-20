# Critic Review — SolarCast

## Score Summary
| Dimension        | Score | Notes |
|-----------------|-------|-------|
| Market          | 6/10  | Real buyer, but willingness to pay for weather-based estimates when inverter apps exist is questionable |
| Differentiation | 5/10  | forecast.solar already does this for free. Inverter apps are adding forecasts. Spec ignores direct competitors. |
| Product Flow    | 8/10  | Clean 3-step onboarding with sensible defaults. No signup for first value. |
| Technical       | 9/10  | All 3 APIs verified in catalog. Rate limits handled correctly. PV model is sound. |
| Design          | 8/10  | Amber/solar palette is intentional and audience-appropriate. Not generic. |
| **TOTAL**       | **36/50** | |

## Detailed Findings

### Market (6/10)

The buyer is real — millions of residential solar installations in the US alone, growing every year. The pain of "I spent $25K and can't predict tomorrow's output" is genuine. However, the spec significantly underestimates what solar homeowners already have:

Every solar installation comes with a free monitoring app from the inverter manufacturer (Enphase Enlighten, SolarEdge, Tesla, SMA Sunny Portal). These show **actual real-time production** from the hardware. SolarCast offers **estimated production** from weather data — a strictly inferior data source for "how are my panels doing?" Enphase has already shipped forecast features in their app.

The $9/mo price point is reasonable IF the product delivers unique value. But the core value proposition (7-day forecast) is on the free tier. The Pro upgrade triggers are weak: historical trends are a "nice to have," not a need. The $29/mo installer tier is more interesting but installers need actual inverter data, not weather estimates, to manage fleets credibly.

Who would actually pay: Battery owners planning charge cycles (Persona 2) are the strongest segment. They have real economic consequences from misjudging production. The spec should lead with them, not the generic "savvy homeowner."

### Differentiation (5/10)

The spec completely ignores its most direct competitor: **forecast.solar** — a free, established tool that does exactly this: enter your panel config, get a solar production forecast based on weather data. It's been around for years and has an API used by home automation systems (Home Assistant integration has tens of thousands of users).

Other competitors the spec doesn't mention:
- **Solcast** — commercial solar forecasting with a free hobbyist tier (2 sites, 10 API calls/day)
- **PVGIS** — EU-funded, free, detailed PV performance calculator
- **Google Project Sunroof** — address-level solar potential analysis
- **PVWatts (NREL)** — US government tool for solar production estimates

Within the Foundry portfolio, there's no duplicate — BuildCast uses weather for construction, not solar energy. So no portfolio collision.

The "brand-agnostic, forward-looking" angle is valid but not defensible. forecast.solar is also brand-agnostic and forward-looking. The spec needs a unique mechanism that existing tools don't offer — perhaps the "actionable advice" layer ("run your EV charger today, not Thursday") or the installer fleet angle, but these need to be sharpened into a clear differentiator, not just listed as features.

### Product Flow (8/10)

Onboarding steps to value: **3**

1. Enter address (or click "Use my location")
2. Confirm panel setup (defaults pre-filled — effectively a single click for most users)
3. See 7-day forecast

This is well-designed. Sensible defaults mean step 2 is essentially a "click to continue" for users who don't know their panel specs. Value in ~30 seconds is credible given the API response times. No signup, no email, no credit card for first use — correct approach.

The detailed flow tables in Section 4 and Section 8 are thorough with well-considered error states. The progressive disclosure (anonymous → account → Pro) is clean.

One concern: the savings estimate (step 6 in Flow 1) adds friction after the value moment. It should feel like a bonus, not a required step. The spec handles this correctly by making it optional/scrollable.

### Technical Feasibility (9/10)

All APIs verified against API-CATALOG.md:

| Spec Claim | Catalog Entry | Status |
|-----------|--------------|--------|
| Open-Meteo Forecast (`api.open-meteo.com/v1`) | Auth: None, Rate: Unlimited (fair use) | VERIFIED |
| Open-Meteo Historical (`archive-api.open-meteo.com/v1`) | Auth: None, Rate: Unlimited (fair use) | VERIFIED |
| Nominatim (`nominatim.openstreetmap.org`) | Auth: None, Rate: 1 req/sec | VERIFIED |

Rate limit handling is well-engineered:
- Nominatim: Server-side proxy with 1-second queue spacing + client debounce (400ms) + server-side cache by address hash. This is correct — trusting clients to rate-limit is a mistake the spec avoids.
- Open-Meteo: Coordinate rounding (2 decimal places) for cache deduplication across nearby users. Tiered refresh rates (2hr Pro, 6hr Free). Smart.

The PV model is simplified but physically sound. The temperature derating coefficient (0.4%/°C above 25°C) matches real-world panel specs. The 80% system loss factor (inverter + wiring + soiling) is a reasonable conservative estimate. The tilt simplification (lookup table vs. hourly sun position) is an appropriate v1 trade-off.

Failure modes are thoroughly documented for every API interaction. localStorage caching strategy is sensible for anonymous users.

No API claims were unverified. No capabilities were invented.

### Design Coherence (8/10)

This is one of the better design systems in the portfolio. The amber primary (#D97706) immediately communicates "solar/sunshine" — it's not arbitrary, it's the product's identity. The emerald accent (#059669) ties to clean energy and savings. The warm stone background (#FAFAF9) with white surfaces creates a friendly, residential feel — appropriate for homeowners, not developers.

Specific strengths:
- Light mode default is correct for this audience (morning phone checks in daylight)
- DM Sans headings + Inter body avoids the pure-Inter monoculture while staying readable
- Chart colors are semantically meaningful (amber = high production, gray = low)
- Component specs are detailed (button heights, input focus states, toast behavior)

The color rationale paragraph in the spec demonstrates intentionality. This design would not be mistaken for a developer tool or a generic SaaS template.

Minor: Inter for body text is still ubiquitous, but paired with DM Sans and the warm color palette, it works.

## Issues to Address

1. **No competitive analysis.** The spec ignores forecast.solar (free, established, Home Assistant integration), Solcast (free hobbyist tier), PVGIS, and PVWatts. A REWRITE must explicitly state why SolarCast wins against these. What's the unique mechanism?
2. **Inverter apps are underestimated.** Enphase Enlighten, SolarEdge Monitoring, and Tesla already provide monitoring with forecast features rolling out. The spec should acknowledge this and position SolarCast as complementary (brand-agnostic, better forecasts) rather than pretend these don't exist.
3. **Weak Free→Pro upgrade trigger.** The core value (7-day forecast) is free. Historical analysis and multi-location are "nice to have." The Pro tier needs a stronger hook — e.g., personalized optimization recommendations, battery charge scheduling, peak-rate avoidance alerts.
4. **Lead with the strongest persona.** Battery owners (Persona 2) have the clearest economic incentive. The spec should reorder personas and sharpen the positioning around battery + TOU rate optimization, not generic "know your production."
5. **The $29/mo installer tier is underbaked.** Installers managing 20-100 systems need real inverter data integration, not weather estimates. At $29/mo, this tier competes with tools that have hardware connections. Either scope it down or add a credible data import story.

## Verdict Rationale

SolarCast is a technically solid spec with a clean user flow and an intentional design system — the engineering and UX are above average for this pipeline. However, the product has a serious differentiation problem: forecast.solar already exists as a free tool doing essentially the same thing, and the spec doesn't acknowledge or address any direct competitors. The market is real but the willingness-to-pay argument relies on comparisons to generic weather apps while ignoring that solar homeowners already have inverter monitoring apps. A rewrite that sharpens the competitive positioning — probably around battery optimization and actionable recommendations rather than raw forecasting — would make this a strong PROCEED.

VERDICT: REWRITE