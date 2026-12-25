import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import { useApp } from '../lib/app'
import { analyse, supervise, type Tip } from '../lib/coach'
import { add, dow, monday, stats } from '../lib/core'
import { Btn, Card, Page } from '../ui/kit'
import { Scene } from '../ui/Scene'
import { WeekCard } from '../ui/Week'

const Tips = ({ list }: { list: Tip[] }) => <ul className="tips">{list.map(x => <li key={x.id} className={x.tone}>{x.tone === 'good' ? <CheckCircle2 size={18} aria-hidden /> : x.tone === 'bad' ? <XCircle size={18} aria-hidden /> : <AlertTriangle size={18} aria-hidden />}<div><p>{x.text}</p>{x.act && <p className="muted">{x.act}</p>}</div></li>)}</ul>
export default function Coach() {
  const { s, t, lang, num, today, setUrge } = useApp(), say = { t, lang, num }, now = supervise(s, today, Date.now(), say), x = stats(s, add(today, -27), today, today), a = analyse(s, x, say), mon = [0, 5, 6].includes(dow(today)) ? monday(today) : add(monday(today), -7)
  return <Page scene={<Scene name="compass" data={null} />} title={t('Coach', 'Coach', 'Coach', 'Coach')} lead={t('Il lit tes journées et te dit la vérité. Il suit des règles fixes, sans intelligence artificielle, et rien ne quitte ton appareil.', 'It reads your days and tells you the truth. It follows fixed rules, no artificial intelligence, and nothing leaves your device.', 'Lee tus días y te dice la verdad. Sigue reglas fijas, sin inteligencia artificial, y nada sale de tu dispositivo.', 'Li li jounen ou yo epi li di w laverite. Li swiv règ fiks, san entèlijans atifisyèl, epi anyen pa kite aparèy ou.')} actions={<Btn kind="primary" onClick={() => setUrge(true)}>{t('J’ai envie de craquer', 'I feel like giving in', 'Tengo ganas de ceder', 'Mwen anvi lage')}</Btn>}>
    <Card title={t('Maintenant', 'Right now', 'Ahora', 'Kounye a')}>{now.length ? <Tips list={now} /> : <p>{t('Rien à signaler. Continue.', 'Nothing to report. Carry on.', 'Nada que señalar. Sigue.', 'Pa gen anyen pou di. Kontinye.')}</p>}</Card>
    <div className="cols"><div className="stack"><Card title={t('À corriger, sur 4 semaines', 'To fix, over 4 weeks', 'Por corregir, en 4 semanas', 'Pou korije, sou 4 semèn')}>{a.fix.length ? <Tips list={a.fix.slice(0, 5)} /> : <p className="muted">{x.closed < 3 ? t('Ferme au moins 3 journées : je ne juge pas sur du vide.', 'Close at least 3 days: I do not judge on nothing.', 'Cierra al menos 3 días: no juzgo sin datos.', 'Fèmen omwen 3 jounen: mwen pa jije sou anyen.') : t('Rien de grave. Garde ce rythme.', 'Nothing serious. Keep this pace.', 'Nada grave. Mantén este ritmo.', 'Pa gen anyen grav. Kenbe ritm sa a.')}</p>}</Card>{a.good.length > 0 && <Card title={t('Ce qui marche', 'What works', 'Lo que funciona', 'Sa k ap mache')}><Tips list={a.good} /></Card>}</div><WeekCard key={mon} mon={mon} /></div></Page>
}
