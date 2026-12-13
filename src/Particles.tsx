import { useEffect, useRef, type RefObject } from 'react'
import { gsap, reduced } from './lib'

export interface Mix { steam: number; bubbles: number; sizzle: number; sprinkle: number; tint: string; dust: number; spot: [number, number, number] }
export const still = (): Mix => ({ steam: 0, bubbles: 0, sizzle: 0, sprinkle: 0, tint: '#fff', dust: 0, spot: [0.5, 0.48, 0.25] })

interface P { k: 's' | 'b' | 'z' | 'p' | 'd'; x: number; y: number; vx: number; vy: number; r: number; age: number; life: number; c: string; seed: number }

let puffImg: HTMLCanvasElement | null = null
function puff() {
  if (puffImg) return puffImg
  puffImg = document.createElement('canvas'); puffImg.width = puffImg.height = 128
  const c = puffImg.getContext('2d')!, g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,252,245,.55)'); g.addColorStop(0.5, 'rgba(255,252,245,.18)'); g.addColorStop(1, 'rgba(255,252,245,0)')
  c.fillStyle = g; c.fillRect(0, 0, 128, 128)
  return puffImg
}

/** Steam, bubbles, spitting oil, seasoning and dust on one canvas. The caller mutates `mix`; nothing re-renders. */
export default function Particles({ mix, size = 1 }: { mix: RefObject<Mix>; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (reduced()) return
    const cv = ref.current!, c = cv.getContext('2d')!
    let w = 0, h = 0, visible = true
    const ps: P[] = [], owed = { s: 0, b: 0, z: 0, p: 0, d: 0 }
    const ro = new ResizeObserver(([e]) => {
      const dpr = Math.min(devicePixelRatio, 1.5)
      w = e.contentRect.width; h = e.contentRect.height
      cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0)
    })
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(cv)
    const R = Math.random
    const spawn = (k: P['k']) => {
      const a = R() * 6.283, d = Math.sqrt(R()), m = Math.min(w, h)
      // The pictures are square and cover the stage, so the spot is measured on the covering square.
      const [sx, sy, sr] = mix.current.spot, sq = Math.max(w, h), x = w / 2 + (sx - 0.5) * sq + Math.cos(a) * d * sq * sr, y = h / 2 + (sy - 0.5) * sq + Math.sin(a) * d * sq * sr * 0.78
      const p: P = { k, x, y, vx: 0, vy: 0, r: 0, age: 0, life: 1, c: mix.current.tint, seed: R() * 9 }
      if (k === 's') { p.vy = -h * (0.07 + R() * 0.07); p.r = m * (0.07 + R() * 0.09) * size; p.life = 2.6 + R() * 1.8 }
      if (k === 'b') { p.r = m * (0.006 + R() * 0.016); p.life = 0.45 + R() * 0.5 }
      if (k === 'z') { p.vx = (R() - 0.5) * m * 0.5; p.vy = -m * (0.25 + R() * 0.45); p.r = 1 + R() * 1.6; p.life = 0.5 + R() * 0.3 }
      if (k === 'p') { p.y = -10; p.vy = h * (0.5 + R() * 0.25); p.vx = (R() - 0.5) * 12; p.r = 1.2 + R() * 1.9; p.life = (y + 10) / p.vy }
      if (k === 'd') { p.x = R() * w; p.y = R() * h; p.vx = 4 + R() * 8; p.vy = (R() - 0.6) * 8; p.r = 0.7 + R() * 1.8; p.life = 5 + R() * 5; p.c = '#ffe9b8' }
      ps.push(p)
    }
    const tick = (_t: number, ms: number) => {
      if (!visible || !w) return
      const dt = Math.min(ms, 50) / 1000, m = mix.current
      const rate: [P['k'], number][] = [['s', m.steam * 9], ['b', m.bubbles * 70], ['z', m.sizzle * 34], ['p', m.sprinkle * 90], ['d', m.dust * 7]]
      for (const [k, n] of rate) { owed[k] = Math.min(owed[k] + n * dt, 12); while (owed[k] >= 1) { owed[k]--; if (ps.length < 260) spawn(k) } }
      c.clearRect(0, 0, w, h)
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]; p.age += dt
        const t = p.age / p.life
        if (t >= 1) { ps[i] = ps[ps.length - 1]; ps.pop(); continue }
        if (p.k === 'z') p.vy += h * 1.6 * dt
        p.x += (p.vx + (p.k === 's' ? Math.sin(p.age * 1.4 + p.seed) * 14 : 0)) * dt; p.y += p.vy * dt
        const fade = Math.sin(t * Math.PI)
        if (p.k === 's') { const r = p.r * (1 + t * 1.5); c.globalAlpha = fade * 0.62; c.drawImage(puff(), p.x - r, p.y - r, r * 2, r * 2) }
        else if (p.k === 'b') {
          const r = p.r * Math.min(1, t * 1.6); c.globalAlpha = t > 0.85 ? (1 - t) * 6 : 0.75
          c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.1; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.stroke()
          c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(p.x - r * 0.35, p.y - r * 0.35, r * 0.18, 0, 7); c.fill()
        } else { c.globalAlpha = p.k === 'p' ? 1 : fade * (p.k === 'd' ? 0.7 : 0.9); c.fillStyle = p.k === 'z' ? '#ffe7a6' : p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill() }
      }
      c.globalAlpha = 1
    }
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); ro.disconnect(); io.disconnect() }
  }, [mix, size])
  return <canvas ref={ref} className="particles" aria-hidden="true" />
}
