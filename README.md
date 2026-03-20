# SolarCast

AI-powered solar production forecasts with actionable scheduling recommendations for battery owners and TOU rate planners.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

Required environment variables:
- `NEXTAUTH_SECRET` - Session encryption key (`openssl rand -base64 32`)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` - Google OAuth credentials
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` - Supabase project credentials

> The app works without auth/Supabase credentials for anonymous usage (forecast tool on landing page).

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Spec

See [PROJECT-1773894666-SPEC.md](./PROJECT-1773894666-SPEC.md) for the full product specification.
