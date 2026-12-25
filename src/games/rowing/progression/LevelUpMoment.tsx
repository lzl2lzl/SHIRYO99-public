import { skillAt } from './catalog'
import type { UpgradePresentation } from './state'
import { noteFrame } from './presentation'

export function LevelUpMoment({ moment, reduced }: { moment: UpgradePresentation; reduced: boolean }) {
  const skill = skillAt(moment.week)
  if (!skill?.name) return null
  // A scripted unlock writes its title once, holds it while the characters talk, then fades.
  const frame = noteFrame(moment.age, reduced, moment.phase !== 'reveal', moment.line > 0 || (moment.week === 20 && moment.phase === 'dialogue'))
  return <div className="rowing-margin-note" role="status" data-owner={skill.owner}
    style={{ opacity: frame.opacity, transform: `translateY(${frame.rise}px)` }}>
    {skill.name}
    <svg viewBox="0 0 180 10" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 7Q52 1 132 5T175 6" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - frame.ink}
        fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  </div>
}
