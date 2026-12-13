import type { Sound } from './recipes'

/** Every sound is synthesised, so nothing has to download. Off until the visitor turns it on. */
let ctx: AudioContext | null = null
let out: GainNode
let noise: AudioBuffer
let loop: { stop: () => void } | null = null
let on = false
let wanted: Sound | null = null

function boot() {
  ctx = new AudioContext()
  out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination)
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
}

/** A puff of filtered noise. */
function puff(at: number, len: number, freq: number, vol: number, q = 1, type: BiquadFilterType = 'bandpass') {
  const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), g = ctx!.createGain()
  s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + len)
  s.connect(f).connect(g).connect(out); s.start(at, Math.random()); s.stop(at + len + 0.05)
}
function tone(at: number, len: number, freq: number, vol: number, to = freq, type: OscillatorType = 'sine') {
  const o = ctx!.createOscillator(), g = ctx!.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(to, at + len)
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + len)
  o.connect(g).connect(out); o.start(at); o.stop(at + len + 0.05)
}
function bed(freq: number, vol: number, type: BiquadFilterType) {
  const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), g = ctx!.createGain(), t = ctx!.currentTime
  s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.6)
  s.connect(f).connect(g).connect(out); s.start()
  return () => { const n = ctx!.currentTime; g.gain.setTargetAtTime(0, n, 0.15); s.stop(n + 0.8) }
}

const beds: Partial<Record<Sound, [number, number, BiquadFilterType]>> = {
  sizzle: [5200, 0.05, 'highpass'], boil: [420, 0.16, 'lowpass'], oven: [160, 0.3, 'lowpass'], pour: [1300, 0.06, 'bandpass'],
}
/** Grains laid over the bed: [gap between grains in ms, what one sounds like]. */
const grains: Partial<Record<Sound, [number, () => void]>> = {
  sizzle: [70, () => puff(ctx!.currentTime, 0.03, 3000 + Math.random() * 5000, 0.16, 3)],
  boil: [95, () => { const f = 180 + Math.random() * 260; tone(ctx!.currentTime, 0.07, f, 0.14, f * 1.9) }],
  chop: [230, () => { const t = ctx!.currentTime; puff(t, 0.05, 2100, 0.5, 1.2); tone(t, 0.07, 190, 0.35, 90) }],
  whisk: [165, () => { const t = ctx!.currentTime; puff(t, 0.12, 2600 + Math.random() * 900, 0.16, 2); tone(t, 0.04, 2400, 0.025, 2100, 'triangle') }],
  pour: [60, () => { const f = 350 + Math.random() * 500; tone(ctx!.currentTime, 0.05, f, 0.06, f * 1.5) }],
}

function start(name: Sound | null) {
  loop?.stop(); loop = null
  if (!on || !ctx || !name) return
  if (name === 'plate') { const t = ctx.currentTime; tone(t, 0.9, 1760, 0.12); tone(t, 0.6, 2637, 0.06); puff(t, 0.05, 1500, 0.2); return }
  const stopBed = beds[name] && bed(...beds[name]!)
  const g = grains[name], id = g && setInterval(g[1], g[0])
  // Work noises stop after a few seconds; heat keeps going as long as the step does.
  const brief = name === 'chop' || name === 'whisk' || name === 'pour'
  const stop = () => { stopBed?.(); clearInterval(id) }
  const t = brief ? setTimeout(stop, 3200) : undefined
  loop = { stop: () => { clearTimeout(t); stop() } }
}

export const sound = {
  toggle(next: boolean) {
    on = next
    if (on) { if (!ctx) boot(); void ctx!.resume() }
    start(wanted)
  },
  step(name: Sound | null) { wanted = name; start(name) },
  cheer() {
    if (!on || !ctx) return
    ;[523, 659, 784, 1047, 1319].forEach((f, i) => tone(ctx!.currentTime + i * 0.11, 0.7, f, 0.16, f, 'triangle'))
  },
}
