import type { Env } from '../_lib/types'
import type { CardData } from '../../src/types'
import { config } from '../../src/config'
import { fetchLanyard, mapDiscord, mapSpotify } from '../../src/lib/lanyard'
import { getLatestActivity } from '../_lib/strava'
import { json, handleOptions } from '../_lib/http'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const [lanyardResult, stravaResult] = await Promise.allSettled([
    fetchLanyard(config.discordId),
    getLatestActivity(env),
  ])

  const lanyard = lanyardResult.status === 'fulfilled' ? lanyardResult.value : null
  const strava = stravaResult.status === 'fulfilled' ? stravaResult.value : null

  const card: CardData = {
    name: config.name,
    username: config.username,
    email: config.email,
    avatarUrl: config.avatarUrl,
    bio: config.bio,
    location: config.location,
    socials: config.socials,
    discord: lanyard ? mapDiscord(lanyard) : null,
    spotify: lanyard ? mapSpotify(lanyard) : null,
    strava,
    latestActivity: config.latestActivity ?? null,
    fetchedAt: Date.now(),
  }

  return json(card)
}

export const onRequestOptions: PagesFunction<Env> = () => handleOptions()
