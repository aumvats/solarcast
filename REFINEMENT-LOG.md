# Refinement Log — SolarCast

## Critic Issues Addressed

### Issue 1: No competitive analysis
**What changed:** Section 1 (Product Overview) now explicitly names and addresses five direct competitors: forecast.solar, Solcast, PVGIS, PVWatts/NREL, and Google Project Sunroof. Each is described with its specific limitation. The spec introduces the "Optimization Layer" as SolarCast's unique mechanism — the layer that transforms raw production forecasts (a commodity all competitors provide) into actionable scheduling recommendations (charge/discharge timing, appliance windows, TOU-aware savings).

**Why:** The Critic correctly identified that forecast.solar already provides free weather-based solar forecasts with Home Assistant integration. SolarCast cannot win on raw forecasting — that's table stakes. The differentiator is the action plan: no existing tool cross-references your production forecast with your battery capacity and TOU rate schedule to produce specific timed recommendations. forecast.solar shows a chart; SolarCast tells you what to do with it.

### Issue 2: Inverter apps are underestimated
**What changed:** Section 1 now dedicates a full paragraph to inverter monitoring apps (Enphase Enlighten, SolarEdge, Tesla, SMA Sunny Portal), acknowledging they provide superior *actual production* data. The positioning is explicitly "complementary, not competitive" — inverter apps show what happened, SolarCast shows what's coming and what to do about it. The Business tier description (Section 7) also explicitly states it "complements (not replaces) inverter-level monitoring."

**Why:** The original spec pretended inverter apps didn't exist, which undermined credibility. Acknowledging them and carving a clear complementary niche (forward-looking optimization vs. backward-looking monitoring) is both honest and strategically stronger.

### Issue 3: Weak Free→Pro upgrade trigger
**What changed:** The Pro tier was completely restructured around the Optimization Layer. The upgrade trigger is no longer "historical data and multi-location" (nice-to-haves). Instead, when a free user toggles "I have a battery" or "I'm on a TOU plan" during onboarding, they see a preview of the optimization panel with a clear upsell: "Battery scheduling and TOU optimization available on Pro." The Pro tier's headline features are now battery charge scheduling, TOU rate optimization, daily Action Plans, and an optimization savings tracker — features with direct, quantifiable ROI ($9/mo easily pays for itself by preventing one peak-rate mistake).

**Why:** The Critic correctly identified that the core value (7-day forecast) being free made the Pro upgrade weak. The new trigger is behavioral — the user self-identifies as a battery/TOU owner during onboarding, which is the exact profile willing to pay. The preview → paywall on optimization features creates a natural upgrade path tied to real economic value, not vague analytics.

### Issue 4: Lead with the strongest persona
**What changed:** Personas were reordered. Persona 1 is now "The Battery + TOU Optimizer" (previously Persona 2). The pain point was sharpened from "battery dies and I'm in the dark" to a specific economic scenario: "I spend 15 minutes every evening cross-referencing weather, my inverter app, and my utility schedule to decide when to charge." The tagline was changed from "Know how much energy your solar panels will make tomorrow" to "Stop guessing, start scheduling — AI-powered solar optimization for battery owners and TOU rate planners." The entire product positioning now leads with optimization, not forecasting.

**Why:** Battery owners on TOU plans have the clearest, most quantifiable pain. They lose real money from suboptimal charging decisions. Positioning for them first makes the value proposition concrete and the willingness-to-pay obvious. Generic "savvy homeowners" are a weaker lead because they don't have economic consequences from bad predictions.

### Issue 5: The $29/mo installer tier is underbaked
**What changed:** The Business tier was scoped down from "fleet monitoring" (which requires real inverter data SolarCast doesn't have) to "customer communication tool." The headline features are now: portfolio overview (up to 50 locations), auto-generated customer-facing weekly forecast emails, shareable forecast links, and bulk export. The description explicitly states this tier "complements (not replaces) inverter-level monitoring from Enphase/SolarEdge portals." The persona was renamed from "Small Solar Installer" to "Prospective Installer Customer" and the system count reduced from "20–100 systems" to "20–50 systems" to be more realistic for a $29/mo tool without hardware integration.

**Why:** The Critic correctly flagged that installers need real inverter data to manage fleets credibly. SolarCast has weather-based estimates, not hardware data. Rather than fake a fleet monitoring capability, the tier is now positioned as a customer communication layer — reducing "my panels are broken" support calls by proactively sending forecast reports. This is a realistic value proposition at $29/mo that doesn't compete with $200/mo inverter monitoring platforms.

## API Changes

No API changes made. All three APIs (Open-Meteo Forecast, Open-Meteo Historical, Nominatim) remain unchanged. The Critic scored Technical 9/10 and flagged no API issues. The Optimization Engine is a new feature but it's entirely client-side logic — no additional APIs needed.

## Post-Refinement Self-Scores

| Dimension        | Score | Rationale |
|-----------------|-------|-----------|
| Market          | 7/10  | Battery + TOU owners are a real, growing, and economically motivated segment. Still a niche within solar homeowners, but a niche that demonstrably pays for optimization tools. |
| Differentiation | 7/10  | The Optimization Layer (forecast → actionable schedule) is a genuine gap. No free tool cross-references production, battery, and TOU rates. forecast.solar is still the "good enough" baseline for non-battery users, keeping this from 8+. |
| Product Flow    | 8/10  | Unchanged — same strong 3-step onboarding. Added battery/TOU toggles in onboarding that create a natural Pro upgrade path. The action plan preview for free users is a clean upsell mechanism. |
| Technical       | 9/10  | Same verified APIs. The optimization engine is rule-based and runs client-side in <50ms — no new API dependencies. TOU rate templates are static data. No new technical risk introduced. |
| Design          | 8/10  | Same intentional amber/solar palette. Added design tokens for the new Optimization Panel (action cards with colored left borders). All values are exact hex/px. |
| **TOTAL**       | **39/50** | |
