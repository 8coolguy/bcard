import type { CardData, StravaActivity } from '../types'

export async function fetchStravaActivity(signal?: AbortSignal): Promise<StravaActivity | null> {
  try {
    const res = await fetch('/api/strava', { signal })
    if (!res.ok) return null
    const json = (await res.json()) as { strava: StravaActivity | null }
    return json.strava ?? null
  } catch {
    return null
  }
}

export async function fetchCard(signal?: AbortSignal): Promise<CardData | null> {
  try {
    const res = await fetch('/api/card', { signal })
    if (!res.ok) return null
    return (await res.json()) as CardData
  } catch {
    return null
  }
}
