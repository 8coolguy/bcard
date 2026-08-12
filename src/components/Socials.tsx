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
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 bg-white/5 text-white/70 transition hover:scale-105 hover:border-white/20 hover:bg-white/10 hover:text-white"
        >
          <SocialIcon type={s.type} className="h-[18px] w-[18px]" />
        </a>
      ))}
    </div>
  )
}
