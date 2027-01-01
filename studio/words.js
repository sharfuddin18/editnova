// Turns a typed request into editing steps, without AI. The same rules as command.py, for the web edition.
const WORDS = (() => {
  const HELP = 'Try “make the headline bigger and gold”, “dark background” or “add a sparkle”.';
  const COLOURS = { gold: 'gold', golden: 'gold', white: '#FFFFFF', black: '#000000', cream: '#ECDDBE', ivory: '#FBF3E4', brown: '#462A1C', 'dark brown': '#2A1810', terracotta: '#A44821', orange: '#A44821', rust: '#7A2A14', beige: '#ECDDBE', red: '#8C1F12', maroon: '#5A1410', pink: '#E8B7AE', green: '#24513D', blue: '#22405F', grey: '#77706A', gray: '#77706A' };
  const GROUNDS = { dark: 'glow:#5b2f1c:#140a06', light: '#FBF3E4', gold: 'gold', golden: 'gold', terracotta: 'grad:160:#b5552a:#7d3014' };
  const SIZE = { story: 'story|stories|reel', post: 'post|instagram', square: 'square', a3: 'a3|tabletop|poster', wide: 'wide|landscape|youtube', a4: 'a4', standee: 'standee' };
  const TPL = [['birthday', 'bday-gold'], ['diwali|deepavali', 'diwali'], ['christmas', 'christmas'], ['eid', 'eid'], ['holi', 'holi'], ['rakhi|raksha bandhan', 'rakhi'], ['resume|cv|biodata', 'resume-classic'], ['visiting card|business card', 'card'], ['certificate', 'certificate'], ['wedding', 'wedding'], ['hiring|job', 'hiring'], ['thank you', 'thanks'], ['now open|opening', 'open'], ['new year', 'midnight'], ['valentine', 'valentine'], ['invit', 'invite'], ['tabletop|table top', 'tabletop'], ['quote', 'quote'], ['collage', 'collage'], ['two (?:doors|studios)|both (?:stores|studios)', 'twodoors'], ['presentation|slides', 'deck-hato'], ['standee', 'standee-ring'], ['report', 'deck-report']];
  const SHAPES = { diya: ['diya', 'gold'], flower: ['flower', '#D98B5F'], moon: ['moon', 'gold'], balloon: ['balloon', '#A44821'], sparkle: ['spark', 'gold'], star: ['spark', 'gold'], heart: ['heart', '#A44821'], circle: ['circle', '#D3B078'], arch: ['arch', '#A44821'], box: ['rect', '#A44821'], rectangle: ['rect', '#A44821'], triangle: ['triangle', '#D3B078'], 'gold ring': ['ring', ''], line: ['line', ''], lotus: ['lotus', '#D98B5F'], cloud: ['cloud', '#FFFFFF'], arrow: ['arrow', 'gold'] };
  const CANT = [[/\b(?:publish|send|upload|share|post (?:it|this))\b.{0,20}\b(?:instagram|facebook|whatsapp|online)\b/, 'publish for you. Press Save, then Share'], [/\b(?:change|swap|retouch|smooth|slim|replace)\b.{0,20}\b(?:diamond|stone|metal|skin|face|finger|nail)/, 'change a real ring or person'], [/\bgenerate\b.{0,25}\b(?:photo|image|picture|video)/, 'create new photos or AI video']];
  const STOP = new Set('a an the to of it this that is and please can you make change turn put set my our in on for with i want need more much bit little very so be as colour color bigger into just now look looks page design some too resize size format convert fit'.split(' '));
  const words = t => t.match(/[a-z']+/g) || [], longest = o => Object.keys(o).sort((a, b) => b.length - a.length);

  function simple(text, doc) {
    const items = doc.items || [], chosen = doc.selected || [], quote = text.match(/["“]([^"“”]+)["”]/), low = text.replace(/["“][^"“”]*["”]/g, ' ').toLowerCase().replace(/’/g, "'");
    let ops = []; const used = [], has = rx => { const m = low.match(new RegExp(`\\b(?:${rx})\\b`)); if (m) used.push(m[0]); return m; };
    for (const [op, rx] of Object.entries({ undo: 'undo|go back', redo: 'redo', play: 'play(?: it)?|preview' })) if (new RegExp(`^(?:please )?(?:${rx})(?: that| it| this)?[.! ]*$`).test(low.trim())) return [[{ op }], []];
    const sv = low.trim().match(/^(?:please )?(?:save|export|download)(?: it| this)?(?: as| to)?(?: an?)? ?(jpg|photo|png|pdf|print|video|mp4)?[.! ]*$/);
    if (sv) return [[{ op: 'export', kind: { photo: 'jpg', print: 'pdf', video: 'mp4' }[sv[1]] || sv[1] || 'jpg' }], []];
    const texts = items.filter(i => i.type === 'text' && i.role !== 'stores'), head = texts.reduce((a, b) => !a || (b.size || 0) > (a.size || 0) ? b : a, null), photos = items.filter(i => i.type === 'photo'), score = i => (i.cut ? 1e9 : 0) + (i.w || 0) * (i.h || 0);
    const photo = photos.find(i => chosen.includes(i.id)) || photos.reduce((a, b) => !a || score(b) > score(a) ? b : a, null), logo = items.find(i => i.type === 'logo');
    const aim = d => { if (has('everything|all')) return 'all'; if (has('headline|title|heading')) return head?.id; if (has('logo')) return logo?.id; if (has('text|words|writing|caption')) return texts.some(t => chosen.includes(t.id)) ? 'selected' : 'texts'; if (has('photos?|pictures?|images?|rings?')) return photo?.id; return chosen.length ? 'selected' : d; };
    let gone;
    if (has('make|create|design|start') && /\b(?:a|an|new)\b/.test(low)) for (const [rx, id] of TPL) if (has(`(?:${rx})\\w*(?:'?s)?(?: day| eve| card)?`)) { ops.push({ op: 'template', id }); break; }
    if (ops.length && has('story|square|a3|post') || /\b(?:resize|size|format|turn|convert|change|make)\b.*\b(?:to|into|as|a|an|for)\b/.test(low)) for (const [name, rx] of Object.entries(SIZE)) if (has(rx)) { if (!(ops.length && ['post', 'standee'].includes(name))) ops.push({ op: 'size', name }); break; }
    if (has('(?:remove|reduce|clean(?: up)?|cut|take out|delete)(?: the| all| any)?(?: \\w+)? (?:noise|sound|audio|voice)|noise (?:removal|reduction)')) { has('from the (?:video|voice|clip)|of the (?:video|voice|clip)|video|background'); ops.push({ op: 'clean', level: has('soft(?:ly)?|a (?:little )?bit|gently') ? 'soft' : 'strong' }); }
    else if (has('(?:add|write|make|create|put)?(?: the| some)? ?(?:captions?|subtitles?)')) { if (/add|write|create|put|subtitles|captions/.test(low) && !quote) ops.push({ op: 'captions' }); }
    else if (has('auto ?fix|enhance|improve|fix (?:the |this |my )?(?:photo|picture|image)') && photo) { has('photo|picture|image'); ops.push({ op: 'autofix', target: photo.id }); }
    else if (has('blur(?: the| my)? background|background blur|portrait mode')) ops.push({ op: 'photofx', kind: 'blur' });
    else if (has('colou?r pop')) ops.push({ op: 'photofx', kind: 'pop' });
    else if (has('sharpen|sharper')) { has('photo|picture|image|this'); ops.push({ op: 'photofx', kind: 'sharp' }); }
    else if (has('slow motion|slow(?: it| this| the video)? down|half speed')) { has('video|clip'); ops.push({ op: 'speed', by: .5 }); }
    else if (has('speed(?: it| this| the video)? up|double speed|twice as fast')) { has('video|clip'); ops.push({ op: 'speed', by: 2 }); }
    else if (has('present(?: it| this)?(?: full ?screen)?|start (?:the )?presentation')) ops.push({ op: 'present' });
    else if (photo && (gone = low.match(/\b(?:remove|erase|delete|hide|get rid of|take out|clean up)\s+(?:the |my |this |that |these |those |a |an )?((?!(?:the|my|a|an|these|those|background|text|words|headline|title|logo|page|everything|all|this|that|it|selected|noise|sound|caption|photo|picture|image|sparkle|heart|circle|box|line|shape|frame|star|flower|balloon|moon|tree|diya|arch|ring|triangle)\b)[a-z]+(?: (?:person|man|woman|bag|wire|bottle|case|phone|chair|sign|spot|mark))?)/))) { used.push(...words(low)); ops.push({ op: 'eraser', what: gone[1] }); }
    else if (has('(?:remove|delete|erase|cut out|take away)(?: the)?(?: \\w+)? background')) ops.push({ op: 'set', target: photo ? photo.id : 'selected', props: { cut: true } });
    else if (/\bbackground\b/.test(low)) { for (const n of longest({ ...COLOURS, ...GROUNDS })) if (has(n)) { has('background'); ops.push({ op: 'background', fill: GROUNDS[n] || COLOURS[n] }); break; } }
    else if (has('(?:add|put)(?: the)? (?:logo and (?:both )?stores?|both stores|store names?|sign ?off|logo)')) ops.push({ op: 'signoff' });
    else if (has('add (?:an? )?(?:new )?page')) ops.push({ op: 'page' });
    else if (quote && has('add|write|put') && !has('headline|title')) ops.push({ op: 'add', item: { type: 'text', t: quote[1], font: 'Garamond', italic: true, size: Math.round((doc.w || 1080) * .07), w: Math.round((doc.w || 1080) * .8), fill: head?.fill || '#462A1C', anim: 'rise' } });
    else if (quote || /\b(?:headline|title)\s*(?::|to\b)/.test(low)) { const t = quote ? quote[1] : text.replace(/^[\s\S]*?\b(?:headline|title)\s*(?::|to\b)/i, '').trim(); used.push(...words(quote ? text.slice(0, quote.index).toLowerCase() : low)); const target = /headline|title/.test(low) ? null : texts.find(x => chosen.includes(x.id))?.id; if (t && (target || head)) ops.push({ op: 'set', target: target || head.id, props: { t } }); }
    else if (has('add')) { for (const [w, [kind, fill]] of Object.entries(SHAPES)) if (has(w + 's?')) { const u = (doc.w || 1080) / 1080, it = { type: 'shape', kind, fill, w: 260 * u, h: (kind === 'line' ? 14 : 260) * u, bc: 'gold', anim: 'zoom' }; if (kind === 'spark') Object.assign(it, { w: 120 * u, h: 120 * u, x: 130 * u, y: 160 * u }); if (['ring', 'line'].includes(kind)) it.bw = 6 * u; ops.push({ op: 'add', item: it }); break; } }
    if (!ops.length) {
      let target = aim(head?.id);
      if (has('delete|remove')) ops.push({ op: 'delete', target: used.length > 1 || chosen.length ? target : null });
      else if (target) {
        const props = {}, scale = {}, plus = {}, strong = has('much|a lot|lots') ? 1.6 : has('a (?:little )?bit|a little|slightly') ? 1.12 : 1.3;
        if (has('bigger|larger|increase|enlarge')) Object.assign(scale, { size: strong, w: strong }); else if (has('smaller|reduce|shrink')) Object.assign(scale, { size: 1 / strong, w: 1 / strong });
        const isPhoto = photo && (target === photo.id || target === 'selected' && chosen.includes(photo.id)), step = Math.round((strong - 1) * 55);
        const hits = [['bri', 1, 'bright(?:er|en)|lighter|too dark'], ['bri', -1, 'darker|darken|too bright'], ['warm', 1, 'warm(?:er)?'], ['warm', -1, 'cooler|too yellow|too warm'], ['con', 1, 'more contrast|punchy|punchier'], ['con', -1, 'less contrast|softer']].filter(([, , rx]) => has(rx)).slice(0, 2);
        if (hits.length && photo) { if (!isPhoto && target !== 'photos') target = photo.id; for (const [k, s] of hits) plus[k] = s * step; }
        if (has('black and white|mono(?:chrome)?')) { target = photo ? photo.id : target; props.sat = -100; } else for (const n of longest(COLOURS)) if (has(n)) { props.fill = COLOURS[n]; break; }
        for (const w of ['bold', 'italic']) if (has(w)) props[w] = true;
        for (const [n, rx] of [['rise', 'rise'], ['fade', 'fade(?: in)?'], ['slide', 'slide(?: in)?'], ['float', 'float'], ['rise', 'animate|move|animation']]) if (has(rx)) { props.anim = n; if (!chosen.length && !/headline|photo|ring|logo|text/.test(low)) target = 'all'; break; }
        if (Object.keys(props).length || Object.keys(scale).length || Object.keys(plus).length) ops.push({ op: 'set', target, props, scale, plus });
        const side = has('cent(?:er|re)|middle|left|right|top|bottom'); if (side) ops.push({ op: 'align', target, to: side[0].startsWith('cent') ? 'center' : side[0] });
        const deep = has('to (?:the )?(?:front|back)|forward|behind'); if (deep) ops.push({ op: 'order', target, to: /front|^forward$/.test(deep[0]) ? 'front' : 'back' });
        if (has('duplicate|copy')) ops.push({ op: 'duplicate', target });
      }
    }
    ops = ops.filter(o => !('target' in o) || o.target); const seen = new Set(words(used.join(' ')));
    return [ops, words(low).filter(w => !seen.has(w) && !STOP.has(w) && w.length > 1)];
  }
  function local(text, doc) { // one instruction, or several in a row
    const [ops, left] = simple(text, doc); if (ops.length && !left.length) return [ops, left];
    const safe = text.replace(/["“][^"“”]*["”]/g, m => m.replace(/[,.;]| and | then /g, c => '\0'.repeat(c.length))), parts = []; let a = 0;
    for (const m of safe.matchAll(/\s*(?:[,;.]\s*(?:and\s+)?(?:then\s+)?|\s+and then\s+|\s+then\s+|\s+and\s+)/gi)) { parts.push(text.slice(a, m.index)); a = m.index + m[0].length; }
    const P = [...parts, text.slice(a)].map(s => s.trim()).filter(Boolean); if (P.length < 2 || P.length > 8) return [ops, left];
    const out = [], missed = [];
    for (const p of P) { let [got, rest] = simple(p, doc); const last = out.at(-1); if (!got.length && last && 'target' in last) { [got, rest] = simple('make the headline ' + p, doc); got.forEach(o => o.target = last.target); } if (!got.length || rest.length || got.some(o => o.op === 'template') && out.length) missed.push(p); else out.push(...got); }
    return out.length && missed.length < P.length - missed.length || !ops.length ? [out, missed] : [ops, left];
  }
  return { HELP, answer(text, doc) {
    text = String(text || '').trim().slice(0, 500); if (!text) throw Error('Type what you want first. ' + HELP);
    for (const [rx, what] of CANT) if (rx.test(text.toLowerCase())) return { ops: [], reply: `EditNova can’t ${what}.` };
    const [ops, left] = local(text, doc), unsure = /\b(?:don'?t|do not|not|without|except|instead|but)\b/i.test(text);
    if (ops.length && !left.length && !unsure) return { ops, reply: '' };
    if (ops.length && !unsure && left.length < 3) return { ops, reply: `I did the part I understood. I wasn’t sure about: ${left.slice(0, 4).join(', ')}.` };
    throw Error('I didn’t fully understand that. ' + HELP);
  } };
})();
if (typeof module !== 'undefined') module.exports = WORDS;
