// Keeps EditNova working without the internet. Pages and code: newest first. Pictures, fonts and AI files: kept once fetched.
const V = 'editnova-9a02e879', CORE = ["./","./lib.js?v=9a02e879","./lite.js?v=9a02e879","./words.js?v=9a02e879","./render.js?v=9a02e879","./templates.js?v=9a02e879","./app.js?v=9a02e879","./motion.js?v=9a02e879","./tools.js?v=9a02e879","./extras.js?v=9a02e879","./planner.js?v=9a02e879","./after.js?v=9a02e879","./style.css?v=9a02e879","./fonts.css?v=9a02e879","./welcome.js"];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('editnova-') && k !== V && k !== 'editnova-big').map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  const big = /\/(models|ort|fonts|img|welcome|vendor|logo)\/|mediabunny/.test(u.pathname);
  e.respondWith(big ? caches.match(e.request, { ignoreSearch: true }).then(h => h || fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open('editnova-big').then(x => x.put(e.request, c)).catch(() => {}); } return r; }))
    : fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)).catch(() => {}); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('./'))));
});
