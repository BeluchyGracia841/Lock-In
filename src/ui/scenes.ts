import { BoxGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, PlaneGeometry, Quaternion, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3, type Object3D, type Raycaster } from 'three'
import type { Look } from '../lib/core'

export interface Colors { accent: string; gain: string; loss: string; warn: string; ink: string; muted: string; piece: string; deep: string; blue: string }
/** An object, the space it needs in units, and its movement over time in seconds. */
export interface Scene { g: Group; w: number; h: number; tick: (t: number) => void; hit?: (r: Raycaster) => number | undefined; still?: number }
export interface VaultData { months: { fill: number; tone: 'accent' | 'gain' | 'warn' }[]; slam?: boolean; shut?: boolean }
export interface CityData { bars: { row: number; col: number; h: number; tone: 'gain' | 'warn' | 'loss' | 'blue' | 'piece' | 'accent' }[]; now: number }
export interface Data { vault: VaultData; city: CityData; orb: { mood: number; breathe?: boolean }; dial: { start: number; end: number }; medal: { n: number; part: number }; compass: null; shield: null; pages: { bars: number[] }; gears: null; prize: { look: Look; part: number; win?: boolean } }
export type Name = keyof Data

const TAU = Math.PI * 2, { sin, cos, abs, max, min, floor, PI } = Math
const clamp = (x: number) => max(0, min(1, x)), ease = (x: number) => 1 - (1 - clamp(x)) ** 4
/** Arrives a little too far, then settles: gives weight to a piece that clicks into place. */
const back = (x: number) => { const v = clamp(x) - 1; return 1 + 2.4 * v ** 3 + 1.4 * v ** 2 }
const rnd = (n: number) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x) }
const metal = (color: string, o: object = {}) => new MeshStandardMaterial({ color, roughness: .32, metalness: .55, ...o })
const glow = (color: string, k = .45) => metal(color, { emissive: color, emissiveIntensity: k, metalness: .25, roughness: .35 })
const put = <T extends Object3D>(p: Object3D, o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); p.add(o); return o }
const cut = (s: Shape, depth: number, bevel = .035) => { const e = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 40 }); e.translate(0, 0, -depth / 2); return e }
/** A piece of ring between two angles, clockwise from the top. */
function arc(r0: number, r1: number, a: number, b: number) { const s = new Shape(), p = PI / 2 - a, q = PI / 2 - b; s.absarc(0, 0, r1, p, q, true); s.absarc(0, 0, r0, q, p, false); s.closePath(); return s }
function keyhole(k = 1) { const s = new Shape(), a = 1.15; s.absarc(0, .16 * k, .25 * k, -PI / 2 + a / 2, PI * 1.5 - a / 2, false); s.lineTo(-.24 * k, -.45 * k); s.lineTo(.24 * k, -.45 * k); s.closePath(); return s }
const ring = (p: Object3D, r: number, tube: number, m: MeshStandardMaterial, a = TAU) => put(p, new Mesh(new TorusGeometry(r, tube, 14, 90, a), m))
const disc = (p: Object3D, r: number, h: number, m: MeshStandardMaterial, z = 0) => { const o = put(p, new Mesh(new CylinderGeometry(r, r, h, 64), m), 0, 0, z); o.rotation.x = PI / 2; return o }
function marks(p: Object3D, n: number, r: number, size: [number, number, number], m: MeshStandardMaterial, big = 0) { const o = new InstancedMesh(new BoxGeometry(...size), m, n), M = new Matrix4(); for (let i = 0; i < n; i++) { const a = i / n * TAU, k = big && i % big === 0 ? 1.7 : 1; M.compose(new Vector3(sin(a) * r, cos(a) * r, 0), new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -a), new Vector3(1, k, 1)); o.setMatrixAt(i, M) } p.add(o); return o }

