// Every tool in one list. The dashboard, the All tools menu and the search all read it.
// need: 'photo' or 'video' opens a file first (or uses the one chosen on the design), then go(item) does the job.
const SECTIONS=[
 ['photo','Photo editing','Erase things, remove or blur backgrounds, crop and fix'],
 ['video','Video editing','Trim, speed, words, captions and music'],
 ['social','Social posts','Posts, stories, reels and festive greetings'],
 ['voice','Voice and sound','Voiceovers, clean sound and captions'],
 ['slides','Presentations','Make slides, present full screen, save as PDF'],
 ['print','Standees and print','Standees, banners, tabletops and cards in real sizes'],
 ['more','Cards, resumes and art','Invitations, certificates, resumes and drawing']];
const SECTION_CATS={photo:['Collage'],video:['Video'],voice:['Video'],slides:['Slides'],print:['Standee','Business'],social:['HATO','Festive','Birthday','Social'],more:['Wedding','Business','Resume','Birthday']};
const fresh=(k,name)=>async()=>{await keep();const [,W,H,s]=SIZES[k];openDoc({name:name||'My design',w:W,h:H,k:s,size:k,brand:true,pages:[{bg:'#FBF3E4',items:[]}]});home(false);open_('templates')};
const TOOLS=[
 {s:'photo',k:'erase',n:'AI eraser',d:'Tap a person, bag or wire, and it disappears',need:'photo',star:1,go:i=>eraser(i)},
 {s:'photo',k:'cut',n:'Remove background',d:'Lift a person, hand or ring out of any photo',need:'photo',star:1,go:i=>cutOut(i)},
 {s:'photo',k:'blur',n:'Blur background',d:'Soft background, sharp person, like a camera portrait',need:'photo',star:1,go:i=>changePhoto(i,'blur',45)},
 {s:'photo',k:'pop',n:'Colour pop',d:'Keep the person in colour, turn the rest black and white',need:'photo',go:i=>changePhoto(i,'pop')},
 {s:'photo',k:'shoot',n:'Ring photo shoot',d:'One ring photo becomes six styled product photos',need:'photo',star:1,go:i=>shoot(i)},
 {s:'photo',k:'crop',n:'Crop, turn and straighten',d:'Cut out the part you want, or fix a tilted photo',need:'photo',go:i=>cropper(i)},
 {s:'photo',k:'auto',n:'Auto fix',d:'Better light and colour in one click',need:'photo',go:i=>autoFix(i)},
 {s:'photo',k:'sharp',n:'Sharpen',d:'Make a slightly soft photo crisper',need:'photo',go:i=>changePhoto(i,'sharp',55)},
 {s:'photo',k:'photo',n:'Edit a photo',d:'18 looks, light, colour, frames and words',need:'photo',go:()=>{}},
 {s:'photo',k:'collage',n:'Collage',d:'Put several photos together',go:()=>openCat('Collage')},
 {s:'video',k:'video',n:'Edit a video',d:'Trim, crop, add words, logo and music',need:'video',star:1,go:()=>{}},
 {s:'video',k:'caps',n:'Write captions',d:'Turns the spoken words into captions',need:'video',star:1,go:i=>captions(i)},
 {s:'video',k:'clean',n:'Remove background noise',d:'Take out fan, traffic and room noise',need:'video',go:i=>cleanClip(i,'strong')},
 {s:'video',k:'slow',n:'Slow motion',d:'Play a video at half speed',need:'video',go:i=>speed(i,.5)},
 {s:'video',k:'fast',n:'Speed up',d:'Play a video twice as fast',need:'video',go:i=>speed(i,2)},
 {s:'video',k:'split',n:'Cut a video in two',d:'Then delete, move or change either part',need:'video',go:i=>splitter(i)},
 {s:'video',k:'sides',n:'Fit any video to a reel',d:'Fills the empty sides with a soft blur',need:'video',go:i=>blurSides(i)},
 {s:'video',k:'vtpl',n:'Video templates',d:'Talking video, framed video and three clips',go:()=>openCat('Video')},
 {s:'voice',k:'voice',n:'Add a voice to a video',d:'Record while the video plays, or use a voice file',need:'video',star:1,go:i=>{i.vol=.15;commit();open_('sound');toast('Press Record voice. The video plays silently while you speak.')}},
 {s:'voice',k:'clean2',n:'Clean the sound',d:'Remove noise from a video’s sound',need:'video',go:i=>cleanClip(i,'strong')},
 {s:'voice',k:'caps2',n:'Speech to captions',d:window.LITE?'Puts your words on the video at the right moments':'Writes what was said, on this laptop',need:'video',go:i=>captions(i)},
 {s:'voice',k:'music',n:'Music under a video',d:'It gets quieter when someone speaks',need:'video',go:()=>{open_('sound');toast('Press Add music.')}},
 {s:'slides',k:'deck',n:'New presentation',d:'Start with empty slides',star:1,go:fresh('wide','My presentation')},
 {s:'slides',k:'decks',n:'Presentation templates',d:'HATO deck, monthly report and photo story',go:()=>openCat('Slides')},
 {s:'slides',k:'present',n:'Present full screen',d:'Show the design that is open now. Use the arrow keys',go:()=>present()},
 {s:'print',k:'st1',n:'Standee, 3 x 6 feet',d:'The common shop standee',star:1,go:fresh('standee','My standee')},
 {s:'print',k:'st2',n:'Roll-up standee, 85 x 200 cm',d:'The kind that rolls into its base',go:fresh('rollup','My roll-up')},
 {s:'print',k:'st3',n:'Slim standee, 2 x 5 feet',d:'For small spaces',go:fresh('standee2','My slim standee')},
 {s:'print',k:'ban',n:'Banner, 6 x 3 feet',d:'Wide banner for a wall or event',go:fresh('banner','My banner')},
 {s:'print',k:'a3',n:'A3 tabletop',d:'For the counter or a display stand',go:fresh('a3','My tabletop')},
 {s:'print',k:'a4',n:'A4 page or flyer',d:'Handouts and notices',go:fresh('a4','My flyer')},
 {s:'print',k:'stt',n:'Standee templates',d:'Five ready standees and banners',go:()=>openCat('Standee')},
 {s:'social',k:'post',n:'Instagram post',d:'1080 x 1350',star:1,go:fresh('post','My post')},
 {s:'social',k:'story',n:'Story or reel',d:'1080 x 1920',go:fresh('story','My story')},
 {s:'social',k:'square',n:'Square post',d:'1080 x 1080',go:fresh('square','My square post')},
 {s:'social',k:'hato',n:'HATO designs',d:'Ring launches, studios and invitations',go:()=>openCat('HATO')},
 {s:'social',k:'fest',n:'Festive greetings',d:'Diwali, Eid, Christmas, Holi and New Year',go:()=>openCat('Festive')},
 {s:'more',k:'bday',n:'Birthday',d:'Greetings and party invitations',go:()=>openCat('Birthday')},
 {s:'more',k:'wed',n:'Wedding',d:'Invitations and announcements',go:()=>openCat('Wedding')},
 {s:'more',k:'biz',n:'Business cards and certificates',d:'Also hiring and thank-you cards',go:()=>openCat('Business')},
 {s:'more',k:'cv',n:'Resume',d:'Two clean A4 designs',go:()=>openCat('Resume')},
 {s:'more',k:'draw',n:'Draw',d:'Draw freely with your mouse or pen',go:async()=>{await fresh('square','My drawing')();open_('draw')}},
 {s:'more',k:'new',n:'Any size you like',d:'Type your own width and height',go:()=>newDoc()}];
