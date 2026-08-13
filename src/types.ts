import type { SocialLink } from './config'

export interface Activity {
  id: string
  name: string
  type: number
  state?: string
  details?: string
  applicationId?: string
  timestamps?: { start?: number; end?: number }
  assets?: {
    largeImage?: string
    largeText?: string
    smallImage?: string
    smallText?: string
  }
}

export interface DiscordPresence {
  status: 'online' | 'idle' | 'dnd' | 'offline'
  activeOnDesktop: boolean
  activeOnMobile: boolean
  activeOnWeb: boolean
  username?: string
  globalName?: string
  avatarUrl?: string
  activities: Activity[]
}

export interface SpotifyNowPlaying {
  trackId: string
  song: string
  artist: string
  album: string
  albumArtUrl: string
  startedAt: number
  endsAt: number
}

export interface StravaActivity {
  id: number
  name: string
  sportType: string
  distanceMeters: number
  movingTimeSeconds: number
  startDateLocal: string
  totalElevationGain: number
  url: string
}

export interface CardData {
  name: string
  username: string
  email: string
  avatarUrl?: string
  bio?: string
  location?: string
  socials: SocialLink[]
  discord: DiscordPresence | null
  spotify: SpotifyNowPlaying | null
  strava: StravaActivity | null
  latestActivity: StravaActivity | null
  fetchedAt: number
}
