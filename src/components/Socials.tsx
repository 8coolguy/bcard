import type { SocialLink } from '../config'
import { SocialIcon } from './Icons'

export function Socials({ socials }: { socials: SocialLink[] }) {
  if (socials.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      {socials.map((s) => (
        <a
          key={`${s.type}-${s.url}`}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label ?? s.type}
          title={s.label ?? s.type}
          className="grid h-10 w-10 place-items-center rounded-sm border border-stone-300 bg-stone-200/60 text-ink-soft transition-colors hover:border-stone-400 hover:bg-stone-300/70 hover:text-ink"
        >
          <SocialIcon
            type={s.type}
            className="h-[18px] w-[18px] transition-transform hover:scale-110"
          />
        </a>
      ))}
    </div>
  )
}
