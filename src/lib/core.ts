/** Everything the app computes: days, scores, streaks, rewards. No text here, so it can be tested alone. */
export const WORK = ['analysis', 'session', 'study', 'journal'] as const
export const KINDS = [...WORK, 'sport', 'rest', 'lost'] as const
export type Kind = typeof KINDS[number]
export const URGES = ['revenge', 'risk', 'overtrade', 'strategy', 'project', 'phone', 'lazy'] as const
export type Urge = typeof URGES[number]
/** 'session' is what comes before the session: the name stays because saved routines use it. */
export const PARTS = ['morning', 'session', 'during', 'after', 'evening'] as const
export type Part = typeof PARTS[number]
export const FEELS = ['calm', 'proud', 'hype', 'stress', 'fear', 'anger', 'guilt', 'doubt', 'sad', 'alone', 'tired', 'bored'] as const
export type Feel = typeof FEELS[number]
/** Something the user confided. It stays out of the reports and of the shared week. */
export interface Talk { id: string; at: number; mood: number; feels: Feel[]; text: string; reply?: string }
export type Light = 'go' | 'slow' | 'stop'
export interface Block { id: string; kind: Kind; start: number; end: number; note?: string }
export interface Slip { at: number; urge: Urge; held: boolean }
export interface Morning { at: number; sleep: number; energy: number; goal: string }
export interface Evening { at: number; plan: 'yes' | 'no' | 'none'; goal: boolean; trades?: number; r?: number; win: string; lesson: string; target: number }
export interface Day { am?: Morning; pm?: Evening; done: string[]; blocks: Block[]; slips: Slip[]; joker?: boolean; talks?: Talk[]; light?: { at: number; v: Light }; tally?: { w: number; l: number } }
export interface Routine { id: string; name: string; part: Part; days: number[]; since: string; until?: string }
export interface Reminder { id: string; kind: 'am' | 'session' | 'pm' | 'week' | 'own'; label: string; time: string; days: number[]; on: boolean }
export interface Week { good: string; bad: string; next: string; kept?: boolean }
export interface Timer { kind: Kind; start: number; minutes: number }
export const LOOKS = ['console', 'screen', 'trip', 'book', 'sport', 'coins', 'gift'] as const
export type Look = typeof LOOKS[number]
/** Something to achieve during the programme: money put aside, a number to reach, or steps to finish. `need` adds validated days as a second key. */
export interface Goal { id: string; kind: 'buy' | 'count' | 'steps'; name: string; look: Look; at: string; by?: string; goal: number; unit?: string; need?: number; puts: { id: string; at: string; n: number }[]; steps: { id: string; text: string; done?: string }[]; got?: string; pin?: boolean }
/** An unplanned purchase that has to wait before the decision. */
export interface Want { id: string; at: string; name: string; price: number; end?: 'yes' | 'no'; closed?: string }
export const DUELS = ['valid', 'plan', 'hours', 'morning', 'sober', 'sleep'] as const
export type Duel = typeof DUELS[number]
export interface State {
  v: 1; ready: boolean; signed?: number; lang?: string; dark: boolean; name: string; start: string; months: number; why: string; pause: string; rules: string[]; hours: number; work: number[]; budget: number
  routines: Routine[]; reminders: Reminder[]; steps: Record<number, string>; ideas: { id: string; at: string; text: string }[]; costs: { id: string; at: string; name: string; amount: number }[]
  rewards: { id: string; name: string; need: number; got?: string }[]; weeks: Record<string, Week>; notes: Record<string, string>; goals: Goal[]; wants: Want[]; /** By the Monday of its week. */ duels: Record<string, Duel>; days: Record<string, Day>; timer?: Timer; saved?: string; letter?: string; maxLoss?: number; /** Turns the 3D off. */ flat?: boolean
}
export const newId = () => crypto.randomUUID()
export const EMPTY: Day = { done: [], blocks: [], slips: [] }
export const blank = (): State => ({ v: 1, ready: false, dark: true, name: '', start: '2027-01-01', months: 6, why: '', pause: '', rules: [], hours: 5, work: [1, 2, 3, 4, 5], budget: 0, routines: [], reminders: [], steps: {}, ideas: [], costs: [], rewards: [], weeks: {}, notes: {}, goals: [], wants: [], duels: {}, days: {} })

