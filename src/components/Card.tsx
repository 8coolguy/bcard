import { config } from '../config'
import type { DiscordPresence, SpotifyNowPlaying, StravaActivity } from '../types'
import { Socials } from './Socials'
import { DiscordStatus } from './DiscordStatus'
import { NowPlaying } from './NowPlaying'
import { StravaActivityRow } from './StravaActivity'

export function Card({
  discord,
  spotify,
  strava,
}: {
  discord: DiscordPresence | null
  spotify: SpotifyNowPlaying | null
  strava: StravaActivity | null
}) {
  const initial = config.name.charAt(0).toUpperCase()

  return (
    <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl backdrop-blur-xl">
      <header className="flex items-center gap-4">
        {config.avatarUrl ? (
          <img
            src={config.avatarUrl}
            alt={config.name}
            className="h-14 w-14 rounded-full border border-white/10 object-cover"
          />
        ) : (
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-white/10 bg-gradient-to-br from-white/20 to-white/5 text-xl font-semibold">
            {initial}
          </div>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight">{config.name}</h1>
          <div className="truncate font-mono text-sm text-white/50">@{config.username}</div>
        </div>
      </header>

      {(config.bio || config.location) && (
        <p className="mt-3 text-sm text-white/60">
          {config.bio && <span>{config.bio}</span>}
          {config.bio && config.location && <span className="text-white/30"> · </span>}
          {config.location && <span>{config.location}</span>}
        </p>
      )}

      <a
        href={`mailto:${config.email}`}
        className="mt-2 block truncate font-mono text-sm text-white/70 transition hover:text-white"
      >
        {config.email}
      </a>

      <div className="my-4 h-px bg-white/10" />

      <div className="divide-y divide-white/5">
        <DiscordStatus presence={discord} />
        <NowPlaying spotify={spotify} />
        <StravaActivityRow activity={strava} />
      </div>

      <div className="my-4 h-px bg-white/10" />

      <Socials socials={config.socials} />
    </div>
  )
}
