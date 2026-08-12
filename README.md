# bcard

Embeddable business card (React + Vite + Tailwind on Cloudflare Pages) that shows your live Discord status, current Spotify track, latest Strava activity, and socials. Configure it from one file, consume it as an iframe or a JSON API.

## Stack

- **Frontend**: Vite + React + TypeScript, Tailwind v4, Geist Sans, inline SVG icons
- **Live Discord + Spotify**: [Lanyard](https://lanyard.rest) (public service, websocket, no tokens)
- **Strava**: server-side in Pages Functions (`functions/`) with OAuth token refresh; rotating refresh token cached in **KV**
- **Deploy**: Cloudflare Pages (Functions = Workers runtime)

## 1. Configure `src/config.ts`

Everything static lives here: `name`, `username`, `email`, `avatarUrl`, `bio`, `location`, `socials` (`type` + `url`), `discordId`, `strava.enabled`/`clientId`, `theme`.

## 2. Discord + Spotify

1. Get your Discord user ID (User Settings → Advanced → Developer Mode → right-click yourself → Copy ID) → `config.discordId`.
2. Discord: Settings → Activity Status → **Display current activity as a status message**. Spotify: Settings → Connections → Spotify → enable as status.
3. Join the Lanyard Discord server (invite at lanyard.rest) so it can see you.

No tokens — done.

## 3. Strava

1. App at https://www.strava.com/settings/api → note **Client ID** (→ `config.strava.clientId`) and **Client Secret**. Set the **Authorization Callback Domain** to `localhost`.
2. Authorize in a browser (scope is required, only granted on first auth — revoke at strava.com/settings/apps to change it):
   ```
   https://www.strava.com/oauth/authorize?client_id=CLIENT_ID&response_type=code&redirect_uri=http://localhost&approval_prompt=force&scope=activity:read_all
   ```
3. Copy `code` from the `http://localhost/?code=...` redirect, then exchange:
   ```bash
   curl -s -X POST https://www.strava.com/oauth/token \
     -H "Content-Type: application/json" \
     -d '{"client_id":"CLIENT_ID","client_secret":"CLIENT_SECRET","code":"CODE","grant_type":"authorization_code"}'
   ```
4. The response has `refresh_token`. Set it (and the client secret) as **secrets** — not in config:
   - Local: `.dev.vars` (`STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`; copy from `.dev.vars.example`)
   - Production: CLI or dashboard (see below)

## Local dev

```bash
npm install
cp .dev.vars.example .dev.vars      # fill in Strava secrets

npm run dev       # frontend only (HMR; Discord/Spotify live, Strava row empty)
npm run dev:all   # full stack: wrangler pages dev -- vite (port 8788) + /api
```

## Deploy

```bash
npx wrangler login                  # or CLOUDFLARE_API_TOKEN for SSH/headless
npm run build

npx wrangler kv namespace create BCARD_KV   # paste the returned id into wrangler.toml

npx wrangler pages secret put STRAVA_CLIENT_SECRET --project-name <project>
npx wrangler pages secret put STRAVA_REFRESH_TOKEN --project-name <project>

npm run deploy                      # use the project URL, NOT the <hash>.<project>.pages.dev URL
```

Or from the dashboard: **Workers & Pages → <project> → Settings → Bindings** (KV) and **Settings → Environment variables and secrets** (Production env).

## Gotchas

- **Strava refresh tokens rotate and are single-use.** If a token is used anywhere, it's dead — re-run the auth flow and set the new one immediately.
- **KV refresh token takes precedence over the secret** (`stored.refreshToken ?? env...`). After rotating tokens, delete the cached key or old tokens keep failing:
  ```bash
  npx wrangler kv key delete strava:token --binding=BCARD_KV   # or dashboard: Workers & Pages → KV → BCARD_KV → strava:token → delete
  ```
- **Secrets must land on the right project.** Pass `--project-name` if it differs from `wrangler.toml`'s `name`.
- `scope=activity:read_all` is required for activities; verify your token exchange includes it.

## API

CORS-enabled for external use.

- `GET /api/card` — everything: `{ name, username, email, socials, discord, spotify, strava, fetchedAt }` (each live field is `null` when unavailable).
- `GET /api/strava` — `{ strava, fetchedAt }`.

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
src/components/            # Card, Socials, DiscordStatus, NowPlaying, StravaActivity, Icons
functions/api/             # /api/card, /api/strava
functions/_lib/strava.ts   # token refresh + KV caching
functions/cloudflare.d.ts  # minimal CF types (no @cloudflare/workers-types dep)
wrangler.toml              # Pages config + KV binding
```
