import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Dashboard } from './Dashboard'
import { Bento, Cta, Faq, How, Lab, Pricing, Strip } from './Sections'
import { Tabs, Tilt, WordsReveal } from './ui'
import { setSound, tick } from './lib'

const NAV = [['Product', 'product'], ['Lab', 'lab'], ['How', 'how'], ['Pricing', 'pricing'], ['FAQ', 'faq']]

function Nav() {
  const [active, setActive] = useState(0)
  const [sound, setS] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => {
      setScrolled(scrollY > 20)
      const y = scrollY + innerHeight * 0.4
      let a = 0
      NAV.forEach(([, id], i) => { const el = document.getElementById(id); if (el && el.offsetTop <= y) a = i })
      setActive(a)
    }
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? 'py-3' : 'py-5'}`}>
      <div className={`mx-auto flex max-w-[1240px] items-center justify-between gap-4 rounded-full px-4 py-2 transition-all duration-500 md:px-5 ${scrolled ? 'mx-3 border border-line bg-paper/80 shadow-sm backdrop-blur-xl md:mx-auto' : ''}`}>
        <a href="#top" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="8" fill="#0d0f0c" /><path d="M7 22 C12 22 13 10 18 10 S24 16 25 16" fill="none" stroke="#c6f432" strokeWidth="3" strokeLinecap="round" /></svg>
          ARCFLOW
        </a>
        <div className="hidden md:block">
          <Tabs items={NAV.map(n => n[0])} active={active}
            onChange={i => document.getElementById(NAV[i][1])?.scrollIntoView({ behavior: 'smooth' })} />
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-pressed={sound} aria-label={sound ? 'Turn interface sounds off' : 'Turn interface sounds on'}
            onClick={() => { const v = !sound; setSound(v); setS(v); tick('up') }}
            className={`grid h-10 w-10 place-items-center rounded-full border transition-colors ${sound ? 'border-ink bg-ink text-lime' : 'border-line bg-white text-ink-2'}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M11 5 6 9H3v6h3l5 4z" />{sound ? <><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></> : <path d="m16 9 5 6m0-6-5 6" />}
            </svg>
          </button>
          <a href="#start" className="moving-border rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper">Start free</a>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-32 md:pt-40">
      <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="beam" />
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-5 pb-24 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1.5 text-sm text-ink-2 backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-lime ring-2 ring-ink/70" /> Cash-flow forecasting for small businesses
          </motion.p>
          <h1 className="mt-6 text-[52px] font-semibold leading-[.98] tracking-[-0.045em] md:text-[84px]">
            <WordsReveal text="See your cash thirteen weeks ahead." accent="thirteen" />
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.7 }} className="mt-7 max-w-lg text-lg text-ink-2 md:text-xl">
            ARCFLOW connects your accounts, sorts every transaction and shows exactly when money gets tight, before it does.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.7 }} className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#start" onClick={() => tick('click')} className="moving-border rounded-full bg-ink px-7 py-4 font-semibold text-paper transition-transform hover:-translate-y-0.5">Get your forecast</a>
            <a href="#lab" onClick={() => tick('soft')} className="rounded-full border border-ink/15 bg-white px-7 py-4 font-semibold transition-colors hover:border-ink">Try the scenario lab →</a>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 40, rotateX: 12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.4, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
          <Tilt max={5}><Dashboard /></Tilt>
        </motion.div>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Strip />
        <Bento />
        <Lab />
        <How />
        <Pricing />
        <Faq />
        <Cta />
      </main>
      <footer className="bg-ink px-5 pb-10 text-paper/45">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-3 border-t border-paper/10 pt-8 text-xs md:flex-row">
          <span>ARCFLOW · Concept showcase · Brand, product and figures are fictional</span>
          <span>Built with React, Tailwind CSS, Motion and Transitions.dev</span>
        </div>
      </footer>
    </>
  )
}
