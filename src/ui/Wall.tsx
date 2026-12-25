import { useApp } from '../lib/app'
import { useMemo, useState } from 'react'
import { dayOf, monthOf, monthPassed, period, range, score, status, type State, type Status } from '../lib/core'
import { Scene } from './Scene'
import type { CityData, VaultData } from './scenes'
export const statusName = (t: ReturnType<typeof useApp>['t']): Record<Status, string> => ({ done: t('Validé', 'Validated', 'Validado', 'Valide'), weak: t('Fermé, non validé', 'Closed, not validated', 'Cerrado, no validado', 'Fèmen, pa valide'), missed: t('Manqué', 'Missed', 'Perdido', 'Manke'), joker: 'Joker', rest: t('Repos', 'Rest', 'Descanso', 'Repo'), open: t('En cours', 'In progress', 'En curso', 'Ap fèt'), future: t('À venir', 'To come', 'Por venir', 'Ap vini'), out: '' })
/** One box per day of the programme, month by month. */
export function Wall({ onPick }: { onPick: (k: string) => void }) {
  const { s, t, today, date } = useApp(), N = statusName(t)
  return <div className="wall">{Array.from({ length: s.months }, (_, i) => { const [a, b] = period(s, i); return <div key={a} className="wall-row"><span>{t('Mois', 'Month', 'Mes', 'Mwa')} {i + 1}</span><div>{range(a, b).map(k => { const st = status(s, k, today), txt = `${date(k, { week: true })} : ${N[st]}${dayOf(s, k).pm ? `, ${score(s, k).total}/100` : ''}`; return <button key={k} type="button" className={`cell ${st}${k === today ? ' now' : ''}`} title={txt} aria-label={txt} disabled={k > today} onClick={() => onPick(k)}>{Number(k.slice(8))}</button> })}</div></div> })}</div>
}

/** How far each month has gone, and how it ended. */
export const vaultOf = (s: State, today: string): VaultData => ({ shut: !!s.days[today]?.pm, months: Array.from({ length: s.months }, (_, i) => { const [a, b] = period(s, i), all = range(a, b).length, gone = today < a ? 0 : today > b ? all : range(a, today).length, p = monthPassed(s, i, today); return { fill: gone / all, tone: p === undefined || i === monthOf(s, today) ? 'accent' : p ? 'gain' : 'warn' } }) })
/** The same days as the wall, as towers. The wall below stays the way in for the keyboard. */
export function City({ onPick }: { onPick: (k: string) => void }) {
  const { s, t, today, date } = useApp(), N = statusName(t), [on, setOn] = useState<number>(), { keys, data } = useMemo(() => {
    const keys: string[] = [], bars: CityData['bars'] = [], T = { done: 'gain', weak: 'warn', missed: 'loss', joker: 'blue', open: 'accent', rest: 'piece', future: 'piece', out: 'piece' } as const
    for (let i = 0; i < s.months; i++) range(...period(s, i)).forEach((k, col) => { const st = status(s, k, today); keys.push(k); bars.push({ row: i, col, tone: T[st], h: st === 'done' || st === 'weak' || st === 'open' ? Math.max(.1, score(s, k).total / 100) : st === 'joker' ? .3 : st === 'missed' ? .1 : .04 }) })
    return { keys, data: { bars, now: keys.indexOf(today) } }
  }, [s, today]), k = on === undefined ? undefined : keys[on]
  if (s.flat) return null
  return <section className="card city"><Scene name="city" data={data} label={t('Tes journées en 3D : plus la tour est haute, meilleur est le score', 'Your days in 3D: the taller the tower, the better the score', 'Tus días en 3D: cuanto más alta la torre, mejor la puntuación', 'Jounen ou yo an 3D: plis tou a wo, plis nòt la bon')} onHit={(i, click) => { if (click) { if (i !== undefined && keys[i] <= today) onPick(keys[i]) } else setOn(i) }} /><p className="muted small">{k ? <><strong>{date(k, { week: true })}</strong> : {N[status(s, k, today)]}{dayOf(s, k).pm ? `, ${score(s, k).total}/100` : ''}</> : t('Une tour par jour, plus haute quand le score monte. Fais tourner, clique pour ouvrir un jour.', 'One tower a day, taller as the score rises. Spin it, click to open a day.', 'Una torre por día, más alta cuando sube la puntuación. Gírala, haz clic para abrir un día.', 'Yon tou pa jou, pi wo lè nòt la monte. Fè l vire, klike pou louvri yon jou.')}</p></section>
}
