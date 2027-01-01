// Keeps EditNova working without the internet. Pages and code: newest first. Pictures, fonts and AI files: kept once fetched.
const V = 'editnova-ac0dc6b2', CORE = ["./","./lib.js?v=ac0dc6b2","./lite.js?v=ac0dc6b2","./words.js?v=ac0dc6b2","./render.js?v=ac0dc6b2","./templates.js?v=ac0dc6b2","./app.js?v=ac0dc6b2","./motion.js?v=ac0dc6b2","./tools.js?v=ac0dc6b2","./extras.js?v=ac0dc6b2","./planner.js?v=ac0dc6b2","./after.js?v=ac0dc6b2","./style.css?v=ac0dc6b2","./fonts.css?v=ac0dc6b2","./welcome.js"];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('editnova-') && k !== V && k !== 'editnova-big').map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  const big = /\/(models|ort|fonts|img|welcome|vendor|logo)\/|mediabunny/.test(u.pathname);
  e.respondWith(big ? caches.match(e.request, { ignoreSearch: true }).then(h => h || fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open('editnova-big').then(x => x.put(e.request, c)).catch(() => {}); } return r; }))
    : fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)).catch(() => {}); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('./'))));
});
