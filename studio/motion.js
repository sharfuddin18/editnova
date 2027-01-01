// Everything that moves in EditNova, apart from the gold thread (welcome.js) and the designs themselves (render.js).
// Rule: motion shows what a thing does or where it went. People who ask their computer for less motion get none.
const calm=matchMedia('(prefers-reduced-motion:reduce)');

// ---------- line icons, one set, one stroke ----------
const TOOL_ICON={
 erase:'<path d="m8 20-5-5a1.6 1.6 0 0 1 0-2.300L12.5 3.200a1.6 1.6 0 0 1 2.3 0l5.5 5.500a1.6 1.6 0 0 1 0 2.300L11.5 20M7 8.500l8.5 8.500M7.5 20H21"/>',
 cut:'<circle cx="12" cy="8" r="3.5"/><path d="M5.5 20c0-4 3-6.5 6.5-6.500s6.5 2.5 6.5 6.5"/><path d="M3 7V3h4M17 3h4v4M3 17v4M21 17v4" stroke-dasharray="2 2.2"/>',
 blur:'<path d="M12 3s6.5 6.6 6.5 11.200a6.5 6.5 0 0 1-13 0C5.5 9.6 12 3 12 3zM9 14.500a3 3 0 0 0 3 3"/>',
 pop:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.5-1.3.2-2.6 1.7-2.600H18a3 3 0 0 0 3-3C21 7.3 17 3 12 3z"/><circle cx="7.5" cy="12" r=".9"/><circle cx="10" cy="7.8" r=".9"/><circle cx="15" cy="7.8" r=".9"/>',
 shoot:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/>',
 crop:'<path d="M7 2v15h15M2 7h15v15"/>',
 auto:'<path d="m4 20 10-10M12 8l4 4M17 3v4M15 5h4M20 11v3M18.5 12.500h3M7 4v3M5.5 5.500h3"/>',
 sharp:'<path d="M12 4 3 20h18zM12 4v16"/>',
 photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m3 17 5-4 4 3 4-5 5 5"/>',
 collage:'<rect x="3" y="3" width="8" height="18" rx="1.5"/><rect x="14" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 video:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m10 9 5 3-5 3z"/>',
 caps:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 12h4M14 12h3M7 15.500h7"/>',
 clean:'<path d="M3 12h2M7 8v8M11 4v16M15 9v6M19 11v2"/>',
 slow:'<circle cx="12" cy="13" r="8"/><path d="M12 13V8M9 2h6"/>',
 fast:'<path d="m4 6 7 6-7 6zM13 6l7 6-7 6z"/>',
 split:'<circle cx="6" cy="6" r="2.8"/><circle cx="6" cy="18" r="2.8"/><path d="M8.3 7.8 20 18M8.3 16.2 20 6"/>',
 sides:'<rect x="8" y="3" width="8" height="18" rx="1.8"/><path d="M4 7v10M20 7v10"/>',
 voice:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
 deck:'<path d="M3 4h18M5 4v11h14V4M12 15v3M8 21l4-3 4 3"/>',
 present:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
 st1:'<rect x="7" y="2.5" width="10" height="16" rx="1"/><path d="M5 21.500h14M12 18.500v3"/>',
 ban:'<path d="M3 6h18v10H3zM6 16v4M18 16v4"/>',
 a4:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
 post:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.5" cy="7.5" r=".8"/>',
 story:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.500h2"/>',
 square:'<rect x="4" y="4" width="16" height="16" rx="2"/>',
 hato:'<circle cx="12" cy="15" r="6.5"/><path d="M9 3h6l2 2.5-5 4-5-4z"/>',
 fest:'<path d="M3 14h18c0 4-4 6.5-9 6.500S3 18 3 14zM12 3c2 2.5 3 4 3 5.500a3 3 0 0 1-6 0C9 7 10 5.5 12 3z"/>',
 bday:'<path d="M4 21v-8h16v8zM4 16.500c2.7 2 5.3-2 8 0s5.3-2 8 0M12 13V8M12 3.500v1.5"/>',
 wed:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>',
 biz:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8.5" cy="11" r="1.8"/><path d="M13 10.500h5M13 14h3.500M6 15.500h5"/>',
 draw:'<path d="M4 20c3 0 2-4 5-4l9-10a2 2 0 0 0-3-3L5 13c0 3-3 4-1 7z"/>',
 new:'<path d="M12 5v14M5 12h14"/>'};
