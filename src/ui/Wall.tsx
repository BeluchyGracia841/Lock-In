import { useApp } from '../lib/app'
import { dayOf, period, range, score, status, type Status } from '../lib/core'
export const statusName = (t: ReturnType<typeof useApp>['t']): Record<Status, string> => ({ done: t('Validé', 'Validated', 'Validado', 'Valide'), weak: t('Fermé, non validé', 'Closed, not validated', 'Cerrado, no validado', 'Fèmen, pa valide'), missed: t('Manqué', 'Missed', 'Perdido', 'Manke'), joker: 'Joker', rest: t('Repos', 'Rest', 'Descanso', 'Repo'), open: t('En cours', 'In progress', 'En curso', 'Ap fèt'), future: t('À venir', 'To come', 'Por venir', 'Ap vini'), out: '' })
/** One box per day of the programme, month by month. */
export function Wall({ onPick }: { onPick: (k: string) => void }) {
  const { s, t, today, date } = useApp(), N = statusName(t)
  return <div className="wall">{Array.from({ length: s.months }, (_, i) => { const [a, b] = period(s, i); return <div key={a} className="wall-row"><span>{t('Mois', 'Month', 'Mes', 'Mwa')} {i + 1}</span><div>{range(a, b).map(k => { const st = status(s, k, today), txt = `${date(k, { week: true })} : ${N[st]}${dayOf(s, k).pm ? `, ${score(s, k).total}/100` : ''}`; return <button key={k} type="button" className={`cell ${st}${k === today ? ' now' : ''}`} title={txt} aria-label={txt} disabled={k > today} onClick={() => onPick(k)}>{Number(k.slice(8))}</button> })}</div></div> })}</div>
}
