// The web edition's engine room. It does on the visitor's own device what server.py and engine.py do on the laptop.
// Designs, photos, videos and recordings are kept in this browser only. Nothing is sent anywhere.
window.LITE = (() => {
  const L = window.EN_LIB, say = t => window.toast?.(t), oops = t => { throw Error(t); }, wait = ms => new Promise(r => setTimeout(r, ms));
  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  const blobOf = (c, type = 'image/jpeg', q = .95) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('This device could not make that picture. Try a smaller size.')), type, q));
  const slug = (t, d) => String(t || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || d, tag = () => Math.random().toString(16).slice(2, 10).padEnd(8, '0');
  const phone = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform);

  // ---------- keeping things on this device ----------
  let db = null, kept = true; const memory = { files: new Map(), designs: new Map() };
  const opening = new Promise(ok => { try { const r = indexedDB.open('editnova-studio', 1); r.onupgradeneeded = () => { r.result.createObjectStore('files'); r.result.createObjectStore('designs'); }; r.onsuccess = () => { db = r.result; ok(); }; r.onerror = () => { kept = false; ok(); }; } catch { kept = false; ok(); } });
  const box_ = (store, mode, f) => new Promise((ok, no) => { const t = db.transaction(store, mode), r = f(t.objectStore(store)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(Error(t.error?.name === 'QuotaExceededError' ? 'This device is out of space for EditNova. Delete an old design or photo, then try again.' : 'This device could not save that. Please try again.')); });
  const put = async (store, k, v) => { memory[store].set(k, v); if (db) try { await box_(store, 'readwrite', s => s.put(v, k)); } catch (e) { memory[store].delete(k); throw e; } };
  const drop = async (store, k) => { memory[store].delete(k); if (db) await box_(store, 'readwrite', s => s.delete(k)); };
  const loaded = opening.then(async () => { if (db) for (const store of ['files', 'designs']) { const [K, V] = await Promise.all([box_(store, 'readonly', s => s.getAllKeys()), box_(store, 'readonly', s => s.getAll())]); K.forEach((k, i) => memory[store].set(k, V[i])); } });
  const file = id => memory.files.get(id) || oops('I can’t find that file any more.'), urls = new Map();
  const urlOf = id => { if (!urls.has(id)) urls.set(id, URL.createObjectURL(file(id).blob)); return urls.get(id); };
  const forget = async id => { if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); } await drop('files', id); };

  // ---------- where each picture, video or sound comes from ----------
  const stem = id => id.split('/').pop().replace(/\.\w+$/, ''), why = new Map();
  function link(path) {
    const u = new URL(path, 'https://x'), id = u.searchParams.get('id') || '';
    if (u.pathname.startsWith('/logo/')) return `./img/logo-${u.pathname.slice(6)}.webp`;
    if (u.pathname === '/api/clip') return urlOf(id);
    if (u.pathname === '/api/poster') return urlOf('poster:' + id);
    if (u.pathname === '/api/font') return urlOf('font:' + u.searchParams.get('name'));
    if (u.pathname === '/api/sound') { const c = u.searchParams.get('clean'), real = id.replace(/^clip:/, ''); return c && memory.files.has(`clean:${c}:${id}`) ? urlOf(`clean:${c}:${id}`) : urlOf(real); }
    if (u.pathname === '/api/photo') {
      if (u.searchParams.get('cut')) { if (L.nocut.includes(stem(id))) { why.set(id, 'This ring’s edge can’t be separated without trimming it, so I’ve left the photo as it is.'); return Promise.reject(Error('cut')); } return L.precut.includes(stem(id)) && !id.startsWith('uploads/') ? `./img/cut/${stem(id)}.webp` : cutUrl(id); }
      return id.startsWith('uploads/') ? urlOf(id) : `./img/${+u.searchParams.get('side') <= 400 ? 's' : 'l'}/${stem(id)}.webp`;
    }
    return path;
  }
  const picture = async url => { const im = new Image(); im.src = await url; await im.decode(); return im; };
  const photo = id => picture(link('/api/photo?id=' + encodeURIComponent(id) + '&side=1600'));
  const pixels = (im, w, h) => { const c = make(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); return x.getImageData(0, 0, c.width, c.height); };

  // ---------- photo AI, in the background so the page never freezes ----------
  let worker = null, n_ = 0; const asked = new Map();
  function ai(what, d = {}) {
    if (!worker) { worker = new Worker('./ai.js', { type: 'module' }); worker.onmessage = ({ data: m }) => { const q = asked.get(m.id); if (!q) return; if (m.say) return q.say(m.say); asked.delete(m.id); m.bad ? (console.warn(m.why), q.no(Error(m.bad))) : q.ok(m.ok); }; worker.onerror = () => { for (const q of asked.values()) q.no(Error('This browser is too old for the photo AI. Please update it, or use Chrome or Safari.')); asked.clear(); worker = null; }; }
    return new Promise((ok, no) => { const id = ++n_; asked.set(id, { ok, no, say: hush ? hush : say }); worker.postMessage({ id, what, ...d }); });
  }
  let hush = null; // the eraser shows progress inside its own window

  const blur1 = (a, w, h, r) => { // box blur, same cost for any size
    const t = new Float32Array(a.length), o = new Float32Array(a.length);
    for (let y = 0; y < h; y++) { let s = 0, n = 0; for (let x = -r; x < w; x++) { if (x + r < w) { s += a[y * w + x + r]; n++; } if (x - r - 1 >= 0) { s -= a[y * w + x - r - 1]; n--; } if (x >= 0) t[y * w + x] = s / n; } }
    for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let y = -r; y < h; y++) { if (y + r < h) { s += t[(y + r) * w + x]; n++; } if (y - r - 1 >= 0) { s -= t[(y - r - 1) * w + x]; n--; } if (y >= 0) o[y * w + x] = s / n; } }
    return o;
  };
  function stretch(a, w, h, W, H) { const o = new Float32Array(W * H); for (let y = 0; y < H; y++) { const v = Math.min(h - 1, Math.max(0, (y + .5) * h / H - .5)), y0 = v | 0, y1 = Math.min(h - 1, y0 + 1), fy = v - y0; for (let x = 0; x < W; x++) { const u = Math.min(w - 1, Math.max(0, (x + .5) * w / W - .5)), x0 = u | 0, x1 = Math.min(w - 1, x0 + 1), fx = u - x0; o[y * W + x] = (a[y0 * w + x0] * (1 - fx) + a[y0 * w + x1] * fx) * (1 - fy) + (a[y1 * w + x0] * (1 - fx) + a[y1 * w + x1] * fx) * fy; } } return o; }
  // The AI's answer is small and soft. This follows the photo's own edges to make it crisp.
  function crisp(mask, n, D) {
    const { width: w, height: h, data: d } = D, k = Math.min(1, 900 / Math.max(w, h)), sw = Math.round(w * k), sh = Math.round(h * k), c = make(w, h); c.getContext('2d').putImageData(D, 0, 0);
    const S = pixels(c, sw, sh).data, g = new Float32Array(sw * sh), p = stretch(mask, n, n, sw, sh); for (let i = 0; i < g.length; i++) g[i] = (S[i * 4] * .3 + S[i * 4 + 1] * .59 + S[i * 4 + 2] * .11) / 255;
    const r = Math.max(3, Math.round(Math.max(sw, sh) / 110)), e = 2e-4, mul = (a, b) => a.map((v, i) => v * b[i]), mg = blur1(g, sw, sh, r), mp = blur1(p, sw, sh, r), gp = blur1(mul(g, p), sw, sh, r), gg = blur1(mul(g, g), sw, sh, r);
    const A = mg.map((m, i) => (gp[i] - m * mp[i]) / (gg[i] - m * m + e)), B = mg.map((m, i) => mp[i] - A[i] * m), a = stretch(blur1(A, sw, sh, r), sw, sh, w, h), b = stretch(blur1(B, sw, sh, r), sw, sh, w, h), base = stretch(mask, n, n, w, h);
    return a.map((v, i) => { let q = v * (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255 + b[i]; if (base[i] > .97) q = Math.max(q, .97); if (base[i] < .02) q = Math.min(q, .03); return Math.min(1, Math.max(0, (q - .12) / .76)); });
  }
  // A plain studio background is followed in from the edges, so the gap inside a ring opens up too.
  function plain(D, a) {
    const { width: w, height: h, data: d } = D, N = w * h, R = [[], [], []]; for (let i = 0; i < w; i += 3) for (const q of [i, (h - 1) * w + i]) for (let c = 0; c < 3; c++) R[c].push(d[q * 4 + c]); for (let y = 0; y < h; y += 3) for (const q of [y * w, y * w + w - 1]) for (let c = 0; c < 3; c++) R[c].push(d[q * 4 + c]);
    const sd = v => { const m = v.reduce((a, b) => a + b) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length); }; if (Math.max(...R.map(sd)) > 16) return a;
    const mid = R.map(v => v.sort((a, b) => a - b)[v.length >> 1]), ok = new Uint8Array(N), seen = new Int32Array(N), st = new Int32Array(N), near = (i, j) => Math.abs(d[i * 4] - d[j * 4]) + Math.abs(d[i * 4 + 1] - d[j * 4 + 1]) + Math.abs(d[i * 4 + 2] - d[j * 4 + 2]);
    for (let i = 0; i < N; i++) ok[i] = Math.max(Math.abs(d[i * 4] - mid[0]), Math.abs(d[i * 4 + 1] - mid[1]), Math.abs(d[i * 4 + 2] - mid[2])) < 30 && a[i] < .98 ? 1 : 0;
    let lab = 0; const good = [0]; for (let s0 = 0; s0 < N; s0++) { if (!ok[s0] || seen[s0]) continue; lab++; let n = 0, k = 0, edge = false, soft = 0; st[n++] = s0; seen[s0] = lab; while (k < n) { const i = st[k++], x = i % w, y = i / w | 0; if (!x || !y || x === w - 1 || y === h - 1) edge = true; soft += a[i]; for (const j of [x && i - 1, x < w - 1 && i + 1, y && i - w, y < h - 1 && i + w]) if (j > 0 && ok[j] && !seen[j] && near(i, j) < 10) { seen[j] = lab; st[n++] = j; } } good[lab] = edge && n > 50 || n > N * .008 && soft / n < .75; }
    const g = new Float32Array(N); for (let i = 0; i < N; i++) g[i] = seen[i] && good[seen[i]] ? 0 : 1; const s = blur1(g, w, h, 1); return a.map((v, i) => Math.min(v > .5 || g[i] && v > .2 ? Math.max(v, g[i] ? v : 0) : v, Math.min(1, s[i] * 1.5)));
  }
  async function subject(im, W, H) { const q = pixels(im, 320, 320), r = await ai('subject', { px: q.data }); if (!r.clear) oops('I couldn’t find a clear subject in this photo. Try one where the person or object stands out.'); const D = pixels(im, W, H); return { D, a: crisp(r.mask, 320, D) }; }
  const cuts = new Map();
  function cutUrl(id) {
    if (memory.files.has('cut:' + id)) return urlOf('cut:' + id); if (cuts.has(id)) return cuts.get(id);
    const go = (async () => {
      const im = await photo(id), k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), W = Math.round(im.naturalWidth * k), H = Math.round(im.naturalHeight * k); let { D, a } = await subject(im, W, H); a = plain(D, a);
      const d = D.data, solid = a.map(v => v > .96 ? 1 : 0), r = Math.max(2, Math.round(Math.max(W, H) / 200)), sw = blur1(solid, W, H, r), ch = [0, 1, 2].map(c => blur1(solid.map((v, i) => v * d[i * 4 + c]), W, H, r)); // no pale rim left from the old background
      for (let i = 0; i < a.length; i++) { if (a[i] < .96 && sw[i] > .02) { const m = Math.min(1, (1 - a[i]) * 1.4); for (let c = 0; c < 3; c++) d[i * 4 + c] = d[i * 4 + c] * (1 - m) + ch[c][i] / sw[i] * m; } d[i * 4 + 3] = a[i] * 255; }
      const c = make(W, H); c.getContext('2d').putImageData(D, 0, 0); await put('files', 'cut:' + id, { blob: await blobOf(c, 'image/png') }).catch(e => { throw e; }); return urlOf('cut:' + id);
    })(); go.catch(e => { why.set(id, e.message); cuts.delete(id); }); cuts.set(id, go); return go;
  }

  // ---------- photos ----------
  async function addPhoto(blob, name) {
    let im; try { im = await createImageBitmap(blob); } catch { try { im = await picture(URL.createObjectURL(blob)); } catch { oops(/\.hei[cf]$/i.test(name || '') ? 'This browser can’t open iPhone HEIC photos. Open EditNova on the iPhone itself, or share the photo as a JPG.' : 'I can’t open this file as a photo. Please use a JPG, PNG or WEBP photo.'); } }
    const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight, k = Math.min(1, 3000 / Math.max(w, h)), c = make(w * k, h * k), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
    const q = pixels(c, 64, 64).data; let see = false; for (let i = 3; i < q.length; i += 4) if (q[i] < 250) see = true; // redrawing also removes the place and time hidden inside phone photos
    return keepPhoto(c, slug((name || 'photo').replace(/\.\w+$/, ''), 'photo'), see);
  }
  async function keepPhoto(c, name, see) { const id = `uploads/${name.slice(0, 40)}-${tag()}.${see ? 'png' : 'jpg'}`; await put('files', id, { blob: await blobOf(c, see ? 'image/png' : 'image/jpeg', .95), at: Date.now() }); navigator.storage?.persist?.(); return id; }
  const family = (id, t) => stem(id).replace(/(-(erased|cropped|blurred|pop|sharp))*(-[0-9a-f]{8})?$/, '').slice(0, 28) + '-' + t;
  async function change(d) {
    const im = await photo(d.id), W0 = im.naturalWidth, H0 = im.naturalHeight, amount = Math.min(100, Math.max(1, +d.amount || 50));
    if (d.kind === 'crop') {
      const turn = +d.angle || 0, q = Math.round(turn / 90) * 90, odd = q % 180 !== 0, w = odd ? H0 : W0, h = odd ? W0 : H0, a = Math.abs((turn - q) * Math.PI / 180), k = 1 / Math.max(Math.cos(a) + Math.sin(a) * h / w, Math.cos(a) + Math.sin(a) * w / h), cw = w * k, ch = h * k, [bx, by, bw, bh] = (d.box || [0, 0, 1, 1]).map(v => Math.min(1, Math.max(0, +v)));
      const c = make(cw * bw, ch * bh), x = c.getContext('2d'); if (c.width < 20 || c.height < 20) oops('That crop is too small.'); x.imageSmoothingQuality = 'high'; x.translate(cw / 2 - bx * cw, ch / 2 - by * ch); x.rotate(turn * Math.PI / 180); x.drawImage(im, -W0 / 2, -H0 / 2); return keepPhoto(c, family(d.id, 'cropped'), /\.png$/.test(d.id));
    }
    const k = Math.min(1, 2400 / Math.max(W0, H0)), W = Math.round(W0 * k), H = Math.round(H0 * k), c = make(W, H), x = c.getContext('2d');
    if (d.kind === 'sharp') { const D = pixels(im, W, H), p = D.data, r = Math.max(1, Math.round(Math.max(W, H) / 1400)), f = amount * .014; for (let q = 0; q < 3; q++) { const a = new Float32Array(W * H); for (let i = 0; i < a.length; i++) a[i] = p[i * 4 + q]; const b = blur1(a, W, H, r); for (let i = 0; i < a.length; i++) { const v = a[i] - b[i]; if (Math.abs(v) > 2) p[i * 4 + q] = a[i] + v * f; } } x.putImageData(D, 0, 0); return keepPhoto(c, family(d.id, 'sharp')); }
    if (!['blur', 'pop'].includes(d.kind)) oops('I don’t know that photo tool.');
    const { D, a } = await subject(im, W, H), p = D.data;
    if (d.kind === 'pop') for (let i = 0; i < a.length; i++) { const g = p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11; for (let q = 0; q < 3; q++) p[i * 4 + q] = p[i * 4 + q] * a[i] + g * (1 - a[i]); }
    else { const r = Math.round(Math.max(W, H) * amount / 3000), z = a.map(v => 1 - v + 1e-3), zz = blur1(blur1(z, W, H, r), W, H, r); for (let q = 0; q < 3; q++) { const b = blur1(blur1(z.map((v, i) => v * p[i * 4 + q]), W, H, r), W, H, r); for (let i = 0; i < a.length; i++) p[i * 4 + q] = p[i * 4 + q] * a[i] + b[i] / Math.max(1e-3, zz[i]) * (1 - a[i]); } }
    x.putImageData(D, 0, 0); return keepPhoto(c, family(d.id, d.kind === 'pop' ? 'pop' : 'blurred'));
  }
  let seen = '';
  async function pick(id, points) { // one tap selects a whole object
    const im = await photo(id), k = 1024 / Math.max(im.naturalWidth, im.naturalHeight), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
    if (seen !== id) { seen = ''; await ai('look', { px: pixels(im, w, h).data, w, h }); seen = id; }
    const r = await ai('pick', { points }); if (!r.mask.some(Boolean)) oops('I couldn’t select that. Tap nearer the middle of it, or paint over it.');
    const c = make(w, h), D = new ImageData(w, h); for (let i = 0; i < w * h; i++) { D.data[i * 4] = D.data[i * 4 + 1] = D.data[i * 4 + 2] = r.mask[i]; D.data[i * 4 + 3] = 255; } c.getContext('2d').putImageData(D, 0, 0); return c;
  }
  async function erase(id, maskBlob, colour) {
    const im = await photo(id), k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), W = Math.round(im.naturalWidth * k), H = Math.round(im.naturalHeight * k), D = pixels(im, W, H), m = pixels(await createImageBitmap(maskBlob), W, H).data, see = /\.png$/.test(id);
    let hole = new Float32Array(W * H), n = 0; for (let i = 0; i < hole.length; i++) if (m[i * 4] > 100) { hole[i] = 1; n++; } if (n < 12) oops('Please tap or paint over what you want to erase first.'); if (n > W * H * .6) oops('That’s most of the photo. Please mark a smaller part, or use Remove background.');
    const c = make(W, H), x = c.getContext('2d'), grow = r => blur1(hole, W, H, r).map(v => v > .004 ? 1 : 0);
    if (/^#[0-9a-f]{6}$/i.test(colour || '')) {
      const p = D.data, r = Math.round(Math.max(W, H) / 20), g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = (p[i * 4] + p[i * 4 + 1] + p[i * 4 + 2]) / 3 * hole[i]; const a = blur1(blur1(g, W, H, r), W, H, r), b = blur1(blur1(hole, W, H, r), W, H, r); let mean = 0; for (let i = 0; i < g.length; i++) if (hole[i]) mean += a[i] / Math.max(1e-3, b[i]) / n;
      const soft = blur1(hole, W, H, Math.max(1, Math.round(Math.max(W, H) / 1600))), rgb = [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16)); for (let i = 0; i < g.length; i++) if (soft[i] > 0) { const l = Math.min(1.25, Math.max(.8, a[i] / Math.max(1e-3, b[i]) / Math.max(1, mean))); for (let q = 0; q < 3; q++) p[i * 4 + q] = p[i * 4 + q] * (1 - soft[i]) + (rgb[q] * l + (l - 1) * 26) * soft[i]; }
      x.putImageData(D, 0, 0); return keepPhoto(c, family(id, 'erased'), see);
    }
    hole = grow(Math.max(3, Math.round(Math.max(W, H) / 200))); let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) if (hole[y * W + q]) { x0 = Math.min(x0, q); x1 = Math.max(x1, q + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    const side = Math.min(Math.max((x1 - x0) * 2.2, (y1 - y0) * 2.2, 512), Math.max(W, H)), cw = Math.min(W, Math.round(side)), ch = Math.min(H, Math.round(side)), tx = Math.round(Math.min(W - cw, Math.max(0, (x0 + x1 - cw) / 2))), ty = Math.round(Math.min(H - ch, Math.max(0, (y0 + y1 - ch) / 2))), f = Math.min(1, 1100 / Math.max(cw, ch)), sw = Math.round(cw * f), sh = Math.round(ch * f);
    x.putImageData(D, 0, 0); const part = make(cw, ch); part.getContext('2d').drawImage(c, tx, ty, cw, ch, 0, 0, cw, ch); const S = pixels(part, sw, sh), hs = new Uint8Array(sw * sh); for (let y = 0; y < sh; y++) for (let q = 0; q < sw; q++) hs[y * sw + q] = hole[Math.min(H - 1, ty + Math.round(y / f)) * W + Math.min(W - 1, tx + Math.round(q / f))];
    const r = await ai('erase', { px: S.data, hole: hs, w: sw, h: sh }), t = make(sw, sh); t.getContext('2d').putImageData(new ImageData(r.px, sw, sh), 0, 0); const N = pixels(t, cw, ch).data, soft = blur1(hole, W, H, 2), p = D.data;
    for (let y = 0; y < ch; y++) for (let q = 0; q < cw; q++) { const i = (ty + y) * W + tx + q, s = Math.min(1, soft[i] * 1.6); if (s > 0) for (let z = 0; z < 3; z++) p[i * 4 + z] = p[i * 4 + z] * (1 - s) + N[(y * cw + q) * 4 + z] * s; }
    x.putImageData(D, 0, 0); return keepPhoto(c, family(id, 'erased'), see);
  }

  // ---------- sound ----------
  const ctx = () => new OfflineAudioContext(2, 48000, 48000);
  async function hear(id) { // the decoded sound of a recording or a video
    const real = id.replace(/^clip:/, ''), f = file(real); if (f.sound_ && f.sound_.deref?.()) return f.sound_.deref();
    let b; try { b = await ctx().decodeAudioData(await f.blob.arrayBuffer()); } catch { const M = await tools(), i = new M.Input({ source: new M.BlobSource(f.blob), formats: M.ALL_FORMATS }), t = await i.getPrimaryAudioTrack(); if (!t) oops('I couldn’t read any sound in that file.'); const parts = []; let n = 0; for await (const { buffer } of new M.AudioBufferSink(t).buffers()) { parts.push(buffer); n += buffer.length; } b = new AudioBuffer({ length: n, numberOfChannels: Math.min(2, parts[0].numberOfChannels), sampleRate: parts[0].sampleRate }); let at = 0; for (const p of parts) { for (let c = 0; c < b.numberOfChannels; c++) b.copyToChannel(p.getChannelData(c), c, at); at += p.length; } }
    if (window.WeakRef) Object.defineProperty(f, 'sound_', { value: new WeakRef(b), configurable: true, enumerable: false }); return b;
  }
  const mono = b => { const o = Float32Array.from(b.getChannelData(0)); for (let c = 1; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < o.length; i++) o[i] += d[i]; } if (b.numberOfChannels > 1) for (let i = 0; i < o.length; i++) o[i] /= b.numberOfChannels; return o; };
  const level = (a, rate, ms = 20) => { const s = Math.round(rate * ms / 1000), o = new Float32Array(Math.floor(a.length / s)); for (let i = 0; i < o.length; i++) { let q = 0; for (let j = 0; j < s; j++) q += a[i * s + j] ** 2; o[i] = Math.sqrt(q / s); } return o; };
  function wav(chs, rate) { const n = chs[0].length, c = chs.length, b = new DataView(new ArrayBuffer(44 + n * c * 2)), s = (o, t) => [...t].forEach((q, i) => b.setUint8(o + i, q.charCodeAt(0))); s(0, 'RIFF'); b.setUint32(4, 36 + n * c * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, c, true); b.setUint32(24, rate, true); b.setUint32(28, rate * c * 2, true); b.setUint16(32, c * 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * c * 2, true); for (let i = 0, o = 44; i < n; i++) for (let q = 0; q < c; q++, o += 2) b.setInt16(o, Math.max(-1, Math.min(1, chs[q][i])) * 32767, true); return new Blob([b], { type: 'audio/wav' }); }
  async function addSound(blob, name) {
    const id = `${slug((name || 'sound').replace(/\.\w+$/, ''), 'sound')}-${tag()}`; if (blob.size > 80e6) oops('That sound file is too big for a phone. Please use one under 80 MB.'); memory.files.set(id, { blob }); let b; try { b = await hear(id); } catch { memory.files.delete(id); oops('I couldn’t read any sound in that file. Please use MP3, WAV or M4A.'); }
    const l = level(mono(b), b.sampleRate, 10); let top = 0, last = 0; for (const v of l) top = Math.max(top, v); l.forEach((v, i) => { if (v > Math.max(.004, top * .03)) last = i; }); await put('files', id, { blob, at: Date.now() }); return { id, seconds: Math.round(b.duration * 100) / 100, spoken: Math.round(last + 1) / 100 };
  }
  function fft(re, im, back) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let s = 2; s <= n; s <<= 1) { const a = (back ? 2 : -2) * Math.PI / s, wr = Math.cos(a), wi = Math.sin(a), q = s >> 1; for (let i = 0; i < n; i += s) { let cr = 1, ci = 0; for (let k = 0; k < q; k++) { const u = i + k, v = u + q, xr = re[v] * cr - im[v] * ci, xi = re[v] * ci + im[v] * cr; re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } if (back) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; } }
  async function clean(id, how) { // learns the steady noise of the room, then turns only that down. The voice itself is not replaced.
    const key = `clean:${how}:${id}`; if (memory.files.has(key)) return; const b = await hear(id), a = mono(b), rate = b.sampleRate, N = 1024, H = 256, F = Math.floor((a.length - N) / H); if (F < 8) oops('That sound is too short to clean.');
    const win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), half = N / 2 + 1, re = new Float32Array(N), im = new Float32Array(N), pick_ = [], step = Math.max(1, Math.floor(F / 400)); for (let f = 0; f < F; f += step) { for (let i = 0; i < N; i++) { re[i] = a[f * H + i] * win[i]; im[i] = 0; } fft(re, im); const m = new Float32Array(half); for (let i = 0; i < half; i++) m[i] = Math.hypot(re[i], im[i]); pick_.push(m); }
    const noise = new Float32Array(half); for (let i = 0; i < half; i++) { const v = pick_.map(m => m[i]).sort((x, y) => x - y); noise[i] = v[Math.floor(v.length * .15)] * 1.35; }
    const floor = how === 'strong' ? .09 : .35, over = how === 'strong' ? 2.2 : 1.5, o = new Float32Array(a.length), nrm = new Float32Array(a.length), G = new Float32Array(half).fill(1), low = Math.ceil(80 * N / rate);
    for (let f = 0; f < F; f++) { for (let i = 0; i < N; i++) { re[i] = a[f * H + i] * win[i]; im[i] = 0; } fft(re, im); let p = 0; const g = new Float32Array(half); for (let i = 0; i < half; i++) { const m = Math.hypot(re[i], im[i]), q = m ? Math.max(floor, 1 - over * noise[i] / m) : floor; g[i] = i < low ? floor : q; } for (let i = 0; i < half; i++) { const s = (g[Math.max(0, i - 1)] + g[i] * 2 + g[Math.min(half - 1, i + 1)]) / 4; G[i] = s > G[i] ? G[i] * .3 + s * .7 : G[i] * .8 + s * .2; re[i] *= G[i]; im[i] *= G[i]; if (i && i < N / 2) { re[N - i] *= G[i]; im[N - i] *= G[i]; } } fft(re, im, true); for (let i = 0; i < N; i++) { o[f * H + i] += re[i] * win[i]; nrm[f * H + i] += win[i] ** 2; } if (f % 2000 === 1999) await wait(0); }
    for (let i = 0; i < o.length; i++) o[i] = nrm[i] > 1e-3 ? o[i] / nrm[i] : 0; await put('files', key, { blob: wav([o], rate) });
  }
  function tempo(chs, rate, by) { // faster or slower without changing how high the voice sounds
    const S = Math.round(rate * .06), ov = S >> 1, look = Math.round(rate * .012), n = Math.floor(chs[0].length / by), out = chs.map(() => new Float32Array(n + S)), m = chs[0]; let at = 0;
    for (let o = 0; o < n; o += ov) { let p = Math.round(o * by), best = 0; if (o) { let top = -1e9; for (let q = -look; q <= look; q += 8) { const z = p + q; if (z < 0 || z + ov >= m.length) continue; let c = 0; for (let i = 0; i < ov; i += 8) c += m[z + i] * m[Math.min(m.length - 1, at + i)]; if (c > top) { top = c; best = q; } } } p = Math.max(0, p + best); chs.forEach((a, c) => { for (let i = 0; i < S && p + i < a.length; i++) { const w = i < ov ? (o ? i / ov : 1) : 1 - (i - ov) / ov; out[c][o + i] += a[p + i] * w; } }); at = p + ov; }
    return out.map(a => a.subarray(0, n));
  }
  // Shares typed words out over the moments where somebody is speaking.
  async function captionTimes(d) {
    const b = await hear(d.id), rate = b.sampleRate, l = level(mono(b), rate), all = [...l].sort((x, y) => x - y), floor = all[Math.floor(all.length * .1)] || 0, loud = all[Math.floor(all.length * .95)] || 0, cut = Math.max(floor * 2.5, loud * .12, .004), a = Math.floor(d.from * 50), z = Math.min(l.length, Math.ceil(d.to * 50)), seg = [];
    for (let i = a; i < z; i++) if (l[i] > cut) { const s = seg.at(-1); if (s && i - s[1] < 14) s[1] = i + 1; else seg.push([i, i + 1]); } const S = seg.filter(s => s[1] - s[0] > 4); if (!S.length) oops('I couldn’t hear any speech here. Check that the video or voice has sound.');
    const W = d.words.trim().split(/\s+/), lines = []; let cur = []; for (const w of W) { if (cur.length && (cur.join(' ').length + w.length > 32 || cur.length >= 6)) { lines.push(cur.join(' ')); cur = []; } cur.push(w); if (/[.!?,;:।]$/.test(w) && cur.length > 1) { lines.push(cur.join(' ')); cur = []; } } if (cur.length) lines.push(cur.join(' '));
    const T = S.reduce((n, s) => n + s[1] - s[0], 0), total = lines.reduce((n, t) => n + t.length + 2, 0), when = (f, end) => { let q = f * T; for (const s of S) { const n = s[1] - s[0]; if (q < n || end && q <= n + 1e-6) return (s[0] + q) / 50; q -= n; } return S.at(-1)[1] / 50; }; let at = 0;
    return lines.map(t => { const from = when(at / total), to = when((at += t.length + 2) / total, true); return { text: t, from: from - d.start, to: Math.max(from + .5, to) - d.start }; }).filter(q => q.from >= -.05 && q.from < d.seconds).map(q => ({ ...q, from: Math.max(0, q.from) }));
  }

  // ---------- video ----------
  let kit; const tools = () => kit ||= import('./mediabunny.min.mjs').catch(e => { kit = null; throw Error('This tool needs the internet the first time you use it. Connect, then try again.'); });
  async function addClip(blob, name) {
    if (blob.size > 400e6) oops('This video is too big to edit in a browser. Please use one under 400 MB.'); const M = await tools(), input = new M.Input({ source: new M.BlobSource(blob), formats: M.ALL_FORMATS }); let t, sound, fps = 30;
    try { t = await input.getPrimaryVideoTrack(); if (!t) throw 0; fps = (await t.computePacketStats(60)).averagePacketRate; sound = await input.getPrimaryAudioTrack(); } catch { oops('I can’t open this file as a video. Please use an MP4 or MOV.'); }
    const id = `${slug((name || 'video').replace(/\.\w+$/, ''), 'video')}-${tag()}`, v = document.createElement('video'), u = URL.createObjectURL(blob); v.muted = v.playsInline = true; v.preload = 'auto'; v.src = u;
    try { await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; v.load(); setTimeout(no, 20000); }); } catch { URL.revokeObjectURL(u); oops('This browser can’t play that kind of video. On an iPhone, use Safari, or set the camera to “Most Compatible” and film again.'); }
    const secs = Math.min(180, v.duration); if (!(secs >= .3)) oops('This video is too short.'); await new Promise(ok => { v.onseeked = ok; v.currentTime = Math.min(secs / 3, 2); setTimeout(ok, 4000); }); const c = make(360 * v.videoWidth / v.videoHeight, 360); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    const meta = { id, name: (name || 'Video').replace(/\.\w+$/, '').slice(0, 60), w: v.videoWidth, h: v.videoHeight, seconds: Math.round(secs * 1000) / 1000, fps: fps < 24.5 ? 24 : fps < 25.5 ? 25 : 30, sound: !!sound, added: Date.now() }; v.removeAttribute('src'); URL.revokeObjectURL(u);
    await put('files', 'poster:' + id, { blob: await blobOf(c) }); await put('files', id, { blob, clip: meta }); return meta;
  }
  async function movie(canvas, fps) { // the finished MP4 is made right here
    if (!window.VideoEncoder) oops('This browser can’t make videos. Please update it, or use Chrome, Edge or Safari.'); const M = await tools(), out = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() }), px = canvas.width * canvas.height;
    const codec = await M.getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9', 'av1'], { width: canvas.width, height: canvas.height }); if (!codec) oops('This device can’t make a video of this size. Try the Story or Instagram post size.');
    const V = new M.CanvasSource(canvas, { codec, bitrate: Math.round(Math.min(24e6, px * fps * .2)), keyFrameInterval: 2 }); out.addVideoTrack(V, { frameRate: fps }); const ac = await M.getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: 48000 }), A = ac && new M.AudioBufferSource({ codec: ac, bitrate: 192000 }); let begun = false;
    const films = new Map(); // reads each clip's frames in order, far quicker than jumping about in a player
    async function still(c, t) {
      let f = films.get(c.id); if (!f || t < (f.now?.timestamp ?? 0) - .001) { f = { bad: false }; films.set(c.id, f); try { const i = new M.Input({ source: new M.BlobSource(file(c.src).blob), formats: M.ALL_FORMATS }), v = await i.getPrimaryVideoTrack(); if (!await v.canDecode()) throw 0; f.it = new M.CanvasSink(v, { poolSize: 3 }).canvases(Math.max(0, t - .001)); f.now = (await f.it.next()).value; f.next = (await f.it.next()).value; if (!f.now) throw 0; } catch { f.bad = true; } }
      if (f.bad) return false; while (f.next && f.next.timestamp <= t + .0005) { f.now = f.next; f.next = (await f.it.next()).value; } f.now.canvas.still = true; stills.set(c.id, f.now.canvas); return true;
    }
    return { still, async frame(i) { if (!begun) { begun = true; if (A) out.addAudioTrack(A); await out.start(); } await V.add(i / fps, 1 / fps); }, async finish(d) { V.close(); if (A) { const mix = await mixdown(d); await A.add(mix); A.close(); } await out.finalize(); return keepOut(new Blob([out.target.buffer], { type: 'video/mp4' }), nameFor(d, 'mp4')); }, cancel: () => out.cancel().catch(() => {}) };
  }
  async function mixdown(d) {
    const secs = d.frames / d.fps, n = Math.round(secs * 48000), talkers = [];
    const load = async (id, how) => { if (how) await clean(id, how); const k = `clean:${how}:${id}`; return how && memory.files.has(k) ? ctx().decodeAudioData(await file(k).blob.arrayBuffer()) : hear(id); };
    const lay = async (o, b, at, from, len, vol, speed = 1) => { let src = b, off = from; if (speed !== 1) { const a = Math.floor(from * b.sampleRate), z = Math.min(b.length, Math.ceil((from + len * speed) * b.sampleRate)); if (z - a < 100) return; const t = tempo([...Array(b.numberOfChannels)].map((_, c) => b.getChannelData(c).subarray(a, z)), b.sampleRate, speed); src = new AudioBuffer({ length: t[0].length, numberOfChannels: t.length, sampleRate: b.sampleRate }); t.forEach((q, c) => src.copyToChannel(q, c)); off = 0; } const s = o.createBufferSource(), g = o.createGain(); s.buffer = src; s.connect(g).connect(o.destination); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .03); g.gain.setValueAtTime(vol, Math.max(at + .03, at + len - .06)); g.gain.linearRampToValueAtTime(0, at + len); s.start(at, off, len); };
    const T = new OfflineAudioContext(2, Math.max(1, n), 48000); for (const s of d.sounds || []) try { await lay(T, await load('clip:' + s.id, s.clean), s.at, s.start, s.seconds / (s.speed || 1), Math.min(2, s.volume ?? 1), s.speed || 1); talkers.push(1); } catch (e) { console.warn(e); } if (d.voice) { const b = await load(d.voice, d.voiceClean); await lay(T, b, 0, 0, Math.min(secs, b.duration), 1.3); talkers.push(1); }
    const talk = await T.startRendering(), O = new OfflineAudioContext(2, Math.max(1, n), 48000), t = O.createBufferSource(); t.buffer = talk; t.connect(O.destination); t.start();
    if (d.music) { const b = await hear(d.music), m = O.createBufferSource(), g = O.createGain(), v = Math.min(1.5, Math.max(0, +d.musicVolume ?? .45)); m.buffer = b; m.loop = true; m.connect(g).connect(O.destination); if (talkers.length) { const e = level(mono(talk), 48000, 50), c = new Float32Array(e.length + 1); let q = 1; for (let i = 0; i < e.length; i++) { const want = Math.max(e[i] || 0, e[i + 1] || 0) > .012 ? .4 : 1; q += (want - q) * (want < q ? .6 : .12); c[i] = v * q; } c[e.length] = c[e.length - 1] || v; if (c.length > 1) g.gain.setValueCurveAtTime(c, 0, secs); } else g.gain.value = v; m.start(); }
    const mix = await O.startRendering(), m = mono(mix), l = level(m, 48000, 400).filter(v => v > .003), fade = Math.min(n, 28800); // one steady loudness, as social apps expect, and no harsh peaks
    if (l.length) { const rms = Math.sqrt(l.reduce((a, v) => a + v * v, 0) / l.length), gain = Math.min(8, .135 / rms); let env = 0; const A = mix.getChannelData(0), B = mix.getChannelData(1), look = 240, top = .84; const red = new Float32Array(n).fill(1); for (let i = 0; i < n; i++) { const p = Math.max(Math.abs(A[i]), Math.abs(B[i])) * gain; if (p > top) { const r = top / p; for (let j = Math.max(0, i - look); j <= i; j++) red[j] = Math.min(red[j], r); } } let g = 1; for (let i = 0; i < n; i++) { g = red[i] < g ? g + (red[i] - g) * .05 : g + (1 - g) * .0002; g = Math.min(g, red[i] + .08); const e = i > n - fade ? (n - i) / fade : 1; A[i] = Math.max(-.89, Math.min(.89, A[i] * gain * g)) * e; B[i] = Math.max(-.89, Math.min(.89, B[i] * gain * g)) * e; } }
    return mix;
  }

  // ---------- finished files ----------
  const outs = new Map(), nameFor = (d, ext) => `${slug(d.name, 'hato-design')}-${slug(d.tag, 'design')}.${ext}`, keepOut = (blob, name) => { let n = name, i = 2; while (outs.has(n)) n = name.replace(/(\.\w+)$/, `-${i++}$1`); outs.set(n, blob); if (outs.size > 40) outs.delete(outs.keys().next().value); return [n]; };
  const bytes = u => { const s = atob(u.slice(u.indexOf(',') + 1)), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
  async function savePages(d) {
    const P = d.pages.map(bytes); if (!P.length || P.some(b => b.length < 100)) oops('This device could not make a picture that big. Use the Instagram or story size, or save this one on a computer.'); const mm = +d.mm || 0, size = b => { for (let i = 2; i < b.length;) { const m = b[i + 1], l = b[i + 2] << 8 | b[i + 3]; if (m >= 0xC0 && m <= 0xC3) return [b[i + 7] << 8 | b[i + 8], b[i + 5] << 8 | b[i + 6]]; i += l + 2; } return [1, 1]; };
    if (d.kind === 'pdf') { const enc = new TextEncoder(), out = []; let n = 0; const at = [], w = b => { b = typeof b === 'string' ? enc.encode(b) : b; out.push(b); n += b.length; }, obj = (i, head, body) => { at[i] = n; w(`${i} 0 obj\n${head}\n`); if (body) { w('stream\n'); w(body); w('\nendstream\n'); } w('endobj\n'); }; w('%PDF-1.4\n%\xe2\xe3\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${P.length}/Kids[${P.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`); P.forEach((b, i) => { const [W, H] = size(b), pw = mm ? mm / 25.4 * 72 : W * .75, ph = pw * H / W, c = enc.encode(`q ${pw.toFixed(2)} 0 0 ${ph.toFixed(2)} 0 0 cm /I Do Q`), k = 3 + i * 3; obj(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}]/Resources<</XObject<</I ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R>>`); obj(k + 1, `<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>`, b); obj(k + 2, `<</Length ${c.length}>>`, c); }); const x = n; w(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return keepOut(new Blob(out, { type: 'application/pdf' }), nameFor(d, 'pdf')); }
    return P.flatMap((b, i) => { if (d.kind === 'jpg' && mm && b[2] === 0xFF && b[3] === 0xE0) { const dpi = Math.round(size(b)[0] / (mm / 25.4)); b[13] = 1; b[14] = b[16] = dpi >> 8; b[15] = b[17] = dpi & 255; } return keepOut(new Blob([b], { type: d.kind === 'png' ? 'image/png' : 'image/jpeg' }), nameFor({ ...d, tag: (d.tag || '') + (P.length > 1 ? `-page${i + 1}` : '') }, d.kind)); });
  }
  function download(n) { const b = outs.get(n); if (!b) return; const u = URL.createObjectURL(b), a = Object.assign(document.createElement('a'), { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }

  // ---------- the same questions the editor asks the laptop edition ----------
  async function api(path, body, name) {
    await loaded; const u = new URL(path, 'https://x'), q = u.searchParams, d = body instanceof Blob ? {} : body || {}, bodyless = body === undefined;
    switch (u.pathname) {
      case '/api/me': return { me: { id: 'me', name: localStorage.editnovaName || '', login: '' } };
      case '/api/ai': return { ai: false };
      case '/api/library': return { photos: [...[...memory.files].filter(([k]) => k.startsWith('uploads/')).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).map(([k]) => k), ...L.photos], clips: [...memory.files.values()].filter(f => f.clip).map(f => f.clip).sort((a, b) => b.added - a.added), fonts: Object.fromEntries([...memory.files.keys()].filter(k => k.startsWith('font:')).map(k => [k.slice(5), k.slice(5)])) };
      case '/api/upload': return { id: await addPhoto(body, name) };
      case '/api/photo': { const id = q.get('id'); if (why.has(id)) oops(why.get(id)); return {}; }
      case '/api/change': return { id: await change(d) };
      case '/api/erase': return { id: await erase(q.get('id'), body, q.get('colour')) };
      case '/api/clip': return addClip(body, name);
      case '/api/sound': return addSound(body, name);
      case '/api/clean': if (d.clean) await clean(d.id, d.clean); return {};
      case '/api/captions': return { lines: await captionTimes(d) };
      case '/api/command': await wait(150); return WORDS.answer(d.text, d.doc || {});
      case '/api/save': { if (!/^[a-z0-9]{6,24}$/.test(d.id) || !Array.isArray(d.pages)) oops('That design couldn’t be saved.'); await put('designs', d.id, { ...d, saved: Date.now(), bin: 0 }); return {}; }
      case '/api/designs': return { designs: [...memory.designs.values()].filter(x => !x.bin).sort((a, b) => b.saved - a.saved).slice(0, 60).map(({ id, name, thumb, saved }) => ({ id, name, thumb, saved })) };
      case '/api/design': { const x = memory.designs.get(q.get('id')); if (!x || x.bin) oops('I can’t find that design any more.'); return JSON.parse(JSON.stringify(x)); }
      case '/api/bin': { const x = memory.designs.get(d.id); if (!x) oops('I can’t find that design any more.'); await put('designs', d.id, { ...x, bin: d.back ? 0 : Date.now() }); return {}; }
      case '/api/plan': if (bodyless) return { plan: memory.files.get('plan')?.text || '' }; await put('files', 'plan', { text: String(d.plan || '') }); navigator.storage?.persist?.(); return {};
      case '/api/files': return { files: [] };
      case '/api/export': return { files: await savePages(d) };
      case '/api/font': { const h = [...new Uint8Array(await body.slice(0, 4).arrayBuffer())].map(v => v.toString(16).padStart(2, '0')).join(''); if (!['00010000', '74727565', '4f54544f', '774f4632', '774f4646'].includes(h) || body.size > 20e6) oops('Please choose a font file ending in .ttf, .otf or .woff2.'); const n = (name || 'My font').replace(/\.\w+$/, '').replace(/[^A-Za-z0-9 ]+/g, ' ').trim().slice(0, 40) || 'My font'; await put('files', 'font:' + n, { blob: body }); return { name: n }; }
      case '/api/logout': case '/api/quit': return {};
    }
    oops('That isn’t part of the web edition.');
  }
  async function wipe() { for (const k of [...memory.files.keys()]) await forget(k); for (const k of [...memory.designs.keys()]) await drop('designs', k); for (const k of Object.keys(localStorage)) if (/^editnova/i.test(k)) localStorage.removeItem(k); }
  async function emptyBin() { for (const [k, x] of memory.designs) if (x.bin && Date.now() - x.bin > 30 * 864e5) await drop('designs', k); }
  loaded.then(emptyBin);
  return { api, link, pick, movie, download, outs, wipe, phone, loaded, get kept() { return kept; }, quiet(f) { hush = f; }, maxK: d => Math.min(d.k, Math.sqrt((phone ? 16e6 : 60e6) / (d.w * d.h)), 8000 / Math.max(d.w, d.h)) };
})();