// ---- Dates. A day is written 2027-01-31 and starts at 3 in the morning, so a late evening still belongs to its day.
const two = (n: number) => String(n).padStart(2, '0')
export const calKey = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
export const keyOf = (ms: number) => { const d = new Date(ms); if (d.getHours() < 3) d.setDate(d.getDate() - 1); return calKey(d) }
const utc = (k: string) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) }
const un = (ms: number) => new Date(ms).toISOString().slice(0, 10)
export const add = (k: string, n: number) => un(utc(k) + n * 864e5)
export const diff = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 864e5)
export const dow = (k: string) => new Date(utc(k)).getUTCDay()
export const monday = (k: string) => add(k, -((dow(k) + 6) % 7))
export function addMonths(k: string, n: number) { const [y, m, d] = k.split('-').map(Number), last = new Date(Date.UTC(y, m + n, 0)).getUTCDate(); return un(Date.UTC(y, m - 1 + n, Math.min(d, last))) }
export const range = (a: string, b: string) => Array.from({ length: Math.max(0, diff(a, b) + 1) }, (_, i) => add(a, i))
export const isKey = (k: unknown): k is string => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && un(utc(k)) === k
/** The moment of a clock time inside a day: 01:30 is after midnight. */
export const at = (key: string, hm: string) => { const [y, m, d] = key.split('-').map(Number), [h, i] = hm.split(':').map(Number); return new Date(y, m - 1, d + (h < 3 ? 1 : 0), h, i).getTime() }
export const hm = (ms: number) => { const d = new Date(ms); return `${two(d.getHours())}:${two(d.getMinutes())}` }

export const endOf = (s: State) => add(addMonths(s.start, s.months), -1)
export const total = (s: State) => diff(s.start, endOf(s)) + 1
export const inside = (s: State, k: string) => k >= s.start && k <= endOf(s)
export const period = (s: State, i: number): [string, string] => [addMonths(s.start, i), add(addMonths(s.start, i + 1), -1)]
export const monthOf = (s: State, k: string) => { for (let i = s.months - 1; i > 0; i--) if (k >= addMonths(s.start, i)) return i; return 0 }
export const dayOf = (s: State, k: string): Day => s.days[k] ?? EMPTY
export const due = (s: State, k: string) => s.routines.filter(r => r.since <= k && (!r.until || k < r.until) && r.days.includes(dow(k)))
export const isWork = (s: State, k: string) => s.work.includes(dow(k))
export const spent = (d: Day, kinds: readonly Kind[] = WORK) => d.blocks.reduce((n, b) => n + (kinds.includes(b.kind) ? b.end - b.start : 0), 0) / 36e5

export interface Score { total: number; am: number; goal: number; routines: number; hours: number; plan: number; lost: number; max: { routines: number; hours: number } }
/** Out of 100: check-in 10, priority 20, routines 25, hours 25, plan 20, minus 10 for each time you gave in (20 at most). What does not apply that day is left out. */
export function score(s: State, k: string): Score {
  const d = dayOf(s, k), list = due(s, k), target = isWork(s, k) ? d.pm?.target ?? s.hours : 0, mr = list.length ? 25 : 0, mh = target > 0 ? 25 : 0
  const am = d.am ? 10 : 0, goal = d.pm?.goal ? 20 : 0, routines = mr && mr * list.filter(r => d.done.includes(r.id)).length / list.length, hours = mh && mh * Math.min(1, spent(d) / target), plan = d.pm && d.pm.plan !== 'no' ? 20 : 0, lost = Math.min(20, 10 * d.slips.filter(x => !x.held).length)
  return { am, goal, routines, hours, plan, lost, max: { routines: mr, hours: mh }, total: Math.max(0, Math.round((am + goal + routines + hours + plan) / (50 + mr + mh) * 100 - lost)) }
}
export const PASS = 70
export type Status = 'done' | 'weak' | 'missed' | 'joker' | 'rest' | 'open' | 'future' | 'out'
export function status(s: State, k: string, today: string): Status {
  if (!inside(s, k)) return 'out'
  if (k > today) return 'future'
  const d = dayOf(s, k); if (d.joker) return 'joker'
  if (d.pm) return d.pm.plan !== 'no' && score(s, k).total >= PASS ? 'done' : isWork(s, k) ? 'weak' : 'rest'
  // Yesterday can still be closed today.
  if (!isWork(s, k)) return 'rest'
  return k >= add(today, -1) ? 'open' : 'missed'
}
export const jokerLeft = (s: State, k: string) => { const [a, b] = period(s, monthOf(s, k)); return inside(s, k) && !Object.keys(s.days).some(x => x >= a && x <= b && s.days[x].joker) }
export function streaks(s: State, today: string) {
  let cur = 0, best = 0; for (const k of range(s.start, today < endOf(s) ? today : endOf(s))) { const x = status(s, k, today); if (x === 'done') best = Math.max(best, ++cur); else if (x === 'weak' || x === 'missed') cur = 0 }
  return { cur, best }
}

