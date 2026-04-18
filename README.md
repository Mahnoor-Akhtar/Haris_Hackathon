# FairGig — Gig Worker Income Tracker

A modern worker-facing web application built with React, Supabase, Tailwind CSS, and Cloudflare Workers. FairGig helps gig workers and freelancers log shifts, verify earnings, monitor commission rates, and generate printable income certificates.

## Key Features

- Landing page with product positioning and call-to-action.
- User authentication powered by Supabase.
- Shift logging with platform, hours, gross/net pay, and verification status.
- Dashboard analytics showing net earnings, hourly rate, commission, and city median comparisons.
- Shift history management with delete functionality.
- Printable income certificate generation flow.
- Mobile-friendly UI using Tailwind CSS and Radix UI components.
- Cloudflare-compatible deployment via Wrangler.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Radix UI
- TanStack React Router
- Supabase (authentication + database)
- Recharts for charts
- Framer Motion for motion effects
- Cloudflare Workers via `wrangler`

## Getting Started

### Prerequisites

- Node.js 20+ or Bun
- npm
- Supabase project and credentials
- Cloudflare account if deploying to Workers

### Install dependencies

```bash
npm install
```

### Local development

```bash
npm run dev
```

Open the app at `http://localhost:5173` (or the URL reported by Vite).

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Deployment

This project is configured for Cloudflare Workers using `wrangler.jsonc`.

To publish the app with Wrangler:

```bash
npx wrangler deploy
```

> Configure your Cloudflare account and project settings before deploying.

## Project Structure

- `src/` — application source code
  - `routes/` — page routes and route-specific components
  - `components/` — shared UI components and form controls
  - `integrations/` — Supabase client setup and auth middleware
  - `lib/` — utility helpers and formatting functions
- `supabase/` — Supabase configuration and database migrations
- `wrangler.jsonc` — Cloudflare Workers deployment configuration

## Database & Supabase

The app connects to Supabase for:

- Authentication
- Shifts data storage
- Worker profiles
- City/category aggregate statistics

The `supabase/migrations/` directory includes the database schema and migration history.

## Scripts

- `npm run dev` — start development server
- `npm run build` — build production assets
- `npm run build:dev` — build using development mode
- `npm run preview` — preview a production build locally
- `npm run lint` — run ESLint across the project
- `npm run format` — format code with Prettier

## Notes

- This app is designed for worker-first usage and data transparency.
- Aggregate city statistics are only shown when peer data satisfies anonymity thresholds.
- The frontend uses client-side routing provided by TanStack React Router.

## License

This repository does not include a specific license file. Add one if you want to make the project open source.