/** The logo as a real vault: one segment per month, filled as the days go by. */
function vault(c: Colors, d: VaultData): Scene {
  const g = new Group(), n = d.months.length, step = TAU / n, gap = n > 8 ? .03 : .06, segs: Group[] = [], bolts: Mesh[] = [], sparks: Mesh[] = []
  d.months.forEach((m, i) => {
    const s = put(g, new Group()), a = i * step + gap, b = (i + 1) * step - gap; s.add(new Mesh(cut(arc(1.14, 1.56, a, b), .34), metal(c.piece)))
    if (m.fill > .01) s.add(new Mesh(cut(arc(1.19, 1.51, a + .025, a + .025 + (b - a - .05) * min(1, m.fill)), .44), glow(c[m.tone], .32))); segs.push(s)
    const bolt = put(g, new Mesh(new CylinderGeometry(.055, .055, .3, 20), metal(c.muted, { metalness: .85, roughness: .22 }))); bolt.rotation.z = -(i + .5) * step; bolts.push(bolt)
  })
  const core = put(g, new Group()); disc(core, .86, .3, metal(c.piece)); const lip = ring(core, .86, .055, metal(c.muted, { metalness: .85, roughness: .22 })); lip.position.z = .15; disc(core, .66, .06, metal(c.deep), .17)
  const key = put(core, new Mesh(cut(keyhole(1), .1, .02), glow(c.accent, .8)), 0, 0, .24), outer = put(g, new Group(), 0, 0, -.12); ring(outer, 1.76, .02, metal(c.muted)); marks(outer, 72, 1.76, [.022, .09, .05], metal(c.muted), 12)
  if (d.slam) for (let i = 0; i < 46; i++) sparks.push(put(g, new Mesh(new BoxGeometry(.07, .07, .07), glow(i % 3 ? c.accent : c.gain, .7))))
  return { g, w: 3.9, h: 3.9, tick: t => {
    const hit = 1.05, k = d.slam ? t : t * 1.15, open = d.slam ? (t < .55 ? ease(t / .55) : 1 - clamp((t - .72) / (hit - .72)) ** 3) : 0
    segs.forEach((s, i) => { const a = (i + .5) * step, inn = d.slam ? 1 : back(k - .08 * i), out = d.slam ? open * .62 : (1 - inn) * 1.5, idle = d.slam ? 0 : sin(t * 1.1 + i * 1.05) * .018; s.position.set(sin(a) * (out + idle), cos(a) * (out + idle), d.slam ? open * .3 : (1 - inn) * 1.4); s.rotation.z = d.slam ? -ease(t / hit) * TAU : 0; s.scale.setScalar(d.slam ? 1 : clamp(k * 2.5 - .16 * i) || .001) })
    const on = d.slam ? clamp((t - hit) * 6) : d.shut ? ease(k - .8) : 0; bolts.forEach((b, i) => { const a = (i + .5) * step, r = .9 + on * .17; b.position.set(sin(a) * r, cos(a) * r, 0) })
    core.scale.setScalar(d.slam ? 1 + max(0, 1 - abs(t - hit) * 6) * .09 : ease(k * .9) || .001); core.rotation.y = d.slam ? 0 : (1 - ease(k * .7)) * PI; key.rotation.z = -PI / 2 * (d.slam ? ease((t - hit - .12) * 2.4) : on)
    outer.rotation.z = d.slam ? -t * .9 : -t * .07; g.rotation.y = d.slam ? sin(t * 1.4) * .16 * (t > hit ? 1 : .4) : sin(t * .5) * .3; g.rotation.x = d.slam ? -.12 : sin(t * .37) * .1 - .08
    sparks.forEach((x, i) => { const u = t - hit, a = rnd(i) * TAU, v = 1.3 + rnd(i + 99) * 1.9; x.visible = u > 0 && u < 1.5; if (!x.visible) return; const q = 1 - (1 - u / 1.5) ** 2; x.position.set(cos(a) * (1.3 + v * q * .8), sin(a) * (1.3 + v * q * .8) - u * u * .5, rnd(i + 7) * 2 * q); x.rotation.set(u * 5, u * 4 + i, 0); x.scale.setScalar(1 - u / 1.5) })
  } }
}
/** Most scores sit between 60 and 100: the curve lets the eye tell them apart. */
const tall = (h: number) => .1 + h ** 2.2 * 2.1
/** Every day is a tower: its height is the score, its colour the result. */
function city(c: Colors, d: CityData): Scene {
  const rows = max(...d.bars.map(b => b.row)) + 1, g = new Group(), inner = put(g, new Group()), S = .34, P = .44, D = .78, m = new InstancedMesh(new BoxGeometry(S, 1, S), new MeshStandardMaterial({ roughness: .38, metalness: .25 }), d.bars.length), M = new Matrix4(), q = new Quaternion(), pos = new Vector3(), sc = new Vector3(), col = new Color()
  d.bars.forEach((b, i) => m.setColorAt(i, col.set(c[b.tone]))); inner.add(m); put(inner, new Mesh(new BoxGeometry(31 * P + .5, .1, rows * D + .5), metal(c.deep, { metalness: .2, roughness: .7 })), 0, -.06, 0)
  const pin = d.now >= 0 ? put(inner, new Mesh(new ConeGeometry(.17, .34, 4), glow(c.accent, .8))) : undefined; if (pin) pin.rotation.x = PI; const x0 = (b: CityData['bars'][number]) => (b.col - 15) * P, z0 = (b: CityData['bars'][number]) => (b.row - (rows - 1) / 2) * D; let last = -1
  m.frustumCulled = false
  return { g, w: 15.6, h: 3.6 + rows * .5, tick: t => {
    if (last < 4) { d.bars.forEach((b, i) => { const h = max(.05, tall(b.h)) * (back((t - b.col * .028 - b.row * .07) * 1.5) || .001); pos.set(x0(b), max(.01, h) / 2, z0(b)); sc.set(1, max(.02, h), 1); m.setMatrixAt(i, M.compose(pos, q, sc)) }); m.instanceMatrix.needsUpdate = true; m.boundingSphere = null; last = t }
    if (pin) { const b = d.bars[d.now]; pin.position.set(x0(b), max(.05, tall(b.h)) + .5 + sin(t * 2.6) * .09, z0(b)); pin.rotation.y = t }
    g.rotation.x = .78; inner.position.y = -.55; inner.rotation.y = -.2 + sin(t * .22) * .13
  }, hit: r => r.intersectObject(m)[0]?.instanceId }
}
/** A soft crystal that breathes: in for four seconds, out for six. */
function orb(c: Colors, d: Data['orb']): Scene {
  const g = new Group(), geo = new IcosahedronGeometry(1, 3), base = Float32Array.from(geo.attributes.position.array), tone = d.mood === 0 ? c.blue : d.mood <= 2 ? c.loss : d.mood === 3 ? c.warn : c.gain, m = glow(d.breathe ? c.accent : tone, .22); m.flatShading = true; m.roughness = .3
  const ball = put(g, new Mesh(geo, m)), r1 = ring(g, 1.62, .014, metal(c.muted)), r2 = ring(g, 1.78, .014, metal(c.muted)), moon = put(g, new Mesh(new SphereGeometry(.075, 20, 14), glow(d.breathe ? c.accent : tone, .8))); r2.rotation.x = 1.1
  const storm = d.breathe ? .015 : d.mood && d.mood <= 2 ? .07 : .025
  return { g, w: 4, h: 4, tick: t => {
    const u = t % 10, br = u < 4 ? .5 - cos(u / 4 * PI) / 2 : .5 + cos((u - 4) / 6 * PI) / 2, s = d.breathe ? .62 + br * .72 : .98 + sin(t * .9) * .05, p = geo.attributes.position
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], k = 1 + storm * (sin(x * 3.1 + t * 1.3) + sin(y * 3.7 - t * 1.1) + sin(z * 3.3 + t * .9)); p.setXYZ(i, x * k, y * k, z * k) } p.needsUpdate = true; geo.computeVertexNormals()
    ball.scale.setScalar(s * (ease(t * 1.3) || .001)); ball.rotation.y = t * .22; r1.rotation.set(PI / 2 - .3 + sin(t * .3) * .2, 0, 0); r2.rotation.set(1.1, t * .12, 0); const a = d.breathe ? PI / 2 - u / 10 * TAU : t * .6; r2.visible = !d.breathe; if (d.breathe) r1.rotation.set(0, 0, 0); const e = r1.rotation.x; moon.position.set(cos(a) * 1.62, sin(a) * 1.62 * cos(e), sin(a) * 1.62 * sin(e))
  } }
}
/** Sixty blocks around the countdown. They light up as the time goes. */
function dial(c: Colors, d: Data['dial']): Scene {
  const g = new Group(), off = new Color(c.piece), on = new Color(c.accent), m = new InstancedMesh(new BoxGeometry(.105, .3, .26), new MeshStandardMaterial({ roughness: .35, metalness: .35 }), 60), M = new Matrix4(), q = new Quaternion(), Z = new Vector3(0, 0, 1), sc = new Vector3(), pos = new Vector3(), col = new Color(), star = put(g, new Mesh(new SphereGeometry(.06, 20, 14), glow(c.accent, .9))); for (let i = 0; i < 60; i++) m.setColorAt(i, off); g.add(m); ring(g, 2.02, .012, metal(c.muted)); m.frustumCulled = false
  return { g, w: 4.5, h: 4.5, tick: t => {
    const f = clamp((Date.now() - d.start) / (d.end - d.start)) * 60
    for (let i = 0; i < 60; i++) { const a = (i + .5) / 60 * TAU, inn = back(t * 1.4 - i * .012), lit = clamp(f - i), live = i === floor(f) ? .5 + sin(t * 3) * .5 : lit, r = 1.72 + (1 - inn) * .9; pos.set(sin(a) * r, cos(a) * r, live * .1 + sin(t * .9 + i * .42) * .03); sc.set(1, .75 + live * .35, .6 + live * .8); m.setMatrixAt(i, M.compose(pos, q.setFromAxisAngle(Z, -a), sc)); m.setColorAt(i, col.copy(off).lerp(on, live)) }
    m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; const a = Date.now() / 6e4 % 1 * TAU; star.position.set(sin(a) * 2.02, cos(a) * 2.02, 0); g.rotation.set(sin(t * .31) * .13, sin(t * .43) * .2, 0)
  } }
}
/** The level struck on a coin, with the way to the next one around it. */
function medal(c: Colors, d: Data['medal']): Scene {
  const g = new Group(), coin = put(g, new Group()), gold = metal(c.warn, { metalness: .75, roughness: .28 }); disc(coin, 1.14, .2, gold); for (const z of [.1, -.1]) { const r = ring(coin, 1.08, .06, gold); r.position.z = z } marks(coin, 60, 1.16, [.06, .07, .2], gold)
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d')!; x.font = '800 300px "Archivo Variable",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3A2503'; x.fillText(String(d.n), 256, 276, 400); const tx = new CanvasTexture(cv); tx.colorSpace = SRGBColorSpace; tx.anisotropy = 4
  for (const s of [1, -1]) { const f = put(coin, new Mesh(new PlaneGeometry(1.7, 1.7), new MeshBasicMaterial({ map: tx, transparent: true, opacity: .86 })), 0, 0, s * .112); if (s < 0) f.rotation.y = PI }
  g.add(new Mesh(cut(arc(1.42, 1.56, 0, TAU - .001), .08, .01), metal(c.piece))); if (d.part > .01) g.add(new Mesh(cut(arc(1.42, 1.56, 0, min(TAU - .002, TAU * d.part)), .16, .015), glow(c.accent, .4)))
  return { g, w: 3.5, h: 3.5, tick: t => { const k = ease(t * .5); coin.rotation.y = (1 - k) * TAU * 2 + sin(t * .8) * .42 * k; coin.scale.setScalar(ease(t * 1.4) || .001); g.rotation.x = sin(t * .5) * .1; g.rotation.y = sin(t * .4) * .12 } }
}
/** The coach: a needle that searches, then finds its north. */
function compass(c: Colors): Scene {
  const g = new Group(), rim = metal(c.muted, { metalness: .85, roughness: .22 }); disc(g, 1.35, .2, metal(c.piece)); ring(g, 1.35, .1, rim); disc(g, 1.18, .04, metal(c.deep), .11); const m = marks(g, 36, 1.04, [.025, .1, .03], metal(c.muted), 9); m.position.z = .14
  const nd = put(g, new Group(), 0, 0, .28), half = (color: string, s: number, k: number) => { const h = new Shape(); h.moveTo(-.15, 0); h.lineTo(0, .86 * s); h.lineTo(.15, 0); h.closePath(); nd.add(new Mesh(cut(h, .06, .02), k ? glow(color, k) : metal(color))) }; half(c.accent, 1, .5); half(c.muted, -1, 0); disc(nd, .1, .14, rim)
  return { g, w: 3.3, h: 3.3, tick: t => { const u = t % 9; nd.rotation.z = -.35 + sin(u * 5) * Math.exp(-u * .75) * 1.5; g.scale.setScalar(ease(t * 1.3) || .001); g.rotation.set(-.42 + sin(t * .5) * .09, sin(t * .42) * .34, 0) } }
}
/** Temptations come from everywhere and bounce off. */
function shield(c: Colors): Scene {
  const g = new Group(), body = (k: number) => { const s = new Shape(); s.moveTo(0, 1.3 * k); s.bezierCurveTo(.4 * k, 1.08 * k, .75 * k, 1 * k, 1.05 * k, .98 * k); s.bezierCurveTo(1.1 * k, 0, .85 * k, -.85 * k, 0, -1.35 * k); s.bezierCurveTo(-.85 * k, -.85 * k, -1.1 * k, 0, -1.05 * k, .98 * k); s.bezierCurveTo(-.75 * k, 1 * k, -.4 * k, 1.08 * k, 0, 1.3 * k); return s }, plate = put(g, new Group()); plate.add(new Mesh(cut(body(1), .22, .06), metal(c.muted, { metalness: .8, roughness: .25 }))); put(plate, new Mesh(cut(body(.84), .1, .03), metal(c.piece)), 0, 0, .16); put(plate, new Mesh(cut(keyhole(1.25), .08, .02), glow(c.accent, .7)), 0, 0, .27)
  const L = Array.from({ length: 5 }, (_, i) => put(g, new Mesh(new IcosahedronGeometry(.13, 0), metal(c.loss, { flatShading: true }))))
  return { g, w: 4.2, h: 3.5, tick: t => { let push = 0; L.forEach((o, i) => { const u = (t * .36 + i / 5) % 1, a = i * 2.51 + floor(t * .36 + i / 5) * 1.3, r = 1.42 + abs(u - .5) * 3.2, f = clamp(1 - abs(u - .5) * 2.1); if (abs(u - .5) < .05) push = 1 - abs(u - .5) * 20; o.position.set(cos(a) * r, sin(a) * r * .85, .5); o.rotation.set(t * 2, t * 1.6 + i, 0); o.scale.setScalar(f || .001) }); plate.scale.setScalar((ease(t * 1.3) || .001) * (1 + push * .035)); plate.rotation.set(sin(t * .5) * .08, sin(t * .55) * .38, 0) } }
}
/** Three sheets, and the scores of the month growing on the first. */
function pages(c: Colors, d: Data['pages']): Scene {
  const g = new Group(), rect = (w: number, h: number) => { const s = new Shape(), r = .1; s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s }, L = [2, 1, 0].map(i => put(g, new Mesh(cut(rect(1.9, 2.5), .05, .015), metal(i ? c.muted : c.piece, { metalness: .15, roughness: .55 })))), top = L[2], v = d.bars.length ? d.bars : [.4, .7, .5, .9, .8], n = v.length, bars = v.map((h, i) => put(top, new Mesh(new BoxGeometry(min(.2, 1.4 / n * .7), 1, .14), glow(h >= .7 ? c.gain : c.accent, .25)), (i - (n - 1) / 2) * 1.4 / n, 0, .1)); put(top, new Mesh(new BoxGeometry(.9, .11, .05), glow(c.accent, .3)), -.27, .92, .05); put(top, new Mesh(new BoxGeometry(1.4, .05, .04), metal(c.muted)), -.02, .68, .05)
  return { g, w: 3.6, h: 3.4, tick: t => { L.forEach((o, i) => { const k = back(t * 1.2 - i * .14), j = 2 - i; o.position.set(j * .24 * k, j * .1 * k + (1 - k) * -2, -j * .26); o.rotation.z = -j * .11 * k; o.scale.setScalar(clamp(t * 3 - i * .4) || .001) }); bars.forEach((b, i) => { const h = max(.04, v[i] * 1.35 * ease(t * 1.1 - .6 - i * .05)); b.scale.y = h; b.position.y = -1 + h / 2 }); g.rotation.set(-.1 + sin(t * .5) * .06, -.3 + sin(t * .42) * .24, 0) } }
}
function gears(c: Colors): Scene {
  const g = new Group(), gear = (n: number, r: number) => { const s = new Shape(), k = TAU / n; for (let i = 0; i < n; i++) for (const [f, q] of [[0, r], [.2, r], [.3, r + .17], [.6, r + .17], [.7, r]] as const) { const a = (i + f - .45) * k; if (i || f) s.lineTo(cos(a) * q, sin(a) * q); else s.moveTo(cos(a) * q, sin(a) * q) } s.closePath(); s.holes.push(new Path().absarc(0, 0, r * .42, 0, TAU, true)); return cut(s, .26, .03) }, a = put(g, new Mesh(gear(16, .96), metal(c.muted, { metalness: .8, roughness: .25 })), -.52, -.22, 0), b = put(g, new Mesh(gear(10, .57), glow(c.accent, .25)), .97, .62, 0)
  return { g, w: 3.6, h: 2.9, tick: t => { const u = t * .4 + (1 - ease(t * .5)) * -3; a.rotation.z = u; b.rotation.z = -u * 1.6 + .2; g.scale.setScalar(ease(t * 1.4) || .001); g.rotation.set(-.3, .35 + sin(t * .4) * .2, 0) } }
}
const pad = (w: number, h: number, r: number) => { const s = new Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s }
/** What the user works for, on a stand whose ring closes with the progress. */
function prize(c: Colors, d: Data['prize']): Scene {
  const g = new Group(), o = put(g, new Group(), 0, .18, 0), box = (w: number, h: number, z: number, m: MeshStandardMaterial, x = 0, y = 0, k = 0) => put(o, new Mesh(new BoxGeometry(w, h, z), m), x, y, k), slab = (w: number, h: number, r: number, z: number, m: MeshStandardMaterial, x = 0, y = 0, k = 0) => put(o, new Mesh(cut(pad(w, h, r), z, .03), m), x, y, k), tube = (r: number, h: number, m: MeshStandardMaterial, x = 0, y = 0, k = 0) => put(o, new Mesh(new CylinderGeometry(r, r, h, 40), m), x, y, k), dark = metal(c.piece), steel = metal(c.muted, { metalness: .8, roughness: .25 }), hot = glow(c.accent, .3), gold = metal(c.warn, { metalness: .7, roughness: .3 })
  if (d.look === 'console') {
    slab(1.6, 1, .05, .12, dark); box(1.38, .78, .02, glow(c.gain, .5), 0, 0, .1); for (const [x, m] of [[-1.03, hot], [1.03, glow(c.blue, .3)]] as const) { slab(.36, 1, .17, .14, m, x); const st = tube(.1, .1, dark, x, x < 0 ? .22 : -.16, .15); st.rotation.x = PI / 2; for (const [i, j] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) put(o, new Mesh(new SphereGeometry(.034, 14, 10), dark), x + i * .075, (x < 0 ? -.18 : .22) + j * .075, .11) }
    for (const [i, h] of [.25, .4, .32, .55].entries()) box(.16, h, .03, hot, -.4 + i * .27, -.3 + h / 2, .12)
  } else if (d.look === 'screen') { slab(2.1, 1.22, .06, .1, dark, 0, .15); box(1.92, 1.04, .02, metal(c.deep), 0, .15, .09); for (const [i, h] of [.3, .5, .38, .7, .62, .85].entries()) box(.17, h, .03, i % 3 === 2 ? hot : glow(c.gain, .4), -.72 + i * .29, -.3 + h / 2, .11); box(.16, .4, .08, steel, 0, -.68, -.05); box(.8, .06, .45, steel, 0, -.88) }
  else if (d.look === 'trip') {
    const f = tube(.2, 1.5, steel); f.rotation.z = PI / 2; const n = put(o, new Mesh(new SphereGeometry(.2, 28, 18), steel), .75); n.scale.x = 1.7; const q = put(o, new Mesh(new ConeGeometry(.2, .55, 32), steel), -1.02); q.rotation.z = PI / 2
    const wing = (k: number) => { const s = new Shape(); s.moveTo(.28 * k, 0); s.lineTo(-.3 * k, 1.15 * k); s.lineTo(-.52 * k, 1.15 * k); s.lineTo(-.26 * k, 0); s.closePath(); return cut(s, .05, .015) }; for (const a of [1, -1]) { const m = put(o, new Mesh(wing(1), hot), .1, 0, a * .12); m.rotation.x = a * PI / 2; const u = put(o, new Mesh(wing(.42), hot), -.98, .06, 0); u.rotation.x = a * PI / 2 } put(o, new Mesh(wing(.5), hot), -.95, .1, 0); o.rotation.z = .22
  } else if (d.look === 'book') { for (const z of [.17, -.17]) slab(1.1, 1.5, .05, .05, hot, 0, 0, z); box(1, 1.42, .26, metal('#EDE6D6', { metalness: 0, roughness: .8 }), .03); box(.07, 1.54, .38, hot, -.56); box(.56, .09, .02, gold, .03, .34, .24); box(.36, .06, .02, gold, .03, .16, .24) }
  else if (d.look === 'sport') { const bar = tube(.075, 2.3, steel); bar.rotation.z = PI / 2; for (const a of [1, -1]) for (const [x, r, m] of [[.6, .52, hot], [.79, .42, dark], [.95, .32, hot]] as const) { const p = tube(r, .15, m, a * x); p.rotation.z = PI / 2 } }
  else if (d.look === 'coins') for (const [x, z, n] of [[-.42, .1, 9], [.36, -.2, 6], [.3, .5, 3]] as const) for (let i = 0; i < Math.ceil(n * max(.2, d.part)); i++) tube(.33, .115, gold, x + rnd(i + n) * .05, -.85 + i * .135, z + rnd(i * 3 + n) * .05)
  else { box(1.25, 1, 1.25, dark, 0, -.32); box(1.38, .24, 1.38, metal(c.muted), 0, .26); for (const r of [0, PI / 2]) { const b = box(.24, 1.28, 1.41, hot, 0, -.24); b.rotation.y = r } for (const a of [1, -1]) { const b = put(o, new Mesh(new TorusGeometry(.2, .065, 14, 36), hot), a * .21, .55, 0); b.rotation.z = a * .5 } }
  put(g, new Mesh(new CylinderGeometry(1.2, 1.3, .16, 64), metal(c.piece)), 0, -1.02, 0)
  const flat = (a: number, z: number, m: MeshStandardMaterial) => { const r = put(g, new Mesh(cut(arc(1.42, 1.58, 0, a), z, .012), m), 0, -1.04, 0); r.rotation.x = -PI / 2 }; flat(TAU - .001, .05, metal(c.piece)); if (d.part > .01) flat(min(TAU - .002, TAU * d.part), .11, glow(d.part >= 1 ? c.gain : c.accent, .5))
  const bits = d.win ? Array.from({ length: 40 }, (_, i) => put(g, new Mesh(new BoxGeometry(.07, .07, .07), glow(i % 3 ? c.accent : c.gain, .7)))) : []
  return { g, w: 3.7, h: 3.7, tick: t => {
    const k = back(t * 1.2); o.scale.setScalar(max(.001, k)); o.position.y = .18 + sin(t * 1.3) * .05; o.rotation.y = d.win ? (1 - ease(t * .45)) * -TAU * 2 + sin(t * .8) * .4 : (1 - ease(t * .6)) * -PI + sin(t * .55) * .55; g.position.y = .2; g.rotation.x = .3
    bits.forEach((x, i) => { const u = t - .5, a = rnd(i) * TAU; x.visible = u > 0 && u < 2; if (!x.visible) return; const q = 1 - (1 - u / 2) ** 2, r = .5 + rnd(i + 50) * 1.5; x.position.set(cos(a) * r * q, .2 + (1 + rnd(i + 9)) * 1.3 * q - u * u * .6, sin(a) * r * q); x.rotation.set(u * 5, u * 4 + i, 0); x.scale.setScalar(1 - u / 2) })
  } }
}
export const SCENES: { [K in Name]: (c: Colors, d: Data[K]) => Scene } = { vault, city, orb, dial, medal, compass, shield, pages, gears, prize }