export interface Stats { keys: string[]; work: number; done: number; closed: number; score: number; hours: number; target: number; by: Record<Kind, number>; sleep?: number; energy?: number; plan?: number; goal?: number; routines: { id: string; name: string; due: number; done: number }[]; routine?: number; held: number; gave: number; urges: Record<Urge, { held: number; gave: number }>; trades: number; r: number; hasR: boolean; jokers: number; days: { k: string; st: Status; score: number }[] }
const mean = (a: number[]) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : undefined
/** What happened between two days, inside the programme. A working day never closed counts as 0. The day in progress waits until it is closed. */
export function stats(s: State, from: string, to: string, today: string): Stats {
  const keys = range(from > s.start ? from : s.start, [to, today, endOf(s)].sort()[0]).filter(k => status(s, k, today) !== 'open'), D = keys.map(k => ({ k, d: dayOf(s, k), st: status(s, k, today), score: score(s, k).total }))
  const real = D.filter(x => isWork(s, x.k) && x.st !== 'joker'), pms = D.flatMap(x => x.d.pm ? [x.d.pm] : []), ams = D.flatMap(x => x.d.am ? [x.d.am] : []), planned = pms.filter(p => p.plan !== 'none'), slips = D.flatMap(x => x.d.slips)
  const rs = new Map<string, { id: string; name: string; due: number; done: number }>(); for (const x of D) if (x.st !== 'joker') for (const r of due(s, x.k)) { const o = rs.get(r.id) ?? { id: r.id, name: r.name, due: 0, done: 0 }; o.due++; if (x.d.done.includes(r.id)) o.done++; rs.set(r.id, o) }
  const routines = [...rs.values()], all = routines.reduce((n, r) => n + r.due, 0)
  return { keys, work: real.length, done: D.filter(x => x.st === 'done').length, closed: real.filter(x => x.d.pm).length, score: mean(real.map(x => x.d.pm ? x.score : 0)) ?? 0, hours: D.reduce((n, x) => n + spent(x.d), 0), target: real.reduce((n, x) => n + (x.d.pm?.target ?? s.hours), 0),
    by: Object.fromEntries(KINDS.map(k => [k, D.reduce((n, x) => n + spent(x.d, [k]), 0)])) as Record<Kind, number>, sleep: mean(ams.map(a => a.sleep)), energy: mean(ams.map(a => a.energy)), plan: planned.length ? planned.filter(p => p.plan === 'yes').length / planned.length : undefined, goal: pms.length ? pms.filter(p => p.goal).length / pms.length : undefined,
    routines, routine: all ? routines.reduce((n, r) => n + r.done, 0) / all : undefined, held: slips.filter(x => x.held).length, gave: slips.filter(x => !x.held).length, urges: Object.fromEntries(URGES.map(u => [u, { held: slips.filter(x => x.urge === u && x.held).length, gave: slips.filter(x => x.urge === u && !x.held).length }])) as Stats['urges'],
    trades: pms.reduce((n, p) => n + (p.trades ?? 0), 0), r: pms.reduce((n, p) => n + (p.r ?? 0), 0), hasR: pms.some(p => p.r !== undefined), jokers: D.filter(x => x.st === 'joker').length, days: D.map(({ k, st, score }) => ({ k, st, score })) }
}
/** A month is passed with 70 % of its working days validated and the plan followed at least 85 % of the time. */
export function monthPassed(s: State, i: number, today: string): boolean | undefined { const [a, b] = period(s, i); if (today <= b) return undefined; const x = stats(s, a, b, today); return x.work > 0 && x.done / x.work >= .7 && (x.plan ?? 1) >= .85 }

