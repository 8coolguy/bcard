import { useEffect, useState } from 'react'
import type { SpotifyNowPlaying } from '../types'
import { Icon, SPOTIFY_PATH } from './Icons'
import { Row } from './DiscordStatus'

export function NowPlaying({ spotify }: { spotify: SpotifyNowPlaying | null }) {
  if (!spotify) {
    return (
      <Row
        icon={<Icon path={SPOTIFY_PATH} className="h-5 w-5 text-spotify" />}
        label="Spotify"
      >
        <span className="text-white/40">Not listening right now</span>
      </Row>
    )
  }

  return (
    <Row
      icon={
        <img
          src={spotify.albumArtUrl}
          alt=""
          className="h-5 w-5 rounded object-cover"
        />
      }
      label="Spotify"
    >
      <div className="flex items-center gap-2">
        <Icon path={SPOTIFY_PATH} className="h-3.5 w-3.5 shrink-0 text-spotify" />
        <span className="truncate text-white/90">{spotify.song}</span>
      </div>
      <div className="truncate text-white/50">{spotify.artist}</div>
      <Progress startedAt={spotify.startedAt} endsAt={spotify.endsAt} />
    </Row>
  )
}

function Progress({ startedAt, endsAt }: { startedAt: number; endsAt: number }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const total = Math.max(endsAt - startedAt, 1)
  const elapsed = Math.min(Math.max(now - startedAt, 0), total)
  const percent = (elapsed / total) * 100
  const fmt = (ms: number) => {
    const s = Math.round(ms / 1000)
    const m = Math.floor(s / 60)
    const r = s % 60
    return `${m}:${r.toString().padStart(2, '0')}`
  }
  return (
    <div className="mt-1.5 flex items-center gap-2">
      <span className="font-mono text-[10px] text-white/40">{fmt(elapsed)}</span>
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-spotify"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="font-mono text-[10px] text-white/40">{fmt(total)}</span>
    </div>
  )
}
