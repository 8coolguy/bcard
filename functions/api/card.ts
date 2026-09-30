import type { CardData } from '../../src/types'
import { config } from '../../src/config'
import { fetchLanyard, mapDiscord, mapSpotify } from '../../src/lib/lanyard'
import { json, handleOptions } from '../_lib/http'

export const onRequestGet: PagesFunction = async () => {
  const lanyard = await fetchLanyard(config.discordId)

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
    fetchedAt: Date.now(),
  }

  return json(card)
}

export const onRequestOptions: PagesFunction = () => handleOptions()
