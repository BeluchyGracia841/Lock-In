import { useEffect, useRef, useState } from 'react'
import { useApp } from '../lib/app'
import { score, status } from '../lib/core'
import { Btn } from './kit'
import { calm, Scene } from './Scene'

const FULL = { months: Array.from({ length: 6 }, () => ({ fill: 1, tone: 'accent' as const })), slam: true }
/** The vault slams shut when the contract is signed or a day is closed. It leaves by itself. */
export function Moment({ k }: { k: string }) {
  const { s, t, today, setMoment } = useApp(), ref = useRef<HTMLDialogElement>(null), sign = k === 'sign', goal = k.startsWith('goal:') ? s.goals.find(g => g.id === k.slice(5)) : undefined, to = sign || goal ? 0 : score(s, k).total, [n, setN] = useState(0), done = !sign && !goal && (status(s, k, today) === 'done' || to >= 70)
  useEffect(() => { const d = ref.current!; d.showModal(); const h = setTimeout(() => setMoment(''), 4600); return () => { clearTimeout(h); d.close() } }, [setMoment])
  useEffect(() => { let f = 0; const t0 = performance.now() + 1050, go = (now: number) => { const x = Math.max(0, Math.min(1, (now - t0) / 900)); setN(Math.round(to * (1 - (1 - x) ** 3))); if (x < 1) f = requestAnimationFrame(go) }; f = requestAnimationFrame(go); return () => cancelAnimationFrame(f) }, [to])
  const out = () => setMoment('')
  return <dialog ref={ref} className="moment" aria-labelledby="moment" onCancel={e => { e.preventDefault(); out() }} onClick={out}>{goal ? <Scene name="prize" data={{ look: goal.look, part: 1, win: true }} /> : <Scene name="vault" data={FULL} />}<h2 id="moment">{goal ? t('Objectif atteint', 'Goal reached', 'Objetivo cumplido', 'Objektif reyisi') : sign ? t('Contrat signé', 'Contract signed', 'Contrato firmado', 'Kontra siyen') : done ? t('Journée verrouillée', 'Day locked in', 'Día asegurado', 'Jounen an bare') : t('Journée fermée', 'Day closed', 'Día cerrado', 'Jounen an fèmen')}</h2>{goal ? <p>{goal.name}</p> : sign ? <p>{t('Une seule chose, jusqu’au bout.', 'One thing, all the way.', 'Una sola cosa, hasta el final.', 'Yon sèl bagay, jiska lafen.')}</p> : <strong className={`big num ${done ? 'gain' : ''}`} aria-label={`${to}/100`}>{n}<small>/100</small></strong>}<Btn autoFocus onClick={out}>{t('Continuer', 'Continue', 'Continuar', 'Kontinye')}</Btn></dialog>
}
export const canMoment = (flat?: boolean) => !flat && !calm()
