// オフラインでもアプリを開けるようにするService Worker。
// 会のデータはlocalStorageにあるため、ここでは画面とアセットだけを保存する。
const PREFIX = 'roulette-pay-'
const CACHE = PREFIX + (new URL(self.location.href).searchParams.get('v') || 'dev')
const PAGES = ['/', '/event', '/event/roulette']
const EXTRAS = ['/manifest.json', '/icon-192.png', '/icon-512.png']

async function precache() {
    const cache = await caches.open(CACHE)
    const assets = new Set(EXTRAS)
    for (const page of PAGES) {
        const response = await fetch(page, { cache: 'reload' })
        if (!response.ok) throw new Error(`${page}: ${response.status}`)
        await cache.put(page, response.clone())
        const html = await response.text()
        for (const [url] of html.matchAll(/\/_next\/static\/[^"'\\\s<>)]+/g)) assets.add(url)
    }
    await cache.addAll([...assets])
}

async function networkFirst(request, page) {
    const cache = await caches.open(CACHE)
    try {
        const response = await fetch(request)
        if (response.ok && !response.redirected) await cache.put(page, response.clone())
        return response
    } catch (error) {
        const cached = await cache.match(page)
        if (cached) return cached
        throw error
    }
}

async function cacheFirst(request) {
    const cache = await caches.open(CACHE)
    const cached = await cache.match(request)
    if (cached) return cached
    const response = await fetch(request)
    if (response.ok) await cache.put(request, response.clone())
    return response
}

self.addEventListener('install', (event) => event.waitUntil(precache()))

self.addEventListener('activate', (event) =>
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key.startsWith(PREFIX) && key !== CACHE)
                        .map((key) => caches.delete(key))
                )
            )
            .then(() => self.clients.claim())
    )
)

self.addEventListener('fetch', (event) => {
    const { request } = event
    const url = new URL(request.url)
    if (request.method !== 'GET' || url.origin !== self.location.origin) return

    if (request.mode === 'navigate') {
        // どの会でも同じ画面を使うため、?id= を除いたパスで保存する
        if (PAGES.includes(url.pathname)) event.respondWith(networkFirst(request, url.pathname))
    } else if (url.pathname.startsWith('/_next/static/') || EXTRAS.includes(url.pathname)) {
        event.respondWith(cacheFirst(request))
    }
})
