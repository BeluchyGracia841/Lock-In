import { lazy, Suspense, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { CalendarDays, FileText, Flame, Gift, HeartHandshake, Play, MessageCircle, Route as Road, Settings as Gear, ShieldCheck, Target } from 'lucide-react'
import '@fontsource-variable/archivo/wdth.css'
import './styles.css'
import { useAlerts } from './lib/alerts'
import { AppProvider, useApp } from './lib/app'
import { LANGS } from './lib/i18n'
import { Contract } from './ui/Contract'
import { Btn } from './ui/kit'
import { Mark } from './ui/Mark'
import { ThemeBtn } from './ui/Theme'
import { canMoment, Moment } from './ui/Moment'
import { Scene } from './ui/Scene'
import { UrgeBox } from './ui/Urge'
import { vaultOf } from './ui/Wall'
import Today from './pages/Today'

const Journey = lazy(() => import('./pages/Journey')), Goals = lazy(() => import('./pages/Goals')), Coach = lazy(() => import('./pages/Coach')), Talk = lazy(() => import('./pages/Talk')), Rewards = lazy(() => import('./pages/Rewards')), Report = lazy(() => import('./pages/Report')), Guard = lazy(() => import('./pages/Guard')), Settings = lazy(() => import('./pages/Settings'))
function Toast({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { const el = ref.current!; if (el.matches(':popover-open')) el.hidePopover(); if (text) el.showPopover() }, [text])
  return <div ref={ref} popover="manual" role="status" className="toast">{text}</div>
}
function Tools() {
  const { s, set, t, lang } = useApp()
  return <div className="tools"><select aria-label={t('Langue', 'Language', 'Idioma', 'Lang')} value={lang} onChange={e => set(o => ({ ...o, lang: e.target.value }))}>{LANGS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select><ThemeBtn dark={s.dark} label={s.dark ? t('Mode clair', 'Light mode', 'Modo claro', 'Mòd klè') : t('Mode sombre', 'Dark mode', 'Modo oscuro', 'Mòd nwa')} onToggle={() => { document.documentElement.dataset.theme = s.dark ? 'light' : 'dark'; set(o => ({ ...o, dark: !o.dark })) }} /></div>
}
function App() {
  const { s, demo, openDemo, closeDemo, t, today, msg, urge, setUrge, moment, setMoment } = useApp(), nav = useNavigate(); useAlerts()
  if (!s.ready) return <><header className="lone"><span className="brand"><Mark /><b>LOCK IN</b></span><Tools /></header><main className="sign"><div><h1>{t('Six mois. Une seule chose.', 'Six months. One thing.', 'Seis meses. Una sola cosa.', 'Sis mwa. Yon sèl bagay.')}</h1><p>{t('Lock In te garde sur ton trading : une priorité par jour, un coach qui te surveille, un rapport chaque mois. Commence par signer ton contrat avec toi-même.', 'Lock In keeps you on your trading: one priority a day, a coach who watches over you, a report every month. Start by signing a contract with yourself.', 'Lock In te mantiene en tu trading: una prioridad al día, un coach que te vigila, un informe cada mes. Empieza firmando un contrato contigo mismo.', 'Lock In kenbe w sou trading ou: yon priyorite pa jou, yon coach k ap siveye w, yon rapò chak mwa. Kòmanse pa siyen yon kontra ak tèt ou.')}</p><Btn icon={Play} onClick={() => { openDemo(); nav('/'); scrollTo(0, 0) }}>{t('Explorer la démo', 'Explore the demo', 'Explorar la demo', 'Eksplore demo a')}</Btn>{s.flat ? <Mark size={210} /> : <Scene name="vault" data={vaultOf(s, today)} />}</div><section className="card"><Contract action={t('Je signe', 'I sign', 'Firmo', 'Mwen siyen')} onDone={() => { scrollTo(0, 0); if (canMoment(s.flat)) setMoment('sign') }} /></section></main><Toast text={msg} /></>
  const L = [['/', t('Aujourd’hui', 'Today', 'Hoy', 'Jodi a'), CalendarDays], ['/journey', t('Parcours', 'Journey', 'Recorrido', 'Wout'), Road], ['/goals', t('Objectifs', 'Goals', 'Objetivos', 'Objektif'), Target], ['/coach', 'Coach', MessageCircle], ['/talk', t('Me confier', 'Open up', 'Desahogarme', 'Louvri kè m'), HeartHandshake], ['/rewards', t('Récompenses', 'Rewards', 'Recompensas', 'Rekonpans'), Gift], ['/report', t('Rapports', 'Reports', 'Informes', 'Rapò'), FileText], ['/guard', t('Garde-fous', 'Guardrails', 'Límites', 'Baryè'), ShieldCheck], ['/settings', t('Réglages', 'Settings', 'Ajustes', 'Paramèt'), Gear]] as const
  return <div className="shell"><aside><NavLink to="/" className="brand"><Mark /><b>LOCK IN</b></NavLink><nav aria-label={t('Principale', 'Main', 'Principal', 'Prensipal')}>{L.map(([to, l, I]) => <NavLink key={to} to={to} end={to === '/'}><I size={19} aria-hidden /><span>{l}</span></NavLink>)}</nav><Btn className="sos" icon={Flame} onClick={() => setUrge(true)}>{t('J’ai envie de craquer', 'I feel like giving in', 'Tengo ganas de ceder', 'Mwen anvi lage')}</Btn><Tools /></aside>
    <main>{demo && <div className="demo" role="note"><span>{t('Démo : Sam et ses journées sont inventés. Touche à tout, rien n’est gardé.', 'Demo: Sam and these days are invented. Touch anything, nothing is kept.', 'Demo: Sam y sus días son inventados. Toca todo, nada se guarda.', 'Demo: Sam ak jounen li yo envante. Manyen tout bagay, anyen pa rete.')}</span><Btn kind="primary" onClick={() => { closeDemo(); nav('/'); scrollTo(0, 0) }}>{t('Quitter la démo', 'Leave the demo', 'Salir de la demo', 'Kite demo a')}</Btn></div>}<Suspense fallback={<div className="page" aria-busy="true" />}><Routes><Route path="/journey" element={<Journey />} /><Route path="/goals" element={<Goals />} /><Route path="/coach" element={<Coach />} /><Route path="/talk" element={<Talk />} /><Route path="/rewards" element={<Rewards />} /><Route path="/report" element={<Report />} /><Route path="/guard" element={<Guard />} /><Route path="/settings" element={<Settings />} /><Route path="*" element={<Today />} /></Routes></Suspense></main>{urge && <UrgeBox />}{moment && <Moment k={moment} />}<Toast text={msg} /></div>
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><AppProvider><App /></AppProvider></BrowserRouter>)

// Cards that lean towards the pointer.
let lean: HTMLElement | null = null
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) addEventListener('pointermove', e => { const el = (e.target as Element).closest?.<HTMLElement>('.tilt') ?? null; if (lean && lean !== el) { lean.style.removeProperty('--rx'); lean.style.removeProperty('--ry') } lean = el; if (!el) return; const b = el.getBoundingClientRect(); el.style.setProperty('--ry', `${((e.clientX - b.left) / b.width - .5) * 9}deg`); el.style.setProperty('--rx', `${(.5 - (e.clientY - b.top) / b.height) * 9}deg`) }, { passive: true })

// A new version can replace a page while the app is open: load it, once a minute at most.
addEventListener('vite:preloadError', () => { const k = 'lock-in.reload', last = Number(sessionStorage.getItem(k) ?? 0); if (navigator.onLine && Date.now() - last > 60000) { sessionStorage.setItem(k, String(Date.now())); location.reload() } })
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js')