export function points(s: State, today: string) { const x = stats(s, s.start, endOf(s), today), now = status(s, today, today); let n = x.days.reduce((n, d) => n + (dayOf(s, d.k).pm ? d.score + (d.st === 'done' ? 50 : 0) : 0), 0) + x.held * 10 + Object.keys(s.weeks).filter(k => add(k, 6) >= s.start && s.weeks[k].next).length * 100 + duelsWon(s, today) * 100; if (now === 'open') n += dayOf(s, today).slips.filter(x => x.held).length * 10; return n }
/** Level 2 at 500 points, level 3 at 1 500, level 4 at 3 000… */
export function level(p: number) { let n = 1; while (250 * n * (n + 1) <= p) n++; const lo = 250 * n * (n - 1), hi = 250 * n * (n + 1); return { n, lo, hi, part: (p - lo) / (hi - lo) } }
export const BADGES = ['first', 'streak5', 'streak10', 'streak20', 'streak40', 'hours50', 'hours200', 'hours500', 'held10', 'plan20', 'weeks4', 'month', 'half', 'end', 'goal', 'wait3', 'duel4'] as const
export type Badge = typeof BADGES[number]
export function badges(s: State, today: string): Record<Badge, [number, number]> {
  const x = stats(s, s.start, endOf(s), today), b = streaks(s, today).best, months = Array.from({ length: s.months }, (_, i) => monthPassed(s, i, today)).filter(Boolean).length, gone = Math.max(0, Math.min(total(s), diff(s.start, today))), n = total(s)
  let run = 0, plan = 0; for (const k of x.keys) { const p = dayOf(s, k).pm?.plan; if (p === 'yes') plan = Math.max(plan, ++run); else if (p === 'no') run = 0 }
  // Reaching half-way or the end only counts for someone who was there: half of the working days validated.
  const there = x.work > 0 && x.done / x.work >= .5
  return { first: [x.done, 1], streak5: [b, 5], streak10: [b, 10], streak20: [b, 20], streak40: [b, 40], hours50: [x.hours, 50], hours200: [x.hours, 200], hours500: [x.hours, 500], held10: [x.held, 10], plan20: [plan, 20], weeks4: [Object.values(s.weeks).filter(w => w.next).length, 4], month: [months, 1], half: [there ? gone : 0, Math.ceil(n / 2)], end: [there ? gone : 0, n], goal: [s.goals.filter(g => g.got).length, 1], wait3: [s.wants.filter(w => w.end === 'no').length, 3], duel4: [duelsWon(s, today), 4] }
}
export const maxLoss = (s: State) => s.maxLoss ?? 2
export const lossStop = (s: State, d: Day) => (d.tally?.l ?? 0) >= maxLoss(s)
export interface Checks { plan: boolean; risk: boolean; news: boolean; clean: boolean; calm: number }
/** The light before a session. Red: no trade today. Orange: something is missing. Green: go. */
export function lightOf(d: Day, c: Checks): Light {
  if (!c.clean || c.calm <= 1 || (d.am && d.am.sleep < 5) || d.slips.some(x => !x.held && ['revenge', 'risk', 'overtrade'].includes(x.urge))) return 'stop'
  return c.plan && c.risk && c.news && c.calm >= 3 && (!d.am || (d.am.sleep >= 6 && d.am.energy >= 3)) ? 'go' : 'slow'
}
export const talksIn = (s: State, a: string, b: string) => Object.keys(s.days).filter(k => k >= a && k <= b).sort().flatMap(k => (s.days[k].talks ?? []).map(x => ({ k, ...x })))
export interface Heart { n: number; mood?: number; feels: [Feel, number][]; low?: { plan: number; n: number }; high?: { plan: number; n: number }; days: { k: string; mood: number }[] }
/** Mood over a period, and how the plan was followed on low and on good days. */
export function heart(s: State, a: string, b: string): Heart {
  const all = talksIn(s, a, b), days = [...new Set(all.map(x => x.k))].map(k => ({ k, mood: mean(all.filter(x => x.k === k).map(x => x.mood))! })), side = (f: (m: number) => boolean) => { const l = days.filter(x => f(x.mood)).map(x => s.days[x.k].pm?.plan).filter(p => p && p !== 'none'); return l.length >= 3 ? { plan: l.filter(p => p === 'yes').length / l.length, n: l.length } : undefined }
  return { n: all.length, mood: mean(all.map(x => x.mood)), feels: FEELS.map(f => [f, all.filter(x => x.feels.includes(f)).length] as [Feel, number]).filter(x => x[1]).sort((x, y) => y[1] - x[1]), low: side(m => m < 2.5), high: side(m => m >= 3.5), days }
}
export const validated = (s: State, today: string) => range(s.start, today).filter(k => status(s, k, today) === 'done').length
export const overBudget = (s: State) => s.costs.length > 0 && s.costs.reduce((n, c) => n + c.amount, 0) > s.budget

