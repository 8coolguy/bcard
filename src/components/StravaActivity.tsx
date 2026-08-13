import type { StravaActivity } from '../types'
import { Icon, STRAVA_PATH, ACTIVITY_PATH } from './Icons'
import { Row } from './DiscordStatus'

const SPORT_LABELS: Record<string, string> = {
  Run: 'Run',
  Ride: 'Ride',
  VirtualRide: 'Virtual Ride',
  Swim: 'Swim',
  Hike: 'Hike',
  Walk: 'Walk',
  Workout: 'Workout',
  WeightTraining: 'Lift',
  Yoga: 'Yoga',
  AlpineSki: 'Ski',
  Snowboard: 'Snowboard',
}

function formatDistance(meters: number): string {
  if (meters <= 0) return ''
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`
  return `${Math.round(meters)} m`
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m`
  return `${Math.round(seconds)}s`
}

function formatRelative(iso: string): string {
  const then = new Date(iso).getTime()
  const diff = Date.now() - then
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.floor(hr / 24)
  if (day < 7) return `${day}d ago`
  const wk = Math.floor(day / 7)
  if (wk < 5) return `${wk}w ago`
  const mo = Math.floor(day / 30)
  return `${mo}mo ago`
}

export function StravaActivityRow({ activity }: { activity: StravaActivity | null }) {
  if (!activity) {
    return (
      <Row
        icon={<Icon path={STRAVA_PATH} className="h-5 w-5 text-strava" />}
        label="Strava"
      >
        <span className="text-ink-faint">No recent activity</span>
      </Row>
    )
  }

  const sport = SPORT_LABELS[activity.sportType] ?? activity.sportType
  const stats: string[] = [sport]
  const dist = formatDistance(activity.distanceMeters)
  if (dist) stats.push(dist)
  stats.push(formatDuration(activity.movingTimeSeconds))
  if (activity.totalElevationGain > 0) {
    stats.push(`${Math.round(activity.totalElevationGain)} m↑`)
  }

  return (
    <Row
      icon={<Icon path={STRAVA_PATH} className="h-5 w-5 text-strava" />}
      label="Strava"
    >
      <a
        href={activity.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block truncate text-ink transition hover:text-ink"
      >
        {activity.name}
      </a>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-ink-soft">
        {stats.map((s, i) => (
          <span key={s} className="flex items-center gap-x-1.5">
            {i > 0 && <span className="text-ink-faint">·</span>}
            <span>{s}</span>
          </span>
        ))}
        <span className="text-ink-faint">·</span>
        <span>{formatRelative(activity.startDateLocal)}</span>
      </div>
    </Row>
  )
}

export function LatestActivityRow({ activity }: { activity: StravaActivity }) {
  const sport = SPORT_LABELS[activity.sportType] ?? activity.sportType
  const stats: string[] = [sport]
  const dist = formatDistance(activity.distanceMeters)
  if (dist) stats.push(dist)
  if (activity.movingTimeSeconds > 0) stats.push(formatDuration(activity.movingTimeSeconds))
  if (activity.totalElevationGain > 0) {
    stats.push(`${Math.round(activity.totalElevationGain)} m↑`)
  }

  return (
    <Row
      icon={<Icon path={ACTIVITY_PATH} className="h-5 w-5 text-ink-faint" />}
      label="Latest activity"
    >
      {activity.url ? (
        <a
          href={activity.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block truncate text-ink transition hover:text-ink-soft"
        >
          {activity.name}
        </a>
      ) : (
        <span className="block truncate">{activity.name}</span>
      )}
      {stats.length > 0 && (
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-ink-soft">
          {stats.map((s, i) => (
            <span key={s} className="flex items-center gap-x-1.5">
              {i > 0 && <span className="text-ink-faint">·</span>}
              <span>{s}</span>
            </span>
          ))}
          {activity.startDateLocal && (
            <>
              <span className="text-ink-faint">·</span>
              <span>{formatRelative(activity.startDateLocal)}</span>
            </>
          )}
        </div>
      )}
    </Row>
  )
}
