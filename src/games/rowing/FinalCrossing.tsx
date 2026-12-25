import { memo, type ComponentType, type CSSProperties } from 'react'
import type { Rower } from './model'
import { ReplayEmblem } from '../../app/HeartMotion'
import { endingHeartFrame, FRACTURE, LAST_WORDS, VOID, WALK, endingCue } from './ending'
import './ending.css'

interface Cast {
  Portrait: ComponentType<{ who: Rower; active: boolean }>
  BoatHull: ComponentType<{ evolved?: boolean }>
}
const unit = (n: number) => Math.max(0, Math.min(1, n))
const ease = (t: number) => t * t * (3 - 2 * t)
const noise = (i: number) => (Math.sin(i * 72.429 + 115.07) * 7291.67 % 1 + 1) % 1
const stars = Array.from({ length: 230 }, (_, i) => ({
  x: noise(i) * 390, y: noise(i + 321) * 760, r: .35 + 1.28 * noise(i + 901) ** 4,
}))
const dust = Array.from({ length: 520 }, (_, i) => {
  const x = noise(i + 126) * 600 - 105
  return { x, y: 535 - .94 * x + (noise(i + 49) + noise(i + 731) - 1) * 124, r: noise(i) * .95 }
})
const Galaxy = memo(function Galaxy() {
  return <svg className="rowing-cosmos" viewBox="0 0 390 760" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <radialGradient id="row-nebula">
        <stop stopColor="#e9b8e9" stopOpacity=".48"/><stop offset=".36" stopColor="#9b88f1" stopOpacity=".36"/>
        <stop offset="1" stopColor="#4f69ba" stopOpacity="0"/>
      </radialGradient>
      <path id="row-glint" d="M0-7Q.6-.4 5 0Q.6.4 0 7Q-.6.4-5 0Q-.6-.4 0-7" fill="#fffee4"/>
    </defs>
    <g transform="rotate(-43 190 356)" fill="url(#row-nebula)">
      <ellipse cx="185" cy="355" rx="482" ry="115"/><ellipse cx="270" cy="324" rx="300" ry="65"/>
      <ellipse cx="60" cy="384" rx="192" ry="58"/>
    </g>
    <g fill="#f9f0ff" opacity=".65">{dust.map(({x,y,r},i) => <circle key={i} cx={x} cy={y} r={r}/>)}</g>
    <g fill="#e4faff">{stars.map(({x,y,r},i) => i%19 === 0
      ? <use key={i} href="#row-glint" x={x} y={y}/>
      : <circle key={i} cx={x} cy={y} r={r} opacity={.45 + noise(i) * .55}/>)}</g>
  </svg>
})

// Two rings of shards share the exact same edge points. Each window clips a
// single drawing of the shore, so its contents still match when the cracks open.
const origin = [195, 263]
const rim = [[0,0],[130,0],[255,0],[390,0],[390,152],[390,315],[390,529],[390,760],
  [267,760],[85,760],[0,760],[0,429],[0,250],[0,118]]
const ring = rim.map((p,i) => p.map((v,k) => origin[k] + (v - origin[k]) * (.23 + noise(i) * .39)))
const pieces = rim.flatMap((p,i) => {
  const j = (i + 1) % rim.length
  return [[origin,ring[i],ring[j]], [ring[i],p,rim[j],ring[j]]]
}).map((points,i) => {
  const [x,y] = origin.map((_,k) => points.reduce((sum,p) => sum + p[k],0) / points.length)
  return { points: points.join(' '), x, y, delay: noise(i) * .24,
    vx: (x - origin[0]) * (1.6 + noise(i + 16)), vy: (y - origin[1]) * 1.2 - 220,
    spin: 128 * (noise(i + 92) - .5) }
})

