import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Digits, Shimmer, Tabs } from './ui'
import { forecast, money, smoothPath } from './lib'

const FEED = [
  { who: 'Invoice #1042 paid', cat: 'Revenue', amt: 4_800 },
  { who: 'AWS', cat: 'Infrastructure', amt: -1_240 },
  { who: 'Payroll run', cat: 'Payroll', amt: -18_600 },
  { who: 'Invoice #1043 paid', cat: 'Revenue', amt: 12_350 },
  { who: 'Figma', cat: 'Software', amt: -180 },
  { who: 'Office rent', cat: 'Rent', amt: -3_900 },
  { who: 'Invoice #1044 paid', cat: 'Revenue', amt: 7_420 },
  { who: 'Google Ads', cat: 'Marketing', amt: -2_150 },
]

/** The live product mock in the hero. All figures are sample data. */
export function Dashboard() {
  const [tab, setTab] = useState(0)
  const [i, setI] = useState(3)
  const [cash, setCash] = useState(184_420)
  const [sorting, setSorting] = useState(false)

  useEffect(() => {
    const id = setInterval(() => {
      setSorting(true)
      setTimeout(() => {
        setI(v => v + 1)
        setSorting(false)
      }, 900)
    }, 3200)
    return () => clearInterval(id)
  }, [])
  useEffect(() => { if (i > 3) setCash(c => c + FEED[i % FEED.length].amt) }, [i])

  const items = Array.from({ length: 4 }, (_, k) => ({ ...FEED[(i - k + FEED.length * 10) % FEED.length], key: i - k }))
  const series = useMemo(() => forecast({ growth: tab === 0 ? 6 : tab === 1 ? 12 : 0, hires: tab === 2 ? 3 : 1, price: 0, delay: 0 }).weeks, [tab])
  const W = 520, H = 150
  const lo = 120_000, hi = 260_000
  const pts = series.map((v, k) => [(k / 12) * W, H - ((v - lo) / (hi - lo)) * H] as [number, number])
  const line = smoothPath(pts)
  const area = `${line} L${W},${H} L0,${H} Z`

  return (
    <div className="relative rounded-[28px] border border-ink/10 bg-white/90 p-3 shadow-[0_40px_120px_-40px_rgba(13,15,12,.45)] backdrop-blur">
      <div className="rounded-[20px] border border-line bg-paper/60 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-ink-2">Cash on hand · all accounts</p>
            <p className="mt-1 font-mono text-4xl font-medium tracking-tight md:text-5xl"><Digits value={money(cash)} /></p>
            <p className="mt-1 text-sm text-ink-2"><span className="rounded-full bg-lime px-2 py-0.5 font-medium text-ink">Runway 14.2 months</span></p>
          </div>
          <Tabs items={['Base', 'Growth', 'Hiring']} active={tab} onChange={setTab} />
        </div>

        <svg viewBox={`0 0 ${W} ${H + 24}`} className="mt-5 w-full" aria-label="13-week cash forecast chart">
          <defs>
            <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#c6f432" stopOpacity=".55" />
              <stop offset="1" stopColor="#c6f432" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map(g => <line key={g} x1="0" x2={W} y1={(g * H) / 3} y2={(g * H) / 3} stroke="#e2e0d8" strokeDasharray="3 5" />)}
          <motion.path d={area} fill="url(#fill)" animate={{ d: area }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
          <motion.path d={line} fill="none" stroke="#0d0f0c" strokeWidth="2.5" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1, d: line }} transition={{ pathLength: { duration: 1.6, delay: 0.6 }, d: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }} />
          <motion.circle r="5" fill="#3b5bfd" stroke="#fff" strokeWidth="2" animate={{ cx: pts[12][0] - 4, cy: pts[12][1] }} transition={{ duration: 0.8 }} />
          {['W1', 'W4', 'W8', 'W13'].map((l, k) => <text key={l} x={[4, 160, 330, W - 28][k]} y={H + 18} fontSize="11" fill="#8a8d84" fontFamily="Geist Mono">{l}</text>)}
        </svg>

        <div className="mt-4 rounded-2xl border border-line bg-white p-3">
          <div className="mb-2 flex items-center justify-between px-1 text-xs text-ink-2">
            <span className="font-medium uppercase tracking-wider">Live transactions</span>
            {sorting ? <Shimmer text="Categorizing new transaction…" className="text-xs" /> : <span>Auto-categorized</span>}
          </div>
          <ul className="relative space-y-1">
            <AnimatePresence initial={false}>
              {items.map(t => (
                <motion.li key={t.key} layout initial={{ opacity: 0, y: -14, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center justify-between rounded-xl px-2 py-2 text-sm odd:bg-paper/70">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${t.amt > 0 ? 'bg-lime ring-2 ring-ink/80' : 'bg-ink/30'}`} />
                    <span className="truncate font-medium">{t.who}</span>
                    <span className="hidden rounded-full border border-line px-2 py-0.5 text-[11px] text-ink-2 sm:inline">{t.cat}</span>
                  </span>
                  <span className={`font-mono ${t.amt > 0 ? 'text-ink' : 'text-ink-2'}`}>{t.amt > 0 ? '+' : ''}{money(t.amt)}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </div>
  )
}
