// Small helpers: synthesized UI sounds (Bencho-style), money formatting and the forecast model.

let ctx: AudioContext | null = null
let soundOn = false
export const setSound = (on: boolean) => { soundOn = on; if (on && !ctx) ctx = new AudioContext() }
export const isSoundOn = () => soundOn

/** A short synthesized tick. kind changes the pitch/feel. */
export function tick(kind: 'click' | 'soft' | 'up' | 'down' = 'click') {
  if (!soundOn || !ctx) return
  const t = ctx.currentTime
  const o = ctx.createOscillator(), g = ctx.createGain()
  const f = { click: 1400, soft: 900, up: 1700, down: 700 }[kind]
  o.type = kind === 'soft' ? 'sine' : 'triangle'
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(f * (kind === 'down' ? 0.6 : 0.8), t + 0.05)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(kind === 'soft' ? 0.05 : 0.08, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07)
  o.connect(g).connect(ctx.destination)
  o.start(t); o.stop(t + 0.08)
}

export const money = (n: number, cur = '$') =>
  (n < 0 ? '-' : '') + cur + Math.abs(Math.round(n)).toLocaleString('en-US')

export const compact = (n: number) => {
  const a = Math.abs(n)
  const s = a >= 1e6 ? (a / 1e6).toFixed(2) + 'M' : a >= 1e3 ? (a / 1e3).toFixed(1) + 'k' : String(Math.round(a))
  return (n < 0 ? '-$' : '$') + s
}

export type Scenario = { growth: number; hires: number; price: number; delay: number }

/** 13-week cash forecast for a sample business. Fictional numbers. */
export function forecast(s: Scenario) {
  const start = 184_000
  const baseRevenue = 47_500 * (1 + s.price / 100)
  const baseCost = 44_500
  const hireCost = 1_650 // weekly fully loaded cost per hire
  const weeks: number[] = []
  let cash = start
  for (let w = 0; w < 13; w++) {
    const rev = baseRevenue * Math.pow(1 + s.growth / 100 / 4.33, w) * (w < s.delay / 7 ? 0.55 : 1) * (1 - 0.06 * Math.sin(w * 1.3) ** 2)
    const cost = baseCost + (w >= 4 ? s.hires * hireCost : 0) + (w % 4 === 3 ? 9_000 : 0)
    cash += rev - cost
    weeks.push(cash)
  }
  const burn = (start - weeks[12]) / 13
  const runway = burn > 0 ? Math.max(0, weeks[12] / burn / 4.33) : Infinity
  return { weeks, start, end: weeks[12], low: Math.min(...weeks), runway }
}

/** Smooth SVG path through points (Catmull-Rom → Bezier). */
export function smoothPath(pts: [number, number][]) {
  if (!pts.length) return ''
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d
}
