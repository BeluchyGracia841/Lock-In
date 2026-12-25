import { useEffect, useRef, useState } from 'react'
import { useApp } from '../lib/app'
import type { Data, Name } from './scenes'
import type { Hit, Stage } from './stage'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** A 3D object. Decoration unless `label` is given: everything it shows is also written on the page. */
export function Scene<K extends Name>({ name, data, className = '', label, onHit }: { name: K; data: Data[K]; className?: string; label?: string; onHit?: Hit }) {
  const { s } = useApp(), box = useRef<HTMLDivElement>(null), stage = useRef<Stage>(undefined), hit = useRef(onHit), shown = useRef(''), [up, setUp] = useState(0), key = JSON.stringify(data), latest = useRef(data); hit.current = onHit; latest.current = data
  useEffect(() => {
    if (s.flat) return
    let gone = false
    void import('./stage').then(async ({ Stage }) => { await document.fonts.ready; if (gone) return; const x = Stage.take(); stage.current = x; x.still = calm(); x.onHit = (i, c) => hit.current?.(i, c); x.enter(box.current!); shown.current = ''; setUp(n => n + 1) }).catch(() => { /* no WebGL: the page works without it */ })
    return () => { gone = true; stage.current?.leave(); stage.current = undefined }
  }, [s.flat])
  useEffect(() => { if (!stage.current) return; stage.current.show(name, latest.current, shown.current !== name); shown.current = name }, [name, key, s.dark, up])
  return s.flat ? null : <div ref={box} className={`scene ${className}`} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} />
}
