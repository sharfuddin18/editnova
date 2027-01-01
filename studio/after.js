// What looks or behaves differently in the web edition. Everything here runs on the visitor's own device.
'use strict';
const standalone = matchMedia('(display-mode:standalone)').matches || navigator.standalone;
let installer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; });

// ---------- your space on this device (instead of logins) ----------
account = async function () {
  const a = await ask_('Your work', 'Everything you make stays in this browser, on this device. Nobody else can see it, and nothing is sent to HATO or to anyone. Keep a copy if it matters to you, because clearing the browser’s data also clears your designs.', [['Keep a copy of my work', 'pack', 'go'], ['Open a copy', 'unpack'], ['My name', 'name'], ...(standalone ? [] : [['Add to my home screen', 'app']]), ['Delete everything here', 'wipe'], ['Close', null]]);
  if (a === 'pack') packAll(); if (a === 'unpack') openDesignFile();
  if (a === 'name') { const i = el('input', { className: 'num', value: me.name, maxLength: 40, autocomplete: 'given-name' }); i.setAttribute('aria-label', 'Your name'); form_('What should EditNova call you?', '', i, el('p'), box(btn('Keep it', () => { localStorage.editnovaName = me.name = i.value.trim(); $('#dlg').close(); home(true); }, { className: 'go' }), btn('Cancel', () => $('#dlg').close()))); }
  if (a === 'app') installApp();
  if (a === 'wipe' && await ask_('Delete everything?', 'This removes every design, photo, video and recording from this browser. It can’t be undone.', [['Delete everything', true, 'go'], ['Keep my work', null]])) { clearTimeout(saveT); await LITE.wipe(); location.reload(); }
};
async function installApp() {
  if (installer) { installer.prompt(); installer = null; return; }
  ask_('Add EditNova to your home screen', /iPhone|iPad/.test(navigator.userAgent) || LITE.phone ? 'In Safari, press the Share button, then “Add to Home Screen”.' : /Android/.test(navigator.userAgent) ? 'Open the browser menu (three dots), then press “Add to Home screen” or “Install app”.' : 'In Chrome or Edge, press the install button at the right end of the address bar.', [['All right', null, 'go']]);
}

// ---------- saving: a phone gets a proper "ready" card with Share ----------
let ready = [], readyT; const touch = matchMedia('(pointer:coarse)').matches;
fetchFile = function (n) { if (!touch) return LITE.download(n); ready.push(n); clearTimeout(readyT); readyT = setTimeout(showReady, 420); };
function showReady() {
  const names = ready; ready = []; const files = names.map(n => new File([LITE.outs.get(n)], n, { type: LITE.outs.get(n).type })), can = navigator.canShare?.({ files }), first = files[0], u = URL.createObjectURL(first);
  const view = /^image/.test(first.type) ? el('img', { src: u, alt: 'Your finished design' }) : /^video/.test(first.type) ? el('video', { src: u, controls: true, playsInline: true }) : el('p', { textContent: first.name }); view.className = 'ready';
  const d = form_(names.length > 1 ? `Your ${names.length} pictures are ready` : 'It’s ready', '', view, box(...(can ? [btn('Share or save', async () => { try { await navigator.share({ files }); } catch { } }, { className: 'go' })] : []), btn('Download', () => names.forEach((n, i) => setTimeout(() => LITE.download(n), i * 400)), { className: can ? '' : 'go' }), btn('Close', () => d.close()))); d.addEventListener('close', () => URL.revokeObjectURL(u), { once: true });
}

// ---------- typed and spoken requests ----------
$('#gem').onclick = () => ask_('Typed requests', 'Type what you want in plain words, like “make the headline gold” or “add a sparkle”. EditNova understands everyday requests on its own here, so nothing you type is sent anywhere.', [['All right', null, 'go']]);
$('#gem').title = 'Typed requests'; $('#gem').setAttribute('aria-label', 'About typed requests');
const Hear = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!Hear) $('#mic').hidden = true;
else $('#mic').onclick = async () => {
  if (ear) { ear.stop(); return; } stop();
  if (!localStorage.editnovaHear) { if (!await ask_('Speak to EditNova', 'Your browser turns your voice into words using its own speech service (Google or Apple). EditNova itself keeps no recording.', [['All right, listen', true, 'go'], ['Not now', null]])) return; localStorage.editnovaHear = '1'; }
  const r = new Hear(); ear = r; r.lang = 'en-IN'; r.interimResults = true; let t = ''; $('#mic').classList.add('rec'); $('#text').value = ''; $('#text').placeholder = 'Listening… say what you want';
  r.onresult = e => { t = [...e.results].map(x => x[0].transcript).join(' '); $('#text').value = t; };
  r.onerror = e => { if (e.error === 'not-allowed') toast('I can’t use the microphone. Allow it in your browser, then try again.', true); else if (e.error === 'no-speech') toast('I didn’t hear anything. Please try again.', true); };
  r.onend = () => { ear = null; $('#mic').classList.remove('rec'); $('#text').placeholder = HINT; if (t.trim()) $('#ask').requestSubmit(); }; r.start();
};

// ---------- small things ----------
LITE.askWords = () => new Promise(ok => { const t = area('The words that are spoken', localStorage.editnovaScript || '', { rows: 6, maxLength: 4000 }); let done = false; const end = v => { if (!done) { done = true; $('#dlg').close(); ok(v); } }; form_('Write captions', 'Type or paste what is said. EditNova listens for when somebody is speaking and puts your words in the right places.', t, el('p'), box(btn('Add captions', () => t.value.trim() && end(t.value), { className: 'go' }), btn('Cancel', () => end('')))); $('#dlg').oncancel = () => { done = true; ok(''); }; });
LITE.loaded.then(() => { if (!LITE.kept) setTimeout(() => toast('This window is private, so your designs will be lost when you close it. Use a normal window to keep them.', true), 3000); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
