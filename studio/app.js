const $=s=>document.querySelector(s),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);for(const k in p.dataset||{})e.dataset[k]=p.dataset[k];e.append(...c);return e};
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-6),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),copy=o=>JSON.parse(JSON.stringify(o));
const SIZES={post:['Instagram post',1080,1350,1],square:['Square',1080,1080,1],story:['Story or reel',1080,1920,1],wide:['Slides or wide video',1920,1080,1],a3:['A3 tabletop',1240,1754,2.829,297],a4:['A4 page',1240,1754,2,210],standee:['Standee 3 x 6 ft',1080,2160,4,914.4],rollup:['Roll-up 85 x 200 cm',1080,2541,4,850],standee2:['Slim standee 2 x 5 ft',1080,2700,4,609.6],banner:['Banner 6 x 3 ft',2160,1080,3,1828.8]};
const BRAND=['gold','#ECDDBE','#FBF3E4','#D3B078','#A44821','#7A2A14','#462A1C','#2A1810','#FFFFFF','#000000'];
let doc,pg=0,sel=new Set(),zoom=1,fitZoom=true,past=[],now=-1,lib=[],reels=[],tab='start',cat='All',swap=null,pen=null,playing=null,editing=null,clip=[],dirty=true,saveT,busy=false;
const page=()=>doc.pages[pg],item=id=>page().items.find(i=>i.id===id),picked=()=>page().items.filter(i=>sel.has(i.id)),one=()=>sel.size===1?picked()[0]:null;
const total=()=>doc.pages.reduce((a,p)=>a+(p.secs||4),0);
let toastT;function toast(t,bad,act){$('#toast').textContent=t;if(/…$/.test(t))$('#toast').insertAdjacentHTML('afterbegin',ringLines());if(act)$('#toast').append(' ',btn(act[0],()=>{$('#toast').className='';act[1]()}));$('#toast').className='on'+(bad?' bad':'');clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').className='',bad?8000:4500)}
async function api(path,body,name){
  if(window.LITE)return LITE.api(path,body,name);
  let r;try{r=await fetch(path,body===undefined?{}:{method:'POST',body:body instanceof Blob?body:JSON.stringify(body),headers:name?{'X-Name':encodeURIComponent(name)}:{}})}
  catch{throw Error('EditNova has stopped. Double-click the EditNova icon to start it again. Your work is safe.')}
  const d=await r.json().catch(()=>({}));if(r.status===401&&d.login&&me){me=null;gate('in')}if(!r.ok)throw Error(d.error||'Something went wrong. Please try again.');return d;
}
// ---------- keep every object valid, whoever made it ----------
const NUM={x:[-4000,6000],y:[-4000,6000],w:[4,6000],h:[1,6000],r:[-360,360],o:[0,1],size:[8,900],lh:[.7,3],ls:[-10,100],bri:[-60,60],con:[-60,60],sat:[-100,100],warm:[-60,60],blur:[0,40],z:[1,6],fx:[0,1],fy:[0,1],rad:[0,600],bw:[0,80],shadow:[0,100],in:[0,600],vol:[0,2],from:[0,180],to:[0,180],hl:[-60,60],sh:[-60,60],vig:[0,100],grain:[0,100],curve:[-100,100],glow:[0,100],sp:[.25,4]};
const PICK={type:['photo','clip','text','shape','logo','draw'],clean:['','soft','strong'],kind:['rect','circle','ring','arch','triangle','diamond','spark','heart','line','star','burst','flower','moon','leaf','flame','diya','balloon','tree','gem','hexagon','pear','marquise','ribbon','bubble','arrow','cloud','lotus','paisley'],shape:['rect','circle','arch','heart','diamond','gem','hexagon','pear','marquise','star','flower'],fit:['cover','contain'],align:['left','center','right'],blend:['','multiply','screen','overlay','soft-light'],anim:['none','fade','rise','zoom','slide','wipe','drift','float'],v:['white','black','gold']};
const FILL=/^(gold|#[0-9a-f]{3,8}|grad:-?\d+:#[0-9a-f]{3,8}:#[0-9a-f]{3,8}|glow:#[0-9a-f]{3,8}:#[0-9a-f]{3,8}|pat:(?:dots|stripes|scallop|waves|jaali|rays):#[0-9a-f]{3,8}:#[0-9a-f]{3,8})?$/i;
function tidy(i,d=doc){
  const o={id:typeof i.id==='string'&&/^\w{4,30}$/.test(i.id)?i.id:uid(),type:PICK.type.includes(i.type)?i.type:'shape'};
  for(const k in NUM)if(i[k]!=null&&isFinite(i[k]))o[k]=clamp(+i[k],...NUM[k]);
  for(const k in PICK)if(k!=='type'&&PICK[k].includes(i[k]))o[k]=i[k];
  for(const k of ['fill','bc','bg'])if(typeof i[k]==='string'&&FILL.test(i[k]))o[k]=i[k];
  for(const k of ['bold','italic','upper','cut','flip','lock','hide','dash'])if(i[k])o[k]=true;
  if(typeof i.g==='string'&&/^\w{4,30}$/.test(i.g))o.g=i.g;
  o.x??=0;o.y??=0;o.w??=200;o.h??=200;
  if(o.type==='text'){o.t=String(i.t??'Your text').slice(0,1200);o.font=i.font in FONTS?i.font:'Garamond';o.size??=60;o.fill||='#462A1C';if(['stores','caption'].includes(i.role))o.role=i.role;measure(o)}
  if(media(o))o.src=String(i.src||'').slice(0,200);
  if(o.type==='shape')o.kind??='rect';
  if(o.type==='draw'){o.pts=(i.pts||[]).filter(p=>isFinite(p[0])&&isFinite(p[1])).slice(0,3000);if(!o.pts.length)o.pts=[[0,0]];o.bw||=8;o.bc||='gold'}
  if(o.type==='logo'){o.v??='white';o.w=Math.max(o.w,128*(d?.w||1080)/1080);o.h=o.w*LOGO_R;for(const k of ['r','flip','shadow','blend'])delete o[k]}
  return o;
}
function tidyDoc(d){
  const n={id:typeof d.id==='string'&&/^[a-z0-9]{6,24}$/.test(d.id)?d.id:uid(),name:String(d.name||'My design').slice(0,60),w:clamp(+d.w||1080,100,4000),h:clamp(+d.h||1350,100,4000),k:clamp(+d.k||1,.2,4),size:SIZES[d.size]?d.size:'custom'};
  n.pages=(d.pages||[]).slice(0,20).map(p=>({id:uid(),bg:FILL.test(p.bg||'')?p.bg||'':'#ffffff',secs:clamp(+p.secs||4,.5,120),...(['none','slide','dip','zoom'].includes(p.tr)&&{tr:p.tr}),items:(p.items||[]).slice(0,300).map(i=>tidy(i,n))}));
  if(!n.pages.length)n.pages=[{id:uid(),bg:'#FBF3E4',secs:4,items:[]}];
  n.brand=d.brand!==false;const mm=SIZES[n.size]?.[4]||+d.mm;if(mm)n.mm=clamp(mm,20,5000);n.voiceClean=PICK.clean.includes(d.voiceClean)?d.voiceClean:'';n.musicVolume=clamp(+(d.musicVolume??.45),0,1.5);
  for(const k of ['voice','music'])if(d[k]?.id)n[k]={id:String(d[k].id),seconds:+d[k].seconds||0};
  return n;
}
const fromTemplate=t=>tidyDoc({name:t.name,w:t.w,h:t.h,k:t.k,brand:t.brand,size:t.size||Object.keys(SIZES).find(k=>SIZES[k][1]===t.w&&SIZES[k][2]===t.h),pages:t.pages.map(p=>({...p,items:p.items()}))});
// ---------- history and saving ----------
function commit(){
  if(bgs[page().id]!==undefined&&bgs[page().id]!==page().bg)clearSign(page(),true);bgs[page().id]=page().bg;
  const s=JSON.stringify(doc);if(past[now]?.s===s)return;
  past=past.slice(Math.max(0,now-79),now+1);past.push({s,pg});now=past.length-1;after();if(past.length<2&&!stored.has(doc.id)){$('#saved').textContent='';return}$('#saved').textContent='Saving…';clearTimeout(saveT);saveT=setTimeout(keep,700);
}
const bgs={};
// Keeps the logo, store names and words readable when what is behind them changes.
function clearSign(p,all){
  const S=p.items.filter(i=>!i.hide&&(i.type==='logo'||i.role==='stores'||all&&i.type==='text'&&!i.bg&&/^#/.test(i.fill)));if(!S.length)return;const c=mk(doc.w/4,doc.h/4),x=c.getContext('2d',{willReadFrequently:true});drawPage(x,doc,{...p,items:p.items.filter(i=>!S.includes(i))},{k:.25});
  const lin=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4,L=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b),ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  for(const i of S){const X=clamp(Math.round(i.x/4),0,c.width-1),Y=clamp(Math.round(i.y/4),0,c.height-1),d=x.getImageData(X,Y,Math.max(1,Math.min(c.width-X,Math.round(i.w/4))),Math.max(1,Math.min(c.height-Y,Math.round(i.h/4)))).data;let s=0;for(let n=0;n<d.length;n+=4)s+=L(d[n],d[n+1],d[n+2]);s/=d.length/4;
    const hex=i.type==='logo'?{white:'#ffffff',black:'#000000',gold:'#d3b078'}[i.v]:/^#/.test(i.fill)?i.fill:'#d3b078',h=hex.length<7?hex.replace(/#(.)(.)(.).*/,'#$1$1$2$2$3$3'):hex,me=L(...[1,3,5].map(n=>parseInt(h.slice(n,n+2),16)));
    if(ratio(me,s)<(i.type==='logo'||i.role==='stores'?3:2)){const dark=s<.18;if(i.type==='logo')i.v=dark?'white':'black';else i.fill=dark?'#FBF3E4':'#2A1810'}}
}
const stored=new Set(); // a template you only look at is not added to My work
async function keep(){
  clearTimeout(saveT);if(!doc||(past.length<2&&!stored.has(doc.id)))return;stored.add(doc.id);
  try{await needFonts(doc.pages[0].items);const it0=doc.pages[0].items.filter(i=>!i.hide&&(media(i)&&i.src||i.type==='logo'));await Promise.race([Promise.all(it0.map(i=>pic(picKey(i,1600)).ready)),new Promise(r=>setTimeout(r,4000))]); // so the little picture is never blank
    const c=mk(220,220*doc.h/doc.w);drawPage(c.getContext('2d'),doc,doc.pages[0],{k:220/doc.w});const d={...copy(doc),thumb:c.toDataURL('image/jpeg',.8)};
    await api('/api/save',d);localStorage['editnovaLast'+me.id]=doc.id;$('#saved').textContent='Saved on '+(window.LITE?'this device':'this laptop')}catch(e){$('#saved').textContent='Not saved';toast(e.message,true)}
}
function go(n){if(!past[n])return false;now=n;doc=JSON.parse(past[n].s);pg=Math.min(past[n].pg,doc.pages.length-1);sel=new Set([...sel].filter(item));after();clearTimeout(saveT);saveT=setTimeout(keep,700);return true}
function openDoc(d){stop();doc=tidyDoc(d);pg=0;sel.clear();past=[];now=-1;fitZoom=true;commit();layout()}
function after(){if(doc)needFonts(page().items).then(y=>{if(y&&doc){doc.pages.forEach(p=>p.items.forEach(measure));draw();stripLater()}});$('#undo').disabled=now<=0;$('#redo').disabled=now>=past.length-1;if(document.activeElement!==$('#name'))$('#name').value=doc.name;pageStrip();props();if(tab==='layers'||tab==='sound')panel();draw()}
// ---------- view ----------
function layout(){
  const s=$('#stage');if(fitZoom)zoom=Math.max(.05,Math.min((s.clientWidth-70)/doc.w,(s.clientHeight-84)/doc.h));
  const b=$('#board');b.style.width=doc.w*zoom+'px';b.style.height=doc.h*zoom+'px';
  const d=Math.min(devicePixelRatio||1,2),c=$('#cv');c.width=Math.round(doc.w*zoom*d);c.height=Math.round(doc.h*zoom*d);$('#zv').textContent=fitZoom?'Fit':Math.round(zoom*100)+'%';draw();
}
const kNow=()=>$('#cv').width/doc.w;
function draw(){dirty=true}
function loop(){
  if(playing)playFrame();else if(dirty&&doc&&!rendering){dirty=false;drawPage($('#cv').getContext('2d'),doc,page(),{k:kNow(),skip:editing,focus:sel});handles()}
  requestAnimationFrame(loop);
}
onLoad=()=>{draw();stripLater()};let stripT;const stripLater=()=>{clearTimeout(stripT);stripT=setTimeout(()=>doc&&!rendering&&pageStrip(),250)};
const mates=()=>{const G=new Set(picked().map(i=>i.g).filter(Boolean));if(G.size)for(const i of page().items)if(G.has(i.g)&&!i.lock)sel.add(i.id)};
let safe=false;
function handles(guides=[]){
  const o=$('#over');[...o.children].forEach(c=>c.tagName!=='TEXTAREA'&&!c.classList.contains('marq')&&!c.classList.contains('guide')&&c.remove());if(safe){const z=doc.h/doc.w>1.6?[.06,.15,.76,.5]:[.05,.05,.9,.9],g=el('div',{className:'safe'});g.style.cssText=`left:${z[0]*100}%;top:${z[1]*100}%;width:${z[2]*100}%;height:${z[3]*100}%`;o.append(g)}if(editing||pen)return;
  for(const it of picked()){
    const b=el('div',{className:'box'});b.style.cssText=`left:${it.x*zoom}px;top:${it.y*zoom}px;width:${it.w*zoom}px;height:${it.h*zoom}px;transform:rotate(${it.r||0}deg)`;
    if(sel.size===1&&!it.lock){
      const H=[[-1,-1],[1,-1],[1,1],[-1,1]];if(it.type==='text'||it.kind==='line')H.push([-1,0],[1,0]);else if(it.type!=='logo'&&it.type!=='draw')H.push([0,-1],[1,0],[0,1],[-1,0]);
      if(it.kind==='line')H.splice(0,4);
      for(const [a,c] of H){const h=el('i',{className:a&&c?'':'s'});h.dataset.h=a+','+c;h.style.cssText=`left:${(a+1)*50}%;top:${(c+1)*50}%;cursor:${a&&c?(a===c?'nwse':'nesw'):a?'ew':'ns'}-resize`;b.append(h)}
      if(it.type!=='logo')b.append(el('i',{className:'rot',title:'Turn'}));
    }
    o.append(b);
  }
}
function guide(list){document.querySelectorAll('.guide').forEach(g=>g.remove());for(const [ax,v] of list){const g=el('div',{className:'guide'});g.style.cssText=ax==='x'?`left:${v*zoom}px;top:0;bottom:0;width:1px`:`top:${v*zoom}px;left:0;right:0;height:1px`;$('#over').append(g)}}
// ---------- pointer: select, move, resize, turn, draw ----------
const at=e=>{const b=$('#board').getBoundingClientRect();return{x:(e.clientX-b.left)/zoom,y:(e.clientY-b.top)/zoom}};
const shownCap=()=>{const c=page().items.filter(i=>i.role==='caption');return c.find(i=>sel.has(i.id))||c[0]};
const spin=(x,y,d)=>{const a=d*Math.PI/180;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]};
function under(p){return page().items.filter(i=>{if(i.hide||i.lock||i.role==='caption'&&i!==shownCap())return false;const [x,y]=spin(p.x-i.x-i.w/2,p.y-i.y-i.h/2,-(i.r||0)),m=Math.max(0,(24/zoom-i.h)/2);return Math.abs(x)<=i.w/2+4/zoom&&Math.abs(y)<=i.h/2+m}).reverse()}
$('#stage').addEventListener('pointerdown',e=>{
  if(e.button||playing){if(playing)stop();return}if(e.target.tagName==='TEXTAREA')return;endEdit();if(document.activeElement!==document.body)document.activeElement.blur();
  const p0=at(e),h=e.target.dataset?.h,rot=e.target.classList.contains('rot'),it=one();e.preventDefault();
  let move,end=()=>{},moved=false;
  if(pen){
    const pts=[[p0.x,p0.y]],n=tidy({type:'draw',x:0,y:0,w:doc.w,h:doc.h,pts:[[p0.x/doc.w,p0.y/doc.h]],bw:pen.bw,bc:pen.bc,anim:'fade'});page().items.push(n);
    move=p=>{pts.push([p.x,p.y]);n.pts=pts.map(q=>[q[0]/doc.w,q[1]/doc.h])};
    end=()=>{const X=pts.map(q=>q[0]),Y=pts.map(q=>q[1]),x=Math.min(...X),y=Math.min(...Y),w=Math.max(4,Math.max(...X)-x),hh=Math.max(4,Math.max(...Y)-y);Object.assign(n,{x,y,w,h:hh,pts:pts.map(q=>[(q[0]-x)/w,(q[1]-y)/hh])});commit()};moved=true;
  }else if(rot&&it){
    const cx=it.x+it.w/2,cy=it.y+it.h/2;move=p=>{let a=Math.round(Math.atan2(p.y-cy,p.x-cx)*180/Math.PI+90);const n=Math.round(a/45)*45;if(Math.abs(a-n)<4)a=n;it.r=((a+180)%360+360)%360-180};end=commit;
  }else if(h&&it){
    const [a,b]=h.split(',').map(Number),s=copy(it),ratio=a&&b&&it.type!=='shape';
    move=(p,ev)=>{
      const [dx,dy]=spin(p.x-p0.x,p.y-p0.y,-(s.r||0));let w=Math.max(12,s.w+a*dx),hh=Math.max(it.kind==='line'?s.h:12,s.h+b*dy);
      if(ratio||(a&&b&&ev.shiftKey)){let f=Math.max(w/s.w,hh/s.h);if(it.type==='logo')f=Math.max(f,128*doc.w/1080/s.w);if(it.type==='text')f=clamp(f,8/s.size,900/s.size);w=s.w*f;hh=s.h*f;if(it.type==='text')it.size=s.size*f}
      it.w=w;it.h=hh;let oy=(b*(hh-s.h))/2;if(it.type==='text'&&!b){measure(it);oy=(it.h-s.h)/2}
      const [mx,my]=spin(a*(it.w-s.w)/2,oy,s.r||0);it.x=s.x+s.w/2+mx-it.w/2;it.y=s.y+s.h/2+my-it.h/2;
    };end=()=>{if(it.type==='text')measure(it);commit()};
  }else{
    const hits=under(p0),top=hits.find(i=>sel.has(i.id))||hits[0],was=top&&sel.has(top.id);
    if(top){
      if(e.shiftKey){was?sel.delete(top.id):sel.add(top.id)}else if(!was){sel=new Set([top.id]);mates()}
      const S=picked().map(i=>({i,x:i.x,y:i.y})),L=Math.min(...S.map(s=>s.x)),U=Math.min(...S.map(s=>s.y)),R=Math.max(...S.map(s=>s.x+s.i.w)),D=Math.max(...S.map(s=>s.y+s.i.h));
      const vx=[0,doc.w/2,doc.w],vy=[0,doc.h/2,doc.h];for(const i of page().items)if(!sel.has(i.id)&&!i.hide&&!i.r){vx.push(i.x,i.x+i.w/2,i.x+i.w);vy.push(i.y,i.y+i.h/2,i.y+i.h)}
      move=(p,ev)=>{
        let dx=p.x-p0.x,dy=p.y-p0.y;const g=[];
        if(!ev.altKey){const near=(vals,edges,d)=>{let best=null;for(const v of vals)for(const q of edges){const m=v-(q+d);if(Math.abs(m)<7/zoom&&(!best||Math.abs(m)<Math.abs(best[0])))best=[m,v]}return best};
          const bx=near(vx,[L,(L+R)/2,R],dx),by=near(vy,[U,(U+D)/2,D],dy);if(bx){dx+=bx[0];g.push(['x',bx[1]])}if(by){dy+=by[0];g.push(['y',by[1]])}}
        guide(g);S.forEach(s=>{s.i.x=s.x+dx;s.i.y=s.y+dy});
      };
      end=()=>{guide([]);if(moved)commit();else if(was&&!e.shiftKey&&hits.length>1){sel=new Set([hits[(hits.indexOf(top)+1)%hits.length].id])}};props();if(tab==='layers')panel();
    }else{
      if(!e.shiftKey)sel.clear();const m=el('div',{className:'marq'});$('#over').append(m);
      move=p=>{const x=Math.min(p.x,p0.x),y=Math.min(p.y,p0.y),w=Math.abs(p.x-p0.x),hh=Math.abs(p.y-p0.y);m.style.cssText=`left:${x*zoom}px;top:${y*zoom}px;width:${w*zoom}px;height:${hh*zoom}px`;sel=new Set(page().items.filter(i=>!i.lock&&!i.hide&&i.x<x+w&&i.x+i.w>x&&i.y<y+hh&&i.y+i.h>y&&!(i.w>=doc.w&&i.h>=doc.h)).map(i=>i.id))};
      end=()=>{m.remove();mates()};
    }
  }
  draw();
  const mv=v=>{const p=at(v);if(!moved&&Math.hypot(p.x-p0.x,p.y-p0.y)*zoom<3)return;moved=true;move(p,v);draw()};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);end();props();if(tab==='layers')panel();draw()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
});
$('#stage').addEventListener('dblclick',e=>{const h=under(at(e)),it=h[0]?.type==='text'?h[0]:h.find(i=>media(i)&&!i.src)||h.find(i=>i.type==='text')||h.find(media);if(it&&!pen){sel=new Set([it.id]);if(it.type==='text')startEdit(it);else{swap=it.id;open_('photos')}}});
function startEdit(it){
  endEdit();editing=it.id;const t=el('textarea',{value:it.t,spellcheck:false});t.setAttribute('aria-label','Edit text');
  const put=()=>{t.style.cssText=`left:${it.x*zoom}px;top:${it.y*zoom}px;width:${it.w*zoom+4}px;height:${it.h*zoom+4}px;transform:rotate(${it.r||0}deg);font:${css(it,zoom)};line-height:${it.lh||1.15};letter-spacing:${(it.ls||0)*it.size/100*zoom}px;text-align:${it.align||'center'};color:${/^#/.test(it.fill)?it.fill:'#d3a55c'};${it.upper?'text-transform:uppercase':''}`};
  put();t.oninput=()=>{it.t=t.value.slice(0,1200);measure(it);put()};t.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')endEdit()};t.onblur=()=>endEdit();$('#over').append(t);t.focus();t.select();draw();
}
function endEdit(){if(!editing)return;const it=item(editing);editing=null;const t=$('#over textarea');if(t){t.onblur=null;t.remove()}if(it&&!it.t.trim()){page().items=page().items.filter(i=>i!==it);sel.clear()}commit();draw()}
// ---------- actions ----------
function add(o,quiet){const it=tidy({anim:'fade',...o});if(o.x==null)it.x=(doc.w-it.w)/2;if(o.y==null)it.y=(doc.h-it.h)/2;page().items.push(it);sel=new Set([it.id]);if(!quiet)commit();return it}
async function addPhoto(id,where){
  const p=pic(picKey({type:'photo',src:id},1600));await p.ready;if(p.bad)return toast('That photo could not be opened.',true);
  const target=swap&&item(swap)||where&&under(where).find(media);swap=null;
  if(target){Object.assign(target,{type:'photo',src:id,fx:.5,fy:.5,z:1});for(const q of ['cut','in','vol','clean'])delete target[q];sel=new Set([target.id]);commit();panel();return toast('Photo changed.')}
  const r=p.img.naturalHeight/p.img.naturalWidth,w=Math.min(doc.w*.6,doc.h*.6/r);add({type:'photo',src:id,w,h:w*r,...(where&&{x:where.x-w/2,y:where.y-w*r/2})});
}
const isVideo=f=>/^video\//.test(f.type)||/\.(mp4|mov|m4v|webm|mkv|avi|3gp)$/i.test(f.name||'');
const reel=id=>reels.find(c=>c.id===id);
// Puts a video on the page: into the chosen frame, or filling the page behind everything else.
function addClip(id,where,quiet){
  const c=reel(id);if(!c)return;const target=swap&&item(swap)||where&&under(where).find(i=>media(i)&&!(i.w>=doc.w&&i.h>=doc.h&&i.src))||page().items.find(i=>media(i)&&!i.src);swap=null;let it;
  if(target){for(const q of ['cut'])delete target[q];Object.assign(target,{type:'clip',src:id,fx:.5,fy:.5,z:1,in:0,vol:1});it=target}
  else{it=tidy({type:'clip',src:id,x:0,y:0,w:doc.w,h:doc.h,vol:1,in:0,anim:'none'});const L=page().items,n=L.findIndex(i=>!(i.w>=doc.w*.98&&i.h>=doc.h*.98));L.splice(n<0?L.length:n,0,it)}
  page().secs=clamp(Math.floor(c.seconds*2)/2,1,120);sel=new Set([it.id]);commit();if(!quiet)toast('Video added. Press Play to watch it.');return it;
}
async function uploadClip(f){
  if(f.size>2*1024**3)throw Error('This video is bigger than 2 GB. Please use a shorter one.');
  const d=$('#dlg');d.replaceChildren(el('h2',{textContent:'Getting your video ready'}),el('p',{textContent:window.LITE?'Your own file is not changed, and it stays on this device.':'Making a smooth copy to edit. Long or 4K videos take a few minutes. Your own file is not changed.'}),el('progress'));d.oncancel=e=>e.preventDefault();d.showModal();
  try{const c=await api('/api/clip',f,f.name||'video');reels.unshift(c);return c}finally{d.close()}
}
async function upload(files,where){
  const V=files.filter(isVideo);files=files.filter(f=>!isVideo(f));
  for(const f of V){try{const c=await uploadClip(f);if(V.length>1&&f!==V[0]&&page().items.some(i=>i.type==='clip'))addPage();addClip(c.id,where)}catch(e){toast(e.message,true);return}}
  if(V.length&&tab==='photos')panel();
  let last;for(const f of files){toast('Opening your photo…');try{last=(await api('/api/upload',f,f.name||'photo')).id}catch(e){toast(e.message,true);return}}
  if(last){await refreshLib();if(tab==='photos')panel();await addPhoto(last,where);toast('Your photo is added.')}
}
async function refreshLib(){const d=await api('/api/library');lib=d.photos;reels=d.clips;for(const n in d.fonts||{})if(!(n in FONTS))try{const f=new FontFace(n,`url(${link('/api/font?name='+encodeURIComponent(d.fonts[n]))})`);await f.load();document.fonts.add(f);FONTS[n]=0}catch{}}
function addPage(){doc.pages.splice(pg+1,0,{id:uid(),bg:page().bg,secs:4,items:[]});pg++;sel.clear();commit()}
function order(it,d){const L=page().items,i=L.indexOf(it),j=clamp(d==='top'?L.length-1:d==='bottom'?0:i+d,0,L.length-1);L.splice(i,1);L.splice(j,0,it);commit()}
function remove(){const n=sel.size;page().items=page().items.filter(i=>!sel.has(i.id)||i.lock);sel.clear();if(n)commit()}
function dup(list=picked(),d=30){const G={},c=list.map(i=>({...copy(i),id:uid(),x:i.x+d,y:i.y+d,lock:false,...(i.g&&{g:G[i.g]??=uid()})}));page().items.push(...c.map(i=>tidy(i)));sel=new Set(c.map(i=>i.id));commit()}
function align(to){
  const P=picked().filter(i=>!i.lock);if(!P.length)return;const many=P.length>1,L=many?Math.min(...P.map(i=>i.x)):0,U=many?Math.min(...P.map(i=>i.y)):0,R=many?Math.max(...P.map(i=>i.x+i.w)):doc.w,D=many?Math.max(...P.map(i=>i.y+i.h)):doc.h;
  for(const i of P){if(to==='left')i.x=L;if(to==='center')i.x=(L+R-i.w)/2;if(to==='right')i.x=R-i.w;if(to==='top')i.y=U;if(to==='middle')i.y=(U+D-i.h)/2;if(to==='bottom')i.y=D-i.h}commit();
}
function spread(ax){const s=ax==='x'?'w':'h',P=picked().sort((a,b)=>a[ax]-b[ax]);if(P.length<3)return;const A=P[0][ax],B=P.at(-1)[ax]+P.at(-1)[s],gap=(B-A-P.reduce((n,i)=>n+i[s],0))/(P.length-1);let c=A;for(const i of P){i[ax]=c;c+=i[s]+gap}commit()}
function signoff(ink){
  const W=doc.w,u=W/1080*(doc.h<doc.w?.6:1),dark=isDark(),v=ink||(dark?'white':'black'),y=doc.size==='story'?doc.h*.55:doc.h-242*u;
  const have=page().items;if(!have.some(i=>i.type==='logo'))add({type:'logo',v,w:230*u,x:W/2-115*u,y},true);
  if(!storesOn([page()]))add({type:'text',role:'stores',t:STORES,font:'Segoe UI',size:31*u,w:840*u,x:W/2-420*u,y:y+146*u,fill:dark?'#ECDDBE':'#462A1C'},true);sel.clear();commit();
}
function endCard(){ // a closing page, so the logo never covers a video or its captions
  const W=doc.w,H=doc.h,u=Math.min(W/1080,H/1080),y=H/2-300*u,mid=(w,h,o)=>tidy({x:(W-w*u)/2,w:w*u,h:h*u,anim:'fade',...o});
  doc.pages.push({id:uid(),bg:'#462A1C',secs:3,items:[mid(900,240,{type:'text',t:'Your Story,\nin Your Hands',font:'Garamond',italic:true,size:104*u,lh:1.1,fill:'gold',y}),mid(230,124,{type:'logo',v:'white',y:y+290*u}),mid(840,42,{type:'text',role:'stores',t:STORES,font:'Segoe UI',size:31*u,fill:'#ECDDBE',y:y+440*u})]});pg=doc.pages.length-1;sel.clear();commit();
}
function isDark(){const c=mk(40,40);const x=c.getContext('2d');const f=mk(200,200*doc.h/doc.w);drawPage(f.getContext('2d'),doc,page(),{k:200/doc.w});x.drawImage(f,0,f.height*.7,200,f.height*.3,0,0,40,40);const d=x.getImageData(0,0,40,40).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;return s/1600<140}
const words=ps=>ps.flatMap(p=>p.items.filter(i=>i.type==='text'&&!i.hide).map(i=>i.t)).join(' ').toLowerCase(),storesOn=ps=>/indiranagar/.test(words(ps))&&/commercial street/.test(words(ps));
function resizeDoc(size,w,h){
  const [,W,H,k]=size==='custom'?[0,w,h,1]:SIZES[size];if(doc.w===W&&doc.h===H){doc.size=size;doc.k=k;doc.mm=SIZES[size]?.[4];commit();return}
  const s=Math.min(W/doc.w,H/doc.h);for(const p of doc.pages)p.items=p.items.map(i=>{
    if(i.w>=doc.w*.98&&i.h>=doc.h*.98)return tidy({...i,x:0,y:0,w:W,h:H},{w:W});
    const wide=i.w>=doc.w*.98,tall=i.h>=doc.h*.98,n={...i,x:wide?0:(i.x-doc.w/2)*s+W/2,y:tall?0:(i.y-doc.h/2)*s+H/2,w:wide?W:i.w*s,h:tall?H:i.h*s};for(const q of ['size','bw','rad'])if(n[q])n[q]*=s;return tidy(n,{w:W})});
  Object.assign(doc,{w:W,h:H,k,size,mm:SIZES[size]?.[4]});fitZoom=true;commit();layout();
}
// ---------- right side: edit the chosen thing ----------
const box=(...c)=>el('div',{className:'row'},...c),btn=(t,f,o={})=>{const b=el('button',{type:'button',textContent:t,onclick:f,...o});if('on' in o)b.setAttribute('aria-pressed',!!o.on);return b};
async function cutOut(it){
  toast('Removing the background with AI. This takes a few seconds…');const u=picKey({...it,cut:true},1600),q=pic(u);await q.ready;
  if(q.bad){pics.delete(u);let m='';try{await api(u)}catch(e){m=e.message}toast(m||'This background could not be removed.',true);return false}
  it.cut=true;commit();toast('Background removed. Zoom in and check the edges before you post it.');return true;
}
async function autoFix(it){
  const p=pic(picKey(it,1600));await p.ready;if(p.bad)return;const c=mk(120,120),x=c.getContext('2d');x.drawImage(p.img,0,0,120,120);const d=x.getImageData(0,0,120,120).data,v=[];for(let i=0;i<d.length;i+=4)if(d[i+3]>200)v.push(.3*d[i]+.59*d[i+1]+.11*d[i+2]);if(!v.length)return;v.sort((a,b)=>a-b);
  const lo=v[v.length*.03|0],hi=v[v.length*.97|0],mean=v.reduce((a,b)=>a+b)/v.length;it.con=Math.round(clamp((200/Math.max(60,hi-lo)-1)*55,0,24));it.bri=Math.round(clamp((128-mean)/128*42,0,22));it.sat=6;it.warm=0;commit();toast(it.bri||it.con>4?'Photo improved. Fine-tune it with the sliders.':'This photo is already well lit, so I only lifted the colour a little.');
}
async function grab(it){const v=vid(it),c=mk(v.videoWidth,v.videoHeight);c.getContext('2d').drawImage(v,0,0);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.96));try{await api('/api/upload',b,(reel(it.src)?.name||'video')+' frame');await refreshLib();toast('Saved in Uploads as a photo.')}catch(e){toast(e.message,true)}}
async function cleanClip(it,v){if(v){toast('Cleaning the sound…');try{await api('/api/clean',{id:'clip:'+it.src,clean:v})}catch(e){return toast(e.message,true)}}if(v)it.clean=v;else delete it.clean;commit();toast(v?'Background noise reduced. Press “Hear it” to check.':'Original sound is back.')}
// Writes captions from the spoken words, on this laptop.
async function captions(it){
  const said=window.LITE?await LITE.askWords():'';if(window.LITE&&!said)return 0;
  const list=it?[{p:page(),id:'clip:'+it.src,start:it.in||0,seconds:page().secs*pace(it),at:0,sp:pace(it)}]:[];
  if(!it){if(!doc.voice)return toast('Add a voice or a video with speech first.',true);let at=0;for(const p of doc.pages){list.push({p,id:doc.voice.id,start:at,seconds:p.secs,at:0});at+=p.secs}}
  const d=$('#dlg');d.replaceChildren(el('h2',{textContent:'Writing your captions'}),el('p',{textContent:window.LITE?'Listening for the spoken parts…':'Listening on this laptop. It takes about twice as long as the video.'}),el('progress'));d.oncancel=e=>e.preventDefault();d.showModal();let n=0,err='';
  for(const q of list)try{const L=(await api('/api/captions',{id:q.id,start:q.start,seconds:q.seconds,...(said&&{words:said,from:list[0].start,to:list.at(-1).start+list.at(-1).seconds})})).lines;q.p.items=q.p.items.filter(i=>i.role!=='caption');const u=doc.w/1080,tall=doc.h/doc.w>1.6;
    for(const l of L){if(q.sp){l.from/=q.sp;l.to/=q.sp}if(l.from>=q.p.secs)continue;const c=tidy({type:'text',role:'caption',t:l.text,font:'Segoe UI',bold:true,size:50*u,w:(tall?700:860)*u,x:(tall?190:110)*u,y:0,fill:'#FFFFFF',bg:'#1d0d07cc',from:l.from,to:Math.min(q.p.secs,Math.max(l.to,l.from+.6)),anim:'none'});c.y=doc.h*(tall?.6:.76)-c.h/2;q.p.items.push(c);n++}}catch(e){err=e.message}
  d.close();commit();if(n){sel=new Set([doc.pages.flatMap(p=>p.items).find(i=>i.role==='caption')?.id]);after()}toast(n?`${n} captions added. Read them once and fix any names.`:err||'I couldn’t hear any words.',!n);return n;
}
function range(name,get,set,a,b,step=1,show=v=>v){const o=el('output',{textContent:show(get())}),r=el('input',{type:'range',min:a,max:b,step,value:get()});r.setAttribute('aria-label',name);r.oninput=()=>{set(+r.value);o.textContent=show(+r.value);draw()};r.onchange=commit;return el('label',{},name,o,r)}
const P1=(it,k,name,a,b,step=1,def=0)=>range(name,()=>it[k]??def,v=>{it[k]=v;if(it.type==='text')measure(it)},a,b,step,v=>step<1?(+v).toFixed(2).replace(/0$/,''):v);
function pickSel(name,list,val,f){const s=el('select',{},...list.map(([v,t])=>new Option(t,v,false,v===val)));s.setAttribute('aria-label',name);s.onchange=()=>f(s.value);return el('label',{},name,s)}
function swatches(val,f,none){const d=el('div',{className:'sw'});if(none)d.append(btn('⊘',()=>{f('');commit()},{on:!val,title:'None'}));for(const c of BRAND){const b=btn('',()=>{f(c);commit()},{on:val===c,title:c==='gold'?'Gold':c});b.style.background=c==='gold'?'linear-gradient(135deg,#8a6231,#f6e6bd,#b07f40)':c;d.append(b)}
  const i=el('input',{type:'color',value:/^#[0-9a-f]{6}/i.test(val)?val.slice(0,7):'#a44821',title:'Any colour'});i.setAttribute('aria-label','Any colour');i.oninput=()=>{f(i.value);draw()};i.onchange=commit;d.append(i);if(window.EyeDropper)d.append(btn('Pick',async()=>{try{f((await new EyeDropper().open()).sRGBHex);commit()}catch{}},{title:'Pick a colour from the screen',className:'eye'}));return d}
const h3=t=>el('h3',{textContent:t}),ANIM=[['none','Still'],['fade','Fade in'],['rise','Rise up'],['zoom','Grow in'],['slide','Slide in'],['wipe','Wipe in'],['drift','Slow zoom'],['float','Float']];
const STYLE=['font','size','fill','bg','bw','bc','bold','italic','upper','align','ls','lh','shadow','glow','curve','o','bri','con','sat','warm','hl','sh','vig','grain','blur','shape','rad','dash','blend'];let look=null;
const LABEL=i=>i.type==='text'?(i.t.split('\n')[0]||'Text'):i.role==='caption'?'Caption: '+i.t:media(i)&&!i.src?'Empty frame':i.type==='clip'?reel(i.src)?.name||'Video':i.type==='photo'?i.src.split('/').pop().replace(/\.\w+$/,'').replace(/-[0-9a-f]{8}$/,'').replace(/-/g,' ')||'Photo':i.type==='logo'?'HATO logo':i.type==='draw'?'Drawing':{rect:'Box',ring:'Ring',spark:'Sparkle'}[i.kind]||i.kind[0].toUpperCase()+i.kind.slice(1);
function props(){
  const p=$('#props');if(p.contains(document.activeElement)&&document.activeElement.type==='range')return;const y=p.scrollTop;p.replaceChildren();const it=one(),P=picked();
  if(!P.length){
    p.append(el('h2',{textContent:'This page'}),el('p',{className:'hint',textContent:'Click anything on the design to change it. Double-click words to type.'}),h3('Background'),swatches(page().bg,c=>page().bg=c),
      range('Seconds on screen in a video',()=>page().secs,v=>page().secs=v,1,Math.max(20,page().secs),.5),pickSel('How this page begins',[['fade','Soft fade'],['none','Straight cut'],['slide','Slide in'],['dip','Fade through dark'],['zoom','Zoom in']],page().tr||'fade',v=>{if(v==='fade')delete page().tr;else page().tr=v;commit()}),h3('Movement'),
      pickSel('Move everything on this page',[['','Choose…'],...ANIM.slice(0,5)],'',v=>{if(v){page().items.forEach(i=>{if(i.anim!=='drift'||v==='none')i.anim=v});commit();play(pg)}}),h3('Page'),
      box(btn('Copy page',()=>{doc.pages.splice(pg+1,0,{...copy(page()),id:uid()});doc.pages[pg+1].items.forEach(i=>i.id=uid());pg++;sel.clear();commit()}),btn('Delete page',()=>{doc.pages.splice(pg,1);pg=Math.max(0,pg-1);sel.clear();commit()},{disabled:doc.pages.length<2}),btn('Earlier',()=>{const [q]=doc.pages.splice(pg,1);doc.pages.splice(--pg,0,q);commit()},{disabled:!pg}),btn('Later',()=>{const [q]=doc.pages.splice(pg,1);doc.pages.splice(++pg,0,q);commit()},{disabled:pg>=doc.pages.length-1})),
      h3('HATO sign-off'),btn('Add logo and both stores',()=>signoff(),{className:'wide'}),btn('Add HATO end card',endCard,{className:'wide'}),h3('View'),btn(safe?'Hide safe area':'Show safe area',()=>{safe=!safe;props();draw()},{on:safe,className:'wide'}),btn('Present full screen',present,{className:'wide'}));return;
  }
  p.append(el('h2',{textContent:it?LABEL(it).slice(0,26):`${P.length} things chosen`}));
  if(it){const set=(k,v)=>{v===undefined?delete it[k]:it[k]=v;if(it.type==='text')measure(it);commit()};
    if(it.type==='text'){
      p.append(btn('Edit words',()=>startEdit(it),{className:'wide'}),pickSel('Font',Object.keys(FONTS).map(f=>[f,f]),it.font,v=>set('font',v)));p.querySelectorAll('select option').forEach(o=>o.style.fontFamily=o.value);
      p.append(box(btn('Bold',()=>set('bold',!it.bold),{on:it.bold}),btn('Italic',()=>set('italic',!it.italic),{on:it.italic}),btn('CAPS',()=>set('upper',!it.upper),{on:it.upper}),btn('Left',()=>set('align','left'),{on:it.align==='left'}),btn('Centre',()=>set('align','center'),{on:(it.align||'center')==='center'}),btn('Right',()=>set('align','right'),{on:it.align==='right'})),
        range('Size',()=>Math.round(it.size),v=>{it.size=v;measure(it)},10,Math.round(doc.w*.4)),h3('Colour'),swatches(it.fill,c=>it.fill=c||'#462A1C'),P1(it,'ls','Letter spacing',-5,60),P1(it,'lh','Line spacing',.8,2.4,.05,1.15),h3('Box behind words'),swatches(it.bg,c=>it.bg=c,true),P1(it,'curve','Curve',-100,100),P1(it,'glow','Glow',0,100),P1(it,'bw','Outline',0,12),it.bw?swatches(it.bc,c=>it.bc=c==='gold'?'#D3B078':c):'');
    }
    if(it.role==='caption')p.append(h3('When it shows'),P1(it,'from','From second',0,page().secs,.1),P1(it,'to','To second',0,page().secs,.1),box(btn('Use this style for all captions',()=>{for(const i of page().items)if(i.role==='caption'&&i!==it){for(const k of ['x','w','font','size','fill','bg','bw','bc','bold','italic','upper','align','ls','lh','shadow','anim'])it[k]===undefined?delete i[k]:i[k]=it[k];i.y=it.y;measure(i)}commit();toast('All captions match now.')}),btn('Delete all captions',()=>{page().items=page().items.filter(i=>i.role!=='caption');sel.clear();commit()})));
    if(it.type==='clip'&&reel(it.src)){const c=reel(it.src);
      p.append(box(btn('Swap video',()=>{swap=it.id;open_('photos')}),btn('Flip',()=>set('flip',!it.flip),{on:it.flip})),h3('Speed'),box(...[.5,1,1.5,2].map(v=>btn(v+'x',()=>speed(it,v),{on:(it.sp||1)===v}))),box(btn('Cut in two',()=>splitter(it)),btn('Blurred sides',()=>blurSides(it)),btn('Save this frame',()=>grab(it))),h3('Trim'),P1(it,'in','Start from second',0,Math.max(.1,c.seconds-.5),.1),range('Seconds to show',()=>page().secs,v=>page().secs=v,1,Math.max(2,Math.floor(c.seconds)),.5));
      if(c.sound)p.append(h3('Background noise'),box(...[['','Leave it'],['soft','Soft clean'],['strong','Strong clean']].map(([v,t])=>btn(t,()=>cleanClip(it,v),{on:(it.clean||'')===v}))),range('Video sound',()=>Math.round((it.vol??1)*100),v=>it.vol=v/100,0,200),box(btn('Hear it',()=>play(pg,1e3)),btn('Write captions',()=>captions(it)),btn('Add a voice',()=>open_('sound'))));else p.append(el('p',{className:'hint',textContent:'This video has no sound.'}),btn('Add a voice',()=>open_('sound')));
    }
    if(media(it)&&!it.src)p.append(btn('Choose a photo or video',()=>{swap=it.id;open_('photos')},{className:'wide go'}));
    else if(media(it)){
      if(it.type==='photo')p.append(btn('AI eraser',()=>eraser(it),{className:'wide go'}),box(btn('Blur background',()=>changePhoto(it,'blur',45)),btn('Colour pop',()=>changePhoto(it,'pop')),btn('Crop and turn',()=>cropper(it)),btn('Sharpen',()=>changePhoto(it,'sharp',55)),btn('Auto fix',()=>autoFix(it))),el('p'),box(btn('Swap photo',()=>{swap=it.id;open_('photos')}),btn(it.cut?'Bring background back':'Remove background',async()=>{
        if(it.cut){set('cut',undefined);return}await cutOut(it)}),btn('Flip',()=>set('flip',!it.flip),{on:it.flip})));
      p.append(h3('Looks'),el('div',{className:'three'},...Object.entries(LOOKS).map(([n,L])=>btn(n,()=>{[it.bri,it.con,it.sat,it.warm]=L;commit()},{on:L.every((v,i)=>v===(it[['bri','con','sat','warm'][i]]||0))}))),
        h3('Adjust'),P1(it,'bri','Brightness',-60,60),P1(it,'con','Contrast',-60,60),P1(it,'sat','Colour strength',-100,100),P1(it,'warm','Warmth',it.type==='clip'?0:-60,60),P1(it,'blur','Blur',0,40));if(it.type==='photo')p.append(P1(it,'hl','Bright areas',-60,60),P1(it,'sh','Dark areas',-60,60),P1(it,'vig','Dark corners',0,100),P1(it,'grain','Film grain',0,100));
      if(!it.cut)p.append(h3('Crop'),el('div',{className:'three'},...[['rect','Box'],['arch','Arch'],['circle','Circle'],['heart','Heart'],['diamond','Diamond'],['gem','Emerald cut'],['pear','Pear'],['marquise','Marquise'],['hexagon','Hexagon'],['star','Star'],['flower','Flower']].map(([v,t])=>btn(t,()=>set('shape',v),{on:(it.shape||'rect')===v}))),P1(it,'rad','Round corners',0,300));
      p.append(P1(it,'z','Zoom inside',1,5,.05,1),P1(it,'fx','Move left or right',0,1,.01,.5),P1(it,'fy','Move up or down',0,1,.01,.5));if(!it.cut)p.append(P1(it,'bw','Border',0,60),it.bw?swatches(it.bc||'gold',c=>it.bc=c):'');
    }
    if(it.type==='shape'||it.type==='draw'){if(it.type==='shape'&&!['line','ring'].includes(it.kind))p.append(h3('Fill'),swatches(it.fill,c=>it.fill=c,true));p.append(h3('Line'),swatches(it.bc||'gold',c=>it.bc=c),P1(it,'bw','Line thickness',it.type==='draw'||it.kind==='line'?1:0,60));if(it.type==='shape')p.append(btn('Dashed line',()=>set('dash',!it.dash),{on:it.dash}));if(it.kind==='rect')p.append(P1(it,'rad','Round corners',0,500))}
    if(it.type==='logo')p.append(h3('Official logo colour'),box(...['white','black','gold'].map(v=>btn(v[0].toUpperCase()+v.slice(1),()=>set('v',v),{on:it.v===v}))),el('p',{className:'hint',textContent:'The logo keeps its shape and colour, as in the HATO brand guidelines.'}));
    p.append(h3('Style'),P1(it,'o','See-through',0,1,.05,1));if(it.type!=='logo'){p.append(P1(it,'shadow','Shadow',0,100),range('Turn',()=>Math.round(it.r||0),v=>it.r=v,-180,180),pickSel('Blend',[['','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['soft-light','Soft light']],it.blend||'',v=>set('blend',v||undefined)))}
    p.append(pickSel('Movement',ANIM,it.anim||'none',v=>{set('anim',v);play(pg)}),h3('Order'),box(btn('Forward',()=>order(it,1)),btn('Back',()=>order(it,-1)),btn('To front',()=>order(it,'top')),btn('To back',()=>order(it,'bottom'))));
  }else p.append(box(btn('Group',()=>{const g=uid();P.forEach(i=>i.g=g);commit();toast('Grouped. They move together now.')},{disabled:new Set(P.map(i=>i.g||i.id)).size<2}),btn('Ungroup',()=>{P.forEach(i=>delete i.g);commit()},{disabled:!P.some(i=>i.g)})),el('p'),box(btn('Space evenly across',()=>spread('x'),{disabled:P.length<3}),btn('Space evenly down',()=>spread('y'),{disabled:P.length<3})));
  p.append(h3(P.length>1?'Line up together':'Place on page'),el('div',{className:'three'},...[['left','Left'],['center','Centre'],['right','Right'],['top','Top'],['middle','Middle'],['bottom','Bottom']].map(([v,t])=>btn(t,()=>align(v)))),h3('More'),box(btn('Copy style',()=>{const i=P[0];look={type:i.type,...Object.fromEntries(STYLE.filter(k=>i[k]!=null).map(k=>[k,i[k]]))};toast('Style copied. Click another item, then Paste style.')},{disabled:!it||it.type==='logo'}),btn('Paste style',()=>{P.filter(i=>i.type===look.type).forEach(i=>{STYLE.forEach(k=>delete i[k]);Object.assign(i,copy(look));if(i.type==='text')measure(i)});commit()},{disabled:!look||!P.some(i=>i.type===look.type)}),btn('Duplicate',()=>dup()),btn('Lock',()=>{P.forEach(i=>i.lock=true);sel.clear();commit();toast('Locked. Unlock it in Layers.')}),btn('Delete',remove)));p.scrollTop=y;
}
// ---------- left side ----------
const ICON={start:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/><circle cx="12" cy="12" r="2.6"/>',templates:'<rect x="3" y="3" width="8" height="18" rx="1.5"/><rect x="14" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',photos:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m3 17 5-4 4 3 4-5 5 5"/>',text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',elements:'<circle cx="8" cy="8" r="5"/><path d="M13 21h8v-8h-8zM5 21l4-7"/>',background:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m3 15 12-12M8 21 21 8M16 21l5-5"/>',draw:'<path d="M4 20c3 0 2-4 5-4l9-10a2 2 0 0 0-3-3L5 13c0 3-3 4-1 7z"/>',layers:'<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',sound:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',designs:'<path d="M3 6h7l2 3h9v11H3z"/>'};
const TITLE={start:'All tools',templates:'Templates',photos:'Uploads',text:'Text',elements:'Elements',background:'Background',draw:'Draw',layers:'Layers',sound:'Voice',designs:'My work'};
for(const k in ICON){const b=el('button',{type:'button',innerHTML:`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${TITLE[k]}`,onclick:()=>{const B=document.body.dataset;B.sheet=B.sheet==='tools'&&tab===k?'':'tools';if(k!=='photos')swap=null;open_(k)}});b.dataset.t=k;$('#rail').append(b)}
$('#rail').prepend(el('button',{type:'button',className:'phone',innerHTML:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>Change',onclick:()=>{const B=document.body.dataset;B.sheet=B.sheet==='edit'?'':'edit'}}));$('#stage').addEventListener('pointerdown',()=>{document.body.dataset.sheet=''});
function open_(k){tab=k;if(k!=='draw')pen=null;$('#stage').style.cursor=pen?'crosshair':'';panel();draw()}
function mini(o,w=70,h=70){const c=mk(w*2,h*2),x=c.getContext('2d');const d={w,h};x.setTransform(2,0,0,2,0,0);drawItem(x,{x:8,y:8,w:w-16,h:h-16,...o},{k:2,side:400});c.style.width=w+'px';return c}
async function thumb(d,p,w){await needFonts(p.items);const c=mk(w*2,w*2*d.h/d.w);const side=400;await Promise.all(p.items.filter(i=>i.src||i.v).map(i=>pic(picKey(i,side)).ready));drawPage(c.getContext('2d'),d,p,{k:w*2/d.w,side});return c}
let panelRun=0;
async function panel(){
  const p=$('#panel'),run=++panelRun,same=p.dataset.t===tab,was=same?p.scrollTop:0;if(!same)queueMicrotask(()=>arrive(p.children));p.dataset.t=tab;[...$('#rail').children].forEach(b=>{const on=b.dataset.t===tab;b.setAttribute('aria-pressed',on);if(on){$('#rail').style.setProperty('--y',b.offsetTop+'px');$('#rail').style.setProperty('--h',b.offsetHeight+'px')}});p.replaceChildren(el('h2',{textContent:TITLE[tab]}));
  if(tab==='templates'){
    p.append(btn('Start with an empty page',newDoc,{className:'wide'}));const q=el('input',{type:'search',className:'num',placeholder:'Search: birthday, Diwali, resume…'});q.setAttribute('aria-label','Search templates');const ch=el('div',{className:'row chips'}),g=el('div',{className:'two'});p.append(q,ch,g);
    const fill=()=>{ch.replaceChildren(...CATS.map(c=>btn(c,()=>{cat=c;q.value='';fill()},{on:c===cat&&!q.value})));g.replaceChildren();const s=q.value.trim().toLowerCase();for(const t of TEMPLATES.filter(t=>s?[t.name,t.tag,t.cat].join(' ').toLowerCase().includes(s):cat==='All'||t.cat===cat)){const d=fromTemplate(t),b=btn('',async()=>{await keep();morph(b.querySelector('canvas'),()=>$('#board'),()=>useTemplate(t));document.body.dataset.sheet=''},{className:'tile'});b.dataset.tpl=t.id;const hold=el('span');b.append(hold,el('small',{},t.name,el('i',{textContent:t.tag})));g.append(b);thumb(d,d.pages[0],130).then(c=>hold.replaceWith(c))}if(!g.children.length)g.append(el('p',{textContent:'No template with that name yet.'}))};q.oninput=fill;fill();
  }
  if(tab==='start')toolsPanel(p);
  if(tab==='photos'){
    if(swap)p.append(el('p',{className:'hint',textContent:'Choose the new photo or video.'}));p.append(btn('Upload photos or videos',()=>$('#file').click(),{className:'wide go'}),el('p',{className:'hint',textContent:'Any photo or video from your phone or camera. Click one to add it, or drag it onto the page.'}));
    if(reels.length){const d=el('div',{className:'three'});p.append(h3('Your videos'),d);for(const c of reels){const b=btn('',()=>addClip(c.id),{className:'ph vid',title:c.name,draggable:true});b.dataset.clip=c.id;b.setAttribute('aria-label','Video '+c.name);b.ondragstart=e=>e.dataTransfer.setData('text/hatoclip',c.id);b.append(el('img',{alt:'',draggable:false,src:link('/api/poster?id='+encodeURIComponent(c.id))}),el('i',{textContent:Math.round(c.seconds)+'s'}));d.append(b)}}
    for(const [g,t] of [['uploads','Your photos'],['rings','HATO rings'],['store','HATO studios']]){const L=lib.filter(i=>i.startsWith(g+'/'));if(!L.length)continue;const d=el('div',{className:'three'});p.append(h3(t),d);
      for(const id of L){const n=LABEL({type:'photo',src:id}),b=btn('',()=>addPhoto(id),{className:'ph',title:n,draggable:true});b.dataset.id=id;b.setAttribute('aria-label',n);b.ondragstart=e=>e.dataTransfer.setData('text/hato',id);b.append(el('img',{loading:'lazy',alt:'',draggable:false,src:link(`/api/photo?side=260&id=${encodeURIComponent(id)}`)}));d.append(b)}}
  }
  if(tab==='text'){
    const u=doc.w/1080,A=[['Add a headline',{font:'Bodoni MT',italic:true,size:120,t:'Your headline'}],['Add a smaller line',{font:'Garamond',italic:true,size:60,t:'A smaller line'}],['Add body text',{font:'Segoe UI',size:36,t:'A little bit of text'}]];
    const F=[['Golden words',{font:'Bodoni MT',italic:true,size:130,fill:'gold',t:'Golden words'}],['With love',{font:'Edwardian Script ITC',size:170,t:'With love',fill:'#A44821'}],['QUIET LUXURY',{font:'Century Gothic',size:44,ls:32,t:'QUIET LUXURY'}],['Forever',{font:'Vivaldi',size:170,t:'Forever',fill:'gold'}],['A soft note',{font:'Gabriola',size:100,t:'A soft note'}],['Now open',{font:'Garamond',italic:true,size:80,t:'Now open',bg:'#A44821',fill:'#FBF3E4'}],['Hand written',{font:'Segoe Script',size:70,t:'Hand written'}],['CLASSIC',{font:'Castellar',size:90,t:'CLASSIC'}]];
    const dark=()=>isDark()?'#ECDDBE':'#462A1C';
    for(const [n,o] of [...A,null,...F].map(x=>x||[0])){if(!n){p.append(btn('Add a font file',()=>$('#ffile').click(),{className:'wide'}),h3('Styles'));continue}const b=btn(n,()=>{const it=add({type:'text',w:doc.w*.8,align:'center',anim:'rise',fill:dark(),...o,size:o.size*u});startEdit(it)},{className:'tx'});b.style.font=`${o.italic?'italic ':''}${Math.min(30,o.size/3.6)}px "${o.font}",serif`;if(o.ls)b.style.letterSpacing='.2em';if(o.fill==='gold')b.style.color='#e6c88f';if(o.bg)b.style.background=o.bg;p.append(b)}
  }
  if(tab==='elements'){
    const u=doc.w/1080,grid=(t,L)=>{const d=el('div',{className:'three'});p.append(h3(t),d);for(const [n,o] of L){const b=btn('',()=>add({...o,w:o.w*u,h:o.h*u,bw:o.bw&&o.bw*u}),{className:'el',title:n});b.setAttribute('aria-label',n);b.append(o.type==='logo'?el('img',{src:link('/logo/'+o.v),alt:''}):mini({...o,w:undefined,h:undefined,...(o.kind==='line'?{x:6,y:30,w:58,h:8}:{x:9,y:9,w:52,h:52}),bw:o.bw&&Math.min(3,o.bw),size:20},70,70));d.append(b)}};
    const s=(kind,w,h,o)=>({type:'shape',kind,w,h,...o}),g={fill:'gold'},l={fill:'',bw:6,bc:'gold'};
    grid('Gold',[['Gold ring',s('ring',420,420,{bw:14,bc:'gold'})],['Thin ring',s('ring',500,500,{bw:3,bc:'gold'})],['Sparkle',s('spark',120,120,g)],['Arch outline',s('arch',460,620,l)],['Gold line',s('line',360,14,{bw:4,bc:'gold'})],['Dotted line',s('line',360,14,{bw:5,bc:'gold',dash:true})],['Heart outline',s('heart',360,340,l)],['Frame',s('rect',900,1100,{fill:'',bw:4,bc:'gold',rad:10})],['Glow',s('circle',600,600,{fill:'glow:#f3d79caa:#f3d79c00'})]]);
    grid('Ring cuts',[['Emerald cut',s('gem',300,380,l)],['Pear cut',s('pear',300,400,l)],['Marquise cut',s('marquise',240,440,l)],['Hexagon',s('hexagon',400,350,l)],['Round cut',s('ring',360,360,{bw:6,bc:'gold'})],['Princess cut',s('diamond',380,380,l)]]);
    grid('Festive',[['Lotus',s('lotus',400,290,{fill:'#D98B5F',bw:6,bc:'#FBF3E4'})],['Paisley',s('paisley',260,360,{fill:'#A44821'})],['Diya',s('diya',300,300,g)],['Star',s('star',220,220,g)],['Moon',s('moon',240,290,g)],['Flower',s('flower',300,300,{fill:'#D98B5F'})],['Balloon',s('balloon',200,350,{fill:'#A44821'})],['Tree',s('tree',260,350,{fill:'#2f5a45'})],['Burst',s('burst',300,300,g)],['Leaf',s('leaf',120,240,{fill:'#7E9A6B'})],['Flame',s('flame',160,240,g)]]);
    grid('Shapes',[['Box',s('rect',400,300,{fill:TAN})],['Rounded box',s('rect',400,200,{fill:CORK,rad:60})],['Circle',s('circle',360,360,{fill:RAF})],['Arch',s('arch',400,560,{fill:TAN})],['Heart',s('heart',340,320,{fill:TAN})],['Triangle',s('triangle',340,300,{fill:'#D3B078'})],['Diamond',s('diamond',320,320,{fill:'#D3B078'})],['Ribbon',s('ribbon',620,130,{fill:TAN})],['Speech bubble',s('bubble',460,360,{fill:RAF})],['Arrow',s('arrow',320,180,g)],['Cloud',s('cloud',420,260,{fill:'#FFFFFF'})],['Dark fade up',s('rect',1080,700,{fill:'grad:180:#1d0d0700:#1d0d07ee'})],['Dark fade down',s('rect',1080,700,{fill:'grad:180:#1d0d07ee:#1d0d0700'})]]);
    const F=el('div',{className:'three'});p.append(h3('Photo and video frames'),F);for(const [n,sh,w,hh] of [['Arch photo','arch',520,700],['Circle photo','circle',560,560],['Heart photo','heart',560,520]]){const b=btn('',()=>{const it=add({type:'photo',src:R.lounge,shape:sh,w:w*u,h:hh*u,bw:5*u,bc:'gold'});swap=it.id;open_('photos')},{className:'el',title:n});b.setAttribute('aria-label',n);b.append(mini({type:'photo',src:R.lounge,shape:sh},70,70));F.append(b);pic(picKey({type:'photo',src:R.lounge},400)).ready.then(()=>b.replaceChildren(mini({type:'photo',src:R.lounge,shape:sh},70,70)))}
    grid('HATO logo',[['White logo',{type:'logo',v:'white',w:260,h:140}],['Gold logo',{type:'logo',v:'gold',w:260,h:140}],['Black logo',{type:'logo',v:'black',w:260,h:140}]]);p.lastChild.lastChild.style.background='#ECDDBE';p.append(el('p'),btn('Add logo and both stores',()=>signoff(),{className:'wide'}));
  }
  if(tab==='background'){
    const d=el('div',{className:'three bgs'}),L=['glow:#8f3f1f:#1d0d07','glow:#5b2f1c:#140a06','grad:160:#b5552a:#7d3014','grad:200:#7a2a14:#2c0f08','glow:#f8ecd2:#d9bd8c','grad:180:#FBF3E4:#ECDDBE','gold','#ECDDBE','#F4EAD6','#462A1C','#A44821','#2A1810','glow:#7d5a3a:#22130b','grad:135:#d9b98a:#a44821','#ffffff'];
    for(const f of L){const b=btn('',()=>{page().bg=f;commit()},{title:'Background'});b.setAttribute('aria-label','Background '+f);const q=f.split(':');b.style.background=f==='gold'?'linear-gradient(135deg,#8a6231,#e9cf98,#b98a4a,#f6e6bd,#b07f40)':q[0]==='glow'?`radial-gradient(${q[1]},${q[2]})`:q[0]==='grad'?`linear-gradient(${q[1]}deg,${q[2]},${q[3]})`:f;d.append(b)}
    p.append(d,h3('Any colour'),swatches(page().bg,c=>page().bg=c),h3('Mix two colours'));const a=el('input',{type:'color',value:'#8f3f1f'}),b=el('input',{type:'color',value:'#1d0d07'});a.setAttribute('aria-label','First colour');b.setAttribute('aria-label','Second colour');const mix=k=>()=>{page().bg=k==='glow'?`glow:${a.value}:${b.value}`:`grad:180:${a.value}:${b.value}`;commit()};p.append(box(a,b,btn('Glow',mix('glow')),btn('Fade',mix('grad'))),h3('Photo background'),btn('Use the chosen photo as background',()=>{const it=one();if(it?.type!=='photo')return toast('Click a photo on the design first.',true);Object.assign(it,{x:0,y:0,w:doc.w,h:doc.h,r:0,shape:'rect',bw:0,shadow:0,fit:'cover'});delete it.cut;order(it,'bottom');commit()},{className:'wide'}),btn('See-through (for PNG)',()=>{page().bg='';commit()},{className:'wide'}));
  }
  if(tab==='draw'){pen||={bw:10*doc.w/1080,bc:'gold'};sel.clear();$('#stage').style.cursor='crosshair';p.append(el('p',{className:'hint',textContent:'Draw on the page with your mouse or pen.'}),h3('Colour'),swatches(pen.bc,c=>{pen.bc=c;setTimeout(()=>tab==='draw'&&panel())}),range('Thickness',()=>Math.round(pen.bw),v=>pen.bw=v,1,80),el('p'),btn('Finish drawing',()=>open_('layers'),{className:'wide go'}))}
  if(tab==='layers'){
    p.append(el('p',{className:'hint',textContent:'The top of this list is the front of your design.'}));
    for(const i of [...page().items].reverse()){const r=el('div',{className:'layer'+(sel.has(i.id)?' on':'')}),n=el('span',{textContent:LABEL(i),tabIndex:0});n.setAttribute('role','button');n.onclick=n.onkeydown=e=>{if(e.key&&e.key!=='Enter')return;if(e.shiftKey)sel.add(i.id);else sel=new Set([i.id]);props();panel();draw()};
      r.append(n,btn('↑',()=>order(i,1),{title:'Forward'}),btn('↓',()=>order(i,-1),{title:'Back'}),btn(i.hide?'Show':'Hide',()=>{i.hide=!i.hide;commit()}),btn(i.lock?'Unlock':'Lock',()=>{i.lock=!i.lock;commit()}));p.append(r)}
    if(!page().items.length)p.append(el('p',{textContent:'Nothing on this page yet.'}));
  }
  if(tab==='sound'){
    p.append(el('p',{className:'hint',textContent:'Record a voice and it goes on your video. The video plays silently while you speak. Press Enter to finish.'}));const b=btn(rec?'Finish recording (Enter)':'● Record voice',record,{className:'wide '+(rec?'rec':'go')});b.id='rec';p.append(b,btn('Use a voice file',()=>soundFile('voice'),{className:'wide'}),btn('Add music',()=>soundFile('music'),{className:'wide'}));
    for(const [k,t] of [['voice','Voice'],['music','Music']])if(doc[k]){const a=el('audio',{controls:true,src:soundURL(doc[k].id,k==='voice'?doc.voiceClean:'')});p.append(h3(`${t}, ${Math.round(doc[k].seconds)} seconds`),a);if(k==='voice')p.append(box(...[['','Leave it'],['soft','Soft clean'],['strong','Strong clean']].map(([v,n])=>btn(n,async()=>{if(v)try{toast('Cleaning the voice…');await api('/api/clean',{id:doc.voice.id,clean:v})}catch(e){return toast(e.message,true)}doc.voiceClean=v;commit();toast(v?'Voice cleaned. Listen to check it.':'Original voice is back.')},{on:doc.voiceClean===v}))),el('p'),btn('Write captions from this voice',()=>captions(),{className:'wide'}));else p.append(range('Music volume',()=>Math.round(doc.musicVolume*100),v=>doc.musicVolume=v/100,0,150));p.append(btn(`Remove ${t.toLowerCase()}`,()=>{delete doc[k];commit()},{className:'wide'}))}
    p.append(el('p',{className:'hint',textContent:`This video is ${total()} seconds long. The music gets quieter while someone speaks. Only use music you have the rights to.`}));
  }
  if(tab==='designs'){
    p.append(btn('New design',newDoc,{className:'wide go'}));try{await keep();const L=(await api('/api/designs')).designs;if(run!==panelRun)return;const g=el('div',{className:'two'});p.append(g);for(const d of L)g.append(designTile(d))}catch(e){toast(e.message,true)}
  }
}
function ask_(title,text,buttons){const d=$('#dlg');d.replaceChildren(el('h2',{textContent:title}));if(text)d.append(el('p',{textContent:text}));return new Promise(ok=>{const r=el('div',{className:'row'});for(const [t,v,c] of buttons)r.append(btn(t,()=>{d.close();ok(v)},{className:c||''}));d.append(r);d.oncancel=()=>ok(null);d.showModal()})}
async function useTemplate(t){await keep();openDoc(fromTemplate(t));toast(t.pages.length>1?`${t.pages.length} pages. Change anything you like, or press Play.`:'Change anything you like, or press Play to see it move.')}
function sizes(title,f){const d=$('#dlg'),g=el('div',{className:'three'});for(const k in SIZES)g.append(btn(SIZES[k][0],()=>{d.close();f(k)}));const w=el('input',{type:'number',className:'num',value:1080,min:100,max:4000}),h=el('input',{type:'number',className:'num',value:1350,min:100,max:4000});w.setAttribute('aria-label','Width');h.setAttribute('aria-label','Height');
  d.replaceChildren(el('h2',{textContent:title}),g,h3('Your own size, in pixels'),el('div',{className:'three'},w,h,btn('Use this size',()=>{const a=+w.value,b=+h.value;if(!(a>=100&&a<=4000&&b>=100&&b<=4000))return toast('Please use sizes from 100 to 4000.',true);d.close();f('custom',a,b)})),el('p'),btn('Cancel',()=>d.close()));d.oncancel=null;d.showModal()}
function newDoc(){sizes('What are you making?',async(k,w,h)=>{await keep();home(false);const [,W,H,s]=k==='custom'?[0,w,h,1]:SIZES[k];openDoc({name:'My design',w:W,h:H,k:s,size:k,pages:[{bg:'#FBF3E4',items:[]}]})})}
function pageStrip(){
  const s=$('#pages');s.replaceChildren(...doc.pages.map((p,i)=>{const c=mk(116*doc.w/doc.h,116);drawPage(c.getContext('2d'),doc,p,{k:116/doc.h});const b=btn('',()=>{endEdit();stop();pg=i;sel.clear();after();if(tab==='layers')panel()},{on:i===pg,title:'Page '+(i+1)});b.setAttribute('aria-label','Page '+(i+1));b.append(c,el('i',{textContent:p.secs+'s'}));return b}),btn('+ Page',()=>{doc.pages.splice(pg+1,0,{id:uid(),bg:page().bg,secs:4,items:[]});pg++;sel.clear();commit()},{className:'add',disabled:doc.pages.length>=20}));
}
// ---------- movement, voice, video ----------
const LEAD=.85; // the first page starts slightly in, so the first frame is never empty
const spare=mk(1,1);
const where=T=>{let i=0,t=T;while(i<doc.pages.length-1&&t>=doc.pages[i].secs){t-=doc.pages[i].secs;i++}return[i,t]};
function drawAt(x,T,k,side){
  const [i,t]=where(T),lead=i?0:LEAD,tt=t+lead,p=doc.pages[i],W=x.canvas.width,H=x.canvas.height,L=.5;if(!i||t>=L||p.tr==='none')return drawPage(x,doc,p,{k,side,t:tt,lead});
  const q=doc.pages[i-1],l=i===1?LEAD:0,f=t/L,e=ease(f);drawPage(x,doc,q,{k,side,t:q.secs-.01+l,lead:l});if(spare.width!==W||spare.height!==H){spare.width=W;spare.height=H}drawPage(spare.getContext('2d'),doc,p,{k,side,t:tt,lead});
  x.save();x.setTransform(1,0,0,1,0,0);if(p.tr==='slide')x.drawImage(spare,W*(1-e),0);else if(p.tr==='dip'){if(f>.5)x.drawImage(spare,0,0);x.globalAlpha=1-Math.abs(f-.5)*2;x.fillStyle='#160b06';x.fillRect(0,0,W,H)}else if(p.tr==='zoom'){const z=.82+.18*e;x.globalAlpha=f;x.drawImage(spare,W*(1-z)/2,H*(1-z)/2,W*z,H*z)}else{x.globalAlpha=f;x.drawImage(spare,0,0)}x.restore();
}
const clipsOn=p=>p.items.filter(i=>i.type==='clip'&&i.src&&!i.hide),soundURL=(id,clean)=>{try{return link('/api/sound?id='+encodeURIComponent(id)+(clean?'&clean='+clean:''))}catch{return''}};
function play(only,len=2.6,mute){
  stop();endEdit();$('#over').replaceChildren();const from=only==null?0:doc.pages.slice(0,only).reduce((a,p)=>a+p.secs,0),to=only==null?total():from+Math.min(len,page().secs);
  const S=only==null&&!mute?['voice','music'].filter(k=>doc[k]).map(k=>{const a=new Audio(soundURL(doc[k].id,k==='voice'?doc.voiceClean:''));a.volume=k==='music'?clamp(doc.musicVolume*(doc.voice||doc.pages.some(p=>clipsOn(p).some(c=>c.vol>0&&reel(c.src)?.sound))?.45:1),0,1):1;a.loop=k==='music';a.play().catch(()=>{});return a}):[];
  playing={t0:performance.now(),from,to,S,on:[],page:-1,mute:mute||only!=null&&len<3};$('#play').textContent='■ Stop';
}
function enter(i,t){ // start this page's videos and their sound together
  const o=playing;o.on.forEach(a=>a.pause());o.on=[];o.page=i;
  for(const c of clipsOn(doc.pages[i])){const v=vid(c);v.currentTime=(c.in||0)+t*pace(c);v.playbackRate=pace(c);v.play().catch(()=>{});o.on.push(v);
    if(!o.mute&&(c.vol??1)>0&&reel(c.src)?.sound){const a=new Audio(soundURL('clip:'+c.src,c.clean));a.volume=clamp(c.vol??1,0,1);a.currentTime=(c.in||0)+t*pace(c);a.playbackRate=pace(c);a.play().catch(()=>{});o.on.push(a)}}
}
function playFrame(){const T=playing.from+(performance.now()-playing.t0)/1000;if(T>=playing.to)return stop();const [i,t]=where(T);if(i!==playing.page)enter(i,t);drawAt($('#cv').getContext('2d'),T,kNow(),1600)}
function stop(){if(!playing)return;[...playing.S,...playing.on].forEach(a=>a.pause());playing=null;$('#play').textContent='▶ Play';draw()}
const seek=(v,t)=>new Promise(r=>{if(Math.abs(v.currentTime-t)<.002&&v.readyState>=2)return r();const done=()=>{clearTimeout(w);v.removeEventListener('seeked',done);r()},w=setTimeout(done,4000);v.addEventListener('seeked',done);v.currentTime=t});
let rec=null;
async function record(){
  if(rec){rec.stop();return}
  let s;try{s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:false}})}catch{return toast('I can’t use the microphone. Connect one, or click Allow when the browser asks, then try again.',true)}
  const parts=[],m=new MediaRecorder(s);rec=m;m.ondataavailable=e=>parts.push(e.data);
  m.onstop=async()=>{rec=null;stop();s.getTracks().forEach(t=>t.stop());try{await putSound('voice',new Blob(parts,{type:m.mimeType}),'voice-recording')}catch(e){toast(e.message,true)}if(tab==='sound')panel()};
  m.start();if(doc.pages.some(p=>clipsOn(p).length))play(null,0,true);panel();$('#rec')?.focus();toast('Recording. Press Enter when you finish.');
}
async function putSound(k,blob,name){const d=await api('/api/sound',blob,name);doc[k]=d;if(k==='voice')for(const p of doc.pages)for(const c of clipsOn(p))if((c.vol??1)>.3)c.vol=.15;const need=(d.spoken||d.seconds)+.3-total();if(k==='voice'&&need>0){for(const p of doc.pages)p.secs=Math.min(120,Math.ceil((p.secs+need/doc.pages.length)*2)/2)}commit();toast(k==='voice'?'Voice added'+(need>0?', and the pages now stay long enough for it.':'. Press Play to hear it.'):'Music added. Press Play to hear it.')}
let soundKind;function soundFile(k){soundKind=k;$('#sfile').click()}
$('#sfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;toast('Adding sound…');try{await putSound(soundKind,f,f.name)}catch(x){toast(x.message,true)}};
function fetchFile(n){const a=el('a',{href:'/api/file?name='+encodeURIComponent(n),download:n});document.body.append(a);a.click();a.remove()}
async function brandOk(){
  doc.pages.forEach(clearSign);commit();
  if(!doc.brand)return true;const logo=doc.pages.some(p=>p.items.some(i=>i.type==='logo'&&!i.hide));if(logo&&storesOn(doc.pages))return true;
  const a=await ask_('HATO sign-off is missing',`This design has no ${[!logo&&'logo',!storesOn(doc.pages)&&'store names'].filter(Boolean).join(' or ')}. Every HATO post should show the logo and both stores.`,[['Add them for me','add','go'],['This isn’t for HATO','other'],['Save as a draft','draft'],['Cancel',null]]);
  if(a==='other'){doc.brand=false;commit();return true}
  if(a==='add'){if(doc.pages.some(p=>clipsOn(p).length))endCard();else{pg=doc.pages.length-1;signoff()}const r=await ask_('Have a look','I added the logo and both stores on the last page. Move them if you like, then save again.',[['Save now',true,'go'],['Let me check first',null]]);return r}return a;
}
async function saveAs(kind){
  if(busy)return;endEdit();stop();if(!await brandOk())return;busy=true;$('#export').disabled=true;const d=$('#dlg'),bar=el('progress',{max:1,value:0});let off=false;
  try{
    const K=window.LITE?LITE.maxK(doc):doc.k,tag=doc.size,big=K>1.5,side=big?5000:2600;toast('Preparing your photos…');await readyFor(doc,side);let files;
    if(kind==='mp4'){
      const C=doc.pages.map(clipsOn),fps=Math.max(24,...C.flat().map(c=>reel(c.src)?.fps||24)),secs=Math.min(180,total()),n=Math.round(secs*fps),k=Math.min(1,1920/Math.max(doc.w,doc.h)),c=mk(Math.round(doc.w*k/2)*2,Math.round(doc.h*k/2)*2),x=c.getContext('2d'),job=uid();await readyFor(doc,1600);const film=window.LITE&&await LITE.movie(c,fps);rendering=true;
      d.replaceChildren(el('h2',{textContent:'Making your video'}),el('p',{textContent:`${secs} seconds. Keep this page open.`}),bar,el('p'),btn('Cancel',()=>{off=true}));d.oncancel=e=>{e.preventDefault();off=true};d.showModal();
      let queue=[];for(let i=0;i<n&&!off;i++){const [q,at]=where(i/fps);await Promise.all(C[q].map(async c=>{const v=vid(c),m=reel(c.src);if(film&&await film.still(c,Math.min((c.in||0)+at*pace(c),(m?.seconds||1e3)-.05)+.5/fps))return;return seek(v,Math.min((c.in||0)+at*pace(c),(m?.seconds||1e3)-.05)+.5/fps)}));drawAt(x,i/fps,k,1600);if(film){await film.frame(i);bar.value=i/n*.95;if(!(i%4))await new Promise(r=>setTimeout(r));continue}const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.95));queue.push(api(`/api/frame?job=${job}&n=${i}`,b));if(queue.length>=4)await Promise.all(queue.splice(0));bar.value=i/n*.9}
      await Promise.all(queue);if(off){film&&film.cancel();toast('Video cancelled.');return}bar.removeAttribute('value');const spec={job,frames:n,fps,name:doc.name,tag,voice:doc.voice?.id||'',voiceClean:doc.voiceClean,music:doc.music?.id||'',musicVolume:doc.musicVolume,sounds:doc.pages.flatMap((p,q)=>{const at=doc.pages.slice(0,q).reduce((a,b)=>a+b.secs,0);return clipsOn(p).filter(c=>(c.vol??1)>0&&reel(c.src)?.sound&&(c.in||0)<reel(c.src).seconds).map(c=>({id:c.src,at,start:c.in||0,seconds:Math.min(p.secs*pace(c),reel(c.src).seconds-(c.in||0)),speed:pace(c),volume:c.vol??1,clean:c.clean||''}))})};files=film?await film.finish(spec):(await api('/api/video',spec)).files;
    }else{
      const pages=[];for(const p of doc.pages){const c=mk(doc.w*K,doc.h*K),x=c.getContext('2d');if(kind!=='png'){x.fillStyle='#fff'}drawPage(x,doc,p,{k:c.width/doc.w,side});if(kind!=='png'&&(!p.bg||/#\w{8}\b/.test(p.bg))){x.globalCompositeOperation='destination-over';x.fillRect(0,0,c.width,c.height)}pages.push(c.toDataURL(kind==='png'?'image/png':'image/jpeg',.97))}
      toast('Saving…');files=(await api('/api/export',{pages,name:doc.name,tag,kind,mm:doc.mm||0})).files;
    }
    files.forEach((f,i)=>setTimeout(()=>fetchFile(f),i*350));
    const soft=big&&doc.pages.some(p=>p.items.some(i=>{if(i.type!=='photo'||!i.src)return false;const g=pic(picKey(i,side)).img,q=(i.cut||i.fit==='contain'?Math.min:Math.max)(i.w/g.naturalWidth,i.h/g.naturalHeight)*(i.z||1)*K;return q>1.6}));
    toast(`Saved ${files.length>1?files.length+' files':files[0]} ${window.LITE?'':'to Downloads and the exports folder'}.`.replace(' .','.')+(soft?' One photo is small for print and will look soft. Use the original large photo if you can.':''),soft);if(d.open)d.close();shine();
  }catch(e){toast(e.message,true)}finally{for(const p of doc.pages)for(const c of clipsOn(p))vid(c).pause();stills.clear();busy=rendering=false;$('#export').disabled=false;if(d.open)d.close();draw()}
}
$('#export').onclick=async()=>{endEdit();const k=await ask_('Save your design',null,[['Photo (JPG)','jpg','go'],['Photo (PNG)','png'],['Print (PDF)','pdf'],['Video (MP4)','mp4'],['Cancel',null]]);if(k)saveAs(k)};
// ---------- EditNova AI ----------
const SETTABLE=new Set([...Object.keys(NUM),'t','font','fill','bc','bg','bold','italic','upper','align','cut','flip','shape','anim','blend','v','src','hide','dash','kind']);
async function run(op){
  const list=()=>op.target==='selected'?picked():op.target==='texts'?page().items.filter(i=>i.type==='text'&&i.role!=='stores'):op.target==='photos'?page().items.filter(media):op.target==='all'?[...page().items]:[item(op.target)].filter(Boolean);
  switch(op.op){
    case'template':{const t=TEMPLATES.find(t=>t.id===op.id);if(!t)return false;await useTemplate(t);return true}
    case'size':if(!SIZES[op.name])return false;resizeDoc(op.name);return true;
    case'background':if(!op.fill||!FILL.test(op.fill))return false;page().bg=op.fill;return true;
    case'add':{const o=op.item||{};if(o.type==='photo'&&!lib.includes(o.src))return false;if(o.type==='draw')return false;const n=add(o,true),L=page().items,at0=L.findIndex(media);if(n.type==='shape'&&n.w>doc.w*.2&&at0>=0){L.pop();const f=L[at0];L.splice(f.w>=doc.w*.98?at0+1:at0,0,n)}sel=new Set();return true} // big shapes go behind the ring, never over it
    case'set':{const L=list();if(!L.length||!op.props)return false;let ok=false;for(const i of L){if(i.lock)continue;const p={};for(const k in op.props)if(SETTABLE.has(k)&&(k!=='src'||i.type==='photo'&&lib.includes(op.props[k])))p[k]=op.props[k];for(const [k,f] of Object.entries(op.scale||{}))if(k in NUM&&isFinite(f)){const c=i.x+i.w/2,m=i.y+i.h/2;if(k==='size'&&i.type==='text')p.size=i.size*f;if(k==='w'&&i.type!=='text'){p.w=i.w*f;p.h=i.h*f;p.x=c-p.w/2;p.y=m-p.h/2}}for(const [k,v] of Object.entries(op.plus||{}))if(k in NUM&&isFinite(v))p[k]=(i[k]||0)+v;
      if(p.cut&&i.type==='photo'){delete p.cut;if(i.src&&await cutOut(i))ok=true}
      if(!Object.keys(p).length)continue;const n=tidy({...i,...p,id:i.id});for(const k of Object.keys(i))if(!(k in n))delete i[k];Object.assign(i,n);ok=true}return ok}
    case'delete':{const L=list().filter(i=>!i.lock);if(!L.length)return false;page().items=page().items.filter(i=>!L.includes(i));return true}
    case'align':{const L=list();if(!L.length)return false;const s=sel;sel=new Set(L.map(i=>i.id));align(op.to);sel=s;return true}
    case'order':{const L=list();if(!L.length)return false;L.forEach(i=>order(i,op.to==='front'?'top':op.to==='back'?'bottom':op.to==='forward'?1:-1));return true}
    case'duplicate':{const L=list();if(!L.length)return false;dup(L);return true}
    case'page':doc.pages.splice(pg+1,0,{id:uid(),bg:page().bg,secs:4,items:[]});pg++;sel.clear();return true;
    case'signoff':doc.pages.some(p=>clipsOn(p).length)?endCard():signoff();return true;
    case'clean':{const c=picked().find(i=>i.type==='clip')||clipsOn(page())[0];if(c&&reel(c.src)?.sound){await cleanClip(c,op.level==='soft'?'soft':'strong');return true}if(doc.voice){await api('/api/clean',{id:doc.voice.id,clean:'strong'});doc.voiceClean='strong';return true}toast('There is no sound to clean yet. Add a video or a voice first.',true);return false}
    case'captions':{const c=picked().find(i=>i.type==='clip')||clipsOn(page())[0];return !!await captions(c&&reel(c.src)?.sound?c:null)}
    case'eraser':{const c=picked().find(i=>i.type==='photo')||page().items.filter(i=>i.type==='photo'&&i.src).sort((a,b)=>b.w*b.h-a.w*a.h)[0];if(!c)return false;eraser(c,op.what?`Tap the ${op.what} in the photo. Tap again on any part it missed, then press Erase it.`:'');return true}
    case'photofx':{const c=picked().find(i=>i.type==='photo')||page().items.filter(i=>i.type==='photo'&&i.src).sort((a,b)=>b.w*b.h-a.w*a.h)[0];if(!c||!['blur','pop','sharp'].includes(op.kind))return false;await changePhoto(c,op.kind,45);return true}
    case'speed':{const c=picked().find(i=>i.type==='clip')||clipsOn(page())[0];if(!c||!(op.by>=.25&&op.by<=4))return false;speed(c,op.by);return true}
    case'present':present();return true;
    case'autofix':{const c=list()[0]||page().items.find(i=>i.type==='photo'&&i.src);if(!c||c.type!=='photo')return false;await autoFix(c);return true}
    case'undo':return go(now-1);case'redo':return go(now+1);case'play':play();return true;case'export':saveAs(op.kind||'jpg');return true;
  }
  return false;
}
$('#ask').onsubmit=async e=>{
  e.preventDefault();const t=$('#text').value.trim(),b=$('#ask .go');if(b.disabled)return;if(!t)return toast('Type what you want first, like “make the headline gold”.',true);
  endEdit();stop();b.disabled=true;$('#gem').classList.add('busy');
  try{
    const brief=i=>Object.fromEntries(Object.entries({...i,x:Math.round(i.x),y:Math.round(i.y),w:Math.round(i.w),h:Math.round(i.h),size:i.size&&Math.round(i.size),pts:undefined}).filter(([,v])=>v!==undefined));
    const d=await api('/api/command',{text:t,brain,doc:{w:doc.w,h:doc.h,size:doc.size,bg:page().bg,selected:[...sel],items:page().items.filter(i=>i.role!=='caption').slice(0,60).map(brief),templates:TEMPLATES.map(t=>[t.id,`${t.cat}: ${t.name}, ${t.tag}`]),fonts:Object.keys(FONTS)}});
    let did=0;for(const op of (d.ops||[]).slice(0,40))if(await run(op))did++;sel=new Set([...sel].filter(item));if(!d.ops?.some(o=>['undo','redo','play','export'].includes(o.op)))commit();after();
    toast(d.reply||(did?'Done. Use Undo if you don’t like it.':'I couldn’t find what to change. Click the item first, then ask again.'),!did);if(did)$('#text').value='';
  }catch(x){toast(x.message,true)}
  b.disabled=false;$('#gem').classList.remove('busy');$('#text').focus();
};
// ---------- speak to EditNova ----------
let brain=localStorage.editnovaBrain||'auto',ear=null;
$('#mic').onclick=async()=>{
  if(ear){ear.stop();return}stop();
  let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch{return toast('I can’t use the microphone. Connect one, or click Allow when the browser asks, then try again.',true)}
  const parts=[],m=new MediaRecorder(s),ctx=new AudioContext(),an=ctx.createAnalyser(),buf=new Float32Array(1024);ctx.createMediaStreamSource(s).connect(an);an.fftSize=1024;ear=m;$('#mic').classList.add('rec');$('#text').value='';$('#text').placeholder='Listening… say what you want, then stop talking';
  let spoke=0,quiet=0;const t0=Date.now(),tick=setInterval(()=>{an.getFloatTimeDomainData(buf);const l=Math.sqrt(buf.reduce((a,b)=>a+b*b,0)/buf.length);if(l>.018){spoke++;quiet=0}else if(spoke>2)quiet+=100;if(quiet>1500||Date.now()-t0>25000)m.state==='recording'&&m.stop()},100);
  m.ondataavailable=e=>parts.push(e.data);
  m.onstop=async()=>{ear=null;clearInterval(tick);ctx.close();s.getTracks().forEach(t=>t.stop());$('#mic').classList.remove('rec');$('#text').placeholder='Understanding what you said…';$('#gem').classList.add('busy');
    try{const t=(await api('/api/listen',new Blob(parts,{type:m.mimeType}))).text.replace(/^\s*(?:hey|ok|okay|hi)?[\s,]*(?:edit|added|adit|at it|editor)[\s-]*(?:nova|noah|no va|nowa|over)[\s,.:!]*/i,'').trim();$('#text').value=t;if(t)$('#ask').requestSubmit();else toast('I heard you call me, but not what to do. Please try again.',true)}catch(e){toast(e.message,true)}
    $('#gem').classList.remove('busy');$('#text').placeholder=HINT};
  m.start();
};
const HINT=$('#text').placeholder;
$('#gem').onclick=async()=>{const now={auto:'Gemini first, then your own Qwen if Gemini is busy',local:'Only your own Qwen, on this laptop',off:'Simple requests only'}[brain],v=await ask_('EditNova AI',`Now using: ${now}. Your own Qwen keeps every word on this laptop, but takes about a minute for each request.`,[['Automatic','auto','go'],['Only my laptop','local'],['No AI','off'],['Close',null]]);if(v){brain=v;localStorage.editnovaBrain=v;toast('Saved.')}};
async function aiLoop(){let on=false;try{on=(await api('/api/ai')).ai}catch{}$('#gem').classList.toggle('on',on);$('#gem').title=on?'EditNova AI is on':'EditNova AI is off. Simple requests still work.';setTimeout(aiLoop,on?60000:8000)}
// ---------- buttons and keys ----------
$('header .mark').onclick=()=>home(true);$('#ffile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const n=(await api('/api/font',f,f.name)).name;await refreshLib();toast(`“${n}” is ready in the font list. Only add fonts you have the right to use.`)}catch(x){toast(x.message,true)}};
$('#undo').onclick=()=>{endEdit();go(now-1)};$('#redo').onclick=()=>go(now+1);$('#name').onchange=e=>{doc.name=e.target.value.trim().slice(0,60)||'My design';commit()};
$('#resize').onclick=()=>sizes('Change the size',(k,w,h)=>resizeDoc(k,w,h));$('#play').onclick=()=>playing?stop():play();
function zoomBy(f){fitZoom=false;zoom=clamp(zoom*f,.08,4);layout()}
document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{endEdit();if(b.dataset.z==='0'){fitZoom=true;layout()}else zoomBy(b.dataset.z>0?1.25:.8)});
$('#stage').addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();endEdit();zoomBy(e.deltaY<0?1.1:.9)}},{passive:false});
$('#file').onchange=e=>{const f=[...e.target.files],k=waiting;waiting=null;e.target.value='';$('#file').accept=ANYFILE;$('#file').multiple=true;if(!f.length)return;if(k)job(k,f[0]);else upload(f)};
$('#file').oncancel=()=>{waiting=null;$('#file').accept=ANYFILE;$('#file').multiple=true};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();const cl=e.dataTransfer.getData('text/hatoclip'),id=e.dataTransfer.getData('text/hato'),p=$('#stage').contains(e.target)?at(e):null;if(cl){if(p)addClip(cl,p)}else if(id){if(p)addPhoto(id,p)}else if(e.dataTransfer.files.length)upload([...e.dataTransfer.files],p)});
addEventListener('paste',e=>{const f=[...e.clipboardData.files].filter(f=>/^image/.test(f.type));if(f.length){e.preventDefault();upload(f)}});
addEventListener('keydown',e=>{
  if(!me||!$('#home').hidden||!$('#show').hidden||$('#dlg').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&e.target.type!=='range')return;const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),n=e.shiftKey?10:1;let hit=true;
  if(c&&k==='z')go(now+(e.shiftKey?1:-1));else if(c&&k==='y')go(now+1);else if(c&&k==='c'&&sel.size)clip=copy(picked());else if(c&&k==='x'&&sel.size){clip=copy(picked());remove()}else if(c&&k==='v'&&clip.length)dup(clip);else if(c&&k==='d'&&sel.size)dup();else if(c&&k==='a')sel=new Set(page().items.filter(i=>!i.lock&&!i.hide).map(i=>i.id));else if(c&&k==='s')keep();
  else if(!c&&(k==='delete'||k==='backspace')&&sel.size)remove();else if(k==='escape'){sel.clear();stop();if(pen)open_('layers')}else if(!c&&e.target.type!=='range'&&/^arrow/.test(k)&&sel.size){picked().forEach(i=>{if(!i.lock){i.x+=(k==='arrowright')*n-(k==='arrowleft')*n;i.y+=(k==='arrowdown')*n-(k==='arrowup')*n}});commit()}else hit=false;
  if(hit){e.preventDefault();props();draw()}
});
addEventListener('resize',()=>{if(doc){endEdit();layout()}});
addEventListener('beforeunload',()=>{if($('#saved').textContent==='Saving…'&&doc)navigator.sendBeacon('/api/save',JSON.stringify(doc))});
(async()=>{
  try{
    if(document.readyState==='loading')await new Promise(r=>addEventListener('DOMContentLoaded',r)); // tools.js must be there first, even on a slow computer
    const w=await api('/api/me');if(!w.me){gate(w.first?'new':'in');return opened(true)}me=w.me;
    await refreshLib();if(!window.LITE)await Promise.all(Object.keys(FONTS).map(f=>document.fonts.load(`40px "${f}"`).catch(()=>{})));let d=null;const last=localStorage['editnovaLast'+me.id]||localStorage.editnovaLast;if(last)try{d=await api('/api/design?id='+last);stored.add(d.id)}catch{}
    openDoc(d||fromTemplate(TEMPLATES[0]));panel();loop();aiLoop();await home(true)}catch(e){opened(true);toast(e.message,true)}
})();