function openCat(c){cat=c;home(false);open_('templates')}
// ---------- run a tool ----------
let waiting=null;
function runTool(t,fromHome){
  if(!t.need){t.go();return}
  const it=!fromHome&&one(),want=t.need==='photo'?'photo':'clip';
  if(it&&it.type===want&&it.src)return t.go(it);
  waiting=t;const f=$('#file');f.accept=t.need==='photo'?PHOTOS:VIDEOS;f.multiple=false;f.click();
}
const PHOTOS='.jpg,.jpeg,.png,.webp,.heic,.heif',VIDEOS='video/*,.mov,.mp4,.m4v,.mkv',ANYFILE=PHOTOS+','+VIDEOS;
async function job(t,f){ // open the file in a page of its own shape, then do the job
  try{
    const v=isVideo(f);if((t.need==='video')!==v)return toast(v?'That is a video. Choose a tool from Video editing.':'That is a photo. Choose a tool from Photo editing.',true);
    let w,h,id;if(v){const c=await uploadClip(f);id=c.id;w=c.w;h=c.h;if(t.k==='sides'){w=1080;h=1920}}else{toast('Opening your photo…');id=(await api('/api/upload',f,f.name||'photo')).id;await refreshLib();const p=pic(picKey({type:'photo',src:id},1600));await p.ready;w=p.img.naturalWidth;h=p.img.naturalHeight}
    const s=Math.max(w,h)>1920?1920/Math.max(w,h):Math.max(w,h)<900?900/Math.max(w,h):1;w=Math.round(w*s);h=Math.round(h*s);await keep();const same=Object.keys(SIZES).find(q=>SIZES[q][1]===w&&SIZES[q][2]===h&&SIZES[q][3]===1);
    openDoc({name:(f.name||'My design').replace(/\.\w+$/,'').slice(0,50),w,h,k:1,size:same||'custom',pages:[{bg:t.k==='cut'?'':'#2A1810',items:[]}]});stored.add(doc.id);home(false);
    let it;if(v){it=addClip(id,null,true);const c=reel(id);toast(Math.min(c.w,c.h)<700?`This video is small (${c.w} x ${c.h}), so it will look soft. If it came through WhatsApp, use the original file.`:'Your video is ready. Press Play to watch it.',Math.min(c.w,c.h)<700)}
    else{it=add({type:'photo',src:id,x:0,y:0,w:doc.w,h:doc.h,anim:'none'});toast('Your photo is ready.')}
    open_('start');await t.go(it);
  }catch(e){toast(e.message,true)}
}
function toolCard(t,fromHome){const b=btn('',()=>runTool(t,fromHome),{className:'job'});b.dataset.job=t.k;b.innerHTML=lineIcon(t.k);b.append(el('b',{textContent:t.n}),el('small',{textContent:t.d}));return b}
const matches=(t,q)=>[t.n,t.d,SECTIONS.find(s=>s[0]===t.s)[1]].join(' ').toLowerCase().includes(q);
function toolsPanel(p){
  const q=el('input',{type:'search',className:'num',placeholder:'Find a tool'}),g=el('div');q.setAttribute('aria-label','Find a tool');p.append(q,el('p',{className:'hint',textContent:'Click a photo or video on the design first to use a tool on it.'}),g);
  const fill=()=>{g.replaceChildren();const s=q.value.trim().toLowerCase();for(const [k,n] of SECTIONS){const L=TOOLS.filter(t=>t.s===k&&(!s||matches(t,s)));if(L.length)g.append(h3(n),...L.map(t=>toolCard(t)))}if(!g.children.length)g.append(el('p',{textContent:'No tool with that name.'}))};q.oninput=fill;fill();
}
// ---------- dashboard ----------
let section='',ribbon=null;
async function home(on=true,sec=''){
  const H=$('#home');H.hidden=!on;ribbon?.end();ribbon=null;if(!on){layout();return}
  stop();endEdit();section=sec;try{await keep()}catch{}
  const S=SECTIONS.find(s=>s[0]===sec),q=el('input',{type:'search',placeholder:'Search tools and designs, like “erase” or “Diwali”'});q.setAttribute('aria-label','Search tools and templates');
  const top=el('div',{className:'htop'},el('button',{type:'button',className:'mark',onclick:()=>home(true),innerHTML:$('header .mark').innerHTML}),q,btn('Back to my design',()=>home(false),{hidden:!stored.has(doc?.id)}),...(window.PLAN||typeof PLAN!=='undefined'?[btn('Planner',()=>PLAN.open(),{className:'who2'})]:[]),btn(me.name||'My work',account,{className:'who',title:'Your account'}));
  const body=el('div',{className:'hbody'});H.replaceChildren(top,body,el('p',{className:'by',textContent:'Developed by CodeMaster AI / Sharfuddin 18'}));H.scrollTop=0;
  const grid=L=>el('div',{className:'hgrid'},...L.map(t=>toolCard(t,true)));
  const tiles=L=>{const g=el('div',{className:'htpl'});for(const t of L){const d=fromTemplate(t),b=btn('',async()=>{await keep();await morph(b.querySelector('canvas'),()=>$('#board'),()=>{home(false);return useTemplate(t)})},{className:'tile'}),hold=el('span');b.dataset.htpl=t.id;b.append(hold,el('small',{},t.name,el('i',{textContent:t.tag})));g.append(b);thumb(d,d.pages[0],190).then(c=>hold.replaceWith(c))}return g};
  const draw_=async()=>{
    const s=q.value.trim().toLowerCase();body.replaceChildren();
    if(s){const L=TOOLS.filter(t=>matches(t,s)),T=TEMPLATES.filter(t=>[t.name,t.tag,t.cat].join(' ').toLowerCase().includes(s));if(L.length)body.append(el('h1',{textContent:'Tools'}),grid(L));if(T.length)body.append(el('h1',{textContent:'Templates'}),tiles(T));if(!L.length&&!T.length)body.append(el('h1',{textContent:'Nothing found'}),el('p',{textContent:'Try a simpler word, like “photo”, “video” or “card”.'}));return}
    if(S){body.append(btn('← All sections',()=>home(true),{className:'back'}),el('div',{className:'shead'},el('div',{},el('h1',{textContent:S[1]}),el('p',{className:'lead',textContent:S[2]})),showcase(sec)),grid(TOOLS.filter(t=>t.s===sec)));const T=TEMPLATES.filter(t=>SECTION_CATS[sec].includes(t.cat));body.append(el('h2',{textContent:'Start from a design'}),tiles(T));const a=body.querySelector('.shead');perform(a);a.onpointerenter=()=>perform(a);return}
    const hr=new Date().getHours(),hero=el('div',{className:'hero'},el('canvas'),el('div',{},el('h1',{textContent:`Good ${hr<12?'morning':hr<17?'afternoon':'evening'}${me.name?', '+me.name.split(' ')[0]:''}`}),el('p',{textContent:'What are we making today?'}),box(btn('New design',newDoc,{className:'go'}),btn('See the EditNova story',tour,{className:'story'}))));hero.firstChild.setAttribute('aria-hidden','true');body.append(hero);
    ribbon?.end();ribbon=null;import('./welcome.js').then(m=>{if(hero.isConnected)ribbon=m.banner(hero)}).catch(()=>{});
    const g=el('div',{className:'hsec'});body.append(g);
    for(const [k,n,d] of SECTIONS){const b=btn('',()=>morph(b.querySelector('.art'),()=>$('#home .shead .art'),()=>home(true,k)),{className:'sec'});b.dataset.sec=k;b.append(showcase(k),el('div',{},el('b',{textContent:n}),el('small',{textContent:d})));g.append(b)}performInTurn(g);opened();
    const mine=el('div');body.append(mine);if(window.comingUp)body.append(comingUp());
    body.append(el('h2',{textContent:'Popular tools'}),grid(TOOLS.filter(t=>t.star)));
    try{const L=(await api('/api/designs')).designs;if(section!==sec||q.value)return;if(L.length){const m=el('div',{className:'htpl'});mine.append(el('h2',{textContent:'Your designs'}),m);for(const d of L.slice(0,24))m.append(designTile(d))}
      const F=(await api('/api/files')).files;if(F.length){const u=el('div',{className:'files'});mine.append(el('h2',{textContent:'Saved files'}),u);for(const f of F.slice(0,10))u.append(btn(f.name,()=>fetchFile(f.name),{title:'Download again'}))}}catch(e){toast(e.message,true)}
  };q.oninput=draw_;await draw_();
}
function designTile(d,after_){
  const w=el('div',{className:'mine'}),b=btn('',async()=>{try{await keep();const o=await api('/api/design?id='+d.id);await morph(b.querySelector('img'),()=>$('#board'),()=>{stored.add(o.id);openDoc(o);home(false)});toast('Opened.')}catch(e){toast(e.message,true)}},{className:'tile'});
  b.append(el('img',{src:/^data:image\/jpeg/.test(d.thumb)?d.thumb:'data:,',alt:''}),el('small',{textContent:d.name||'My design'}));
  const again=()=>$('#home').hidden?panel():home(true,section);
  w.append(b,box(btn('Copy',async()=>{const o=await api('/api/design?id='+d.id);o.id=uid();o.name=(o.name+' copy').slice(0,60);await api('/api/save',o);again()}),btn('Delete',async()=>{
    if(await ask_('Delete this design?',`“${d.name}” goes to the bin. You can undo this straight away.`,[['Delete',true,'go'],['Keep it',null]])!==true)return;clearTimeout(saveT);await api('/api/bin',{id:d.id});stored.delete(d.id);if(doc?.id===d.id)openDoc(fromTemplate(TEMPLATES[0]));again();toast('Design deleted.',false,['Undo',async()=>{await api('/api/bin',{id:d.id,back:true});again()}])})));return w;
}
// ---------- accounts ----------
let me=null;
const field=(label,type,o={})=>{const i=el('input',{type,className:'num',required:true,...o});return[el('label',{},label,i),i]};
const STORY=`<div class="stage"><canvas aria-hidden="true"></canvas></div>
<nav><img src="../logo/hato-black.svg" alt="Hatö The Ring Studio"><b>EditNova</b><button type="button" class="enter">Log in</button></nav>
<section class="s-hero"><div><h1>From one ring to a whole campaign.</h1><p>EditNova is HATO’s own studio for photos, videos and designs.</p><button type="button" class="enter go">Start creating</button><small>Scroll down and follow the gold</small></div><img class="flat" src="../welcome/ring.webp" alt=""></section>
<section class="s-shoot"><div class="one"><h2>One photo goes in.</h2><p>An everyday picture of a ring, just as it is.</p></div><div class="six"><h2>Six come out.</h2><p>New light and new settings. The ring itself is never changed.</p></div></section>
<section class="s-finish"><h2>Post. Reel. Standee.</h2><p>The same story, sized for the phone, the screen and the shop floor.</p></section>
<section class="s-login"><div class="say"><img src="../logo/hato-white.svg" alt="Hatö The Ring Studio"><h2>Your Story,<br>in Your Hands</h2><p>Indiranagar · Commercial Street, Bengaluru</p></div><div class="slot"></div><p class="by">Developed by CodeMaster AI / Sharfuddin 18</p></section>`;
let toldOnce=false,gold=null;
function openStory(){
  const G=$('#gate');G.hidden=false;if(G.querySelector('nav'))return G;G.innerHTML=STORY;G.scrollTop=0;
  G.querySelectorAll('.enter').forEach(b=>b.onclick=()=>toLogin());
  import('./welcome.js').then(m=>{gold=m.story(G)}).catch(()=>G.classList.add('plain-page'));setTimeout(()=>G.classList.contains('gold')||G.classList.add('plain-page'),7000);return G; // no gold on this computer: a still picture instead
}
function toLogin(jump){const G=$('#gate');G.scrollTo({top:G.scrollHeight,behavior:jump||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});setTimeout(()=>G.querySelector('.slot input')?.focus({preventScroll:true}),jump?0:900)}
// The same story for someone who is already logged in, for showing EditNova to others.
function tour(){const G=openStory();G.querySelectorAll('.enter').forEach(b=>{b.textContent=b.classList.contains('go')?'Start creating':'Close';b.onclick=()=>{gold?.end();gold=null;G.replaceChildren();G.className='';G.hidden=true}});G.querySelector('.slot').replaceChildren(el('div',{className:'card'},el('h1',{textContent:'Ready when you are'}),btn('Go to the dashboard',()=>G.querySelector('.enter').onclick(),{className:'go wide'})))}
function gate(mode){
  const G=openStory(),slot=G.querySelector('.slot');const f=el('form',{className:'card'}),err=el('p',{className:'err'});err.setAttribute('role','alert');
  const [nl,name]=field('Your name','text',{maxLength:60,autocomplete:'name'}),[ll,login]=field(mode==='new'?'Choose a login name, or use your email':'Login name','text',{maxLength:60,autocomplete:'username',spellcheck:false}),[pl,pass]=field(mode==='in'?'Password':'New password, at least 8 characters','password',{autocomplete:mode==='in'?'current-password':'new-password',minLength:mode==='in'?1:8}),[cl,code]=field('Recovery code','text',{autocomplete:'off',spellcheck:false});
  const T={in:'Welcome back',new:'Create your account',lost:'Get back in'}[mode],go=el('button',{className:'go wide',textContent:{in:'Log in',new:'Create account',lost:'Set new password'}[mode]});
  f.append(el('h1',{textContent:T}),...(mode==='new'?[el('p',{textContent:'Your designs, photos and recordings stay in your own space. Other people using EditNova can’t open them.'}),nl]:[]),ll,...(mode==='lost'?[cl]:[]),pl,err,go);
  const sw=(t,m)=>el('button',{type:'button',className:'plain',textContent:t,onclick:()=>gate(m)});f.append(mode==='in'?box(sw('Create an account','new'),sw('Forgot password','lost')):sw('I already have an account','in'));
  f.onsubmit=async e=>{e.preventDefault();go.disabled=true;err.textContent='';try{const r=await api({in:'/api/login',new:'/api/signup',lost:'/api/recover'}[mode],{name:name.value,login:login.value,password:pass.value,code:code.value});if(r.code)return codeCard(r.code);location.reload()}catch(x){err.textContent=x.message;go.disabled=false}};
  slot.replaceChildren(f);if(toldOnce||location.hash==='#login')toLogin(true);toldOnce=true;
}
function codeCard(code){const c=el('div',{className:'card'},el('h1',{textContent:'Save this recovery code'}),el('p',{textContent:'If you forget your password, this code is the only way back in. Write it down and keep it private.'}),el('p',{className:'code',textContent:code}),btn('Copy the code',()=>navigator.clipboard.writeText(code).then(()=>toast('Copied.')),{className:'wide'}),btn('I have saved it',()=>location.reload(),{className:'go wide'}));openStory().querySelector('.slot').replaceChildren(c);toLogin(true)}
async function account(){
  const a=await ask_(me.name,`Logged in as ${me.login}. Only you can open your designs, photos and recordings in EditNova.`,[['Change password','pass'],['Log out','out'],['Turn off EditNova','off'],['Close',null]]);
  if(a==='out'){await keep();await api('/api/logout',{});location.reload()}
  if(a==='off')turnOff();
  if(a==='pass'){const d=$('#dlg'),[ol,o]=field('Current password','password',{autocomplete:'current-password'}),[nl,n]=field('New password, at least 8 characters','password',{autocomplete:'new-password',minLength:8}),f=el('form',{},el('h2',{textContent:'Change password'}),ol,nl,el('p'),el('div',{className:'row'},el('button',{className:'go',textContent:'Change it'}),btn('Cancel',()=>d.close())));f.onsubmit=async e=>{e.preventDefault();try{await api('/api/password',{old:o.value,new:n.value});d.close();toast('Password changed. Other devices were logged out.')}catch(x){toast(x.message,true)}};d.oncancel=null;d.replaceChildren(f);d.showModal()}
}
async function turnOff(){if(!await ask_('Turn off EditNova?','Your work is saved. To use it again, double-click the EditNova icon.',[['Turn off',true,'go'],['Keep it on',null]]))return;await keep();try{await api('/api/quit',{sure:true})}catch{}stop();document.body.replaceChildren(el('p',{textContent:'EditNova is off. You can close this window.',style:'margin:auto;font-size:22px;grid-column:1/-1'}))}
// ---------- photo tools ----------
function putPhoto(it,id,ratio){
  const full=page().items.length===1&&it.w>=doc.w*.98&&it.h>=doc.h*.98;it.src=id;if(ratio){it.fx=it.fy=.5;it.z=1;if(full){doc.w=Math.round(clamp(ratio>1?doc.h/ratio:doc.w,100,4000));doc.h=Math.round(clamp(doc.w*ratio,100,4000));doc.size='custom';doc.k=1;Object.assign(it,{x:0,y:0,w:doc.w,h:doc.h});fitZoom=true}else{const c=it.y+it.h/2;it.h=it.w*ratio;it.y=c-it.h/2}}
  commit();layout();
}
async function changePhoto(it,kind,amount){
  toast({blur:'Blurring the background…',pop:'Finding the person or object…',sharp:'Sharpening…'}[kind]);
  try{const id=(await api('/api/change',{id:it.src,kind,amount})).id;await refreshLib();await pic(picKey({...it,src:id},1600)).ready;delete it.cut;putPhoto(it,id);toast('Done. Use Undo if you don’t like it.')}catch(e){toast(e.message,true)}
}
async function shoot(it){
  toast('Setting up the photo shoot…');const src=it.src,probe_=pic(picKey({type:'photo',src,cut:true},1600));await probe_.ready;
  if(probe_.bad){pics.delete(picKey({type:'photo',src,cut:true},1600));return toast('I couldn’t lift the ring out of this photo. Try one with a plain background.',true)}
  const im=probe_.img,c=mk(200,200*im.naturalHeight/im.naturalWidth),x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);const D=x.getImageData(0,0,c.width,c.height).data;let L=1e9,T0=1e9,R_=0,B0=0;for(let y=0;y<c.height;y++)for(let q=0;q<c.width;q++)if(D[(y*c.width+q)*4+3]>120){L=Math.min(L,q);R_=Math.max(R_,q+1);T0=Math.min(T0,y);B0=Math.max(B0,y+1)}
  const b={x:L,y:T0,w:R_-L,h:B0-T0,W:c.width,H:c.height};
  await keep();openDoc({name:'Ring photo shoot',w:1080,h:1350,size:'post',pages:SETS(src,b).map(p=>({...p,items:p.items()}))});stored.add(doc.id);commit();keep();open_('start');toast('Six photos are ready below. The ring itself is not changed.');
}
// Full-screen eraser: tap to select, or paint, then erase or make it plain.
async function eraser(it,hint){
  const d=$('#dlg'),wrap=el('div',{className:'magic'}),cv=el('canvas'),x=cv.getContext('2d');let ids=[it.src],mask,mode='tap',size=34,pts=[],base=null,down=false,busy_=false,col='#2b2b2f',last=null;
  const note=el('p',{className:'hint',textContent:hint||'Tap the thing you want to remove. Tap again on any part it missed.'}),bar=el('div',{className:'mbar'}),cur=()=>ids.at(-1);
  const img=()=>pic(picKey({type:'photo',src:cur()},1600)).img;
  const paint_=()=>{x.clearRect(0,0,cv.width,cv.height);x.drawImage(img(),0,0,cv.width,cv.height);const t=mk(cv.width,cv.height),q=t.getContext('2d');q.drawImage(mask,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#ff3b1f';q.fillRect(0,0,t.width,t.height);x.globalAlpha=.55;x.drawImage(t,0,0);x.globalAlpha=1};
  const load=async()=>{const p=pic(picKey({type:'photo',src:cur()},1600));await p.ready;cv.width=p.img.naturalWidth;cv.height=p.img.naturalHeight;mask=mk(cv.width,cv.height);pts=[];base=null;const s=Math.min((innerWidth-90)/cv.width,(innerHeight-250)/cv.height);cv.style.width=cv.width*s+'px';cv.style.height=cv.height*s+'px';paint_()};
  const spot=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
  const work=(on,t)=>{busy_=on;wrap.classList.toggle('working',on);if(t)note.textContent=t;tools()};
  const tap=async(p,keep_)=>{pts.push([...p,keep_?1:0]);work(true,'Selecting…');try{let b;if(window.LITE)b=await LITE.pick(cur(),pts);else{const r=await fetch('/api/pick',{method:'POST',body:JSON.stringify({id:cur(),points:pts})});if(!r.ok)throw Error((await r.json()).error);b=await createImageBitmap(await r.blob())}const t=mk(cv.width,cv.height),q=t.getContext('2d');q.drawImage(b,0,0,t.width,t.height);const D=q.getImageData(0,0,t.width,t.height);for(let i=0;i<D.data.length;i+=4){D.data[i+3]=D.data[i]}q.putImageData(D,0,0);const m=mask.getContext('2d');m.clearRect(0,0,mask.width,mask.height);if(base)m.drawImage(base,0,0);m.drawImage(t,0,0);paint_();work(false,'Red is what will change. Tap a missed part, or use the brushes to tidy it.')}catch(e){pts.pop();work(false,e.message)}};
  const stroke=(p,q)=>{const m=mask.getContext('2d'),k=cv.width/cv.getBoundingClientRect().width;m.globalCompositeOperation=mode==='less'?'destination-out':'source-over';m.strokeStyle='#fff';m.lineWidth=size*k;m.lineCap=m.lineJoin='round';m.beginPath();m.moveTo(p[0]*cv.width,p[1]*cv.height);m.lineTo(q[0]*cv.width+.1,q[1]*cv.height);m.stroke();m.globalCompositeOperation='source-over';paint_()};
  cv.onpointerdown=e=>{if(busy_)return;e.preventDefault();const p=spot(e);if(mode==='tap')return tap(p,!e.altKey);cv.setPointerCapture(e.pointerId);down=true;last=p;stroke(p,p)};cv.onpointermove=e=>{if(!down)return;const p=spot(e);stroke(last,p);last=p};cv.onpointerup=cv.onpointercancel=()=>{if(down){down=false;pts=[];base=mk(mask.width,mask.height);base.getContext('2d').drawImage(mask,0,0)}};
  const apply=async colour=>{const m=mk(mask.width,mask.height),q=m.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,m.width,m.height);q.drawImage(mask,0,0);work(true,colour?'Making it plain…':'Erasing. This takes about 5 to 15 seconds…');try{const blob=await new Promise(r=>m.toBlob(r,'image/png')),id=(await api(`/api/erase?id=${encodeURIComponent(cur())}${colour?'&colour='+encodeURIComponent(colour):''}`,blob)).id;ids.push(id);await load();work(false,'Done. Look closely, then erase more or press Use this photo.')}catch(e){work(false,e.message)}};
  const tools=()=>{const c=el('input',{type:'color',value:col,title:'Plain colour'});c.setAttribute('aria-label','Plain colour');c.oninput=()=>col=c.value;const z=el('input',{type:'range',min:6,max:120,value:size});z.setAttribute('aria-label','Brush size');z.oninput=()=>size=+z.value;
    bar.replaceChildren(btn('Tap to select',()=>{mode='tap';tools()},{on:mode==='tap'}),btn('Brush',()=>{mode='more';tools()},{on:mode==='more'}),btn('Unselect brush',()=>{mode='less';tools()},{on:mode==='less'}),z,btn('Clear',()=>{mask.getContext('2d').clearRect(0,0,mask.width,mask.height);pts=[];base=null;paint_()}),btn('Undo',async()=>{ids.pop();await load();tools()},{disabled:ids.length<2}),el('span',{className:'gap'}),btn('Erase it',()=>apply(),{className:'go'}),el('span',{className:'plainbox'},btn('Make it plain',()=>apply(col)),c),btn('Use this photo',async()=>{d.close();if(ids.length>1){await refreshLib();putPhoto(it,cur());toast('Photo updated. Your original is safe.')}},{disabled:ids.length<2}),btn('Close',()=>d.close()));bar.querySelectorAll('button,input').forEach(b=>{if(busy_)b.disabled=true})};
  wrap.append(el('h2',{textContent:'AI eraser'}),note,el('div',{className:'mstage'},cv),bar);window.LITE?.quiet(t=>{note.textContent=t});d.className='big';d.onclose=()=>{d.className='';d.onclose=null;window.LITE?.quiet(null)};d.oncancel=e=>{if(busy_)e.preventDefault()};d.replaceChildren(wrap);d.showModal();await load();tools();
}
async function cropper(it){
  const p=pic(picKey({type:'photo',src:it.src},1600));await p.ready;const d=$('#dlg'),cv=el('canvas'),x=cv.getContext('2d'),frame=el('div',{className:'frame'}),st=el('div',{className:'mstage'}),hold=el('div',{className:'hold'},cv,frame);let q=0,fine=0,B={x:0,y:0,w:1,h:1},ratio=0;
  for(const h of ['-1,-1','1,-1','1,1','-1,1']){const i=el('i');i.dataset.c=h;const [a,b]=h.split(',').map(Number);i.style.cssText=`left:${(a+1)*50}%;top:${(b+1)*50}%`;frame.append(i)}
  const show=()=>{const im=p.img,W=im.naturalWidth,H=im.naturalHeight,odd=q%180!==0,w=odd?H:W,h=odd?W:H,a=Math.abs(fine*Math.PI/180),k=1/Math.max(Math.cos(a)+Math.sin(a)*h/w,Math.cos(a)+Math.sin(a)*w/h),s=Math.min((innerWidth-120)/(w*k),(innerHeight-290)/(h*k));cv.width=w*k;cv.height=h*k;x.translate(cv.width/2,cv.height/2);x.rotate((q+fine)*Math.PI/180);x.drawImage(im,-W/2,-H/2);x.setTransform(1,0,0,1,0,0);hold.style.width=cv.width*s+'px';hold.style.height=cv.height*s+'px';lay()},lay=()=>{frame.style.cssText=`left:${B.x*100}%;top:${B.y*100}%;width:${B.w*100}%;height:${B.h*100}%`};
  const setR=r=>{ratio=r;if(!r)B={x:0,y:0,w:1,h:1};else{const A=cv.width/cv.height,w=Math.min(1,r/A),h=Math.min(1,A/r);B={x:(1-w)/2,y:(1-h)/2,w,h}}lay();chips()};
  frame.onpointerdown=e=>{e.preventDefault();const r=hold.getBoundingClientRect(),s={...B},c=e.target.dataset.c?.split(',').map(Number),x0=e.clientX,y0=e.clientY;const mv=v=>{const dx=(v.clientX-x0)/r.width,dy=(v.clientY-y0)/r.height;if(!c){B.x=clamp(s.x+dx,0,1-s.w);B.y=clamp(s.y+dy,0,1-s.h)}else{let L=s.x,T=s.y,R_=s.x+s.w,D=s.y+s.h;if(c[0]<0)L=clamp(L+dx,0,R_-.05);else R_=clamp(R_+dx,L+.05,1);if(c[1]<0)T=clamp(T+dy,0,D-.05);else D=clamp(D+dy,T+.05,1);if(ratio){const A=cv.width/cv.height;let h=(R_-L)*A/ratio;const room=c[1]<0?D:1-T;if(h>room){h=room;const w=h*ratio/A;if(c[0]<0)L=R_-w;else R_=L+w}if(c[1]<0)T=D-h;else D=T+h}B={x:L,y:T,w:R_-L,h:D-T}}lay()},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)};
  const row=el('div',{className:'mbar'}),z=el('input',{type:'range',min:-20,max:20,step:.5,value:0});z.setAttribute('aria-label','Straighten');z.oninput=()=>{fine=+z.value;show()};
  const chips=()=>row.replaceChildren(...[['Free',0],['Square',1],['Post 4:5',.8],['Reel 9:16',9/16],['Wide 16:9',16/9],['Passport',35/45]].map(([t,r])=>btn(t,()=>setR(r),{on:ratio===r})),btn('Turn',()=>{q=(q+90)%360;show();setR(ratio)}),el('label',{className:'inline'},'Straighten',z),el('span',{className:'gap'}),btn('Crop',async()=>{d.close();toast('Cropping…');try{const id=(await api('/api/change',{id:it.src,kind:'crop',angle:q+fine,box:[B.x,B.y,B.w,B.h]})).id;await refreshLib();const n=pic(picKey({...it,src:id},1600));await n.ready;putPhoto(it,id,n.img.naturalHeight/n.img.naturalWidth);toast('Cropped.')}catch(e){toast(e.message,true)}},{className:'go'}),btn('Close',()=>d.close()));
  st.append(hold);d.className='big';d.onclose=()=>{d.className='';d.onclose=null};d.oncancel=null;d.replaceChildren(el('div',{className:'magic'},el('h2',{textContent:'Crop, turn and straighten'}),st,row));chips();show();d.showModal();show();
}
// ---------- video tools ----------
const pace=c=>c.sp||1;
function speed(it,v){const c=reel(it.src);it.sp=v;if(v===1)delete it.sp;page().secs=clamp(Math.floor((c.seconds-(it.in||0))/v*2)/2,1,120);page().items=page().items.filter(i=>i.role!=='caption');commit();toast(v===1?'Normal speed.':`${v}x speed. Press Play to watch it.`)}
function splitter(it){
  const d=$('#dlg'),P0=page();let at_=Math.round(P0.secs*5)/10;const o=el('output',{textContent:at_+' s'}),r=el('input',{type:'range',min:.5,max:P0.secs-.5,step:.1,value:at_}),c=el('canvas',{width:270,height:270*doc.h/doc.w}),v=vid(it);if(P0.secs<1.2)return toast('This part is too short to cut.',true);
  const show=()=>{v.pause();v.onseeked=()=>{drawPage(c.getContext('2d'),doc,P0,{k:270/doc.w,t:99});onLoad()};v.currentTime=(it.in||0)+at_*pace(it)};r.setAttribute('aria-label','Cut at second');r.oninput=()=>{at_=+r.value;o.textContent=at_+' s';show()};
  c.style.cssText='max-height:46vh;display:block;margin:0 auto 8px;border-radius:10px';d.oncancel=null;d.replaceChildren(el('h2',{textContent:'Cut here'}),c,el('label',{},'Cut at second',o,r),el('p'),box(btn('Cut in two',()=>{d.close();const n={...copy(P0),id:uid(),secs:Math.round((P0.secs-at_)*10)/10,tr:'none'};n.items=n.items.filter(i=>i.role!=='caption'||i.to>at_).map(i=>({...i,id:uid(),...(i.type==='clip'&&{in:(i.in||0)+at_*pace(i)}),...(i.role==='caption'&&{from:Math.max(0,i.from-at_),to:i.to-at_}),anim:i.type==='clip'?i.anim:'none'}));P0.items=P0.items.filter(i=>i.role!=='caption'||i.from<at_);P0.items.forEach(i=>{if(i.role==='caption')i.to=Math.min(i.to,at_)});P0.secs=at_;doc.pages.splice(pg+1,0,n);sel.clear();commit();toast('Cut in two. Each part is now its own page below, so you can move or delete it.')},{className:'go'}),btn('Cancel',()=>d.close())));d.showModal();show();
}
function blurSides(it){const c=reel(it.src),L=page().items,r=c.h/c.w;const back=tidy({...copy(it),id:uid(),x:0,y:0,w:doc.w,h:doc.h,blur:38,bri:-14,vol:0,z:1.1,shape:'rect'});const w=Math.min(doc.w,doc.h/r);Object.assign(it,{w,h:w*r,x:(doc.w-w)/2,y:(doc.h-w*r)/2,z:1,fit:'contain'});L.splice(L.indexOf(it),0,back);commit();toast('Your whole video fits now, with soft sides.')}
// ---------- present ----------
function present(){
  if(!doc)return;home(false);stop();endEdit();sel.clear();const S=$('#show'),c=el('canvas'),x=c.getContext('2d');let i=pg,t0=performance.now(),run_=true;S.replaceChildren(c);S.hidden=false;S.requestFullscreen?.().catch(()=>{});
  const start=()=>{t0=performance.now();for(const p of doc.pages)clipsOn(p).forEach(q=>vid(q).pause());for(const q of clipsOn(doc.pages[i])){const v=vid(q);v.currentTime=q.in||0;v.playbackRate=pace(q);v.muted=!(q.vol??1);v.play().catch(()=>{})}},end=()=>{if(!run_)return;run_=false;S.hidden=true;removeEventListener('keydown',key,true);if(document.fullscreenElement)document.exitFullscreen();for(const p of doc.pages)clipsOn(p).forEach(q=>{const v=vid(q);v.pause();v.muted=true});pg=i;after();layout()},go_=n=>{i=clamp(i+n,0,doc.pages.length-1);start()};
  const key=e=>{e.preventDefault();e.stopPropagation();if(e.key==='Escape')end();else if(['ArrowRight','ArrowDown',' ','Enter','PageDown'].includes(e.key))go_(1);else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key))go_(-1)};
  addEventListener('keydown',key,true);S.onclick=e=>go_(e.clientX<innerWidth*.25?-1:1);S.onfullscreenchange=()=>{if(!document.fullscreenElement&&run_&&performance.now()-born>800)end()};const born=performance.now();
  const tick=()=>{if(!run_)return;const k=Math.min(innerWidth/doc.w,innerHeight/doc.h),D=Math.min(devicePixelRatio||1,2),w=Math.round(doc.w*k*D),h=Math.round(doc.h*k*D);if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.width=doc.w*k+'px'}drawPage(x,doc,doc.pages[i],{k:w/doc.w,t:(performance.now()-t0)/1000+.3});requestAnimationFrame(tick)};start();tick();
}
