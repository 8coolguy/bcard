import type { Env } from './types'
import type { StravaActivity } from '../../src/types'
import { config } from '../../src/config'

const TOKEN_URL = 'https://www.strava.com/oauth/token'
const API = 'https://www.strava.com/api/v3'
const KV_KEY = 'strava:token'

interface StoredToken {
  accessToken: string
  refreshToken: string
  expiresAt: number
}

async function readToken(kv: KVNamespace): Promise<StoredToken | null> {
  const raw = (await kv.get(KV_KEY, { type: 'json' })) as StoredToken | null
  return raw ?? null
}

async function writeToken(kv: KVNamespace, token: StoredToken): Promise<void> {
  await kv.put(KV_KEY, JSON.stringify(token))
}

async function refresh(env: Env, refreshToken: string): Promise<StoredToken> {
  const body = new URLSearchParams({
    client_id: config.strava.clientId,
    client_secret: env.STRAVA_CLIENT_SECRET,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  })
  const res = await fetch(TOKEN_URL, { method: 'POST', body })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Strava token refresh failed (${res.status}): ${text}`)
  }
  const j = (await res.json()) as {
    access_token: string
    refresh_token: string
    expires_at: number
  }
  return {
    accessToken: j.access_token,
    refreshToken: j.refresh_token,
    expiresAt: j.expires_at,
  }
}

export async function getAccessToken(env: Env): Promise<string> {
  const stored = await readToken(env.BCARD_KV)
  const now = Math.floor(Date.now() / 1000)
  if (stored && stored.expiresAt - now > 120) {
    return stored.accessToken
  }
  const refreshToken = stored?.refreshToken ?? env.STRAVA_REFRESH_TOKEN
  if (!refreshToken) throw new Error('No Strava refresh token configured')
  const fresh = await refresh(env, refreshToken)
  await writeToken(env.BCARD_KV, fresh)
  return fresh.accessToken
}

export async function getLatestActivity(env: Env): Promise<StravaActivity | null> {
  if (!config.strava.enabled) return null
  const token = await getAccessToken(env)
  const res = await fetch(`${API}/athlete/activities?per_page=1`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return null
  const arr = (await res.json()) as Array<{
    id: number
    name: string
    sport_type: string
    distance: number
    moving_time: number
    start_date_local: string
    total_elevation_gain: number
  }>
  if (!arr.length) return null
  const a = arr[0]
  return {
    id: a.id,
    name: a.name,
    sportType: a.sport_type,
    distanceMeters: a.distance,
    movingTimeSeconds: a.moving_time,
    startDateLocal: a.start_date_local,
    totalElevationGain: a.total_elevation_gain,
    url: `https://www.strava.com/activities/${a.id}`,
  }
}
