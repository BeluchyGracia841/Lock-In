import { useEffect, useRef, useState } from 'react'
import { Maximize2, Play, Square } from 'lucide-react'
import { useApp } from '../lib/app'
import { dayOf, due, KINDS, stopTimer, type Kind } from '../lib/core'
import { kindName } from '../lib/text'
import { Btn, Card } from './kit'
import { Scene } from './Scene'
import { RoutineList } from './Routines'

const mmss = (ms: number) => { const n = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}` }
const useNow = (on: boolean) => { const [n, set] = useState(Date.now); useEffect(() => { if (!on) return; set(Date.now()); const h = setInterval(() => set(Date.now()), 500); return () => clearInterval(h) }, [on]); return n }
function Full({ onClose }: { onClose: () => void }) {
  const { s, set, t, today } = useApp(), ref = useRef<HTMLDialogElement>(null), now = useNow(true), T = s.timer
  useEffect(() => { const d = ref.current!; d.showModal(); let lock: WakeLockSentinel | undefined, gone = false; navigator.wakeLock?.request('screen').then(l => { if (gone) void l.release(); else lock = l }).catch(() => { /* the screen may turn off */ }); return () => { gone = true; void lock?.release(); d.close() } }, [])
  useEffect(() => { if (!T) onClose() }, [T, onClose])
  if (!T) return <dialog ref={ref} />
  const during = T.kind === 'session' ? due(s, today).filter(r => r.part === 'during') : [], left = T.start + T.minutes * 6e4 - now, goal = dayOf(s, today).am?.goal
  return <dialog ref={ref} className="full" aria-label={t('Mode concentration', 'Focus mode', 'Modo concentración', 'Mòd konsantrasyon')} onCancel={e => { e.preventDefault(); onClose() }}><p className="muted">{kindName(t)[T.kind]}</p><div className="dial"><Scene name="dial" data={{ start: T.start, end: T.start + T.minutes * 6e4 }} /><strong className="huge">{mmss(left)}</strong></div>{s.flat && <div className="line"><i style={{ width: `${Math.min(100, 100 - left / T.minutes / 600)}%` }} /></div>}{goal && <h2>{goal}</h2>}<ul>{s.rules.slice(0, 5).map(r => <li key={r}>{r}</li>)}</ul>{during.length > 0 && <div className="during"><RoutineList k={today} list={during} /></div>}<div className="row"><Btn onClick={onClose}>{t('Quitter le plein écran', 'Leave full screen', 'Salir de pantalla completa', 'Kite plen ekran')}</Btn><Btn icon={Square} onClick={() => set(o => stopTimer(o, Date.now()))}>{t('Arrêter le bloc', 'Stop the block', 'Parar el bloque', 'Kanpe blòk la')}</Btn></div></dialog>
}
export function TimerCard() {
  const { s, set, t } = useApp(), [kind, setKind] = useState<Kind>('analysis'), [min, setMin] = useState(50), [full, setFull] = useState(false), T = s.timer, now = useNow(!!T), K = kindName(t)
  return <Card title={t('Bloc de concentration', 'Focus block', 'Bloque de concentración', 'Blòk konsantrasyon')} className="timer">
    {T ? <div className="stack"><p className="muted">{K[T.kind]}</p><strong className="clock num" role="timer">{mmss(T.start + T.minutes * 6e4 - now)}</strong><div className="row"><Btn kind="primary" icon={Maximize2} onClick={() => setFull(true)}>{t('Plein écran', 'Full screen', 'Pantalla completa', 'Plen ekran')}</Btn><Btn icon={Square} onClick={() => set(o => stopTimer(o, Date.now()))}>{t('Arrêter', 'Stop', 'Parar', 'Kanpe')}</Btn></div></div>
      : <div className="stack"><div className="chips">{KINDS.filter(k => k !== 'lost').map(k => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{K[k]}</button>)}</div><div className="row between"><div className="tabs" role="group" aria-label={t('Durée', 'Length', 'Duración', 'Dire')}>{[25, 50, 90, 120].map(m => <button key={m} type="button" aria-pressed={m === min} onClick={() => setMin(m)}>{m} min</button>)}</div><Btn kind="primary" icon={Play} onClick={() => set(o => ({ ...o, timer: { kind, start: Date.now(), minutes: min } }))}>{t('Lancer', 'Start', 'Iniciar', 'Lanse')}</Btn></div></div>}
    {full && <Full onClose={() => setFull(false)} />}</Card>
}
