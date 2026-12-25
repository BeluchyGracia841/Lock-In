import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'

/** Emits a service worker that keeps every built file, so the app opens offline. */
const offline = () => ({
  name: 'offline', apply: 'build' as const,
  generateBundle(this: any, _o: unknown, bundle: Record<string, unknown>) {
    const files = Object.keys(bundle).filter(f => !/\.(map|woff)$/.test(f) && f !== 'index.html').map(f => '/' + f), list = ['/', '/manifest.webmanifest', '/icon.svg', '/icon-180.png', '/icon-192.png', '/icon-512.png', ...files]
    const version = createHash('sha256').update(list.join() + '1').digest('hex').slice(0, 10)
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const V='lockin-${version}',F=${JSON.stringify(list)};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lockin-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():self.clients.openWindow('/')))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(r.mode==='navigate')return e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put('/',c))}return x}).catch(()=>caches.match('/',{ignoreVary:true})));
e.respondWith(caches.match(r,{ignoreVary:true}).then(h=>h||fetch(r)))});` })
  },
})
export default defineConfig({ plugins: [react(), offline()], build: { chunkSizeWarningLimit: 700 }, test: { environment: 'node', testTimeout: 30000 } })
