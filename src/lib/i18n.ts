import { dow } from './core'
export type Lang = 'fr' | 'en' | 'ht' | 'es'
export const LANGS: [Lang, string][] = [['fr', 'Français'], ['en', 'English'], ['ht', 'Kreyòl'], ['es', 'Español']]
/** Every text is written in the four languages where it is used, so none can be forgotten. */
export type T = (fr: string, en: string, es: string, ht: string) => string
export const makeT = (l: Lang): T => (fr, en, es, ht) => l === 'fr' ? fr : l === 'en' ? en : l === 'es' ? es : ht
/** Browsers do not format Creole: French figures are the usual ones in Haiti. */
export const localeOf = (l: Lang) => l === 'ht' ? 'fr' : l
export const guess = (): Lang => { for (const x of navigator.languages ?? []) { const l = x.slice(0, 2); if (l === 'fr' || l === 'en' || l === 'es' || l === 'ht') return l } return 'fr' }
const HD = ['dimanch', 'lendi', 'madi', 'mèkredi', 'jedi', 'vandredi', 'samdi'], HM = ['janvye', 'fevriye', 'mas', 'avril', 'me', 'jen', 'jiyè', 'out', 'septanm', 'oktòb', 'novanm', 'desanm']
export function dateText(key: string, l: Lang, o: { week?: boolean; year?: boolean; short?: boolean } = {}) {
  const [y, m, d] = key.split('-').map(Number)
  if (l === 'ht') return `${o.week ? HD[dow(key)] + ' ' : ''}${d} ${o.short ? HM[m - 1].slice(0, 3) : HM[m - 1]}${o.year ? ' ' + y : ''}`
  const s = new Intl.DateTimeFormat(l, { weekday: o.week ? 'long' : undefined, day: 'numeric', month: o.short ? 'short' : 'long', year: o.year ? 'numeric' : undefined, timeZone: 'UTC' }).format(Date.UTC(y, m - 1, d, 12)); return l === 'fr' && d === 1 ? s.replace(/\b1 /, '1er ') : s
}
export function weekday(i: number, l: Lang, short = false) { const s = l === 'ht' ? HD[i] : new Intl.DateTimeFormat(l, { weekday: 'long', timeZone: 'UTC' }).format(Date.UTC(2026, 1, 1 + i, 12)); return short ? s.slice(0, 3) : s }