function Shore({ time, reduced, Portrait, BoatHull }: Cast & {time:number; reduced:boolean}) {
  const arrival = reduced ? 1 : ease(unit(time / 3.5))
  const light = unit((time - 1.45) / 1.4)
  const crack = unit((time - FRACTURE + .48) / .5)
  const burst = unit((time - FRACTURE) / (VOID - FRACTURE))
  return <svg className="rowing-shore-world" viewBox="0 0 390 760" preserveAspectRatio="none" aria-hidden="true"
    style={{opacity: reduced ? 1 - burst : unit((1 - burst) * 3)}}>
    <defs>
      <linearGradient id="row-horizon" x2="0" y2="1">
        <stop stopColor="#0b122c"/><stop offset=".29" stopColor="#574883"/>
        <stop offset=".43" stopColor="#ffa5b8"/><stop offset=".46" stopColor="#ffe6b5"/>
        <stop offset=".47" stopColor="#827bac"/><stop offset=".7" stopColor="#373766"/><stop offset="1" stopColor="#101530"/>
      </linearGradient>
      <radialGradient id="row-glory">
        <stop stopColor="#fffef0"/><stop offset=".33" stopColor="#ffe9bb" stopOpacity=".62"/>
        <stop offset="1" stopColor="#ffceac" stopOpacity="0"/>
      </radialGradient>
      <g id="row-world">
        <rect width="390" height="760" fill="url(#row-horizon)"/>
        {stars.slice(0,130).map(({x,y,r},i) => <circle key={i} cx={x} cy={y*.43} r={r} fill="#fff1cd" opacity=".72"/>)}
        <path d="M0 290L50 318L78 310L146 344L195 351L250 340L339 298L390 308V358H0Z" fill="#7d628d"/>
        <path d="M0 330L61 341L102 337L171 356H233L299 328L324 334L390 309V360H0Z" fill="#423c64"/>
        <path d="M0 360H390" stroke="#ffe3b1" strokeWidth="3"/>
        {Array.from({length:60},(_,i) => {
          const y = 365 + 360*(i/60)**2, len = 9 + noise(i) * 74
          const x = i%2 ? 195 + (noise(i+48)-.5) * (y-300)*.55 : noise(i+48)*390
          return <path key={i} d={`M${x-len/2} ${y}h${len}`} stroke={i%2 ? '#ffe4b8' : '#acbbf5'} strokeWidth={1.4 + noise(i+2)*2} opacity={i%2 ? .46 : .36}/>
        })}
        <g opacity={light} transform="translate(195 263)">
          <circle r="132" fill="url(#row-glory)"/>
          <g stroke="#fff2cf" fill="none">
            <circle r="69"/><circle r="85" strokeDasharray="1 7" strokeWidth="3"/>
            <ellipse rx="116" ry="23" transform="rotate(-15)"/>
            <path d="M-58 -22L-23 6L0 -40L23 6L58 -22L31 28H-31Z" fill="#fff5d5" fillOpacity=".32"/>
          </g>
          <path fill="#fffdf2" d="M0 -93Q5 -5 49 0Q5 5 0 93Q-5 5-49 0Q-5 -5 0 -93"/>
          {[-58,-23,23,58].map(x => <circle key={x} cx={x} cy={Math.abs(x)>30?-22:6} r="5" fill="white"/>)}
        </g>
        {[-1,1].map(side => <g key={side} transform={`translate(${195+side*133} ${438 + side*22}) scale(.36)`}>
          <BoatHull/><g fill="#ffaecb"><circle cx="-21" cy="-17" r="12"/><circle cx="21" cy="-17" r="12"/>
          <path d="M0-96C-59-135-18-151 0-131C18-151 59-135 0-96Z"/></g>
        </g>)}
        <g transform={`translate(195 ${640-arrival*142}) scale(${.95-.24*arrival})`}>
          <path d="M-49 70L-81 260M49 70L81 260" stroke="#cadcf9" opacity=".5" strokeWidth="3"/>
          <BoatHull evolved/>
          <g transform="translate(-83 -81)"><Portrait who="ryo" active={false}/></g>
          <g transform="translate(-5 -81)"><Portrait who="shiro" active={false}/></g>
        </g>
      </g>
      {pieces.map((p,i) => <clipPath key={i} id={'row-shard-'+i}><polygon points={p.points}/></clipPath>)}
    </defs>
    {burst === 0 || reduced ? <use href="#row-world"/> : pieces.map((p,i) => {
      const t = unit((burst - p.delay)/(1-p.delay))
      return <g key={i} opacity={unit((1-t)*2)} transform={`translate(${p.vx*t} ${p.vy*t + 940*t*t}) rotate(${p.spin*t} ${p.x} ${p.y})`}>
        <g clipPath={`url(#row-shard-${i})`}><use href="#row-world"/></g>
        <polygon points={p.points} fill="#fff" fillOpacity={.14 * noise(i)} stroke="#fff7f1" strokeWidth="1.4"/>
      </g>
    })}
    {!reduced && crack > 0 && burst === 0 && <g fill="none" stroke="#fff" opacity={crack}>
      {pieces.map((p,i) => <polygon key={i} points={p.points} pathLength="1" strokeDasharray={`${crack} 1`}/>)}
    </g>}
    <rect width="390" height="760" fill="#fffbe9" opacity={(reduced ? .12 : .68)*crack*unit(1-burst*5)}/>
  </svg>
}

