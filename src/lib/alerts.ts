import { useEffect, useRef } from 'react'
import { useApp } from './app'
import { calKey, dayOf, monday, stopTimer } from './core'
import { kindName } from './text'

export const canNotify = () => 'Notification' in window ? Notification.permission : 'unsupported'
export async function notify(title: string, body = '', tag = 'lock-in') {
  if (canNotify() !== 'granted') return
  const o = { body, tag, icon: '/icon-192.png' }, reg = await navigator.serviceWorker?.getRegistration()
  try { if (reg) await reg.showNotification(title, o); else new Notification(title, o) } catch (e) { console.error(e) }
}
/** Three short notes, made by the browser itself. */
export function ring() { try { const a = new AudioContext(); [660, 880, 1100].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * .22; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .4); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .45) }); setTimeout(() => void a.close(), 1500) } catch { /* no sound */ } }

/** Runs while the app is open: rings the reminders and ends the timer. */
export function useAlerts() {
  const { s, demo, set, t, today, toast } = useApp(), ref = useRef({ s, demo, t, today }); ref.current = { s, demo, t, today }
  useEffect(() => {
    const h = setInterval(() => {
      const { s, demo, t, today } = ref.current, now = Date.now()
      if (s.timer && now >= s.timer.start + s.timer.minutes * 6e4) { const m = t(`Bloc terminé : ${kindName(t)[s.timer.kind]}, ${s.timer.minutes} min.`, `Block done: ${kindName(t)[s.timer.kind]}, ${s.timer.minutes} min.`, `Bloque terminado: ${kindName(t)[s.timer.kind]}, ${s.timer.minutes} min.`, `Blòk la fini: ${kindName(t)[s.timer.kind]}, ${s.timer.minutes} min.`); set(o => stopTimer(o, now)); toast(m); ring(); void notify('Lock In', m, 'timer') }
      if (!s.ready || demo) return
      const d = new Date(now), key = calKey(d), min = d.getHours() * 60 + d.getMinutes(); let fired: string[] = []
      try { fired = JSON.parse(localStorage.getItem('lock-in.rung') ?? '[]') } catch { /* starts again */ }
      for (const r of s.reminders) {
        const [H, M] = r.time.split(':').map(Number), id = `${key} ${r.id} ${r.time}`; if (!r.on || !r.days.includes(d.getDay()) || min < H * 60 + M || min > H * 60 + M + 9 || fired.includes(id)) continue
        fired = [...fired.filter(x => x.startsWith(key)), id]; localStorage.setItem('lock-in.rung', JSON.stringify(fired))
        const day = dayOf(s, today); if ((r.kind === 'am' && day.am) || (r.kind === 'pm' && day.pm) || (r.kind === 'week' && s.weeks[monday(today)]?.next)) continue
        toast(r.label); ring(); void notify('Lock In', r.label, r.id)
      }
    }, 1000)
    return () => clearInterval(h)
  }, [set, toast])
}
