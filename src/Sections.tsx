import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useMotionValue, animate } from 'motion/react'
import { Accordion, Digits, GlowCard, Reveal, Shimmer, Tabs, Toggle, useInView } from './ui'
import { compact, forecast, money, smoothPath, tick, type Scenario } from './lib'

const H2 = ({ k, t, s }: { k: string; t: string; s?: string }) => (
  <Reveal className="mx-auto max-w-3xl text-center">
    <p className="font-mono text-xs uppercase tracking-[.2em] text-volt">{k}</p>
    <h2 className="mt-4 text-[40px] font-semibold leading-[1.02] tracking-[-0.035em] md:text-[60px]">{t}</h2>
    {s && <p className="mx-auto mt-5 max-w-xl text-lg text-ink-2">{s}</p>}
  </Reveal>
)

/* ------------------------------ Bento ------------------------------ */

function DragForecast() {
  const track = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const [week, setWeek] = useState(6)
  const [w, setW] = useState(300)
  useEffect(() => {
    const m = () => { const tw = track.current?.offsetWidth ?? 300; setW(tw); x.set(((6 - 1) / 12) * (tw - 44)) }
    m(); addEventListener('resize', m); return () => removeEventListener('resize', m)
  }, [x])
  useMotionValueEvent(x, 'change', v => {
    const tw = track.current?.offsetWidth ?? w
    const wk = Math.min(13, Math.max(1, Math.round((v / Math.max(1, tw - 44)) * 12) + 1))
    if (wk !== week) { setWeek(wk); tick('soft') }
  })
  const runway = (16.4 - (13 - week) * 0.28).toFixed(1)
  const pts = Array.from({ length: 13 }, (_, k) => [(k / 12) * 300, 40 - k * 1.6 + Math.sin(k * 1.1) * 4 + (k >= week - 1 ? (k - week + 1) * 4.5 : 0)] as [number, number])
  return (
    <div className="flex h-full flex-col p-7">
      <p className="text-sm font-medium text-volt">Drag to plan</p>
      <h3 className="mt-2 text-2xl font-semibold tracking-tight">When can we afford two more hires?</h3>
      <p className="mt-2 max-w-md text-ink-2">Drag the start week. The forecast and runway update as you move.</p>
      <svg viewBox="0 0 300 110" className="mt-6 w-full" preserveAspectRatio="none" aria-hidden>
        <path d={smoothPath(pts)} fill="none" stroke="#0d0f0c" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        <line x1={((week - 1) / 12) * 300} x2={((week - 1) / 12) * 300} y1="0" y2="110" stroke="#3b5bfd" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
      </svg>
      <div ref={track} className="relative mt-4 h-11 rounded-full bg-paper">
        <motion.button type="button" drag="x" dragConstraints={track} dragElastic={0.05} dragMomentum={false} style={{ x }}
          aria-label={`Hiring start week ${week}`}
          onKeyDown={e => { if (e.key === 'ArrowRight') x.set(Math.min(w - 44, x.get() + (w - 44) / 12)); if (e.key === 'ArrowLeft') x.set(Math.max(0, x.get() - (w - 44) / 12)) }}
          whileTap={{ scale: 1.08 }} className="absolute top-0 grid h-11 w-11 cursor-grab place-items-center rounded-full bg-ink font-mono text-xs text-lime shadow-lg active:cursor-grabbing">
          W{week}
        </motion.button>
      </div>
      <p className="mt-4 text-sm text-ink-2">Runway after hiring: <span className="font-mono font-medium text-ink"><Digits value={`${runway} mo`} /></span></p>
    </div>
  )
}

