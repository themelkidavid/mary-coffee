// Vite replaces this list with exact, content-versioned URLs for this release.
const files = new Set(["assets/index-CQQcmkkM.js","assets/Botanical-M7hc8S4r.js","estate.avif?rev=65fbb37fa6a6ca95","estate-mobile.avif?rev=179d9c144e75f0c5"].map(file => new URL(file, self.registration.scope).href))
const name = 'mary-coffee-static-v1'

async function save(cache, url, response) {
  if (response.ok && response.status === 200 && !response.redirected &&
      /^(image\/avif|(?:text|application)\/javascript)\b/i.test(response.headers.get('content-type') || '')) {
    await cache.put(url, response)
  }
}

self.addEventListener('install', event => {
  // Reuse already loaded assets without downloading the other screen size or 3D engine.
  event.waitUntil((async () => {
    const cache = await caches.open(name)
    await Promise.allSettled([...files].map(async url => {
      if (await cache.match(url)) return
      const response = await fetch(url, { mode: 'same-origin', cache: 'only-if-cached' })
      await save(cache, url, response)
    }))
  })().catch(() => {}))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(name)
    for (const request of await cache.keys()) {
      if (!files.has(request.url)) await cache.delete(request)
    }
    await self.clients.claim()
  })().catch(() => {}))
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !files.has(request.url) ||
      request.mode === 'navigate' || request.headers.has('range') ||
      ['reload','no-store','no-cache'].includes(request.cache)) return
  const cache = caches.open(name).catch(() => null)
  let write
  const result = (async () => {
    const store = await cache
    const hit = store && await store.match(request).catch(() => null)
    if (hit) return hit
    const response = await fetch(request)
    if (store) write = save(store, request.url, response.clone()).catch(() => {})
    return response
  })()
  event.respondWith(result)
  event.waitUntil(result.then(() => write, () => {}))
})