export function Ending({ time, reduced, Portrait, BoatHull, replay, exit, tree }: Cast & {
  time:number; reduced:boolean; replay:()=>void; exit:()=>void; tree:()=>void
}) {
  const cue = endingCue(time)
  const age = time - cue.at
  const walk = unit((time - WALK) / 3.9)
  const together = ease(unit((time - LAST_WORDS + 1) / 1.1))
  const heart = endingHeartFrame(time, reduced)
  const reveal = heart ? ease(heart.actions) : 0
  return <section className="rowing-ending" data-cue={cue.at} aria-label="永不完结的彼岸">
    <div className="rowing-sky" style={{transform: reduced ? undefined : `translateY(${-time*.24}%)`}}><Galaxy/></div>
    {time < VOID && <Shore time={time} reduced={reduced} BoatHull={BoatHull} Portrait={Portrait}/>}
    {time >= VOID && !heart && (['ryo','shiro'] as const).map((who,i) => {
      const side = i ? 1 : -1
      const beat = walk * Math.PI * 13 + i * Math.PI
      const y = 66 + side * 5 * (1 - together) + walk * 59
      const x = 50 + side * (23 - together * 11.5)
      return <div className="rowing-final-person" data-who={who} key={who} style={{
        left: x+'%', top: y+'%', opacity: unit((time-VOID)*1.3),
        transform: `translate(-50%,-100%) ${reduced || walk === 0 ? '' : 'translateY('+(-5*Math.abs(Math.sin(beat)))+'px) rotate('+4*Math.sin(beat)+'deg)'}`,
      }}>
        <Portrait who={who} active={false}/>
        {'speaker' in cue && cue.speaker === who && <div className="rowing-dialogue rowing-response rowing-opening-response"
          role="status" style={{'--row-tail-x':i?'68%':'32%'} as CSSProperties}>
          <span>{who === 'ryo' ? '月云了' : '宇都木士郎'}</span><p>{cue.lines[0]}</p>
        </div>}
      </div>
    })}
    {time < LAST_WORDS && cue.lines.length > 0 && <div className="rowing-ending-prose" data-shore={time < FRACTURE} key={cue.at}
      style={{opacity:reduced ? 1 : unit(age*3)}} role="status">
      {cue.lines.map(line => <p key={line}>{line}</p>)}
    </div>}
    {heart && <div className="rowing-finale" data-sequence={heart.phase}>
      <div className="rowing-ending-emblem" style={{ transform: 'translate(-50%,-50%) scale(' + (1 - reveal * .27) + ')' }}>
        <ReplayEmblem frame={heart}/>
      </div>
      {heart.ready && <div className="rowing-ending-result" style={{opacity: reveal}}>
        <div role="status">
          <div className="rowing-ending-title"><p>结局</p><h2>讨厌划船</h2></div>
          <p className="rowing-achievement">已达成「<strong>BREAK THE LIMITATION</strong>」成就</p>
        </div>
        <div><button onClick={replay}>重看结局</button><button onClick={tree}>技能树</button><button onClick={exit}>返回大厅</button></div>
      </div>}
    </div>}
  </section>
}
