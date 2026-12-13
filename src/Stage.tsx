import { useRef, useState } from 'react'
import { art, frame, gsap, lift, placed, reduced, useGSAP } from './lib'
import Particles, { still } from './Particles'
import type { Recipe } from './recipes'

const TURN = 0.32 // share of a step spent changing from one vessel to the next

interface Shot { n: number; g: string; at: number; len: number; via: 'spread' | 'wipe' | 'fade' }
interface Vessel { g: string; oven: boolean; from: number; to: number; shots: Shot[] }

/** When each picture starts to appear, in steps, grouped by the pan, bowl or plate it belongs to.
 *  A new vessel arrives with its step. Anything that changes inside a vessel waits until the action has begun. */
function schedule(r: Recipe) {
  let held = ''
  const shots = r.steps.flatMap((s, i) => {
    const stays = s.frames.length > 0 && lift(r.id, s.frames[0]).g === held, changes = s.frames.length - (stays ? 0 : 1)
    const from = s.drop || s.pour ? 0.42 : 0.32, gap = (0.84 - from) / Math.max(1, changes)
    return s.frames.map((n, k): Shot => {
      const c = stays ? k : k - 1, g = lift(r.id, n).g
      held = g
      return c < 0 ? { n, g, at: i - TURN / 2, len: TURN, via: 'fade' } : { n, g, at: i + from + c * gap, len: Math.min(0.34, gap * 0.85), via: lift(r.id, n).oven ? 'fade' : s.via ?? 'fade' }
    })
  })
  const vessels: Vessel[] = []
  for (const s of shots) {
    const v = vessels.at(-1)
    if (v?.g === s.g) v.shots.push(s)
    else { s.via = 'fade'; if (v) v.to = s.at; // nothing lies beneath a vessel's first picture to reveal it from
      vessels.push({ g: s.g, oven: !!lift(r.id, s.n).oven, from: s.at, to: Infinity, shots: [s] }) }
  }
  return { shots, vessels }
}

/** Where ingredient n of m floats, in percent: a loose cloud beside the opening words. */
function seat(n: number, m: number): [number, number] {
  const cols = m > 9 ? 4 : 3, rows = Math.ceil(m / cols), row = Math.floor(n / cols), col = n % cols
  return [(col + 0.5 + (row % 2 ? 0.14 : -0.14)) * (100 / cols), (row + 0.5 + (col % 2 ? 0.13 : -0.13)) * (100 / rows)]
}

