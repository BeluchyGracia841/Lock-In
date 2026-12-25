import { PDFDocument, rgb, StandardFonts, type PDFFont } from 'pdf-lib'
import type { Report } from './report'
const INK = rgb(.09, .1, .15), GREY = rgb(.42, .44, .5), LINE = rgb(.87, .88, .91), HOT = rgb(.85, .29, .16), GREEN = rgb(.07, .5, .36), PALE = rgb(.8, .82, .86)
/** A4 page with the fonts every reader has. They hold Western letters only: other signs, such as emoji, are dropped. */
export async function pdf(r: Report): Promise<Uint8Array> {
  const doc = await PDFDocument.create(), f = await doc.embedFont(StandardFonts.Helvetica), b = await doc.embedFont(StandardFonts.HelveticaBold), W = 595, H = 842, M = 48, set = new Set(f.getCharacterSet())
  const clean = (s: string) => [...s.replace(/[\u202f\u00a0\u2009]/g, ' ').replace(/[\r\n\t]+/g, ' ')].filter(c => set.has(c.codePointAt(0)!)).join('')
  let p = doc.addPage([W, H]), y = H - M
  const room = (n: number) => { if (y - n < M + 14) { p = doc.addPage([W, H]); y = H - M } }
  const wrap = (s: string, font: PDFFont, size: number, w: number) => { const out: string[] = []; let cur = ''; for (let word of clean(s).split(' ')) { while (font.widthOfTextAtSize(word, size) > w) { let n = word.length - 1; while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > w) n--; if (cur) out.push(cur); out.push(word.slice(0, n)); cur = ''; word = word.slice(n) } const next = cur ? `${cur} ${word}` : word; if (font.widthOfTextAtSize(next, size) > w) { out.push(cur); cur = word } else cur = next } return cur ? [...out, cur] : out }
  const text = (s: string, o: { size?: number; font?: PDFFont; color?: ReturnType<typeof rgb>; x?: number; w?: number; gap?: number } = {}) => { const { size = 10.5, font = f, color = INK, x = M, w = W - M - x, gap = 4 } = o; for (const l of wrap(s, font, size, w)) { room(size + gap); y -= size; p.drawText(l, { x, y, size, font, color }); y -= gap } }
  doc.setTitle(`Lock In - ${r.title}`); doc.setCreator('Lock In')
  p.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: HOT }); text('LOCK IN', { size: 10, font: b, color: HOT, gap: 8 }); text(r.title, { size: 25, font: b, gap: 7 }); text(r.sub, { color: GREY, gap: 14 }); text(r.verdict, { size: 12, font: b, gap: 5 }); y -= 14
  const C = 4, cw = (W - 2 * M) / C; for (let i = 0; i < r.figures.length; i += C) { room(56); r.figures.slice(i, i + C).forEach((g, k) => { const x = M + k * cw; p.drawText(clean(g.label), { x, y: y - 9, size: 8.5, font: f, color: GREY }); p.drawText(clean(g.value), { x, y: y - 27, size: 15, font: b, color: INK }); if (g.delta) p.drawText(clean(g.delta), { x, y: y - 39, size: 8.5, font: f, color: g.up === undefined ? GREY : g.up ? GREEN : HOT }) }); y -= 54 }
  for (const s of r.sections) {
    y -= 8; room(s.bars ? 120 : 62); p.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: .7, color: LINE }); y -= 13; text(s.h, { size: 13, font: b, gap: 8 })
    if (s.intro) text(s.intro)
    if (s.bars?.length) { const h = 62, n = s.bars.length, step = Math.min(22, (W - 2 * M) / n), base = y - h; s.bars.forEach((v, i) => p.drawRectangle({ x: M + i * step, y: base, width: Math.max(1, step * .72), height: Math.max(1.2, v.v / 100 * h), color: v.on ? GREEN : PALE })); p.drawLine({ start: { x: M, y: base + h * .7 }, end: { x: M + n * step, y: base + h * .7 }, thickness: .6, color: HOT, dashArray: [3, 3] }); p.drawText('70', { x: M + n * step + 4, y: base + h * .7 - 3, size: 8, font: f, color: HOT }); y = base - 12; p.drawText(clean(s.bars[0].label), { x: M, y, size: 8, font: f, color: GREY }); if (n > 4) { const e = clean(s.bars[n - 1].label); p.drawText(e, { x: M + n * step - f.widthOfTextAtSize(e, 8), y, size: 8, font: f, color: GREY }) } y -= 8 }
    if (s.rows) { const cols = [M, W - M - 170, W - M - 80], row = (c: string[], font: PDFFont, color: typeof INK) => { const l = wrap(c[0], font, 10, cols[1] - M - 12); room(l.length * 13 + 5); const top = y; l.forEach((z, i) => p.drawText(z, { x: M, y: top - 10 - i * 13, size: 10, font, color })); c.slice(1).forEach((z, i) => p.drawText(clean(z), { x: cols[i + 1], y: top - 10, size: 10, font, color })); y -= Math.max(1, l.length) * 13 + 4 }; row(s.head!, f, GREY); s.rows.forEach(c => row(c, f, INK)) }
    for (const l of s.list ?? []) { room(30); p.drawCircle({ x: M + 3, y: y - 7, size: 1.8, color: HOT }); text(l.text, { x: M + 14, gap: 3 }); if (l.sub) text(l.sub, { x: M + 14, color: GREY, size: 9.5, gap: 3 }); y -= 5 }
  }
  const pages = doc.getPages(); pages.forEach((q, i) => q.drawText(`Lock In   ${i + 1} / ${pages.length}`, { x: M, y: 26, size: 8, font: f, color: GREY }))
  return doc.save()
}
