import type { Env } from '../_lib/types'
import { getLatestActivity } from '../_lib/strava'
import { json, handleOptions } from '../_lib/http'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const strava = await getLatestActivity(env)
    return json({ strava, fetchedAt: Date.now() })
  } catch (err) {
    return json({
      strava: null,
      error: err instanceof Error ? err.message : String(err),
    })
  }
}

export const onRequestOptions: PagesFunction<Env> = () => handleOptions()
