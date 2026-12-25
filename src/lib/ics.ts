import { add, dow, endOf, type State } from './core'
const D = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1')
/** Lines of a calendar file hold 75 bytes at most. */
const fold = (l: string) => { const out: string[] = []; let cur = '', n = 0; for (const c of l) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { out.push(cur); cur = ' '; n = 1 } cur += c; n += b } return [...out, cur].join('\r\n') }
/** The reminders as weekly events that ring at the hour of the phone, until the last day. */
export function ics(s: State, today: string, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, ''), end = endOf(s).replace(/-/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lock In//FR', 'CALSCALE:GREGORIAN']
  for (const r of s.reminders) {
    if (!r.on || !r.days.length) continue
    let k = today > s.start ? today : s.start; while (!r.days.includes(dow(k))) k = add(k, 1)
    if (k > endOf(s)) continue
    L.push('BEGIN:VEVENT', `UID:${r.id}@lock-in`, `DTSTAMP:${stamp}`, `DTSTART:${k.replace(/-/g, '')}T${r.time.replace(':', '')}00`, 'DURATION:PT10M', `RRULE:FREQ=WEEKLY;BYDAY=${[...r.days].sort().map(d => D[d]).join(',')};UNTIL=${end}T235959`, `SUMMARY:${esc(r.label)}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(r.label)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT')
  }
  return [...L, 'END:VCALENDAR', ''].map(fold).join('\r\n')
}
