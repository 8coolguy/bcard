import { useEffect, useState } from 'react'
import { config } from './config'
import { useLanyard } from './hooks/useLanyard'
import { mapDiscord, mapSpotify } from './lib/lanyard'
import { fetchStravaActivity } from './lib/api'
import type { StravaActivity } from './types'
import { Card } from './components/Card'

export default function App() {
  const { data } = useLanyard(config.discordId)
  const [strava, setStrava] = useState<StravaActivity | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const load = () => fetchStravaActivity(controller.signal).then(setStrava)
    load()
    const timer = setInterval(load, 5 * 60 * 1000)
    return () => {
      controller.abort()
      clearInterval(timer)
    }
  }, [])

  return (
    <div className="relative min-h-dvh w-full overflow-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid mask-radial opacity-70" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(88,101,242,0.18),transparent_70%)]" />
      <main className="relative z-10 flex min-h-dvh items-center justify-center p-4">
        <Card
          discord={data ? mapDiscord(data) : null}
          spotify={data ? mapSpotify(data) : null}
          strava={strava}
        />
      </main>
    </div>
  )
}
