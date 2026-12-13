import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { art, gsap, pointer, reduced } from './lib'
import rig from './rig.json'

export type Pose = 'idle' | 'wave' | 'excited' | 'surprised' | 'celebrate' | 'sleep' | 'kiss'

const STARTLE = 8000 // px/s
const DOZE = 30_000 // ms without any input

interface Props {
  /** Pose to strike. It is held for `hold` ms, then he goes back to watching the cursor. */
  pose?: Pose
  /** Changing this replays the pose. */
  beat?: string | number
  hold?: number
  say?: string
  /** Hide the bubble after this many ms. */
  sayFor?: number
  bubble?: 'left' | 'right'
  className?: string
}

export default function Chef({ pose = 'idle', beat, hold = 2600, say, sayFor, bubble = 'right', className = '' }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const [act, setAct] = useState<Pose>(pose)
  const live = useRef(act)
  live.current = act

  useEffect(() => {
    setAct(pose)
    if (pose === 'idle' || hold === Infinity) return
    const t = setTimeout(() => setAct('idle'), hold)
    return () => clearTimeout(t)
  }, [pose, beat, hold])

  const [quiet, setQuiet] = useState(false)
  useEffect(() => {
    setQuiet(false)
    if (!sayFor) return
    const t = setTimeout(() => setQuiet(true), sayFor)
    return () => clearTimeout(t)
  }, [say, beat, sayFor])

  // Eyes, head and body each follow the pointer at their own pace.
  useEffect(() => {
    const el = root.current!
    const $ = (s: string) => el.querySelector<HTMLElement>(s)!
    const head = $('.chef-head'), body = $('.chef-body'), whole = $('.chef-lean')
    const irises = [...el.querySelectorAll<HTMLElement>('.iris')], lids = [...el.querySelectorAll<HTMLElement>('.lid')]
    const calm = reduced()
    const s = { ex: 0, ey: 0, hx: 0, hy: 0, bx: 0 }
    let visible = true, nextBlink = performance.now() + 1500, startled = 0
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)

    const tick = (_t: number, dt: number) => {
      if (!visible) return
      const now = performance.now()
      if (now - pointer.last > 60) pointer.speed *= 0.9
      if (pointer.speed > STARTLE && live.current === 'idle' && now - startled > 15_000) {
        startled = now
        setAct('surprised')
        setTimeout(() => setAct((a) => (a === 'surprised' ? 'idle' : a)), 1100)
      }
      const still = now - pointer.last
      if (still > DOZE && live.current === 'idle') setAct('sleep')
      if (still < 400 && live.current === 'sleep' && pose !== 'sleep') setAct('idle')
      if (live.current !== 'idle') return

      const b = el.getBoundingClientRect()
      let dx = (pointer.x - (b.left + b.width / 2)) / (innerWidth * 0.45)
      let dy = (pointer.y - (b.top + b.height * 0.36)) / (innerHeight * 0.45)
      // No pointer yet (touch, first load): he looks around by himself.
      if (!pointer.moved) { dx = Math.sin(now / 1700) * 0.7; dy = Math.sin(now / 2300) * 0.3 }
      dx = gsap.utils.clamp(-1, 1, dx); dy = gsap.utils.clamp(-1, 1, dy)
      const k = (rate: number) => 1 - Math.exp((-rate * dt) / 1000)
      s.ex += (dx - s.ex) * k(16); s.ey += (dy - s.ey) * k(16)
      s.hx += (dx - s.hx) * k(6); s.hy += (dy - s.hy) * k(6)
      s.bx += (dx - s.bx) * k(2.6)
      // His irises rest slightly towards the nose; travel is wider outwards than inwards.
      irises.forEach((i, n) => {
        const inner = n === 0 ? s.ex > 0 : s.ex < 0
        i.style.transform = `translate(${s.ex * (inner ? 12 : 27)}%, ${s.ey * 15}%)`
      })
      if (!calm) {
        const breathe = Math.sin(now / 900)
        head.style.transform = `perspective(900px) translate(${s.hx * 1.1}%, ${s.hy * 0.5 + breathe * 0.15}%) rotateY(${s.hx * 11}deg) rotateX(${s.hy * -6}deg) rotate(${s.hx * 1.8}deg)`
        body.style.transform = `scaleY(${1 + breathe * 0.005}) skewX(${s.bx * -1.2}deg)`
        whole.style.transform = `rotate(${s.bx * 1.1}deg)`
      }
      if (now > nextBlink) {
        const p = (now - nextBlink) / 170
        const y = p >= 1 ? 0 : Math.sin(p * Math.PI)
        lids.forEach((l) => { l.style.transform = `translateY(${-104 + y * 104}%)` })
        if (p >= 1) nextBlink = now + (Math.random() < 0.2 ? 130 : 1800 + Math.random() * 3600)
      }
    }
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); io.disconnect() }
  }, [pose])

  const poke = () => {
    const next: Pose[] = ['excited', 'kiss', 'celebrate']
    setAct(next[Math.floor(Math.random() * next.length)])
    setTimeout(() => setAct('idle'), 1900)
  }

  return (
    <div ref={root} className={`chef ${className}`} data-act={act} style={{ aspectRatio: rig.ratio }}>
      <button type="button" className="chef-hit" onClick={poke} aria-label="Luc, the chef. Say hello." />
      <span className="chef-lean" style={{ visibility: act === 'idle' ? 'visible' : 'hidden' }}>
        <img className="chef-body" src={art('chef/body.webp')} alt="" draggable={false} />
        <span className="chef-head">
          <img src={art('chef/head.webp')} alt="" draggable={false} />
          {rig.eyes.map((e, n) => (
            <span key={n} className="eye" style={{
              left: `${e.left}%`, top: `${e.top}%`, width: `${e.width}%`, height: `${e.height}%`,
              maskImage: `url("${art(`chef/eye-mask-${n + 1}.png`)}")`,
            }}>
              <img className="iris" src={art('chef/iris.png')} alt="" draggable={false} style={{ left: `${e.iris.x - e.iris.w / 2}%`, width: `${e.iris.w}%`, top: `${e.iris.y}%`, marginTop: `${-e.iris.w / 2}%` }} />
              <span className="lid" />
            </span>
          ))}
        </span>
      </span>
      {act !== 'idle' && (
        <img key={act} className="chef-pose" data-pose={act} src={art(`chef/${act}.webp`)} alt="" draggable={false} />
      )}
      <AnimatePresence mode="wait">
        {say && !quiet && (
          <motion.span key={say} className={`bubble bubble-${bubble}`} role="status"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}>
            {say}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}
