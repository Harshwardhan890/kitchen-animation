import { useEffect, useState, useSyncExternalStore } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import shapes from './lift.json'

gsap.registerPlugin(ScrollTrigger, useGSAP)
export { gsap, ScrollTrigger, useGSAP }

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Hash routes: "" is home, "#/cook/pasta" is a recipe. */
const hash = () => location.hash
export const useRoute = () => {
  const h = useSyncExternalStore((cb) => {
    addEventListener('hashchange', cb)
    return () => removeEventListener('hashchange', cb)
  }, hash)
  return h.match(/^#\/cook\/([a-z]+)/)?.[1] ?? null
}

/** State that survives a reload. */
export function useStored<T>(key: string, initial: T) {
  const [v, set] = useState<T>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? '') as T } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* private mode */ } }, [key, v])
  return [v, set] as const
}

export const pad = (n: number) => String(n).padStart(2, '0')
export const art = (p: string) => `${import.meta.env.BASE_URL}art/${p}`
export const frame = (id: string, n: number) => ({ src: art(`cook/${id}-${pad(n)}.webp`), srcSet: `${art(`cook/${id}-${pad(n)}-sm.webp`)} 640w, ${art(`cook/${id}-${pad(n)}.webp`)} 1300w` })

/** g = the vessel a picture belongs to; the rest places the crop around the middle of that vessel. See art/process.py. */
export interface Lift { g: string; oven?: number; ar?: number; cx?: number; cy?: number; k?: number }
export const lift = (id: string, n: number) => (shapes as Record<string, Lift>)[`${id}-${pad(n)}`]
/** Puts a cut-out so the middle of its vessel lands on the origin and the vessel is --v wide. */
export const placed = ({ ar = 1, cx = 0.5, cy = 0.5, k = 1 }: Lift): React.CSSProperties => {
  const w = k * Math.min(1, (1.02 * ar) / k) // tall things shrink to fit
  return { width: `calc(var(--v) * ${w})`, left: `calc(var(--v) * ${-w * cx})`, top: `calc(var(--v) * ${(-w * cy) / ar})`, aspectRatio: ar }
}

/** One pointer for every chef on the page. */
export const pointer = { x: innerWidth / 2, y: innerHeight / 2, speed: 0, last: performance.now(), moved: false }
addEventListener('pointermove', (e) => {
  const now = performance.now(), dt = Math.max(8, now - pointer.last)
  const v = (Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) / dt) * 1000
  pointer.speed = pointer.speed * 0.8 + v * 0.2
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.last = now; pointer.moved = true
}, { passive: true })
addEventListener('pointerdown', (e) => {
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.last = performance.now(); pointer.moved = true
}, { passive: true })
addEventListener('scroll', () => { pointer.last = performance.now() }, { passive: true })