function Gauge() {
  const [ref, seen] = useInView<HTMLDivElement>()
  const v = 14.2 / 24
  return (
    <div ref={ref} className="flex h-full flex-col p-7">
      <p className="text-sm font-medium text-volt">Runway</p>
      <h3 className="mt-2 text-2xl font-semibold tracking-tight">Always one number away.</h3>
      <div className="relative mx-auto mt-6 w-full max-w-[240px]">
        <svg viewBox="0 0 200 110" aria-hidden>
          <path d="M15 100 A85 85 0 0 1 185 100" fill="none" stroke="#efeee8" strokeWidth="16" strokeLinecap="round" />
          <motion.path d="M15 100 A85 85 0 0 1 185 100" fill="none" stroke="#c6f432" strokeWidth="16" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: seen ? v : 0 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} />
        </svg>
        <p className="absolute inset-x-0 bottom-0 text-center font-mono text-3xl font-medium">{seen ? <Digits value="14.2" /> : '0.0'}<span className="text-base text-ink-2"> mo</span></p>
      </div>
    </div>
  )
}

const NOTES = ['Invoice #1046 is 3 days late. Reminder sent.', 'Northwind paid $6,200. Forecast updated.', 'Invoice #1047 reminder opened by client.', 'Halden Co. paid $2,940 early.']
function Chaser() {
  const [n, setN] = useState(0)
  useEffect(() => { const id = setInterval(() => setN(v => v + 1), 2600); return () => clearInterval(id) }, [])
  return (
    <div className="flex h-full flex-col p-7">
      <p className="text-sm font-medium text-volt">Collections</p>
      <h3 className="mt-2 text-2xl font-semibold tracking-tight">Invoices that chase themselves.</h3>
      <div className="relative mt-6 h-[132px]">
        <AnimatePresence initial={false}>
          {[0, 1, 2].map(k => {
            const idx = n - k
            return (
              <motion.div key={idx} initial={{ opacity: 0, y: -24, scale: 0.96 }} animate={{ opacity: 1 - k * 0.3, y: k * 40, scale: 1 - k * 0.04 }}
                exit={{ opacity: 0, y: 120 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 top-0 flex items-center gap-3 rounded-2xl border border-line bg-white p-3 text-sm shadow-sm" style={{ zIndex: 3 - k }}>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-lime text-xs font-bold">✓</span>
                <span className="truncate">{NOTES[((idx % NOTES.length) + NOTES.length) % NOTES.length]}</span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}

const RATES = [{ c: 'USD', s: '$', r: 1 }, { c: 'EUR', s: '€', r: 0.92 }, { c: 'GBP', s: '£', r: 0.79 }, { c: 'PKR', s: '₨', r: 280 }]
function Currencies() {
  const [i, setI] = useState(0)
  return (
    <div className="flex h-full flex-col p-7">
      <p className="text-sm font-medium text-volt">Multi-currency</p>
      <h3 className="mt-2 text-2xl font-semibold tracking-tight">Every account, one total.</h3>
      <Tabs className="mt-6 self-start" items={RATES.map(r => r.c)} active={i} onChange={setI} />
      <p className="mt-5 font-mono text-3xl font-medium"><Digits value={money(184_420 * RATES[i].r, RATES[i].s)} /></p>
      <p className="mt-1 text-xs text-ink-2">Sample exchange rates</p>
    </div>
  )
}

function Alerts() {
  const [count, setCount] = useState(2)
  return (
    <div className="flex h-full flex-col p-7">
      <p className="text-sm font-medium text-volt">Alerts</p>
      <h3 className="mt-2 text-2xl font-semibold tracking-tight">Warned weeks early, not days.</h3>
      <button type="button" onClick={() => { tick('up'); setCount(c => c + 1) }}
        className="relative mt-8 grid h-16 w-16 place-items-center self-start rounded-2xl bg-ink text-paper transition-transform active:scale-95" aria-label="Simulate an alert">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
        <motion.span key={count} initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 520, damping: 16 }}
          className="absolute -right-2 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-coral px-1.5 font-mono text-xs font-medium text-white">{count}</motion.span>
      </button>
      <p className="mt-4 text-sm text-ink-2">Tap the bell. “Cash dips under $50k in week 9.”</p>
    </div>
  )
}

export function Bento() {
  return (
    <section id="product" className="mx-auto max-w-[1240px] px-5 py-28 md:py-36">
      <H2 k="What it does" t="Your bank tells you what happened. ARCFLOW tells you what's next." />
      <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-6">
        <Reveal className="md:col-span-4"><GlowCard className="h-full"><DragForecast /></GlowCard></Reveal>
        <Reveal className="md:col-span-2" delay={0.08}><GlowCard className="h-full"><Gauge /></GlowCard></Reveal>
        <Reveal className="md:col-span-2"><GlowCard className="h-full"><Chaser /></GlowCard></Reveal>
        <Reveal className="md:col-span-2" delay={0.08}><GlowCard className="h-full"><Currencies /></GlowCard></Reveal>
        <Reveal className="md:col-span-2" delay={0.16}><GlowCard className="h-full"><Alerts /></GlowCard></Reveal>
      </div>
    </section>
  )
}

/* ------------------------------ Scenario lab ------------------------------ */

const BASE: Scenario = { growth: 4, hires: 0, price: 0, delay: 0 }
const KNOBS: { k: keyof Scenario; label: string; min: number; max: number; step: number; fmt: (v: number) => string }[] = [
  { k: 'growth', label: 'Monthly revenue growth', min: -10, max: 20, step: 1, fmt: v => `${v > 0 ? '+' : ''}${v}%` },
  { k: 'hires', label: 'New hires from week 5', min: 0, max: 6, step: 1, fmt: v => `${v}` },
  { k: 'price', label: 'Price change', min: -20, max: 30, step: 5, fmt: v => `${v > 0 ? '+' : ''}${v}%` },
  { k: 'delay', label: 'Biggest client pays late by', min: 0, max: 60, step: 15, fmt: v => `${v} days` },
]

export function Lab() {
  const [s, setS] = useState<Scenario>({ growth: 6, hires: 2, price: 10, delay: 15 })
  const base = useMemo(() => forecast(BASE), [])
  const f = useMemo(() => forecast(s), [s])
  const W = 720, H = 280
  const all = [...base.weeks, ...f.weeks, base.start]
  const lo = Math.min(...all) - 15_000, hi = Math.max(...all) + 15_000
  const toPts = (arr: number[]) => [[0, H - ((base.start - lo) / (hi - lo)) * H] as [number, number], ...arr.map((v, k) => [((k + 1) / 13) * W, H - ((v - lo) / (hi - lo)) * H] as [number, number])]
  const pb = smoothPath(toPts(base.weeks)), ps = smoothPath(toPts(f.weeks))
  const good = f.end >= base.end
  const reset = () => { tick('down'); setS(BASE) }
  return (
    <section id="lab" className="relative overflow-hidden bg-ink py-28 text-paper md:py-36">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-[.07] invert" />
      <div className="relative mx-auto max-w-[1240px] px-5">
        <Reveal className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[.2em] text-lime">Scenario lab</p>
          <h2 className="mt-4 text-[40px] font-semibold leading-[1.02] tracking-[-0.035em] md:text-[60px]">Try a decision before you make it.</h2>
          <p className="mt-5 max-w-xl text-lg text-paper/65">Move the dials and watch the next 13 weeks redraw. Dashed line is today's plan.</p>
        </Reveal>
        <div className="mt-14 grid gap-6 lg:grid-cols-[380px_1fr]">
          <Reveal className="space-y-7 rounded-3xl bg-paper p-7 text-ink">
            {KNOBS.map(kn => {
              const val = s[kn.k], p = ((val - kn.min) / (kn.max - kn.min)) * 100
              return (
                <label key={kn.k} className="block">
                  <span className="flex items-baseline justify-between text-sm font-medium">
                    {kn.label}<span className="font-mono text-base"><Digits value={kn.fmt(val)} /></span>
                  </span>
                  <input type="range" className="knob mt-3" min={kn.min} max={kn.max} step={kn.step} value={val} style={{ ['--p' as string]: `${p}%` }}
                    onChange={e => { tick('click'); setS({ ...s, [kn.k]: Number(e.target.value) }) }} aria-label={kn.label} />
                </label>
              )
            })}
            <button type="button" onClick={reset} className="text-sm font-medium text-volt underline-offset-4 hover:underline">Reset to today's plan</button>
          </Reveal>
          <Reveal delay={0.1} className="rounded-3xl border border-paper/10 bg-paper/[.04] p-6 md:p-8">
            <div className="grid grid-cols-3 gap-4">
              {[['Cash in 13 weeks', compact(f.end)], ['Lowest point', compact(f.low)], ['Runway', f.runway === Infinity ? 'Growing' : `${f.runway.toFixed(1)} mo`]].map(([l, v]) => (
                <div key={l}>
                  <p className="text-xs text-paper/55 md:text-sm">{l}</p>
                  <p className="mt-1 font-mono text-xl font-medium md:text-4xl"><Digits value={v} /></p>
                </div>
              ))}
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="mt-8 w-full" aria-label="Scenario forecast chart">
              {[0, 1, 2, 3, 4].map(g => <line key={g} x1="0" x2={W} y1={(g * H) / 4} y2={(g * H) / 4} stroke="rgba(245,244,239,.08)" />)}
              <path d={pb} fill="none" stroke="rgba(245,244,239,.45)" strokeWidth="2" strokeDasharray="6 7" />
              <motion.path d={ps} animate={{ d: ps }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} fill="none" stroke={good ? '#c6f432' : '#ff6b4a'} strokeWidth="3.5" strokeLinecap="round" />
            </svg>
            <p className="mt-4 text-sm text-paper/60">
              {good ? 'This plan ends the quarter with more cash than today.' : 'This plan ends the quarter with less cash than today.'} Difference:{' '}
              <span className={`font-mono ${good ? 'text-lime' : 'text-coral'}`}><Digits value={(good ? '+' : '') + money(f.end - base.end)} /></span>
            </p>
            <p className="mt-2 text-xs text-paper/40">Sample business with fictional numbers.</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ How it works ------------------------------ */

const STEPS = [
  { t: 'Connect your accounts', d: 'Link bank accounts, cards, payment processors and your accounting tool in a few clicks. Read-only access.' },
  { t: 'ARCFLOW sorts everything', d: 'Every transaction is categorized and recurring costs are spotted automatically. You fix a few, it learns.' },
  { t: 'See 13 weeks ahead', d: 'A rolling forecast built from real payment patterns, with alerts before cash gets tight.' },
]
function StepVisual({ i }: { i: number }) {
  if (i === 0) return (
    <div className="grid w-full max-w-sm gap-3">
      {['Business checking', 'Savings', 'Company card', 'Payment processor', 'Accounting'].map((a, k) => (
        <motion.div key={a} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.09, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-between rounded-2xl border border-line bg-white p-4 text-sm font-medium">
          {a}<span className="flex items-center gap-1.5 text-xs text-ink-2"><span className="h-2 w-2 rounded-full bg-lime ring-2 ring-ink/70" />Connected</span>
        </motion.div>
      ))}
    </div>
  )
  if (i === 1) return (
    <div className="grid w-full max-w-sm gap-2">
      {[['Uber trip', 'Travel'], ['Notion', 'Software'], ['Invoice #1039', 'Revenue'], ['Electric bill', 'Utilities'], ['Contractor', 'Payroll']].map(([a, c], k) => (
        <motion.div key={a} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: k * 0.12 }} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm">
          {a}
          <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 + k * 0.18, type: 'spring', stiffness: 400, damping: 18 }}
            className="rounded-full bg-ink px-2.5 py-1 text-xs text-lime">{c}</motion.span>
        </motion.div>
      ))}
      <Shimmer text="Learning your categories…" className="mt-2 text-sm" />
    </div>
  )
  const pts = Array.from({ length: 13 }, (_, k) => [k * 25, 120 - k * 5 - Math.sin(k) * 12] as [number, number])
  return (
    <div className="w-full max-w-sm rounded-2xl bg-white p-5">
      <p className="text-xs uppercase tracking-wider text-ink-2">Forecast · next 13 weeks</p>
      <svg viewBox="0 0 300 140" className="mt-3 w-full">
        <motion.path d={smoothPath(pts)} fill="none" stroke="#0d0f0c" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
      </svg>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="mt-3 rounded-xl bg-lime/60 p-3 text-sm">Cash stays above $120k all quarter.</motion.div>
    </div>
  )
}
export function How() {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)) }), { rootMargin: '-45% 0px -45% 0px' })
    refs.current.forEach(r => r && io.observe(r)); return () => io.disconnect()
  }, [])
  return (
    <section id="how" className="mx-auto max-w-[1240px] px-5 py-28 md:py-36">
      <H2 k="How it works" t="Set up in ten minutes. Useful on day one." />
      <div className="mt-16 grid gap-10 md:grid-cols-2">
        <div>
          {STEPS.map((s, i) => (
            <div key={s.t} data-i={i} ref={el => { refs.current[i] = el }} className="flex min-h-[46vh] flex-col justify-center md:min-h-[60vh]">
              <p className={`font-mono text-sm transition-colors ${active === i ? 'text-volt' : 'text-ink-2/50'}`}>Step {i + 1}</p>
              <h3 className={`mt-3 text-3xl font-semibold tracking-tight transition-opacity duration-500 md:text-4xl ${active === i ? 'opacity-100' : 'opacity-30'}`}>{s.t}</h3>
              <p className={`mt-4 max-w-md text-lg text-ink-2 transition-opacity duration-500 ${active === i ? 'opacity-100' : 'opacity-30'}`}>{s.d}</p>
              <div className="mt-8 grid min-h-[300px] place-items-center rounded-3xl bg-[#ecebe4] p-6 md:hidden"><StepVisual i={i} /></div>
            </div>
          ))}
        </div>
        <div className="relative hidden md:block">
          <div className="sticky top-[18vh] grid h-[64vh] place-items-center overflow-hidden rounded-[32px] bg-[#ecebe4] p-8">
            <div className="grid-bg absolute inset-0" />
            <AnimatePresence mode="wait">
              <motion.div key={active} className="relative grid w-full place-items-center" initial={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }} transition={{ duration: 0.45 }}>
                <StepVisual i={active} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ Pricing ------------------------------ */

