# bcard

Embeddable business card (React + Vite + Tailwind on Cloudflare Pages) that shows your live Discord status, current Spotify track, and socials. Configure it from one file, consume it as an iframe or a JSON API.

## Stack

- **Frontend**: Vite + React + TypeScript, Tailwind v4, Geist Sans, inline SVG icons
- **Live Discord + Spotify**: [Lanyard](https://lanyard.rest) (public service, websocket, no tokens)
- **Deploy**: Cloudflare Pages (Functions = Workers runtime)

## 1. Configure `src/config.ts`

Everything static lives here: `name`, `username`, `email`, `avatarUrl`, `bio`, `location`, `socials` (`type` + `url`), `discordId`, `hideWhenEmpty`, `theme`.

`hideWhenEmpty.spotify` controls whether the Spotify row is removed when there is nothing to show. Set it to `false` to keep the "Not listening right now" placeholder.

## 2. Discord + Spotify

1. Get your Discord user ID (User Settings → Advanced → Developer Mode → right-click yourself → Copy ID) → `config.discordId`.
2. Discord: Settings → Activity Status → **Display current activity as a status message**. Spotify: Settings → Connections → Spotify → enable as status.
3. Join the Lanyard Discord server (invite at lanyard.rest) so it can see you.

No tokens — done.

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
npm run deploy                      # use the project URL, NOT the <hash>.<project>.pages.dev URL
```

Or from the dashboard: **Workers & Pages → <project>**.

## Gotchas

- **Use the project URL** (`<project>.pages.dev`) — per-deployment `<hash>.<project>.pages.dev` URLs don't get certs.

## API

CORS-enabled for external use.

- `GET /api/card` — everything: `{ name, username, email, socials, discord, spotify, fetchedAt }` (each live field is `null` when unavailable).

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
src/components/            # Card, Socials, DiscordStatus, NowPlaying, Icons
functions/api/             # /api/card
functions/cloudflare.d.ts  # minimal CF types (no @cloudflare/workers-types dep)
wrangler.toml              # Pages config
```
