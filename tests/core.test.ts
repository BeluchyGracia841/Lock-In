import { expect, it } from 'vitest'
import { add, addMonths, at, badges, blank, clash, endOf, jokerLeft, keyOf, level, monday, monthOf, monthPassed, period, points, sane, score, stats, status, stopTimer, streaks, total, patch, type Day, type State } from '../src/lib/core'
import { analyse, supervise } from '../src/lib/coach'
import { ics } from '../src/lib/ics'
import { makeT, type Lang } from '../src/lib/i18n'
import { report } from '../src/lib/report'
import { demoState } from '../src/lib/demo'
import { defaults } from '../src/lib/text'
import { pdf } from '../src/lib/pdf'
import { word } from '../src/lib/word'
const t = makeT('fr'), num = (n: number, d = 0) => n.toFixed(d), say = { t, lang: 'fr' as Lang, num }
const base = (): State => ({ ...blank(), ready: true, ...defaults(t, '2026-12-01', [1, 2, 3, 4, 5]), hours: 4 })
const day = (k: string, o: { plan?: 'yes' | 'no' | 'none'; sleep?: number; hours?: number; done?: string[]; goal?: boolean } = {}): Day => ({ am: { at: 0, sleep: o.sleep ?? 8, energy: 4, goal: 'x' }, pm: { at: 0, plan: o.plan ?? 'yes', goal: o.goal ?? true, win: 'Patient', lesson: 'Attendre', target: 4, trades: 1, r: 1 }, done: o.done ?? ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'], blocks: [{ id: 'a', kind: 'session', start: at(k, '08:00'), end: at(k, '08:00') + (o.hours ?? 4) * 36e5 }], slips: [] })
const fill = (s: State, a: string, n: number, f: (k: string, i: number) => Day | undefined) => { for (let i = 0; i < n; i++) { const k = add(a, i), d = f(k, i); if (d) s = { ...s, days: { ...s.days, [k]: d } } } return s }

it('counts six months from 1 January as 181 days', () => { const s = base(); expect(endOf(s)).toBe('2027-06-30'); expect(total(s)).toBe(181); expect(period(s, 1)).toEqual(['2027-02-01', '2027-02-28']); expect(monthOf(s, '2027-03-15')).toBe(2); expect(addMonths('2026-12-31', 2)).toBe('2027-02-28') })
it('keeps the evening after midnight in its day', () => { expect(keyOf(new Date(2027, 0, 5, 1, 30).getTime())).toBe('2027-01-04'); expect(keyOf(at('2027-01-04', '01:30'))).toBe('2027-01-04'); expect(monday('2027-01-03')).toBe('2026-12-28') })
it('scores a full day 100 and an empty one 0', () => { let s = base(); const k = '2027-01-04'; expect(score(s, k).total).toBe(0); s = patch(s, k, day(k)); expect(score(s, k).total).toBe(100); expect(status(s, k, k)).toBe('done') })
it('never validates a day where the plan was broken', () => { const k = '2027-01-04', s = patch(base(), k, day(k, { plan: 'no' })); expect(score(s, k).total).toBe(80); expect(status(s, k, k)).toBe('weak') })
it('takes 10 points for each time you gave in, 20 at most', () => { const k = '2027-01-04'; let s = patch(base(), k, day(k)); const slip = { at: 0, urge: 'phone' as const, held: false }; s = patch(s, k, { slips: [slip] }); expect(score(s, k).total).toBe(90); s = patch(s, k, { slips: [slip, slip, slip] }); expect(score(s, k).total).toBe(80) })
it('keeps a day open until the next evening, then counts it missed', () => { const s = base(), k = '2027-01-05'; expect(status(s, k, k)).toBe('open'); expect(status(s, k, '2027-01-06')).toBe('open'); expect(status(s, k, '2027-01-07')).toBe('missed'); expect(status(s, '2027-01-09', '2027-01-20')).toBe('rest'); expect(status(s, '2026-12-30', k)).toBe('out') })
it('streaks cross weekends and jokers, and stop at a missed day', () => {
  let s = fill(base(), '2027-01-04', 12, k => [0, 6].includes(new Date(k).getUTCDay()) ? undefined : day(k)); expect(streaks(s, '2027-01-15').cur).toBe(10)
  s = patch(s, '2027-01-06', { joker: true }); expect(streaks(s, '2027-01-15').cur).toBe(9); expect(jokerLeft(s, '2027-01-20')).toBe(false); expect(jokerLeft(s, '2027-02-02')).toBe(true)
  const { ['2027-01-12']: _, ...days } = s.days; expect(streaks({ ...s, days }, '2027-01-15')).toEqual({ cur: 3, best: 5 })
})
it('counts missed days as 0 in the average and leaves today out until closed', () => { const s = fill(base(), '2027-01-04', 1, k => day(k)), x = stats(s, '2027-01-04', '2027-01-31', '2027-01-07'); expect(x.keys).toEqual(['2027-01-04', '2027-01-05']); expect(x.score).toBe(50); expect(x.closed).toBe(1) })
it('passes a month with 70 % of days and 85 % of plan', () => {
  const good = fill(base(), '2027-01-01', 31, k => day(k)); expect(monthPassed(good, 0, '2027-01-31')).toBeUndefined(); expect(monthPassed(good, 0, '2027-02-01')).toBe(true)
  expect(monthPassed(fill(base(), '2027-01-01', 31, (k, i) => day(k, { plan: i % 4 ? 'yes' : 'no' })), 0, '2027-02-01')).toBe(false); expect(monthPassed(base(), 0, '2027-02-01')).toBe(false)
})
it('gives rewards only for what was done', () => { const s = fill(base(), '2027-01-04', 5, k => day(k)), b = badges(s, '2027-01-08'); expect(b.first[0] >= b.first[1]).toBe(true); expect(b.streak5).toEqual([5, 5]); expect(b.streak10).toEqual([5, 10]); expect(b.end[0]).toBeLessThan(b.end[1]); expect(badges(base(), '2027-07-05').end[0]).toBe(0); expect(points(s, '2027-01-08')).toBe(750); expect(points(base(), '2027-01-08')).toBe(0); expect(level(0).n).toBe(1); expect(level(499).n).toBe(1); expect(level(500).n).toBe(2); expect(level(1500).n).toBe(3) })
it('stops a timer at its length and drops less than a minute', () => { const s0 = { ...base(), timer: { kind: 'study' as const, start: at('2027-01-04', '09:00'), minutes: 25 } }; expect(stopTimer(s0, s0.timer.start + 9e6).days['2027-01-04'].blocks[0].end - s0.timer.start).toBe(25 * 6e4); expect(stopTimer(s0, s0.timer.start + 3e4).days).toEqual({}); expect(stopTimer(s0, 0).timer).toBeUndefined(); const d = day('2027-01-04'); expect(clash(d, at('2027-01-04', '11:00'), at('2027-01-04', '13:00'))).toBe(true); expect(clash(d, at('2027-01-04', '12:00'), at('2027-01-04', '13:00'))).toBe(false) })
it('finds the real weak points', () => {
  const s = fill(base(), '2027-01-04', 26, (k, i) => day(k, { plan: i % 2 ? 'yes' : 'no', sleep: i % 2 ? 8 : 5.5, hours: 2, done: ['r1', 'r3', 'r4', 'r5', 'r6'] })), { fix } = analyse(s, stats(s, '2027-01-01', '2027-01-31', '2027-02-01'), say), ids = fix.map(f => f.id)
  for (const id of ['plan', 'hours', 'sleep', 'routine', 'nights']) expect(ids).toContain(id); expect(fix.every(f => f.act)).toBe(true); expect(fix.find(f => f.id === 'routine')!.text).toContain('Bouger')
  const g = fill(base(), '2027-01-01', 31, k => day(k)); expect(analyse(g, stats(g, '2027-01-01', '2027-01-31', '2027-02-01'), say).fix).toEqual([])
})
it('watches the day', () => { const s = base(), id = (st: State, k: string, h: number) => supervise(st, k, new Date(`${k}T${String(h).padStart(2, '0')}:00`).getTime(), say).map(x => x.id); expect(id(s, '2026-12-28', 9)[0]).toBe('soon'); expect(id(s, '2027-01-05', 9)).toEqual(expect.arrayContaining(['yesterday', 'am'])); expect(id(s, '2027-01-09', 9)).toContain('rest'); expect(id(patch(s, '2027-01-05', { ...day('2027-01-05'), pm: undefined, slips: [{ at: 0, urge: 'revenge', held: false }] }), '2027-01-05', 20)).toEqual(expect.arrayContaining(['stop', 'pm'])); expect(id({ ...s, budget: 100, costs: [{ id: '1', at: '2027-01-02', name: 'x', amount: 155 }] }, '2027-01-05', 9)[0]).toBe('budget'); expect(id(s, '2027-07-02', 9)).toEqual(['over']) })
it('writes a calendar that phones accept', () => { const s = base(); s.reminders[0].label = 'Été, réveil; ' + 'é'.repeat(80); const x = ics(s, '2026-12-25'); expect(x).toContain('DTSTART:20270101T070000'); expect(x).toContain('UNTIL=20270630T235959'); expect(x).toContain('Été\\, réveil\\;'); expect(x.split('\r\n').every(l => new TextEncoder().encode(l).length <= 75)).toBe(true); expect(x.match(/BEGIN:VEVENT/g)).toHaveLength(4); expect(x).toContain('DTSTART:20270103T180000') })
it('refuses broken backups and reads its own', () => { const s = fill(base(), '2027-01-04', 5, k => day(k)); expect(sane(JSON.parse(JSON.stringify(s)))).toEqual(s); for (const bad of [null, {}, [], { ...s, days: { x: {} } }, { ...s, start: '2027-02-31' }, { ...s, routines: null }, { ...s, days: { '2027-01-04': { done: [], blocks: [{}], slips: [] } } }]) expect(sane(bad)).toBeUndefined() })
it('writes the report in PDF and Word, in the four languages, with any sign', async () => {
  let s = fill(base(), '2027-01-01', 59, (k, i) => i % 5 === 3 ? undefined : day(k, { plan: i % 6 ? 'yes' : 'no' })); s = { ...s, name: 'Test 🚀', notes: { 1: 'Je tiens → 日本 ' + 'mot '.repeat(60) + 'x'.repeat(200) }, costs: [{ id: '1', at: '2027-02-03', name: 'Challenge', amount: 155 }] }
  for (const l of ['fr', 'en', 'es', 'ht'] as Lang[]) { const r = report(s, 1, '2027-03-01', makeT(l), l, num), p = await pdf(r); expect(r.empty).toBe(false); expect(r.figures[0].delta).toBeDefined(); expect(new TextDecoder().decode(p.slice(0, 5))).toBe('%PDF-'); expect((await word(r)).size).toBeGreaterThan(4000); await pdf(report(s, 'all', '2027-03-01', makeT(l), l, num)); await pdf(report(blank(), 0, '2026-12-25', makeT(l), l, num)) }
})
it('opens a demo that tells a story, on any day of the year', () => {
  for (let i = 0; i < 400; i++) { const k = add('2026-12-25', i), now = at(k, '13:00'), s = demoState(t, 'fr', true, k, now), x = stats(s, s.start, k, k)
    expect(sane(JSON.parse(JSON.stringify(s)))).toBeDefined(); expect(Object.values(s.days).every(d => d.blocks.every((b, j) => b.end <= now && (!j || b.start >= d.blocks[j - 1].end)))).toBe(true); expect(streaks(s, k).cur, k).toBeGreaterThanOrEqual(5)
    expect(monthPassed(s, 0, k), k).toBe(false); expect(monthPassed(s, 2, k), k).toBe(true); expect(x.done, k).toBeGreaterThan(35); const b = badges(s, k); expect(b.end[0]).toBeLessThan(b.end[1]); expect(analyse(s, stats(s, ...period(s, 0), k), say).fix.length, k).toBeGreaterThan(1); expect(s.rewards[0].need).toBeLessThanOrEqual(x.done) }
})
