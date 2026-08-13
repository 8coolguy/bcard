# bcard

Embeddable business card (React + Vite + Tailwind on Cloudflare Pages) that shows your live Discord status, current Spotify track, your latest activity (Garmin widget), and socials. Configure it from one file, consume it as an iframe or a JSON API.

## Stack

- **Frontend**: Vite + React + TypeScript, Tailwind v4, Geist Sans, inline SVG icons
- **Live Discord + Spotify**: [Lanyard](https://lanyard.rest) (public service, websocket, no tokens)
- **Latest activity**: manual snapshot in `config.ts` (no API — Strava's API is inactive and Garmin retired its widgets)
- **Deploy**: Cloudflare Pages (Functions = Workers runtime)

## 1. Configure `src/config.ts`

Everything static lives here: `name`, `username`, `email`, `avatarUrl`, `bio`, `location`, `socials` (`type` + `url`), `discordId`, `latestActivity`, `hideWhenEmpty`, `theme`.

`hideWhenEmpty` controls whether rows are removed entirely when there's nothing to show (default `true`): `{ spotify: true, activity: true }`. Set one to `false` to keep the placeholder text ("Not listening right now" / "No recent activity") instead.

## 2. Discord + Spotify

1. Get your Discord user ID (User Settings → Advanced → Developer Mode → right-click yourself → Copy ID) → `config.discordId`.
2. Discord: Settings → Activity Status → **Display current activity as a status message**. Spotify: Settings → Connections → Spotify → enable as status.
3. Join the Lanyard Discord server (invite at lanyard.rest) so it can see you.

No tokens — done.

## 3. Latest activity (manual snapshot)

Strava's API is inactive (`Forbidden: Application Status Inactive`) and Garmin has retired its embeddable widgets, so the "Latest activity" row is a **manual snapshot** you set in `src/config.ts`. It renders in the same style as the old Strava row. Optional — leave it out and the row falls back to the legacy Strava fetch.

```ts
latestActivity: {
  id: 1,
  name: 'Morning Ride',
  sportType: 'Ride',
  distanceMeters: 25100,
  movingTimeSeconds: 5220,
  startDateLocal: '2026-08-12T15:30:00Z',   // ISO date → shows "1d ago"
  totalElevationGain: 180,
  url: 'https://connect.garmin.com/modern/activity/<id>',
},
```

`sportType` is one of: `Run`, `Ride`, `Swim`, `Hike`, `Walk`, `Workout`, `WeightTraining`, `Yoga`, `AlpineSki`, `Snowboard`. The `url` links to the activity's public Garmin Connect page.

## Local dev

```bash
npm install
npm run dev       # frontend only (HMR; Discord/Spotify live)
npm run dev:all   # full stack: wrangler pages dev -- vite (port 8788) + /api
```

## Deploy

```bash
npx wrangler login                  # or CLOUDFLARE_API_TOKEN for SSH/headless
npm run build

npx wrangler kv namespace create BCARD_KV   # paste the returned id into wrangler.toml

npm run deploy                      # use the project URL, NOT the <hash>.<project>.pages.dev URL
```

Or from the dashboard: **Workers & Pages → <project> → Settings → Bindings** (KV).

> The old Strava fallback needed two secrets (`STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`) — no longer required since Strava's API is inactive.

## Gotchas

- **`latestActivity` date**: use an ISO string (e.g. `2026-08-12T15:30:00Z`) so the row shows "2d ago".
- **Secrets/bindings must land on the right project.** Pass `--project-name` if it differs from `wrangler.toml`'s `name`, and confirm the KV namespace id in `wrangler.toml` matches the project's Binding.
- **Use the project URL** (`<project>.pages.dev`) — per-deployment `<hash>.<project>.pages.dev` URLs don't get certs.

## API

CORS-enabled for external use.

- `GET /api/card` — everything: `{ name, username, email, socials, discord, spotify, strava, latestActivity, fetchedAt }` (each live field is `null` when unavailable).
- `GET /api/strava` — legacy; returns `strava: null` since Strava's API is inactive.

## Embed

```html
<iframe src="https://<project>.pages.dev/" width="480" height="720"
        style="border:0;border-radius:16px" loading="lazy" title="Business card"></iframe>
```

## Layout

```
src/config.ts              # the one config file
src/App.tsx                # layout + data wiring
src/hooks/useLanyard.ts    # Lanyard websocket (op 2 subscribe / op 3 heartbeat)
src/lib/lanyard.ts         # Lanyard types, REST fetch, mappers (shared with Worker)
src/components/            # Card, Socials, DiscordStatus, NowPlaying, StravaActivity (LatestActivityRow), Icons
functions/api/             # /api/card, /api/strava (legacy)
functions/_lib/strava.ts   # token refresh + KV caching (legacy, Strava API inactive)
functions/cloudflare.d.ts  # minimal CF types (no @cloudflare/workers-types dep)
wrangler.toml              # Pages config + KV binding
```
