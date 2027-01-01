// The photo AI for the web edition. It runs here, on the visitor's own device. No photo is ever sent anywhere.
import * as ort from './ort/ort.wasm.min.mjs';
const here = new URL('./', import.meta.url).href;
ort.env.wasm.wasmPaths = here + 'ort/'; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error';
const NETS = { cut: 'the background remover', erase: 'the eraser', see: 'the one-tap selector', pick: 'the one-tap selector' };
const FILES = { cut: 'models/u2netp.onnx', erase: 'models/migan.onnx', see: 'models/see.onnx', pick: 'models/pick.onnx' };
const nets = {}; let job = 0, looked = null;

async function net(k) {
  return nets[k] ||= (async () => {
    const r = await fetch(here + FILES[k]); if (!r.ok) throw Error('offline');
    const all = +r.headers.get('Content-Length') || 0, parts = [], rd = r.body.getReader(); let n = 0, said = -1;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; const p = all ? Math.min(99, Math.floor(n / all * 10) * 10) : -1; if (p !== said && p >= 0) { said = p; postMessage({ id: job, say: `Getting ${NETS[k]} ready, only the first time: ${p}%…` }); } }
    const b = new Uint8Array(n); let at = 0; for (const p of parts) { b.set(p, at); at += p.length; }
    return ort.InferenceSession.create(b, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  })().catch(e => { delete nets[k]; throw e; });
}
const T = (type, data, dims) => new ort.Tensor(type, data, dims);

const DO = {
  async subject({ px }) { // 320 x 320 RGBA in, how much each point belongs to the subject out
    const s = await net('cut'), n = 320 * 320, x = new Float32Array(3 * n), M = [.485, .456, .406], D = [.229, .224, .225]; let top = 1;
    for (let i = 0; i < n; i++) top = Math.max(top, px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
    for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) x[c * n + i] = (px[i * 4 + c] / top - M[c]) / D[c];
    const o = (await s.run({ [s.inputNames[0]]: T('float32', x, [1, 3, 320, 320]) }, [s.outputNames[0]]))[s.outputNames[0]].data;
    let lo = 1e9, hi = -1e9, big = 0; for (const v of o) { if (v < lo) lo = v; if (v > hi) hi = v; if (v > .5) big++; }
    return { mask: Float32Array.from(o, v => (v - lo) / (hi - lo || 1)), clear: hi > .3 && big / n > .003 };
  },
  async look({ px, w, h }) { // longest side 1024
    const s = await net('see'), x = new Float32Array(w * h * 3); for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) x[i * 3 + c] = px[i * 4 + c];
    looked = { emb: (await s.run({ [s.inputNames[0]]: T('float32', x, [h, w, 3]) }))[s.outputNames[0]], w, h }; return {};
  },
  async pick({ points }) {
    const s = await net('pick'), { emb, w, h } = looked, n = points.length + 1, xy = new Float32Array(n * 2), lab = new Float32Array(n).fill(-1);
    points.forEach(([x, y, v], i) => { xy[i * 2] = x * w; xy[i * 2 + 1] = y * h; lab[i] = v; });
    const o = await s.run({ image_embeddings: emb, point_coords: T('float32', xy, [1, n, 2]), point_labels: T('float32', lab, [1, n]), mask_input: T('float32', new Float32Array(65536), [1, 1, 256, 256]), has_mask_input: T('float32', new Float32Array(1), [1]), orig_im_size: T('float32', Float32Array.of(h, w), [2]) });
    const m = o.masks, q = o.iou_predictions.data, a = w * h; let b = 0; for (let i = 1; i < q.length; i++) if (q[i] > q[b]) b = i;
    return { mask: Uint8Array.from(m.data.subarray(b * a, (b + 1) * a), v => v > 0 ? 255 : 0), w, h };
  },
  async erase({ px, hole, w, h }) { // hole: 1 where something should go
    const s = await net('erase'), n = w * h, im = new Uint8Array(3 * n), keep = new Uint8Array(n);
    for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) im[c * n + i] = px[i * 4 + c]; keep[i] = hole[i] ? 0 : 255; }
    const o = (await s.run({ image: T('uint8', im, [1, 3, h, w]), mask: T('uint8', keep, [1, 1, h, w]) })).result.data, out = new Uint8ClampedArray(px);
    for (let i = 0; i < n; i++) if (hole[i]) for (let c = 0; c < 3; c++) out[i * 4 + c] = o[c * n + i];
    return { px: out };
  }
};
let line = Promise.resolve();
onmessage = ({ data: d }) => { line = line.then(async () => { job = d.id; try { const r = await DO[d.what](d); postMessage({ id: d.id, ok: r }); } catch (e) { postMessage({ id: d.id, bad: /offline|fetch/i.test(e.message) ? 'This tool needs the internet the first time you use it. Connect, then try again.' : /memory|alloc|range/i.test(e.message) ? 'This device ran out of memory. Close other tabs, or try a smaller photo.' : 'That photo tool did not work this time. Please try again.', why: String(e.message).slice(0, 200) }); } }); };
