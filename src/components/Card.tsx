import { config } from '../config'
import { useTilt } from '../hooks/useTilt'
import type { DiscordPresence, SpotifyNowPlaying, StravaActivity } from '../types'
import { Socials } from './Socials'
import { DiscordStatus } from './DiscordStatus'
import { NowPlaying } from './NowPlaying'
import { StravaActivityRow, LatestActivityRow } from './StravaActivity'

export function Card({
  discord,
  spotify,
  strava,
}: {
  discord: DiscordPresence | null
  spotify: SpotifyNowPlaying | null
  strava: StravaActivity | null
}) {
  const { tilt, source, onMouseMove, onMouseLeave, deviceSupported, requestDeviceOrientation } =
    useTilt()
  const initial = config.name.charAt(0).toUpperCase()
  const showSpotify = !config.hideWhenEmpty.spotify || !!spotify
  const showActivity = !config.hideWhenEmpty.activity || !!config.latestActivity || !!strava

  return (
    <div className="[perspective:1400px]">
      <div
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${tilt.scale})`,
          transformStyle: 'preserve-3d',
        }}
        className={`relative w-full max-w-2xl overflow-hidden rounded-sm bg-paper paper-edge paper-grain paper-vignette ${
          tilt.active ? 'tilt-smooth' : 'tilt-reset'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 z-20 rounded-sm"
          style={{
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.18), transparent 55%)`,
            opacity: tilt.active ? 1 : 0,
            transition: tilt.active ? 'none' : 'opacity 0.5s ease-out',
          }}
        />

        {deviceSupported && source !== 'device' && (
          <button
            type="button"
            onClick={requestDeviceOrientation}
            className="absolute right-3 top-3 z-30 rounded-sm bg-stone-300/40 px-2 py-1 text-[10px] font-light text-ink-soft backdrop-blur-sm transition hover:bg-stone-300/70"
          >
            Tilt to activate
          </button>
        )}

        <div
          className="relative z-10 grid grid-cols-1 gap-x-8 gap-y-2 p-7 sm:grid-cols-[1.1fr_1fr] sm:p-8"
          style={{ transform: 'translateZ(20px)', transformStyle: 'preserve-3d' }}
        >
          <div className="flex flex-col">
            <header className="flex items-start gap-4">
              {config.avatarUrl ? (
                <img
                  src={config.avatarUrl}
                  alt={config.name}
                  className="h-16 w-16 rounded-full border border-stone-300 object-cover shadow-sm sm:h-[72px] sm:w-[72px]"
                />
              ) : (
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-stone-300 bg-gradient-to-br from-stone-200 to-stone-100 text-2xl font-light text-ink shadow-sm sm:h-[72px] sm:w-[72px]">
                  {initial}
                </div>
              )}
            </header>

            <h1 className="letterpress-deep mt-4 text-3xl font-light leading-tight tracking-tight text-ink sm:text-4xl">
              {config.name}
            </h1>
            <div className="letterpress mt-0.5 font-mono text-sm text-ink-soft">
              @{config.username}
            </div>

            {(config.bio || config.location) && (
              <p className="mt-3 text-sm text-ink-soft">
                {config.bio && <span>{config.bio}</span>}
                {config.bio && config.location && (
                  <span className="text-ink-faint"> · </span>
                )}
                {config.location && <span>{config.location}</span>}
              </p>
            )}

            <a
              href={`mailto:${config.email}`}
              className="mt-1 block truncate font-mono text-sm text-ink-soft transition hover:text-ink"
            >
              {config.email}
            </a>

            <div className="mt-auto pt-5">
              <Socials socials={config.socials} />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="my-4 hidden h-px bg-stone-300/60 sm:block" />

            <div className="divide-y divide-stone-200/70">
              <DiscordStatus presence={discord} />
              {showSpotify && <NowPlaying spotify={spotify} />}
              {showActivity &&
                (config.latestActivity ? (
                  <LatestActivityRow activity={config.latestActivity} />
                ) : (
                  <StravaActivityRow activity={strava} />
                ))}
            </div>

            <div className="my-4 h-px bg-stone-300/60 sm:hidden" />
          </div>
        </div>
      </div>
    </div>
  )
}
