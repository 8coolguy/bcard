import type { Activity, DiscordPresence, SpotifyNowPlaying } from '../types'

export interface LanyardActivity {
  id: string
  name: string
  type: number
  state?: string
  details?: string
  application_id?: string
  timestamps?: { start?: number; end?: number }
  assets?: {
    large_image?: string
    large_text?: string
    small_image?: string
    small_text?: string
  }
  emoji?: { name: string; id?: string }
}

export interface LanyardData {
  kv: Record<string, string>
  spotify: {
    track_id: string
    timestamps: { start: number; end: number }
    album: string
    album_art_url: string
    artist: string
    song: string
  } | null
  listening_to_spotify: boolean
  discord_user: {
    id: string
    username: string
    global_name?: string
    avatar: string | null
    discriminator: string
    bot?: boolean
  }
  discord_status: 'online' | 'idle' | 'dnd' | 'offline'
  activities: LanyardActivity[]
  active_on_discord_web: boolean
  active_on_discord_desktop: boolean
  active_on_discord_mobile: boolean
}

interface LanyardResponse {
  success: boolean
  data: LanyardData
}

export async function fetchLanyard(discordId: string): Promise<LanyardData | null> {
  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${discordId}`)
    if (!res.ok) return null
    const json = (await res.json()) as LanyardResponse
    return json.success ? json.data : null
  } catch {
    return null
  }
}

function avatarUrl(user: LanyardData['discord_user']): string | undefined {
  if (!user.avatar) return undefined
  const ext = user.avatar.startsWith('a_') ? 'gif' : 'png'
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}`
}

export function mapDiscord(data: LanyardData): DiscordPresence {
  return {
    status: data.discord_status,
    activeOnDesktop: data.active_on_discord_desktop,
    activeOnMobile: data.active_on_discord_mobile,
    activeOnWeb: data.active_on_discord_web,
    username: data.discord_user.username,
    globalName: data.discord_user.global_name,
    avatarUrl: avatarUrl(data.discord_user),
    activities: data.activities.map((a): Activity => ({
      id: a.id,
      name: a.name,
      type: a.type,
      state: a.state,
      details: a.details,
      applicationId: a.application_id,
      timestamps: a.timestamps,
      assets: a.assets && {
        largeImage: a.assets.large_image,
        largeText: a.assets.large_text,
        smallImage: a.assets.small_image,
        smallText: a.assets.small_text,
      },
    })),
  }
}

export function mapSpotify(data: LanyardData): SpotifyNowPlaying | null {
  if (!data.listening_to_spotify || !data.spotify) return null
  const s = data.spotify
  return {
    trackId: s.track_id,
    song: s.song,
    artist: s.artist,
    album: s.album,
    albumArtUrl: s.album_art_url,
    startedAt: s.timestamps.start,
    endsAt: s.timestamps.end,
  }
}
