import { useState } from 'react'
import { Check as Tick, Plus } from 'lucide-react'
import { useApp } from '../lib/app'
import { dayOf, dow, due, isWork, newId, PARTS, patch, type Part, type Routine } from '../lib/core'
import { partIdeas, partName } from '../lib/text'
import { Btn, Card } from './kit'

export function RoutineList({ k, list }: { k: string; list: Routine[] }) {
  const { s, set } = useApp(), done = dayOf(s, k).done, flip = (id: string) => set(o => { const x = dayOf(o, k).done; return patch(o, k, { done: x.includes(id) ? x.filter(z => z !== id) : [...x, id] }) })
  return <>{list.map(r => <button key={r.id} type="button" className="routine" role="checkbox" aria-checked={done.includes(r.id)} onClick={() => flip(r.id)}><i>{done.includes(r.id) && <Tick size={14} strokeWidth={3} aria-hidden />}</i>{r.name}</button>)}</>
}
/** The five moments of the day. A routine can be added on the spot, today only: yesterday keeps the list it had. */
export function RoutineCard({ k }: { k: string }) {
  const { s, set, t, today } = useApp(), [open, setOpen] = useState<Part>(), [name, setName] = useState(''), P = partName(t), I = partIdeas(t), list = due(s, k), live = s.routines.filter(r => !r.until), can = k === today
  const add = (part: Part, n: string) => { if (n.trim()) set(o => ({ ...o, routines: [...o.routines, { id: newId(), name: n.trim(), part, days: o.work.includes(dow(today)) ? o.work : [0, 1, 2, 3, 4, 5, 6], since: today }] })); setName('') }
  return <Card title={t('Mes routines', 'My routines', 'Mis rutinas', 'Woutin mwen yo')} action={list.length > 0 && <span className="muted num">{list.filter(r => dayOf(s, k).done.includes(r.id)).length}/{list.length}</span>}><div className="routines">{PARTS.map(p => {
    const l = list.filter(r => r.part === p), none = !live.some(r => r.part === p), hint = can && none && !!I[p] && isWork(s, k), ideas = (I[p] ?? []).filter(x => !live.some(r => r.name === x))
    if (!l.length && !can) return null
    return <div key={p}><div className="row between"><h3>{P[p]}</h3>{can && <Btn kind="quiet" icon={Plus} aria-expanded={open === p} aria-label={`${t('Ajouter une routine', 'Add a routine', 'Añadir una rutina', 'Ajoute yon woutin')} : ${P[p]}`} onClick={() => { setOpen(open === p ? undefined : p); setName('') }} />}</div><RoutineList k={k} list={l} />
      {open === p && <form className="row add" onSubmit={e => { e.preventDefault(); add(p, name) }}><input autoFocus maxLength={80} value={name} aria-label={t('Nom de la routine', 'Routine name', 'Nombre de la rutina', 'Non woutin nan')} placeholder={t('Ma routine', 'My routine', 'Mi rutina', 'Woutin mwen')} onChange={e => setName(e.target.value)} /><Btn type="submit" disabled={!name.trim()}>{t('Ajouter', 'Add', 'Añadir', 'Ajoute')}</Btn></form>}
      {(hint || open === p) && ideas.length > 0 && <div className="chips soft" role="group" aria-label={`${t('Idées', 'Ideas', 'Ideas', 'Lide')} : ${P[p]}`}>{ideas.map(x => <button key={x} type="button" onClick={() => add(p, x)}>+ {x}</button>)}</div>}</div> })}</div></Card>
}
