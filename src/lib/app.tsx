import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { blank, keyOf, sane, type State } from './core'
import { dateText, guess, localeOf, makeT, type Lang, type T } from './i18n'

const KEY = 'lock-in'
const load = (): State => { try { const x = localStorage.getItem(KEY); if (x) { const s = sane(JSON.parse(x)); if (s) return s; localStorage.setItem(`${KEY}.broken`, x) } } catch { /* no storage */ } return blank() }
/** The language is guessed once, then kept. */
const read = (): State => { const s = load(); return s.lang ? s : { ...s, lang: guess() } }
interface Ctx { s: State; set: (f: (s: State) => State) => void; t: T; lang: Lang; today: string; msg: string; toast: (m: string) => void; num: (n: number, d?: number) => string; date: (k: string, o?: Parameters<typeof dateText>[2]) => string; urge: boolean; setUrge: (v: boolean) => void }
const C = createContext<Ctx>(null!)
export const useApp = () => useContext(C)
export function AppProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState(read), [msg, toast] = useState(''), [today, setToday] = useState(() => keyOf(Date.now())), [urge, setUrge] = useState(false), lang = s.lang as Lang
  // Written at once, and read again when another tab has changed it.
  const set = useCallback((f: (s: State) => State) => setS(o => { const n = f(o); try { localStorage.setItem(KEY, JSON.stringify(n)) } catch (e) { console.error(e); toast(makeT(lang)('Sauvegarde impossible : la mémoire du navigateur est pleine.', 'Could not save: the browser storage is full.', 'No se pudo guardar: la memoria del navegador está llena.', 'Pa ka sove: memwa navigatè a plen.')) } return n }), [lang])
  useEffect(() => { const h = (e: StorageEvent) => { if (e.key === KEY) setS(read()) }; addEventListener('storage', h); return () => removeEventListener('storage', h) }, [])
  useEffect(() => { const f = () => setToday(keyOf(Date.now())), h = setInterval(f, 20000); document.addEventListener('visibilitychange', f); return () => { clearInterval(h); document.removeEventListener('visibilitychange', f) } }, [])
  useEffect(() => { const h = document.documentElement; h.lang = lang; h.dataset.theme = s.dark ? 'dark' : 'light'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', s.dark ? '#11131B' : '#EFF0F5') }, [lang, s.dark])
  useEffect(() => { if (!msg) return; const h = setTimeout(() => toast(''), 4500); return () => clearTimeout(h) }, [msg])
  const v = useMemo<Ctx>(() => ({ s, set, t: makeT(lang), lang, today, msg, toast, num: (n, d = 0) => new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: 0, maximumFractionDigits: d }).format(n), date: (k, o) => dateText(k, lang, o), urge, setUrge }), [s, set, lang, today, msg, urge])
  return <C.Provider value={v}>{children}</C.Provider>
}
