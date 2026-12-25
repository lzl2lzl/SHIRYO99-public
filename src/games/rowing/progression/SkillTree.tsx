import { useEffect, useRef, useState } from 'react'
import { acquiredSkills, skillTitle, SKILL_OWNERS, type SkillDefinition } from './catalog'
import './skill-tree.css'

export function SkillTreeIcon() {
  return <svg className="rowing-tree-icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 7V9Q5 13 12 13Q19 13 19 9V7M12 13V20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    <circle cx="5" cy="5" r="3" fill="#ccc9d2"/><circle cx="19" cy="5" r="3" fill="#ad8ad1"/><circle cx="12" cy="18" r="3" fill="currentColor"/>
  </svg>
}

export function SkillTree({ level, onClose }: { level: number; onClose: () => void }) {
  const skills = acquiredSkills(level), [selected, setSelected] = useState(skills.at(-1)?.week ?? 0)
  const active = skills.find(skill => skill.week === selected)
  const rows: SkillDefinition[][] = []
  for (const skill of skills) {
    const row = rows.at(-1)
    if (row?.length === 1 && ((row[0].owner === 'shiro' && skill.owner === 'ryo')
      || (row[0].owner === 'ryo' && skill.owner === 'shiro'))) row.push(skill)
    else rows.push([skill])
  }
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    panel.current?.querySelector<HTMLButtonElement>('.rowing-tree-close')?.focus()
    panel.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'})
    return () => { document.querySelector<HTMLButtonElement>('.rowing-tree-entry')?.focus() }
  }, [])
  return <div className="rowing-tree-overlay">
    <div ref={panel} className="rowing-tree-panel" role="dialog" aria-modal="true" aria-labelledby="rowing-tree-title" onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); onClose() }
      if (event.key === 'Tab') {
        const nodes = Array.from(panel.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])
        const first = nodes[0], last = nodes.at(-1)
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }}>
      <header className="rowing-tree-heading"><h2 id="rowing-tree-title">技能树</h2>
        <button className="rowing-tree-close" onClick={onClose} aria-label="关闭技能树">×</button>
      </header>
      <div className="rowing-pages">
        {rows.map(row => <div key={row[0].week} className="rowing-branch" data-split={row.length === 2}>
          {row.map(skill => <button key={skill.week} className="rowing-tree-node" data-owner={skill.owner}
            aria-pressed={selected === skill.week} onClick={() => setSelected(skill.week)}>
            <i aria-hidden="true"/>{skill.name && <small>{SKILL_OWNERS[skill.owner]}</small>}
            <span>{skillTitle(skill)}</span>
          </button>)}
        </div>)}
        {!active && <div className="rowing-tree-empty">
        <svg viewBox="0 0 320 108" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g stroke="#89a6ab" strokeWidth="1.6">
            <path d="M14 76q8 4 18 0t22 0m-8 16h17m8-4h17m138 0q8-4 18 0t21 0m5-11h28M54 49h18m177 3h15"/>
            <path d="M87 77q27 9 70 6t65-3M120 94q19-3 38 0t36-2"/>
          </g>
          <g stroke="#594861" strokeWidth="2">
            <path fill="#dfb995" d="M84 53q65 14 147-3l-19 25q-51 11-105 1Z"/>
            <path fill="#ffebcf" d="M84 53q69-12 147-3-62 23-147 3Z"/>
            <path fill="#c6c4d2" d="M123 53q-9-27 13-29 21 0 17 31Z"/>
            <path fill="#b296d3" d="M168 55q-5-27 13-26 21 0 14 23Z"/>
            <path d="M134 36v3m9-3v3m34 2v2m9-3v2M144 49l-42 34m74-34 46 31"/>
            <path strokeWidth="6" stroke="#72628a" d="M111 76l-14 11m116-13 13 9"/>
          </g>
          <path d="M208 21q-5-12 6-14m-1 21 10-4" stroke="#8564a0" strokeWidth="2"/>
        </svg>

          <p>先划几桨吧。划反了也能学会。</p>
        </div>}
      </div>
      {active && <section className="rowing-tree-detail" key={active.week} aria-live="polite">
        <h3>{skillTitle(active)}</h3>
        <p>{active.ability?.usage}</p>
        {active.week === 22 && <small>长按被攻击的情侣船，让士郎消除记忆</small>}
      </section>}
    </div>
  </div>
}