// ---- Goals, purchases on hold and weekly challenges.
export interface Progress { have: number; goal: number; part: number; full: boolean; days: number; ready: boolean; late: boolean; perWeek?: number; eta?: string }
export function goalAt(s: State, g: Goal, today: string): Progress {
  const steps = g.kind === 'steps', sum = g.puts.reduce((n, p) => n + p.n, 0), have = steps ? g.steps.filter(x => x.done).length : Math.max(0, Math.round(sum * 100) / 100), goal = steps ? g.steps.length : g.goal, left = Math.max(0, goal - have), full = goal > 0 && left === 0, days = g.need ? Math.max(0, g.need - validated(s, today)) : 0, weeks = g.by && g.by >= today ? Math.max(1, (diff(today, g.by) + 1) / 7) : 0
  // What was already there on the first day says nothing about the pace.
  const age = diff(g.at, today), made = steps ? g.steps.filter(x => x.done && x.done > g.at).length : g.puts.filter(p => p.at > g.at).reduce((n, p) => n + p.n, 0), wait = age >= 7 && made > 0 && left ? Math.ceil(left / (made / age)) : undefined
  return { have, goal, part: goal ? Math.min(1, have / goal) : 0, full, days, ready: full && !days, late: !full && !!g.by && g.by < today, perWeek: left && weeks ? Math.min(left, Math.ceil(left / weeks)) : undefined, eta: wait && wait < 1500 ? add(today, wait) : undefined }
}
export const mainGoal = (s: State) => { const l = s.goals.filter(g => !g.got); return l.find(g => g.pin) ?? l[0] }
export const WAIT = 7
export const waitLeft = (w: Want, today: string) => Math.max(0, WAIT - diff(w.at, today))
const early = (s: State, k: string) => due(s, k).filter(r => r.part === 'morning')
/** Three different challenges a week, the other three the week after. */
export const duelChoice = (s: State, mon: string) => { const i = Math.abs(diff('2026-01-05', mon) / 7) % 2; return DUELS.filter((d, j) => j % 2 === i && (d !== 'morning' || range(mon, add(mon, 6)).some(k => early(s, k).length))) }
export function duelAt(s: State, mon: string, today: string): { id: Duel; x: number; y: number; lost: boolean; won: boolean } | undefined {
  const id = s.duels[mon]; if (!id) return
  const K = range(mon, add(mon, 6)).filter(k => k <= today), D = K.map(k => dayOf(s, k)), n = Math.max(1, Math.min(4, s.work.length)), of = (f: (d: Day, k: string) => boolean) => D.filter((d, i) => f(d, K[i])).length
  const [x, y, lost] = ({ valid: () => [of((d, k) => !!d.pm && d.pm.plan !== 'no' && score(s, k).total >= PASS), n, false], plan: () => [of(d => d.pm?.plan === 'yes'), Math.min(3, n), D.some(d => d.pm?.plan === 'no')], hours: () => [D.reduce((h, d) => h + spent(d), 0), Math.max(1, Math.round(s.hours * s.work.length * .9)), false], morning: () => [of((d, k) => { const l = early(s, k); return l.length > 0 && l.every(r => d.done.includes(r.id)) }), n, false], sober: () => [of(d => !!d.pm), n, D.some(d => d.slips.some(z => !z.held))], sleep: () => [of(d => (d.am?.sleep ?? 0) >= 7), n, false] } satisfies Record<Duel, () => [number, number, boolean]>)[id]()
  return { id, x, y, lost, won: !lost && x >= y }
}
export const duelsWon = (s: State, today: string) => Object.keys(s.duels).filter(k => add(k, 6) >= s.start && duelAt(s, k, today)?.won).length

