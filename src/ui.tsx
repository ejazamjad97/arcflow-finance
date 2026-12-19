import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { tick } from './lib'

/** Transitions.dev "Number pop-in": digits re-enter with blur whenever the value changes. */
export function Digits({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const first = useRef(true)
  useLayoutEffect(() => {
    const g = ref.current; if (!g) return
    if (first.current) { first.current = false; return }
    g.classList.remove('is-animating'); void g.offsetHeight; g.classList.add('is-animating')
  }, [value])
  const chars = value.split('')
  return (
    <span ref={ref} className={`t-digit-group ${className}`} aria-label={value}>
      {chars.map((c, i) => (
        <span key={i + c} aria-hidden className="t-digit" data-stagger={i === chars.length - 2 ? '1' : i === chars.length - 1 ? '2' : undefined}>{c}</span>
      ))}
    </span>
  )
}

/** Transitions.dev "Tabs sliding": a pill that glides to the active tab. */
export function Tabs({ items, active, onChange, className = '' }: { items: string[]; active: number; onChange: (i: number) => void; className?: string }) {
  const bar = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const place = () => {
      const b = bar.current, p = pill.current; if (!b || !p) return
      const t = b.querySelectorAll<HTMLButtonElement>('.t-tab')[active]; if (!t) return
      p.style.width = t.offsetWidth + 'px'; p.style.transform = `translateX(${t.offsetLeft}px)`
    }
    place(); addEventListener('resize', place); return () => removeEventListener('resize', place)
  }, [active, items.length])
  return (
    <div ref={bar} role="tablist" className={`t-tabs ${className}`}>
      <span ref={pill} className="t-tabs-pill" aria-hidden />
      {items.map((it, i) => (
        <button key={it} role="tab" type="button" aria-selected={i === active} className="t-tab text-[13px] font-medium" onClick={() => { tick('soft'); onChange(i) }}>{it}</button>
      ))}
    </div>
  )
}

/** Transitions.dev "Toggle" with spring overshoot. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  const [init, setInit] = useState(false)
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label}
      onClick={() => { setInit(true); tick(on ? 'down' : 'up'); onChange(!on) }}
      data-on={on} className={`t-toggle ${init ? 'is-init' : ''} relative h-[26px] w-[46px] rounded-full p-[3px] ${on ? 'bg-ink' : 'bg-ink/15'}`}>
      <span className={`t-toggle-thumb block h-5 w-5 rounded-full shadow ${on ? 'bg-lime' : 'bg-white'}`} />
    </button>
  )
}

/** Transitions.dev "Accordion". */
export function Accordion({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="t-acc border-b border-line" data-open={open}>
      <button type="button" aria-expanded={open} onClick={() => { tick('soft'); setOpen(!open) }}
        className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium md:text-xl">
        {q}
        <span className="t-acc-chevron shrink-0">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </button>
      <div className="t-acc-panel"><div className="t-acc-panel-inner"><p className="max-w-2xl pb-6 text-ink-2">{a}</p></div></div>
    </div>
  )
}

/** Transitions.dev "Shimmer text". */
export const Shimmer = ({ text, className = '' }: { text: string; className?: string }) =>
  <span className={`t-shimmer ${className}`} data-text={text}>{text}</span>

/** Fade-up on scroll. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

/** Aceternity-style word-by-word text reveal. */
export function WordsReveal({ text, className = '', accent }: { text: string; className?: string; accent?: string }) {
  return (
    <span className={className}>
      {text.split(' ').map((w, i) => (
        <motion.span key={i} className={`inline-block pr-[0.24em] ${accent && w.includes(accent) ? 'text-volt' : ''}`}
          initial={{ opacity: 0, y: 18, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.7, delay: 0.15 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>{w}</motion.span>
      ))}
    </span>
  )
}

/** Aceternity-style 3D tilt that follows the cursor. */
export function Tilt({ children, className = '', max = 8 }: { children: ReactNode; className?: string; max?: number }) {
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [max, -max]), { stiffness: 140, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-max, max]), { stiffness: 140, damping: 18 })
  return (
    <motion.div className={className} style={{ rotateX: rx, rotateY: ry, transformPerspective: 1400 }}
      onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5) }}
      onPointerLeave={() => { mx.set(0); my.set(0) }}>
      {children}
    </motion.div>
  )
}

/** Card with a cursor-following glow (Aceternity "card spotlight" style). */
export function GlowCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div ref={ref} className={`group relative overflow-hidden rounded-3xl border border-line bg-white ${className}`}
      onPointerMove={e => { const r = ref.current!.getBoundingClientRect(); ref.current!.style.setProperty('--x', `${e.clientX - r.left}px`); ref.current!.style.setProperty('--y', `${e.clientY - r.top}px`) }}>
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--x) var(--y), rgba(198,244,50,.28), transparent 60%)' }} />
      <div className="relative h-full">{children}</div>
    </div>
  )
}

/** Count up when scrolled into view. */
export function useInView<T extends HTMLElement>(margin = '-60px') {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el); return () => io.disconnect()
  }, [margin])
  return [ref, seen] as const
}
