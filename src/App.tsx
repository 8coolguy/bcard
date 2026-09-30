import { config } from './config'
import { useLanyard } from './hooks/useLanyard'
import { mapDiscord, mapSpotify } from './lib/lanyard'
import { Card } from './components/Card'

export default function App() {
  const { data } = useLanyard(config.discordId)

  return (
    <div className="desk-surface relative min-h-dvh w-full overflow-hidden">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(50%_40%_at_50%_30%,rgba(255,240,200,0.04),transparent_70%)]" />
      <main className="relative z-10 flex min-h-dvh items-center justify-center p-4">
        <Card
          discord={data ? mapDiscord(data) : null}
          spotify={data ? mapSpotify(data) : null}
        />
      </main>
    </div>
  )
}
