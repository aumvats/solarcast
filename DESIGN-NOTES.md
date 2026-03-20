# Design Notes — SolarCast

## Design System Applied
- Color tokens: ✅ all match spec — primary #D97706, bg #FAFAF9, surface #FFFFFF, border #E7E5E4, text-primary #1C1917, text-secondary #78716C, accent #059669, success #10B981, error #EF4444, warning #F59E0B
- Typography: ✅ — DM Sans for headings (600, 700), Inter for body, sizes match spec (h1 32px/700, h2 24px/600, h3 18px/600, body 16px/1.6 line-height)
- Spacing: ✅ — 4px base unit, Tailwind default scale aligns with spec (4, 8, 12, 16, 24, 32, 48, 64)
- Border radii: ✅ — sm 6px, md 10px, lg 16px, full 9999px
- Animations: ✅ — fast 120ms, normal 200ms, slow 350ms, all ease-out; added fade-up, slide-in, fade-in keyframes
- Chart colors: ✅ — High bars #D97706, medium #FBBF24, low #D6D3D1, hourly line #059669, peak area #FFFBEB
- Optimization panel colors: ✅ — Action card bg #FFFBEB, savings highlight #059669 on #ECFDF5, warning left border #F59E0B
- Component conventions: ✅ — Buttons 40px/6px radius/600 weight, inputs 40px/6px/focus ring, cards 10px radius with shadow, badges 24px/full radius, toggles 20x36px

## Changes Made
1. **tailwind.config.ts** — Added keyframes (fade-up, slide-in-right, fade-in) and animation utilities to support page-load reveals, toast entrance, and fade transitions
2. **globals.css** — Added body line-height 1.6 per spec; animation delay utilities (.animate-delay-75 through .animate-delay-600); stagger-children CSS for sequential reveal of child elements (60ms intervals)
3. **Button.tsx** — Added focus-visible ring (2px primary/20% with offset) to all variants; added active:scale-[0.98] press feedback; replaced generic Tailwind gray hover colors with warm stone tones matching the palette (#C2690A hover, #A85A08 active for primary; #F5F5F4 hover, #E7E5E4 active for secondary/ghost); changed transition-colors to transition-all for scale animation
4. **Toggle.tsx** — Added focus-visible ring for keyboard accessibility; added ease-out timing to transitions; changed knob shadow from generic to shadow-sm
5. **Toast.tsx** — Added transition-colors with duration-fast on dismiss button hover
6. **Navbar.tsx** — Added mobile responsive hamburger menu (hidden sm:flex / sm:hidden); sun icon rotates 45deg on hover for brand delight; mobile menu uses animate-fade-in entrance
7. **page.tsx (landing)** — Hero section: added animate-fade-up with staggered delays (h1 immediate, subtitle 150ms, search 300ms); increased vertical padding (pt-20 pb-14) for more breathing room; feature cards: added hover:-translate-y-1 and hover:shadow-md lift effect; features grid uses stagger-children; results section uses stagger-children for sequential reveal; footer link added transition-colors
8. **dashboard/page.tsx** — Logo link: added group hover with sun icon rotate; empty/error states: added animate-fade-up entrance; ready content: added stagger-children for sequential section reveal
9. **pricing/page.tsx** — Heading and subtitle: added animate-fade-up with stagger; plan cards grid: added stagger-children; each card: added hover:-translate-y-1 and hover:shadow-md lift; Pro card: added relative positioning for potential future badge
10. **settings/page.tsx** — Logo: added group hover with sun icon rotate; location display: fixed rounded-sm to rounded-md (matches spec md radius); content area: added stagger-children for section entrance animation
11. **TodayCard.tsx** — Added border-t-2 border-t-primary top accent to make it the visual hero of the dashboard; increased stat gap from gap-4 to gap-6 for better breathing room
12. **ActionPlanPanel.tsx** — Fixed savings badge bg from generic emerald-50 to spec color #ECFDF5; added hover:bg-[#FFF8E1] transition to action cards for interactive feedback
13. **SavingsCalculator.tsx** — Fixed optimization savings card bg from generic emerald-50 to spec color #ECFDF5
14. **ForecastChart.tsx** — Day selector buttons: changed to transition-all with duration-fast; added scale-105 on selected/hovered day for visual feedback
15. **AddressSearch.tsx** — Main input: added transition-all for smooth focus animation; dropdown items: added duration-fast to transition; "Use my location" and "Enter coordinates manually" buttons: added transition-colors duration-fast; manual coordinate inputs: added proper focus ring styling matching spec (primary border + primary/12% ring); "Go" button: added hover/active states matching primary button spec

## Responsive Status
| Page | Desktop | Mobile (390px) |
|------|---------|----------------|
| `/` | ✅ | ✅ — mobile hamburger nav, stacked feature cards, properly contained content |
| `/dashboard` | ✅ | ✅ — TodayCard stacks, charts scroll horizontally via recharts ResponsiveContainer |
| `/pricing` | ✅ | ✅ — cards stack vertically, full-width buttons |
| `/settings` | ✅ | ✅ — forms stack, location display wraps, full-width save button |

## Microinteractions Added
- **Page load stagger:** Hero text and search bar animate in sequentially (0ms, 150ms, 300ms) using fade-up (translateY 10px + opacity)
- **Feature card hover:** Cards lift 4px with shadow-md on hover (200ms ease-out)
- **Button press:** All buttons scale to 98% on active state for tactile feedback
- **Button focus:** All buttons show 2px primary/20% ring with 2px offset on focus-visible
- **Navbar sun icon:** Rotates 45 degrees on logo hover for brand delight
- **Toast entrance:** Slides in from right with opacity fade (350ms ease-out)
- **Pricing card hover:** Cards lift with shadow on hover
- **Forecast day selector:** Selected/hovered days scale up 5% for visual feedback
- **Action plan cards:** Subtle background shift on hover (#FFFBEB to #FFF8E1)
- **Address search input:** Smooth focus ring transition
- **Toggle focus:** Focus-visible ring for keyboard accessibility
- **Settings content:** Staggered section reveal on page load
- **Dashboard content:** Staggered card reveal when data loads
- **Mobile nav:** Fade-in animation for hamburger menu dropdown

## Build Status
- After design pass: ✅ PASS
