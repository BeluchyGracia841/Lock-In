import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/app'
import { answer } from '../lib/coach'
import { dayOf, patch, URGES, type Urge } from '../lib/core'
import { urgeName } from '../lib/text'
import { Btn, Modal } from './kit'
import { Scene } from './Scene'

/** One minute of breathing between the urge and the act, then an honest answer. */
export function UrgeBox() {
  const { s, set, t, lang, num, today, setUrge, toast } = useApp(), nav = useNavigate(), [u, setU] = useState<Urge>(), [left, setLeft] = useState(60), N = urgeName(t), shut = () => setUrge(false)
  useEffect(() => { if (!u) return; const t0 = Date.now(), h = setInterval(() => setLeft(Math.max(0, 60 - Math.floor((Date.now() - t0) / 1000))), 250); return () => clearInterval(h) }, [u])
  const end = (held: boolean) => { set(o => patch(o, today, { slips: [...dayOf(o, today).slips, { at: Date.now(), urge: u!, held }] })); shut(); toast(held ? t('Tenu. +10 points.', 'Held. +10 points.', 'Resististe. +10 puntos.', 'Ou kenbe. +10 pwen.') : t('C’est noté. Le dire est déjà utile : on repart maintenant.', 'Noted. Saying it already helps: start again now.', 'Anotado. Decirlo ya ayuda: volvemos a empezar.', 'Li note. Di sa deja itil: n ap rekòmanse kounye a.')) }
  return <Modal title={u ? N[u] : t('Qu’est-ce qui te tente ?', 'What is tempting you?', '¿Qué te tienta?', 'Kisa k ap tante w?')} onClose={shut} footer={u && <><Btn onClick={() => end(false)}>{t('J’ai cédé', 'I gave in', 'Cedí', 'Mwen lage')}</Btn><Btn kind="primary" disabled={left > 0} onClick={() => end(true)}>{left > 0 ? t(`Respire encore ${left} s`, `Breathe ${left} s more`, `Respira ${left} s más`, `Respire ${left} s ankò`) : t('J’ai tenu', 'I held', 'Resistí', 'Mwen kenbe')}</Btn></>}>
    {!u ? <div className="urges">{URGES.map(x => <button key={x} type="button" className="pick" onClick={() => setU(x)}>{N[x]}</button>)}</div>
      : <>{s.flat ? <div className="breath" aria-hidden><i /></div> : <Scene name="orb" data={{ mood: 0, breathe: true }} />}<p className="muted center">{t('Inspire quand il grandit, expire quand il rétrécit.', 'Breathe in as it grows, out as it shrinks.', 'Inhala cuando crece, exhala cuando se encoge.', 'Pran souf lè l ap grandi, lage l lè l ap rapetise.')}</p>{answer(s, u, today, { t, lang, num }).map(x => <p key={x}>{x}</p>)}{(u === 'project' || u === 'strategy') && <div><Btn onClick={() => { shut(); nav('/guard') }}>{t('Ouvrir le parking à idées', 'Open the idea parking', 'Abrir el aparcamiento de ideas', 'Louvri kote lide yo sere')}</Btn></div>}</>}
  </Modal>
}
