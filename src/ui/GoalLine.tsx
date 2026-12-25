import { useNavigate } from 'react-router-dom'
import { BookOpen, Coins, Dumbbell, Gamepad2, Gift, Monitor, Plane, Swords, Target, type LucideIcon } from 'lucide-react'
import { useApp } from '../lib/app'
import { duelAt, goalAt, mainGoal, monday, type Look } from '../lib/core'
import { amount, duelName } from '../lib/text'
import { Meter } from './kit'

export const LOOK: Record<Look, LucideIcon> = { console: Gamepad2, screen: Monitor, trip: Plane, book: BookOpen, sport: Dumbbell, coins: Coins, gift: Gift }
/** On the home page: what the user works for, and the challenge of the week. */
export function GoalLine() {
  const { s, t, today, num } = useApp(), nav = useNavigate(), g = mainGoal(s), x = g && goalAt(s, g, today), d = duelAt(s, monday(today), today), I = g ? LOOK[g.look] : Target, go = () => { nav('/goals'); scrollTo(0, 0) }
  return <div className="duo"><button type="button" onClick={go}><I size={24} aria-hidden /><span><small>{t('Mon objectif', 'My goal', 'Mi objetivo', 'Objektif mwen')}</small><strong>{g ? g.name : t('Pour quoi fais-tu tout ça ?', 'What are you doing all this for?', '¿Para qué haces todo esto?', 'Poukisa w ap fè tout sa?')}</strong>{g && x ? <><Meter label={g.name} value={x.part} tone={x.ready ? 'gain' : undefined} /><small className="num">{amount(g, x.have, num)} / {amount(g, x.goal, num)}</small></> : <small>{t('Ajouter un objectif', 'Add a goal', 'Añadir un objetivo', 'Ajoute yon objektif')}</small>}</span></button>
    <button type="button" onClick={go}><Swords size={24} aria-hidden /><span><small>{t('Défi de la semaine', 'Challenge of the week', 'Reto de la semana', 'Defi semèn nan')}</small><strong>{d ? duelName(t, s.work.length)[d.id] : t('Aucun défi choisi', 'No challenge picked', 'Ningún reto elegido', 'Pa gen defi chwazi')}</strong>{d ? <><Meter label={duelName(t, s.work.length)[d.id]} value={d.x / d.y} tone={d.lost ? 'loss' : d.won ? 'gain' : undefined} /><small className="num">{num(Math.min(d.x, d.y))} / {num(d.y)}</small></> : <small>{t('En choisir un, +100 points', 'Pick one, +100 points', 'Elegir uno, +100 puntos', 'Chwazi youn, +100 pwen')}</small>}</span></button></div>
}
