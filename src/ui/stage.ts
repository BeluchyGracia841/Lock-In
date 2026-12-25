import { AmbientLight, DirectionalLight, Group, PerspectiveCamera, PMREMGenerator, PointLight, Raycaster, Scene as World, Vector2, WebGLRenderer, type InstancedMesh, type Material, type Mesh, type MeshBasicMaterial } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { SCENES, type Colors, type Data, type Name, type Scene } from './scenes'

const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim()
const free = (g: Group) => g.traverse(o => { const m = o as Mesh; m.geometry?.dispose(); if ((o as InstancedMesh).isInstancedMesh) (o as InstancedMesh).dispose(); for (const x of [m.material].flat()) if (x) { (x as MeshBasicMaterial).map?.dispose(); (x as Material).dispose() } })
export type Hit = (i: number | undefined, click: boolean) => void
const spare: Stage[] = []

/** One canvas with its renderer. Pages borrow it and give it back, so the browser never holds many. */
export class Stage {
  static take() { return spare.pop() ?? new Stage() }
  readonly canvas = document.createElement('canvas'); onHit?: Hit; still = false
  private r = new WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true }); private world = new World(); private cam = new PerspectiveCamera(28, 1, .1, 80); private rig = new Group(); private cur?: Scene
  private key = new DirectionalLight('#fff', 2); private rim = new PointLight('#fff', 40, 40); private raf = 0; private born = 0; private mx = 0; private my = 0; private spin = 0; private speed = 0; private drag?: { x: number; far: number }; private seen = false; private last?: number; private slow = 0; private prev = 0; private ray = new Raycaster(); private ro = new ResizeObserver(() => this.size())
  private io = new IntersectionObserver(e => { this.seen = e.at(-1)!.isIntersecting; this.run() })
  constructor() {
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); this.cam.position.z = 14; const p = new PMREMGenerator(this.r); this.world.environment = p.fromScene(new RoomEnvironment(), .04).texture; p.dispose()
    this.key.position.set(3, 5, 8); this.rim.position.set(-5, 3, -2); this.world.add(this.rig, new AmbientLight('#fff', .12), this.key, this.rim); const c = this.canvas
    c.addEventListener('pointerdown', e => { this.drag = { x: e.clientX, far: 0 }; c.setPointerCapture(e.pointerId) })
    c.addEventListener('pointermove', e => { if (this.drag) { const d = e.clientX - this.drag.x; this.drag.x = e.clientX; this.drag.far += Math.abs(d); this.speed = d * .011; this.spin += this.speed } else if (this.cur?.hit && e.pointerType === 'mouse') this.point(e, false) })
    c.addEventListener('pointerup', e => { if (this.drag && this.drag.far < 6 && this.cur?.hit) this.point(e, true); this.drag = undefined })
    c.addEventListener('pointercancel', () => { this.drag = undefined }); c.addEventListener('pointerleave', () => { if (this.last !== undefined) { this.last = undefined; this.onHit?.(undefined, false) } })
  }
  private move = (e: PointerEvent) => { this.mx = e.clientX / innerWidth - .5; this.my = e.clientY / innerHeight - .5 }
  private point(e: PointerEvent, click: boolean) { const b = this.canvas.getBoundingClientRect(); this.ray.setFromCamera(new Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam); const i = this.cur!.hit!(this.ray); if (click || i !== this.last) { this.last = i; this.onHit?.(i, click) } }
  enter(host: HTMLElement) { host.append(this.canvas); this.spin = this.speed = 0; this.ro.observe(this.canvas); this.io.observe(this.canvas); addEventListener('pointermove', this.move, { passive: true }); document.addEventListener('visibilitychange', this.run) }
  leave() { cancelAnimationFrame(this.raf); this.drop(); this.onHit = this.last = this.drag = undefined; this.seen = false; this.ro.disconnect(); this.io.disconnect(); removeEventListener('pointermove', this.move); document.removeEventListener('visibilitychange', this.run); this.r.clear(); this.canvas.remove(); spare.push(this) }
  /** `replay` starts the entrance again; without it the object simply takes its new shape. */
  show<K extends Name>(name: K, data: Data[K], replay: boolean) {
    const dark = document.documentElement.dataset.theme !== 'light', c: Colors = { accent: css('--accent-3d'), gain: css('--gain-3d'), loss: css('--loss'), warn: css('--warn-3d'), ink: css('--ink'), muted: css('--metal'), piece: css('--piece'), deep: css('--deep'), blue: '#6C8CFF' }
    this.drop(); this.world.environmentIntensity = dark ? .38 : .5; this.key.intensity = dark ? 1.25 : 1.2; this.rim.color.set(c.accent); this.rim.intensity = dark ? 45 : 12
    this.cur = SCENES[name](c, data); this.rig.add(this.cur.g); if (replay || !this.born) this.born = performance.now(); this.canvas.style.cursor = this.cur.hit ? 'default' : 'grab'; this.size(); this.run()
  }
  private drop() { if (this.cur) { this.cur.g.removeFromParent(); free(this.cur.g); this.cur = undefined } }
  private size() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || !this.cur) return
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); const vh = 2 * 14 * Math.tan(Math.PI * 14 / 180), vw = vh * w / h
    this.rig.scale.setScalar(Math.min(vw / this.cur.w, vh / this.cur.h)); this.draw(performance.now())
  }
  private run = () => { cancelAnimationFrame(this.raf); if (this.still) this.draw(performance.now()); else if (!document.hidden && this.seen && this.cur) this.raf = requestAnimationFrame(this.loop) }
  /** A device that cannot keep up gets fewer pixels, then half the frames. */
  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop); const d = now - this.prev; if (this.slow > 90 && d < 30) return
    this.prev = now; if (d < 400 && this.slow < 91) { this.slow = d > 26 ? this.slow + 1 : Math.max(0, this.slow - 1); if (this.slow === 45) { this.r.setPixelRatio(1); this.size() } } this.draw(now)
  }
  private draw(now: number) {
    if (!this.cur) return
    this.cur.tick(this.still ? 6 : Math.max(0, now - this.born) / 1000)
    if (this.still) this.rig.rotation.set(0, 0, 0)
    else {
      if (!this.drag) { this.speed *= .95; this.spin += this.speed; const home = Math.round(this.spin / (Math.PI * 2)) * Math.PI * 2; this.spin += (home - this.spin) * .03 }
      this.rig.rotation.y += (this.mx * .5 + this.spin - this.rig.rotation.y) * .12; this.rig.rotation.x += (this.my * .3 - this.rig.rotation.x) * .08
    }
    this.r.render(this.world, this.cam)
  }
}
