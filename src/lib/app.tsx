import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { blank, keyOf, sane, type State } from './core'
import { demoState } from './demo'
import { dateText, guess, localeOf, makeT, type Lang, type T } from './i18n'

const KEY = 'lock-in'
const DEMO = 'lock-in.demo'
/** The demo lives in its own place, for this tab only: the real contract is never read nor written while it is open. */
const readDemo = (): State | undefined => { try { const x = sessionStorage.getItem(DEMO); return x ? sane(JSON.parse(x)) : undefined } catch { return undefined } }
const fresh = (s: State) => demoState(makeT(s.lang as Lang), s.lang as Lang, s.dark, keyOf(Date.now()), Date.now())
const load = (): State => { try { const x = localStorage.getItem(KEY); if (x) { const s = sane(JSON.parse(x)); if (s) return s; localStorage.setItem(`${KEY}.broken`, x) } } catch { /* no storage */ } return blank() }
/** The language is guessed once, then kept. */
const read = (): State => { const s = load(); return s.lang ? s : { ...s, lang: guess() } }
const first = (): { s: State; demo: boolean } => { const q = new URLSearchParams(location.search).has('demo'), s = read(), d = q ? fresh(s) : readDemo(); if (q) { history.replaceState(null, '', '/'); try { sessionStorage.setItem(DEMO, JSON.stringify(d)) } catch { /* shown all the same */ } } return d ? { s: d, demo: true } : { s, demo: false } }
interface Ctx { s: State; demo: boolean; openDemo: () => void; closeDemo: () => void; set: (f: (s: State) => State) => void; t: T; lang: Lang; today: string; msg: string; toast: (m: string) => void; num: (n: number, d?: number) => string; date: (k: string, o?: Parameters<typeof dateText>[2]) => string; urge: boolean; setUrge: (v: boolean) => void; /** The closing animation: a day, or 'sign'. */ moment: string; setMoment: (k: string) => void }
const C = createContext<Ctx>(null!)
export const useApp = () => useContext(C)
export function AppProvider({ children }: { children: ReactNode }) {
  const [{ s, demo }, setAll] = useState(first), [msg, toast] = useState(''), [today, setToday] = useState(() => keyOf(Date.now())), [urge, setUrge] = useState(false), [moment, setMoment] = useState(''), lang = s.lang as Lang
  // Written at once, and read again when another tab has changed it.
  const set = useCallback((f: (s: State) => State) => setAll(o => { const n = f(o.s); try { if (o.demo) sessionStorage.setItem(DEMO, JSON.stringify(n)); else localStorage.setItem(KEY, JSON.stringify(n)) } catch (e) { console.error(e); toast(makeT(lang)('Sauvegarde impossible : la mémoire du navigateur est pleine.', 'Could not save: the browser storage is full.', 'No se pudo guardar: la memoria del navegador está llena.', 'Pa ka sove: memwa navigatè a plen.')) } return { ...o, s: n } }), [lang])
  const openDemo = useCallback(() => setAll(o => { const d = fresh(o.s); try { sessionStorage.setItem(DEMO, JSON.stringify(d)) } catch (e) { console.error(e) } return { s: d, demo: true } }), []), closeDemo = useCallback(() => setAll(o => { sessionStorage.removeItem(DEMO); return { s: { ...read(), lang: o.s.lang, dark: o.s.dark }, demo: false } }), [])
  useEffect(() => { const h = (e: StorageEvent) => { if (e.key === KEY) setAll(o => o.demo ? o : { s: read(), demo: false }) }; addEventListener('storage', h); return () => removeEventListener('storage', h) }, [])
  useEffect(() => { const f = () => setToday(keyOf(Date.now())), h = setInterval(f, 20000); document.addEventListener('visibilitychange', f); return () => { clearInterval(h); document.removeEventListener('visibilitychange', f) } }, [])
  useEffect(() => { const h = document.documentElement; h.lang = lang; h.dataset.theme = s.dark ? 'dark' : 'light'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', s.dark ? '#11131B' : '#EFF0F5') }, [lang, s.dark])
  useEffect(() => { if (!msg) return; const h = setTimeout(() => toast(''), 4500); return () => clearTimeout(h) }, [msg])
  const v = useMemo<Ctx>(() => ({ s, demo, openDemo, closeDemo, set, t: makeT(lang), lang, today, msg, toast, num: (n, d = 0) => new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: 0, maximumFractionDigits: d }).format(n), date: (k, o) => dateText(k, lang, o), urge, setUrge, moment, setMoment }), [s, demo, openDemo, closeDemo, set, lang, today, msg, urge, moment])
  return <C.Provider value={v}>{children}</C.Provider>
}