/** The pinned scene. Everything in it hangs off one timeline that the page scroll scrubs in both directions. */
export default function Stage({ recipe, onStep, onProgress }: { recipe: Recipe; onStep: (i: number) => void; onProgress: (p: number) => void }) {
  const root = useRef<HTMLDivElement>(null), pivot = useRef<HTMLDivElement>(null)
  const mix = useRef(still())
  const [at, setAt] = useState(0) // index of the newest visible picture; drives lazy loading
  const { shots, vessels } = schedule(recipe)

  useGSAP(() => {
    const N = recipe.steps.length, q = gsap.utils.selector(root), box = root.current!
    const calm = reduced()
    const one = (s: string) => q(s)[0] as HTMLElement | undefined
    const oven = (i: number) => vessels.some((v) => v.oven && v.from < i + 0.5 && v.to > i + 0.5)
    let step = -1, shown = -1
    const sync = (t: number) => {
      const i = Math.min(N - 1, Math.floor(t + TURN / 2)), local = t - i, s = recipe.steps[i]
      if (i !== step) { step = i; onStep(i) }
      // On wide screens the pan crosses to the other side between steps, so the words step aside until it has passed.
      const away = Math.abs(t - Math.round(t)) < TURN * 0.46 && t > 0.5 && t < N - 0.5
      box.parentElement!.classList.toggle('crossing', away)
      const ramp = (from: number, to: number) => gsap.utils.clamp(0, 1, (local - from) / (to - from)) * gsap.utils.clamp(0, 1, i === N - 1 ? 1 : (0.84 - local) / 0.08)
      const m = mix.current
      m.steam = (s.steam ?? 0) * ramp(0.15, 0.5)
      m.bubbles = (s.bubbles ?? 0) * ramp(0.2, 0.45)
      m.sizzle = (s.sizzle ?? 0) * ramp(0.2, 0.3)
      m.sprinkle = s.sprinkle && local > 0.45 && local < 0.85 ? 1 : 0
      m.tint = s.sprinkle ?? '#fff'
      // Particles measure on the square that covers the stage; the pan is wherever the camera has put it.
      const r = pivot.current!.getBoundingClientRect(), b = box.getBoundingClientRect(), sq = Math.max(b.width, b.height)
      m.spot = [0.5 + (r.left + r.width / 2 - b.left - b.width / 2) / sq, 0.5 + (r.top - b.top - b.height / 2 - (s.up ?? 0) * r.width) / sq, (r.width * 0.28) / sq]
      let f = -1
      shots.forEach((x, n) => { if (t >= x.at) f = n })
      if (f !== shown) { shown = f; setAt(Math.max(0, f)) }
    }

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: box.closest('.track'), start: 'top top', end: 'bottom bottom', scrub: calm ? true : 0.7, invalidateOnRefresh: true,
        onUpdate: (st) => onProgress(st.progress),
      },
      onUpdate() { sync(tl.time()) },
    })
    tl.set({}, {}, N)

    // Opening: the ingredients float in, then all drop away as the first vessel rises.
    q('.ing').forEach((el, n, all) => {
      const t = Math.max(0, (n - 2) / all.length) * 0.6
      if (t) tl.fromTo(el, { y: '-70cqh', rotation: n % 2 ? 50 : -50 }, { y: 0, rotation: 0, duration: 0.2, ease: 'power3.out', immediateRender: true }, t)
      if (calm) tl.to(el, { opacity: 0, duration: 0.08 }, 0.84)
      else tl.to(el, { y: '115cqh', rotation: n % 2 ? -40 : 40, duration: 0.2, ease: 'power2.in' }, 0.74 + (n / all.length) * 0.08)
    })

    const pans = vessels.map((v) => one(`.vessel[data-n="${v.shots[0].n}"]`)!) // ovens sit apart in the page, so never go by page order
    pans.forEach((el, n) => {
      const v = vessels[n]
      tl.fromTo(el, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.001 }, v.from)
      if (v.oven || calm) tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: TURN * 0.7 }, v.from)
      else tl.fromTo(el, { y: '100cqh', rotation: n % 2 ? -9 : 9 }, { y: 0, rotation: 0, duration: TURN, ease: 'power3.out' }, v.from)
      if (v.to < N) {
        if (v.oven || calm) tl.to(el, { opacity: 0, duration: TURN * 0.7 }, v.to)
        else tl.to(el, { y: '-110cqh', rotation: n % 2 ? 8 : -8, duration: TURN * 0.8, ease: 'power2.in' }, v.to - TURN * 0.2)
        tl.set(el, { visibility: 'hidden' }, v.to + TURN)
      }
      if (v.oven && !calm) tl.fromTo(el.querySelectorAll('.frame'), { scale: 1.16 }, { scale: 1, duration: 1.2 }, v.from)
      el.querySelectorAll<HTMLElement>('.frame').forEach((im, k) => {
        if (!k) return
        const s = v.shots[k], before = im.previousElementSibling
        if (s.via === 'fade' || calm || v.oven) tl.fromTo(im, { opacity: 0 }, { opacity: 1, duration: s.len }, s.at)
        else tl.fromTo(im, { '--r': '0%' }, { '--r': '140%', duration: s.len, ease: 'sine.inOut' }, s.at)
        tl.fromTo(im, { visibility: 'hidden' }, { visibility: 'inherit', duration: 0.001 }, s.at)
        tl.fromTo(before, { opacity: 1 }, { opacity: 0, duration: 0.001, immediateRender: false }, s.at + s.len) // silhouettes differ, so the old one has to go
      })
    })

    recipe.steps.forEach((s, i) => {
      // Camera: the pan sits opposite the words and leans in as the step goes on.
      const side = () => (innerWidth > 820 ? (i % 2 ? -0.105 : 0.105) * box.offsetWidth : 0)
      if (!i) tl.set(q('.cam'), { x: side }, 0)
      else tl.to(q('.cam'), { x: side, duration: TURN, ease: 'sine.inOut' }, i - TURN / 2)
      if (calm) return
      if (i) {
        tl.to(q('.cam'), { scale: 0.95, duration: TURN / 2 }, i - TURN / 2)
        tl.to(q('.cam'), { scale: 1.06, duration: 1 - TURN, ease: 'sine.inOut' }, i + TURN / 2)
      }
      const tool = one(`.tool[data-step="${i}"]`)
      if (tool && !oven(i)) {
        const leaves = vessels.find((v) => v.to > i + 0.3 && v.to < i + 0.8)?.to ?? i + 0.92 // some steps change vessel halfway
        const b = leaves - i - 0.1, a = Math.min(s.drop || s.pour ? 0.5 : 0.26, b - 0.16), turn = { v: 0 }
        tl.fromTo(tool, { opacity: 0, y: '-50cqh' }, { opacity: 1, y: 0, duration: 0.08, ease: 'power2.out' }, i + a - 0.07)
        tl.to(tool, { opacity: 0, y: '-50cqh', duration: 0.08, ease: 'power2.in' }, i + b)
        const on = (n: number) => `calc(var(--v) * ${n.toFixed(4)})`, up = s.up ?? 0
        tl.to(turn, {
          v: 1, duration: b - a, onUpdate() {
            const v = turn.v
            if (s.tool === 'knife') {
              const beat = Math.abs(Math.sin(v * 26))
              gsap.set(tool, { left: on(-0.38 + v * 0.32), top: on(0.02 - beat * 0.08), rotation: -beat * 7 })
            } else {
              const w = v * Math.PI * 2 * (s.tool === 'whisk' ? 9 : s.tool === 'spatula' ? 3 : 4.5), reach = s.tool === 'whisk' ? 0.1 : 0.15
              gsap.set(tool, { left: on(Math.cos(w) * reach), top: on(0.06 - up + Math.sin(w) * reach * 0.6), rotation: 14 + Math.cos(w) * 12 })
            }
          },
        }, i + a)
      }
      const here = vessels.findLastIndex((v) => v.from <= i + 0.2), bump = pans[here]?.querySelector('.bump')
      q(`.drop[data-step="${i}"]`).forEach((el, n, all) => {
        const t = i + 0.18 + n * (0.2 / all.length), x = (n - (all.length - 1) / 2) * (all.length > 4 ? 5 : 9)
        tl.fromTo(el, { y: '-95cqh', x: `${x * 1.8}cqh`, rotation: n % 2 ? -150 : 130, scale: 1.15, opacity: 1 }, { y: 0, x: `${x}cqh`, rotation: n % 2 ? 12 : -16, scale: 0.8, duration: 0.2, ease: 'power1.in', immediateRender: true }, t)
        tl.to(el, { opacity: 0, scale: 0.5, duration: 0.05 }, t + 0.2)
        if (bump) tl.to(bump, { y: '1.6cqh', rotation: n % 2 ? 1.2 : -1.2, duration: 0.025, ease: 'power2.out' }, t + 0.2).to(bump, { y: 0, rotation: 0, duration: 0.06, ease: 'sine.inOut' }, t + 0.225)
      })
      const pour = one(`.pour[data-step="${i}"]`)
      if (pour) {
        const t = i + 0.16, stream = pour.querySelector('i')
        tl.fromTo(pour, { opacity: 0, x: '30cqh', y: '-20cqh', rotation: 24 }, { opacity: 1, x: 0, y: 0, rotation: 0, duration: 0.1, ease: 'power2.out' }, t)
        tl.fromTo(stream, { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: 0.06 }, t + 0.1)
        tl.to(stream, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.06 }, t + 0.3)
        tl.to(pour, { opacity: 0, x: '30cqh', y: '-20cqh', rotation: 24, duration: 0.1, ease: 'power2.in' }, t + 0.34)
      }
    })
    sync(0)
  }, { scope: root, dependencies: [recipe], revertOnUpdate: true })

  const index = new Map(shots.map((s, n) => [s.n, n]))
  return (
    <div ref={root} className="stage" aria-hidden="true">
      {vessels.map((v) => v.oven && <div key={v.shots[0].n} className="vessel oven" data-n={v.shots[0].n}>{v.shots.map((s) => <Frame key={s.n} id={recipe.id} shot={s} near={near(index.get(s.n)!, at)} />)}</div>)}
      <div className="ings">
        {recipe.ingredients.map(([id, qty, name], n) => {
          const [x, y] = seat(n, recipe.ingredients.length)
          return <div key={id} className="ing" style={{ left: `${x}%`, top: `${y}%`, '--d': `${-n * 0.7}s` } as React.CSSProperties}><img src={art(`sprites/${id}.webp`)} alt="" /><span>{qty} {name.split(',')[0]}</span></div>
        })}
      </div>
      <div className="cam">
        <div className="pivot" ref={pivot} />
        {vessels.map((v) => !v.oven && (
          <div key={v.shots[0].n} className="vessel" data-n={v.shots[0].n}><div className="bump"><i className="shade" />{v.shots.map((s) => <Frame key={s.n} id={recipe.id} shot={s} near={near(index.get(s.n)!, at)} />)}</div></div>
        ))}
        {recipe.steps.map((s, i) => (
          <div key={i} className="props" style={{ '--up': s.up ?? 0 } as React.CSSProperties}>
            {s.drop?.map((d, n) => <img key={n} className="drop" data-step={i} src={art(`sprites/${d}.webp`)} alt="" />)}
            {s.pour && <div className="pour" data-step={i}><i style={{ background: s.pour }} /><img src={art('sprites/t-jug.webp')} alt="" /></div>}
            {s.tool && <div className={`tool tool-${s.tool}`} data-step={i}><img src={art(`sprites/t-${s.tool}.webp`)} alt="" /></div>}
          </div>
        ))}
      </div>
      <Particles mix={mix} />
    </div>
  )
}

const near = (n: number, at: number) => n >= at - 2 && n <= at + 4

/** Loads only when the visitor is close, and stays loaded after that. */
function Frame({ id, shot, near }: { id: string; shot: Shot; near: boolean }) {
  const seen = useRef(false)
  if (near) seen.current = true
  const l = lift(id, shot.n)
  return <img className={`frame via-${shot.via}`} alt="" sizes={l.oven ? '100vw' : '(max-width: 820px) 100vw, 60vw'} decoding="async"
    style={{ ...(l.oven ? {} : placed(l)), '--sx': `${(l.cx ?? 0.5) * 100}%`, '--sy': `${(l.cy ?? 0.5) * 100}%` } as React.CSSProperties} {...(seen.current ? frame(id, shot.n) : {})} />
}