/** Ends a running timer. Less than a minute is not kept; past its length, only the length is. */
export function stopTimer(s: State, now: number): State {
  if (!s.timer) return s
  const { kind, start, minutes } = s.timer, end = Math.min(now, start + minutes * 6e4), { timer: _, ...rest } = s
  return end - start < 6e4 ? rest : addBlock(rest, keyOf(start), { id: newId(), kind, start, end })
}
export const clash = (d: Day, start: number, end: number) => d.blocks.some(b => b.start < end && start < b.end)
export const patch = (s: State, k: string, x: Partial<Day>): State => ({ ...s, days: { ...s.days, [k]: { ...dayOf(s, k), ...x } } })
export const addBlock = (s: State, k: string, b: Block) => patch(s, k, { blocks: [...dayOf(s, k).blocks, b].sort((x, y) => x.start - y.start) })

/** Reads a saved state and refuses what the app could not open. */
export function sane(x: unknown): State | undefined {
  const s = x as State, arr = (v: unknown) => Array.isArray(v), obj = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v), str = (v: unknown) => typeof v === 'string', num = Number.isFinite
  if (!obj(s) || s.v !== 1 || !isKey(s.start) || !Number.isInteger(s.months) || s.months < 1 || s.months > 24 || !num(s.hours) || !num(s.budget) || ![s.name, s.why, s.pause].every(str)) return
  if (![s.rules, s.work, s.routines, s.reminders, s.ideas, s.costs, s.rewards].every(arr) || ![s.steps, s.weeks, s.notes, s.days].every(obj)) return
  if (!s.rules.every(str) || !s.routines.every(r => str(r.id) && str(r.name) && arr(r.days) && isKey(r.since) && PARTS.includes(r.part)) || !s.reminders.every(r => str(r.id) && str(r.label) && /^\d\d:\d\d$/.test(r.time) && arr(r.days)) || !s.costs.every(c => num(c.amount) && str(c.name)) || !s.rewards.every(r => str(r.name) && num(r.need)) || !s.ideas.every(i => str(i.text))) return
  // Added later: an older save does not have them.
  if ((s.goals !== undefined && !(arr(s.goals) && s.goals.every(g => obj(g) && str(g.id) && str(g.name) && ['buy', 'count', 'steps'].includes(g.kind) && LOOKS.includes(g.look) && isKey(g.at) && (g.by === undefined || isKey(g.by)) && num(g.goal) && arr(g.puts) && g.puts.every(p => num(p.n) && isKey(p.at)) && arr(g.steps) && g.steps.every(x => str(x.text))))) || (s.wants !== undefined && !(arr(s.wants) && s.wants.every(w => obj(w) && str(w.name) && num(w.price) && isKey(w.at)))) || (s.duels !== undefined && !(obj(s.duels) && Object.entries(s.duels).every(([k, d]) => isKey(k) && DUELS.includes(d))))) return
  if ((s.letter !== undefined && !str(s.letter)) || (s.maxLoss !== undefined && !(num(s.maxLoss) && s.maxLoss >= 1))) return
  for (const d of Object.values(s.days)) if (obj(d) && ((d.talks && !(arr(d.talks) && d.talks.every(x => obj(x) && str(x.id) && num(x.at) && num(x.mood) && str(x.text) && arr(x.feels) && x.feels.every(f => FEELS.includes(f))))) || (d.light && !['go', 'slow', 'stop'].includes(d.light.v)) || (d.tally && !(num(d.tally.w) && num(d.tally.l))))) return
  for (const [k, d] of Object.entries(s.days)) if (!isKey(k) || !obj(d) || ![d.done, d.blocks, d.slips].every(arr) || !d.blocks.every(b => KINDS.includes(b.kind) && num(b.start) && num(b.end) && b.end > b.start) || !d.slips.every(u => URGES.includes(u.urge)) || (d.am && !(num(d.am.sleep) && str(d.am.goal))) || (d.pm && !(str(d.pm.win) && str(d.pm.lesson)))) return
  return { ...blank(), ...s }
}
