import type { DiscordPresence } from '../types'

const STATUS_COLOR: Record<DiscordPresence['status'], string> = {
  online: 'bg-online',
  idle: 'bg-idle',
  dnd: 'bg-dnd',
  offline: 'bg-offline',
}

const STATUS_LABEL: Record<DiscordPresence['status'], string> = {
  online: 'Online',
  idle: 'Idle',
  dnd: 'Do Not Disturb',
  offline: 'Offline',
}

function topActivity(p: DiscordPresence | null) {
  if (!p) return null
  const game = p.activities.find((a) => a.type === 0)
  const custom = p.activities.find((a) => a.type === 4)
  return game ?? custom ?? p.activities.find((a) => a.type !== 2) ?? null
}

export function DiscordStatus({ presence }: { presence: DiscordPresence | null }) {
  const isOffline = !presence || presence.status === 'offline'
  const activity = topActivity(presence)
  const platforms: string[] = []
  if (presence?.activeOnDesktop) platforms.push('desktop')
  if (presence?.activeOnMobile) platforms.push('mobile')
  if (presence?.activeOnWeb) platforms.push('web')

  return (
    <Row icon={<StatusDot status={presence?.status ?? 'offline'} />} label="Discord">
      <div className="flex items-center gap-2">
        <span className={isOffline ? 'text-ink-faint' : 'text-ink'}>
          {STATUS_LABEL[presence?.status ?? 'offline']}
        </span>
        {platforms.length > 0 && (
          <span className="text-ink-faint">· {platforms.join(' · ')}</span>
        )}
      </div>
      {activity && (
        <div className="mt-0.5 truncate text-sm text-ink-soft">
          {activity.type === 4
            ? activity.state ?? 'Custom status'
            : activity.details ?? activity.name}
        </div>
      )}
    </Row>
  )
}

function StatusDot({ status }: { status: DiscordPresence['status'] }) {
  return (
    <span className="relative flex h-3 w-3">
      {status === 'online' && (
        <span
          className={`pulse-ring absolute inset-0 rounded-full ${STATUS_COLOR[status]}`}
        />
      )}
      <span className={`relative inline-flex h-3 w-3 rounded-full ${STATUS_COLOR[status]}`} />
    </span>
  )
}

export function Row({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <div className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center text-ink-faint">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-wider text-ink-faint">{label}</div>
        <div className="text-sm font-light text-ink">{children}</div>
      </div>
    </div>
  )
}