const PLANS = [
  { n: 'Solo', m: 19, d: 'For freelancers and one-person businesses.', f: ['2 bank connections', '13-week forecast', 'Weekly email summary'] },
  { n: 'Team', m: 49, d: 'For growing teams that plan hires and spend.', f: ['Unlimited connections', 'Scenario lab', 'Invoice chasing', 'Slack and email alerts'], hot: true },
  { n: 'Scale', m: 129, d: 'For multi-entity businesses and their accountants.', f: ['Multi-entity and currencies', 'Board-ready reports', 'Accountant access', 'Priority support'] },
]
export function Pricing() {
  const [yearly, setYearly] = useState(true)
  return (
    <section id="pricing" className="mx-auto max-w-[1240px] px-5 py-28 md:py-36">
      <H2 k="Pricing" t="Costs less than one late payment." />
      <Reveal className="mt-10 flex items-center justify-center gap-3 text-sm font-medium">
        <span className={yearly ? 'text-ink-2' : ''}>Monthly</span>
        <Toggle on={yearly} onChange={setYearly} label="Bill yearly" />
        <span className={yearly ? '' : 'text-ink-2'}>Yearly <span className="ml-1 rounded-full bg-lime px-2 py-0.5 text-xs">−20%</span></span>
      </Reveal>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {PLANS.map((p, i) => (
          <Reveal key={p.n} delay={i * 0.08}>
            <div className={`relative flex h-full flex-col rounded-3xl p-8 ${p.hot ? 'moving-border bg-ink text-paper' : 'border border-line bg-white'}`}>
              {p.hot && <span className="absolute right-6 top-6 rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink">Most picked</span>}
              <p className="text-lg font-semibold">{p.n}</p>
              <p className={`mt-1 text-sm ${p.hot ? 'text-paper/60' : 'text-ink-2'}`}>{p.d}</p>
              <p className="mt-8 flex items-baseline gap-1">
                <span className="font-mono text-5xl font-medium tracking-tight"><Digits value={`$${yearly ? Math.round(p.m * 0.8) : p.m}`} /></span>
                <span className={p.hot ? 'text-paper/60' : 'text-ink-2'}>/month</span>
              </p>
              <ul className="mt-8 space-y-3 text-sm">
                {p.f.map(f => <li key={f} className="flex gap-2"><span className={p.hot ? 'text-lime' : 'text-volt'}>✓</span>{f}</li>)}
              </ul>
              <a href="#start" onClick={() => tick('click')} className={`mt-auto block rounded-full py-3 pt-3 text-center text-sm font-semibold transition-transform hover:-translate-y-0.5 ${p.hot ? 'mt-10 bg-lime text-ink' : 'mt-10 bg-ink text-paper'}`}>Start 14-day trial</a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------ FAQ ------------------------------ */

const QA = [
  ['Is my bank data safe?', 'In this concept, ARCFLOW uses read-only connections: it can see transactions but can never move money.'],
  ['How accurate is the forecast?', 'It learns from your real payment history: when clients actually pay, which costs repeat, and seasonal swings. You can adjust any line by hand.'],
  ['Do I need an accountant to set it up?', 'No. Connect your accounts and the first forecast is ready in about ten minutes. Accountants can be invited later.'],
  ['Can I try it before paying?', 'Every plan starts with a 14-day trial, and you can cancel any time.'],
  ['Which currencies are supported?', 'Accounts in different currencies roll up into one total in the currency you choose.'],
]
export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-[900px] px-5 pb-28 md:pb-36">
      <H2 k="FAQ" t="Questions, answered." />
      <Reveal className="mt-12 border-t border-line">{QA.map(([q, a]) => <Accordion key={q} q={q} a={a} />)}</Reveal>
    </section>
  )
}

/* ------------------------------ CTA ------------------------------ */

export function Cta() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [shake, setShake] = useState(false)
  return (
    <section id="start" className="relative overflow-hidden bg-ink px-5 py-32 text-center text-paper md:py-44">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[2px] w-[min(720px,80vw)] -translate-x-1/2 bg-lime shadow-[0_0_80px_30px_rgba(198,244,50,.45)]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[60%] w-[min(900px,100vw)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(198,244,50,.25),transparent_65%)]" />
      <Reveal className="relative mx-auto max-w-3xl">
        <h2 className="text-[44px] font-semibold leading-[1] tracking-[-0.04em] md:text-[76px]">Stop guessing.<br /><span className="text-lime">Start seeing.</span></h2>
        <p className="mx-auto mt-6 max-w-lg text-lg text-paper/65">Get your first 13-week forecast today.</p>
        {sent ? (
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-10 text-lg">Thanks! This is a demo, so nothing was sent.</motion.p>
        ) : (
          <form className={`mx-auto mt-10 flex max-w-md flex-col gap-3 sm:flex-row ${shake ? 'animate-[shake_.4s]' : ''}`}
            onSubmit={e => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) { tick('down'); setShake(true); setTimeout(() => setShake(false), 450); return } tick('up'); setSent(true) }}>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" aria-label="Work email"
              className="h-12 flex-1 rounded-full border border-paper/15 bg-paper/5 px-5 text-base text-paper outline-none placeholder:text-paper/40 focus:border-lime" />
            <button className="moving-border h-12 rounded-full bg-lime px-6 text-sm font-semibold text-ink">Get started</button>
          </form>
        )}
        <p className="mt-4 text-xs text-paper/40">Demo form. Nothing is sent.</p>
      </Reveal>
      <style>{`@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}`}</style>
    </section>
  )
}

/* ------------------------------ Counter strip ------------------------------ */

export function Strip() {
  const [ref, seen] = useInView<HTMLDivElement>()
  const vals = [['13', 'weeks of forecast'], ['10', 'minutes to set up'], ['24/7', 'cash monitoring'], ['4', 'currencies in the demo']]
  const mv = useMotionValue(0)
  useEffect(() => { if (seen) animate(mv, 1, { duration: 1 }) }, [seen, mv])
  return (
    <div ref={ref} className="border-y border-line bg-white/60">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-y-8 px-5 py-10 md:grid-cols-4">
        {vals.map(([v, l]) => (
          <div key={l} className="text-center md:text-left">
            <p className="font-mono text-3xl font-medium md:text-4xl">{seen ? <Digits value={v} /> : <span className="opacity-0">{v}</span>}</p>
            <p className="mt-1 text-sm text-ink-2">{l}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