Object.assign(TOOL_ICON,{clean2:TOOL_ICON.clean,caps2:TOOL_ICON.caps,vtpl:TOOL_ICON.collage,decks:TOOL_ICON.collage,stt:TOOL_ICON.collage,st2:TOOL_ICON.st1,st3:TOOL_ICON.st1,a3:TOOL_ICON.a4,cv:TOOL_ICON.a4});
const lineIcon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TOOL_ICON[k]||TOOL_ICON.new}</svg>`;

// ---------- a ring drawn in one gold line: the opening, and whenever EditNova is working ----------
const RING_LINES=['M93.5 112.500a82 82 0 1 0 53 0','M98 125a69 69 0 1 0 44 0','M88 40h64l24 27-56 58-56-58z','M64 67h112','M88 40l12 27 20-27 20 27 12-27','M100 67l20 58 20-58','M70 74c2 22 12 34 26 42','M170 74c-2 22-12 34-26 42'];
const ringLines=()=>`<svg class="lines" viewBox="0 0 240 280" aria-hidden="true">${RING_LINES.map((d,i)=>`<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</svg>`;
const began=performance.now();
function opened(now){ // lift the opening once the ring is drawn and the dashboard is ready
  const o=document.querySelector('#open');if(!o)return;const wait=now||calm.matches?0:Math.max(0,1350-(performance.now()-began));
  setTimeout(()=>{o.classList.add('up');setTimeout(()=>o.remove(),now||calm.matches?0:800)},wait);
}

// ---------- the thing you clicked grows into the next screen ----------
function morph(from,to,fn){
  if(calm.matches||!document.startViewTransition||document.hidden||!from)return Promise.resolve(fn());
  from.style.viewTransitionName='piece';
  const t=document.startViewTransition(async()=>{from.style.viewTransitionName='';await fn();const e=to();if(e)e.style.viewTransitionName='piece'});
  const end=()=>{const e=to();if(e)e.style.viewTransitionName=''};t.ready.catch(()=>{});t.finished.then(end,end);return t.updateCallbackDone;
}
const arrive=(list,y=10)=>{if(!calm.matches)[...list].slice(0,14).forEach((e,i)=>e.animate([{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}],{duration:260,delay:i*22,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))};
function shine(){ // one pass of light over the design when it has been saved
  const b=document.querySelector('#board');if(calm.matches||!b)return;const s=document.createElement('i');s.className='shine';b.append(s);setTimeout(()=>s.remove(),1300);
}

// ---------- dashboard sections that show what they do ----------
const SHOW={
 photo:()=>'<i class="bg"></i><i class="bg after"></i><img src="../welcome/ring.webp" alt=""><i class="divide"><b></b></i>',
 video:()=>`<img class="shot" src="../welcome/shop.webp" alt=""><p><b>Your</b> <b>story,</b> <b>in</b> <b>your</b> <b>hands</b></p><span class="strip">${[0,1,2,3,4].map(i=>`<img src="../welcome/strip${i}.webp" alt="">`).join('')}<i></i></span>`,
 social:()=>'<img src="../welcome/set3.webp" alt=""><img src="../welcome/reel.webp" alt=""><img src="../welcome/post.webp" alt="">',
 voice:()=>`<span>${[18,34,52,30,64,88,46,70,100,58,82,40,66,92,50,28,60,38,22].map((h,i)=>`<i style="height:${h}%;--i:${i}"></i>`).join('')}</span>`,
 slides:()=>'<div class="sl s1"><b>Three big ideas</b><i></i><i></i><i></i></div><div class="sl s2"><u></u><u></u><u></u><u></u></div><div class="sl s3"><img src="../welcome/ring2.webp" alt=""></div>',
 print:()=>'<div class="st"><img src="../welcome/standee.webp" alt=""><i class="tall"><b>6 ft</b></i><i class="wide"><b>3 ft</b></i></div>',
 more:()=>'<div class="env"><i class="back"></i><span></span><i class="front"></i></div>'};
function showcase(k){
  const a=document.createElement('span');a.className='art art-'+k;a.setAttribute('aria-hidden','true');a.innerHTML=SHOW[k]();
  if(k==='more'){const d=fromTemplate(TEMPLATES.find(t=>t.id==='wedding'));thumb(d,d.pages[0],170).then(c=>a.querySelector('span').append(c)).catch(()=>{})}
  return a;
}
const LAP=4800;
function perform(tile){if(calm.matches||tile.classList.contains('play'))return;tile.classList.add('play');const end=()=>tile.isConnected&&tile.matches(':hover,:focus-visible')?setTimeout(end,LAP):tile.classList.remove('play');setTimeout(end,LAP)}
let turnT;
function performInTurn(grid){ // one at a time, so the page stays calm; a tile you point at always plays
  clearInterval(turnT);const L=[...grid.children];let i=0;L.forEach(t=>{t.onpointerenter=t.onfocus=()=>perform(t)});
  const next=()=>{if(!grid.isConnected)return clearInterval(turnT);if(document.hidden||document.querySelector('#home').hidden||!document.querySelector('#gate').hidden)return;const r=L[i%L.length].getBoundingClientRect();if(r.bottom>80&&r.top<innerHeight)perform(L[i%L.length]);i++};
  setTimeout(next,1700);turnT=setInterval(next,LAP+500);
}
