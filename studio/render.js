// Draws a page. The screen, saved pictures and video all use this same code, so they always match.
const GOLD=[[0,'#8a6231'],[.22,'#e9cf98'],[.42,'#b98a4a'],[.6,'#f6e6bd'],[.8,'#b07f40'],[1,'#e2c388']];
const FONTS={'Garamond':1,'Bodoni MT':1,'Baskerville Old Face':0,'Georgia':1,'Palatino Linotype':1,'Constantia':1,'Centaur':0,'Californian FB':0,'Castellar':0,'Times New Roman':1,'Edwardian Script ITC':0,'Vivaldi':0,'French Script MT':0,'Monotype Corsiva':0,'Brush Script MT':0,'Gabriola':0,'Segoe Script':1,'Segoe UI':1,'Segoe UI Light':1,'Century Gothic':1,'Gill Sans MT':0,'Tw Cen MT':0,'Candara':1,'Corbel':1,'Calibri':1,'Bahnschrift':0,'Trebuchet MS':1,'Arial':1,'Arial Narrow':1,'Rockwell':1,'Impact':0};
const STORES='Indiranagar · Commercial Street, Bengaluru';
const LOOKS={Original:[0,0,0,0],Glow:[10,6,8,14],Film:[6,-16,-18,8],Rich:[-4,22,18,6],Golden:[4,8,10,34],Cool:[6,4,-10,-22],Soft:[14,-22,-8,6],Mono:[2,10,-100,0],Sepia:[2,4,-72,40],Bright:[18,8,6,0],Moody:[-14,14,-14,10],Rose:[8,-4,10,18],Matte:[10,-26,-20,4],Punch:[4,34,26,4],Sunset:[2,14,20,48],Silver:[8,18,-70,-8],Noir:[-6,34,-100,0],Pearl:[20,-14,-24,10]};
// The laptop edition asks its own small server for pictures; the web edition (lite/) finds them in the browser.
const link=u=>window.LITE?LITE.link(u):u;
const pics=new Map(),done=new Map();let onLoad=()=>{};
// Each video on a page has its own player, so two copies of a clip can show different moments.
const stills=new Map(); // the web edition puts exact frames here while it makes a video
const vids=new Map();let rendering=false; // while a video is being saved, only the saver may move the players
function vid(it){let v=vids.get(it.id);if(!v||v.dataset.src!==it.src){v?.pause();v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.dataset.src=it.src;try{v.src=link('/api/clip?id='+encodeURIComponent(it.src))}catch{}v.onloadeddata=v.onseeked=()=>onLoad();vids.set(it.id,v)}return v}
const media=it=>it.type==='photo'||it.type==='clip';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const picKey=(it,side)=>it.type==='logo'?'/logo/'+it.v:it.type==='clip'?'/api/poster?id='+encodeURIComponent(it.src):`/api/photo?id=${encodeURIComponent(it.src)}&side=${side}${it.cut?'&cut=1':''}`;
function pic(url){
  let p=pics.get(url);
  if(!p){const img=new Image();p={img,ok:false,bad:false};p.ready=new Promise(r=>{img.onload=()=>{p.ok=true;r();onLoad()};img.onerror=()=>{p.bad=true;r();onLoad()}});pics.set(url,p);try{const u=link(url);typeof u==='string'?img.src=u:u.then(v=>img.src=v,()=>img.onerror())}catch{setTimeout(()=>img.onerror())}}
  return p;
}
function tuned(url,it){ // brightness, contrast, colour strength, warmth
  const p=pic(url);if(!p.ok)return null;
  const b=it.bri||0,c=it.con||0,s=it.sat||0,w=it.warm||0,hl=it.hl||0,sh=it.sh||0,vg=it.vig||0,gr=it.grain||0;if(!(b||c||s||w||hl||sh||vg||gr))return p.img;
  const key=[url,b,c,s,w,hl,sh,vg,gr].join('|');if(done.has(key)){const v=done.get(key);done.delete(key);done.set(key,v);return v}
  const cv=mk(p.img.naturalWidth,p.img.naturalHeight),x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(p.img,0,0);
  const d=x.getImageData(0,0,cv.width,cv.height),a=d.data,k=1+s/100,lut=new Float32Array(256);
  for(let i=0;i<256;i++){let v=i;v+=sh*1.1*Math.pow(1-i/255,2)*Math.min(1,i/40+.25);v+=hl*1.1*Math.pow(i/255,2);lut[i]=128+(v*(1+b*.008)-128)*(1+c*.008)}
  const wr=1+w*.0025,wb=1-w*.0025;
  for(let i=0;i<a.length;i+=4){const r=lut[a[i]],g=lut[a[i+1]],l=lut[a[i+2]],y=.3*r+.59*g+.11*l;a[i]=(y+(r-y)*k)*wr;a[i+1]=y+(g-y)*k;a[i+2]=(y+(l-y)*k)*wb}
  if(gr){let r=7;for(let i=0;i<a.length;i+=4){r=(r*1103515245+12345)&0x7fffffff;const n=((r>>16&255)-128)*gr*.0045;a[i]+=n;a[i+1]+=n;a[i+2]+=n}}
  x.putImageData(d,0,0);
  if(vg){const g=x.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.32,cv.width/2,cv.height/2,Math.hypot(cv.width,cv.height)*.56);g.addColorStop(0,'rgba(16,7,3,0)');g.addColorStop(1,`rgba(16,7,3,${vg/110})`);x.globalCompositeOperation='source-atop';x.fillStyle=g;x.fillRect(0,0,cv.width,cv.height)}
  done.set(key,cv);if(done.size>14)done.delete(done.keys().next().value);return cv;
}
function paint(x,f,w,h){
  if(!f)return'transparent';
  const bits=f==='gold'?['grad',135]:f.split(':');
  if(bits[0]==='grad'){const a=(+bits[1]-90)*Math.PI/180,l=(Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a)))/2,g=x.createLinearGradient(w/2-Math.cos(a)*l,h/2-Math.sin(a)*l,w/2+Math.cos(a)*l,h/2+Math.sin(a)*l);
    if(f==='gold')GOLD.forEach(([o,c])=>g.addColorStop(o,c));else{g.addColorStop(0,bits[2]);g.addColorStop(1,bits[3])}return g}
  if(bits[0]==='pat')return pattern(x,bits,w,h);
  if(bits[0]==='glow'){const g=x.createRadialGradient(w/2,h*.45,0,w/2,h*.45,Math.hypot(w,h)*.58);g.addColorStop(0,bits[1]);g.addColorStop(1,bits[2]);return g}
  return f;
}
const tiles=new Map();
function pattern(x,[,kind,a,b],w,h){
  if(kind==='rays'){const g=x.createConicGradient(.07,w/2,h*.34);for(let i=0;i<40;i++){g.addColorStop(i/40,i%2?a:b);g.addColorStop((i+.999)/40,i%2?a:b)}return g}
  const s=Math.max(20,Math.min(w,h)/12),n=Math.min(360,Math.round(s*2)),key=[kind,a,b,n].join();let c=tiles.get(key);
  if(!c){c=mk(n,n);const q=c.getContext('2d'),k=n/100;q.scale(k,k);q.fillStyle=a;q.fillRect(0,0,100,100);q.fillStyle=q.strokeStyle=b;q.lineWidth=5;
    if(kind==='dots'){for(const [u,v] of [[25,25],[75,75]]){q.beginPath();q.arc(u,v,6,0,7);q.fill()}}
    else if(kind==='stripes')q.fillRect(0,0,50,100);
    else if(kind==='scallop')for(const [u,v] of [[50,100],[0,50],[100,50],[50,0]])for(const r of [50,32,14]){q.beginPath();q.arc(u,v,r,Math.PI,0);q.stroke()}
    else if(kind==='waves')for(const v of [25,75]){q.beginPath();q.moveTo(-5,v);q.bezierCurveTo(20,v-24,30,v-24,50,v);q.bezierCurveTo(70,v+24,80,v+24,105,v);q.stroke()}
    else{q.beginPath();for(const [u,v] of [[0,0],[100,0],[0,100],[100,100],[50,50]]){q.moveTo(u+38,v);q.arc(u,v,38,0,7)}q.stroke();q.beginPath();q.arc(50,0,7,0,7);q.arc(0,50,7,0,7);q.arc(100,50,7,0,7);q.arc(50,100,7,0,7);q.fill()}
    tiles.set(key,c)}
  const p=x.createPattern(c,'repeat');p.setTransform(new DOMMatrix().scale(s/n));return p;
}
function outline(x,kind,w,h,rad=0){
  x.beginPath();
  if(kind==='circle'||kind==='ring')x.ellipse(w/2,h/2,w/2,h/2,0,0,7);
  else if(kind==='arch'){const r=Math.min(w/2,h);x.moveTo(0,h);x.lineTo(0,r);x.ellipse(w/2,r,w/2,r,0,Math.PI,0);x.lineTo(w,h);x.closePath()}
  else if(kind==='triangle'){x.moveTo(w/2,0);x.lineTo(w,h);x.lineTo(0,h);x.closePath()}
  else if(kind==='diamond'){x.moveTo(w/2,0);x.lineTo(w,h/2);x.lineTo(w/2,h);x.lineTo(0,h/2);x.closePath()}
  else if(kind==='spark'){const c=.09;x.moveTo(w/2,0);x.quadraticCurveTo(w*(.5+c),h*(.5-c),w,h/2);x.quadraticCurveTo(w*(.5+c),h*(.5+c),w/2,h);x.quadraticCurveTo(w*(.5-c),h*(.5+c),0,h/2);x.quadraticCurveTo(w*(.5-c),h*(.5-c),w/2,0);x.closePath()}
  else if(kind==='heart'){x.moveTo(w/2,h);x.bezierCurveTo(-w*.32,h*.45,w*.12,-h*.22,w/2,h*.26);x.bezierCurveTo(w*.88,-h*.22,w*1.32,h*.45,w/2,h);x.closePath()}
  else if(kind==='star'||kind==='burst'){const n=kind==='star'?5:14,q=kind==='star'?.42:.78;for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,r=i%2?q:1;x.lineTo(w/2+Math.cos(a)*r*w/2,h/2+Math.sin(a)*r*h/2)}x.closePath()}
  else if(kind==='flower'){for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,r=.7+.3*Math.cos(a*6);x.lineTo(w/2+Math.cos(a)*r*w/2,h/2+Math.sin(a)*r*h/2)}x.closePath()}
  else if(kind==='moon'){x.moveTo(w*.72,h*.04);x.bezierCurveTo(-w*.22,-h*.06,-w*.22,h*1.06,w*.72,h*.96);x.bezierCurveTo(w*.28,h*.82,w*.28,h*.18,w*.72,h*.04);x.closePath()}
  else if(kind==='leaf'){x.moveTo(w/2,0);x.quadraticCurveTo(w*1.12,h*.45,w/2,h);x.quadraticCurveTo(-w*.12,h*.45,w/2,0);x.closePath()}
  else if(kind==='flame'){x.moveTo(w*.52,0);x.bezierCurveTo(w*.62,h*.28,w,h*.42,w*.92,h*.72);x.bezierCurveTo(w*.84,h*1.08,w*.16,h*1.08,w*.08,h*.72);x.bezierCurveTo(0,h*.46,w*.4,h*.36,w*.52,0);x.closePath()}
  else if(kind==='diya'){x.moveTo(0,h*.52);x.quadraticCurveTo(w/2,h*.7,w,h*.52);x.bezierCurveTo(w*.92,h*.86,w*.7,h,w/2,h);x.bezierCurveTo(w*.3,h,w*.08,h*.86,0,h*.52);x.closePath();x.moveTo(w*.5,0);x.bezierCurveTo(w*.56,h*.16,w*.66,h*.24,w*.62,h*.4);x.bezierCurveTo(w*.58,h*.54,w*.42,h*.54,w*.38,h*.4);x.bezierCurveTo(w*.35,h*.26,w*.46,h*.18,w*.5,0);x.closePath()}
  else if(kind==='balloon'){x.ellipse(w/2,h*.36,w/2,h*.36,0,0,7);x.moveTo(w*.5,h*.7);x.lineTo(w*.6,h*.78);x.lineTo(w*.4,h*.78);x.closePath();x.rect(w*.49,h*.77,Math.max(1,w*.02),h*.23)}
  else if(kind==='tree'){for(const [a,b,c] of [[.0,.42,.28],[.22,.68,.39],[.46,.9,.5]]){x.moveTo(w/2,h*a);x.lineTo(w*(.5+c),h*b);x.lineTo(w*(.5-c),h*b);x.closePath()}x.rect(w*.44,h*.9,w*.12,h*.1)}
  else if(kind==='gem'){const c=Math.min(w,h)*.24;x.moveTo(c,0);x.lineTo(w-c,0);x.lineTo(w,c);x.lineTo(w,h-c);x.lineTo(w-c,h);x.lineTo(c,h);x.lineTo(0,h-c);x.lineTo(0,c);x.closePath()}
  else if(kind==='hexagon'){x.moveTo(w*.25,0);x.lineTo(w*.75,0);x.lineTo(w,h/2);x.lineTo(w*.75,h);x.lineTo(w*.25,h);x.lineTo(0,h/2);x.closePath()}
  else if(kind==='pear'){x.moveTo(w/2,0);x.bezierCurveTo(w*.66,h*.22,w,h*.42,w,h*.66);x.bezierCurveTo(w,h*.88,w*.78,h,w/2,h);x.bezierCurveTo(w*.22,h,0,h*.88,0,h*.66);x.bezierCurveTo(0,h*.42,w*.34,h*.22,w/2,0);x.closePath()}
  else if(kind==='marquise'){x.moveTo(w/2,0);x.bezierCurveTo(w*1.16,h*.3,w*1.16,h*.7,w/2,h);x.bezierCurveTo(-w*.16,h*.7,-w*.16,h*.3,w/2,0);x.closePath()}
  else if(kind==='ribbon'){x.moveTo(0,0);x.lineTo(w,0);x.lineTo(w-h*.45,h/2);x.lineTo(w,h);x.lineTo(0,h);x.lineTo(h*.45,h/2);x.closePath()}
  else if(kind==='bubble'){const r=Math.min(w,h)*.2,b=h*.8;x.moveTo(r,0);x.lineTo(w-r,0);x.quadraticCurveTo(w,0,w,r);x.lineTo(w,b-r);x.quadraticCurveTo(w,b,w-r,b);x.lineTo(w*.42,b);x.lineTo(w*.2,h);x.lineTo(w*.24,b);x.lineTo(r,b);x.quadraticCurveTo(0,b,0,b-r);x.lineTo(0,r);x.quadraticCurveTo(0,0,r,0);x.closePath()}
  else if(kind==='arrow'){x.moveTo(0,h*.34);x.lineTo(w*.6,h*.34);x.lineTo(w*.6,0);x.lineTo(w,h/2);x.lineTo(w*.6,h);x.lineTo(w*.6,h*.66);x.lineTo(0,h*.66);x.closePath()}
  else if(kind==='cloud'){x.moveTo(w*.22,h*.95);x.bezierCurveTo(-w*.06,h*.95,-w*.06,h*.48,w*.18,h*.48);x.bezierCurveTo(w*.18,h*.1,w*.52,-h*.02,w*.6,h*.3);x.bezierCurveTo(w*.8,h*.16,w*.94,h*.34,w*.86,h*.52);x.bezierCurveTo(w*1.06,h*.56,w*1.04,h*.95,w*.8,h*.95);x.closePath()}
  else if(kind==='lotus'){for(const [a,l,b] of [[-1.3,.84,.15],[1.3,.84,.15],[-.9,.9,.19],[.9,.9,.19],[-.46,.93,.21],[.46,.93,.21],[0,.94,.22]]){const t=(u,v)=>[w/2+(u*Math.cos(a)+v*Math.sin(a))*w*.56,h*.94-(v*Math.cos(a)-u*Math.sin(a))*h];x.moveTo(...t(0,0));x.bezierCurveTo(...t(b*1.15,l*.28),...t(b*1.1,l*.72),...t(0,l));x.bezierCurveTo(...t(-b*1.1,l*.72),...t(-b*1.15,l*.28),...t(0,0))}x.closePath()}
  else if(kind==='paisley'){x.moveTo(w*.62,0);x.bezierCurveTo(w*.2,h*.02,0,h*.4,0,h*.64);x.bezierCurveTo(0,h*.9,w*.22,h,w*.48,h);x.bezierCurveTo(w*.84,h,w,h*.82,w,h*.62);x.bezierCurveTo(w,h*.42,w*.78,h*.34,w*.62,h*.34);x.bezierCurveTo(w*.42,h*.34,w*.38,h*.14,w*.62,0);x.closePath()}
  else if(kind==='line'){x.moveTo(0,h/2);x.lineTo(w,h/2)}
  else x.roundRect(0,0,w,h,Math.min(rad,w/2,h/2));
}
const FILTERS='filter' in CanvasRenderingContext2D.prototype&&!/plainblur/.test(location.hash); // Safari has no canvas filters, so there a blur is made by shrinking and enlarging
const probe=mk(1,1).getContext('2d');
const css=(it,k=1)=>`${it.italic?'italic ':''}${it.bold?'700 ':''}${it.size*k}px "${it.font}",Georgia,serif`;
function lines(it){
  probe.font=css(it);probe.letterSpacing=(it.ls||0)*it.size/100+'px';
  const out=[],fit=s=>probe.measureText(s).width<=it.w+1;
  for(const para of (it.upper?it.t.toUpperCase():it.t).split('\n')){
    let cur='';
    for(let word of para.split(' ')){
      if(fit(cur?cur+' '+word:word)){cur=cur?cur+' '+word:word;continue}
      if(cur)out.push(cur);cur='';
      while(word&&!fit(word)){let n=word.length;while(n>1&&!fit(word.slice(0,n)))n--;out.push(word.slice(0,n));word=word.slice(n)}
      cur=word;
    }
    out.push(cur);
  }
  return out;
}
// Fonts that arrive over the internet must be here before words are measured or drawn. True when something new arrived.
const faces=new Set();
async function needFonts(items){const L=items.filter(i=>i.type==='text'&&!faces.has(css(i,0).split(' ').slice(0,-1).join()+i.font));if(!L.length||!document.fonts)return false;await Promise.all(L.map(i=>{faces.add(css(i,0).split(' ').slice(0,-1).join()+i.font);return document.fonts.load(`${i.italic?'italic ':''}${i.bold?'700 ':''}40px "${i.font}"`,(i.t||'A')+'A').catch(()=>{})}));return!!window.LITE}
function measure(it){if(it.type==='text')it.h=Math.max(1,lines(it).length*it.size*(it.lh||1.15));return it}
const ease=v=>1-Math.pow(1-Math.min(1,Math.max(0,v)),3);
function drawItem(x,it,o){
  const {k,side,i=0,secs=4,lead=0}=o,{w,h}=it;let t=o.t;const real=t==null?null:Math.max(0,t-lead); // real: seconds since this page began
  if(real!=null&&(it.from&&real<it.from||it.to&&real>=it.to))return;if(it.from&&t!=null)t-=it.from;
let a=it.o??1,dx=0,dy=0,sc=1,drift=1,wipe=1;
  if(t!=null&&it.anim&&it.anim!=='none'){
    const e=ease((t-.15-Math.min(i,9)*.14)/.95);
    if(it.anim==='drift')drift=1+.1*Math.min(1,t/secs);else if(it.anim==='wipe')wipe=e;else a*=e;
    if(it.anim==='rise')dy=(1-e)*Math.min(140,h*.5+40);if(it.anim==='zoom')sc=.82+.18*e;if(it.anim==='slide')dx=(1-e)*-160;
    if(it.anim==='float')dy=Math.sin(t*1.5)*9;
  }
  if(a<=0)return;
  x.save();x.translate(it.x+w/2+dx,it.y+h/2+dy);if(it.r)x.rotate(it.r*Math.PI/180);if(sc!==1)x.scale(sc,sc);x.globalAlpha=a;if(it.blend)x.globalCompositeOperation=it.blend;
  x.translate(-w/2,-h/2);
  if(wipe<1){x.beginPath();x.rect(-20,-h*.5,(w+40)*wipe,h*2);x.clip()}
  const shade=()=>{if(it.shadow){x.shadowColor=`rgba(25,10,4,${it.shadow/130})`;x.shadowBlur=it.shadow*.55*k;x.shadowOffsetY=it.shadow*.28*k}},plain=()=>{x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0};
  if(media(it)&&!it.src){outline(x,it.shape||'rect',w,h,it.rad);x.fillStyle='#cdb48c';x.fill();x.fillStyle='#4a2c1c';x.font=`600 ${Math.max(12,Math.min(w,h)*.085)}px "Segoe UI"`;x.textAlign='center';x.textBaseline='middle';x.fillText('Double-click to add',w/2,h/2-Math.min(w,h)*.055,w*.86);x.fillText('a photo or video',w/2,h/2+Math.min(w,h)*.055,w*.86);if(it.bw){outline(x,it.shape||'rect',w,h,it.rad);x.lineWidth=it.bw;x.strokeStyle=paint(x,it.bc||'gold',w,h);x.stroke()}}
  else if(media(it)){
    let im,shape=it.shape||'rect';
    if(it.type==='clip'){const v=side>400&&(stills.get(it.id)||vid(it));if(v&&(v.still||v.readyState>=2))im=v;else{const p=pic(picKey(it,side));im=p.ok?p.img:null}
      if(v&&!v.still&&t==null&&!rendering&&v.paused&&!v.seeking&&Math.abs(v.currentTime-(it.in||0)-.04)>.05&&v.readyState>=1)v.currentTime=(it.in||0)+.04}
    else im=tuned(picKey(it,side),it);
    if(!im){if(pic(picKey(it,side)).bad){outline(x,shape,w,h,it.rad);x.fillStyle='#8885';x.fill();x.fillStyle='#fff';x.font='28px "Segoe UI"';x.textAlign='center';x.fillText(it.cut?'Background could not be removed':'Photo not found',w/2,h/2,w*.9)}x.restore();return}
    const iw=im.videoWidth||im.naturalWidth||im.width,ih=im.videoHeight||im.naturalHeight||im.height,s=(it.cut||it.fit==='contain'?Math.min:Math.max)(w/iw,h/ih)*(it.z||1)*drift;
    const pw=iw*s,ph=ih*s,px=(w-pw)*(it.fx??.5),py=(h-ph)*(it.fy??.5);
    if(it.cut){shade()}else{if(it.shadow){outline(x,shape,w,h,it.rad);shade();x.fillStyle='#fff';x.fill();plain()}outline(x,shape,w,h,it.rad);x.save();x.clip()}
    const fx=[];if(it.type==='clip'){if(it.bri)fx.push(`brightness(${1+it.bri*.008})`);if(it.con)fx.push(`contrast(${1+it.con*.008})`);if(it.sat)fx.push(`saturate(${1+it.sat/100})`);if(it.warm>0)fx.push(`sepia(${it.warm*.006})`)}if(it.blur)fx.push(`blur(${it.blur*k}px)`);if(fx.length){if(FILTERS)x.filter=fx.join(' ');else if(it.blur){const q=Math.min(1,1.8/Math.max(1,it.blur*k*iw/(pw*k))),t=mk(Math.max(8,iw*q),Math.max(8,ih*q)),y=t.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(im,0,0,t.width,t.height);const u=mk(t.width*3,t.height*3),z=u.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(t,0,0,u.width,u.height);im=u}}
    if(it.flip){x.translate(w,0);x.scale(-1,1);x.drawImage(im,w-px-pw,py,pw,ph)}else x.drawImage(im,px,py,pw,ph);
    if(!it.cut)x.restore();plain();
    if(it.bw){outline(x,shape,w,h,it.rad);x.lineWidth=it.bw;x.strokeStyle=paint(x,it.bc||'gold',w,h);x.stroke()}
  }else if(it.type==='logo'){
    const p=pic(picKey(it));if(p.ok)x.drawImage(p.img,0,0,w,h);
  }else if(it.type==='text'){
    const L=lines(it),lh=it.size*(it.lh||1.15);
    if(it.bg){x.fillStyle=paint(x,it.bg,w,h);x.beginPath();x.roundRect(-it.size*.5,-it.size*.25,w+it.size,h+it.size*.5,it.size*.3);x.fill()}
    x.font=css(it);x.letterSpacing=(it.ls||0)*it.size/100+'px';x.textBaseline='middle';x.textAlign=it.align||'center';x.fillStyle=paint(x,it.fill,w,h);shade();
    const cx=x.textAlign==='left'?0:x.textAlign==='right'?w:w/2;
    if(it.glow){x.shadowColor=/^#/.test(it.fill)?it.fill:'#ffd98a';x.shadowBlur=it.glow*it.size*.012*k;x.shadowOffsetY=0}
    if(it.curve)L.forEach((l,n)=>{ // words along an arc
      const W=x.measureText(l).width,th=it.curve/100*Math.PI*.95,R=W/th;x.save();x.textAlign='center';let s=-W/2;
      for(const ch of l){const cw=x.measureText(ch).width,q=(s+cw/2)/R;x.save();x.translate(w/2+R*Math.sin(q),(n+.5)*lh+R*(1-Math.cos(q)));x.rotate(q);if(it.bw){x.lineWidth=it.bw;x.strokeStyle=it.bc||'#fff';x.lineJoin='round';x.strokeText(ch,0,0)}x.fillText(ch,0,0);x.restore();s+=cw}x.restore()});
    else L.forEach((l,n)=>{if(it.bw){x.lineWidth=it.bw;x.strokeStyle=it.bc||'#fff';x.lineJoin='round';x.strokeText(l,cx,(n+.5)*lh)}x.fillText(l,cx,(n+.5)*lh)});
  }else if(it.type==='shape'){
    outline(x,it.kind,w,h,it.rad);shade();
    if(it.fill&&!['line','ring'].includes(it.kind)){x.fillStyle=paint(x,it.fill,w,h);x.fill();if(it.bw)plain()}
    if(it.bw){x.lineWidth=it.bw;x.lineCap='round';x.strokeStyle=paint(x,it.bc||'gold',w,Math.max(h,1));if(it.dash)x.setLineDash([it.bw*2.5,it.bw*2.5]);x.stroke()}
  }else if(it.type==='draw'){
    x.lineWidth=it.bw;x.lineCap=x.lineJoin='round';x.strokeStyle=paint(x,it.bc,w,h);shade();const P=it.pts;x.beginPath();x.moveTo(P[0][0]*w,P[0][1]*h);
    if(P.length<3)x.lineTo(P.at(-1)[0]*w+.1,P.at(-1)[1]*h);else for(let n=1;n<P.length-1;n++)x.quadraticCurveTo(P[n][0]*w,P[n][1]*h,(P[n][0]+P[n+1][0])/2*w,(P[n][1]+P[n+1][1])/2*h);x.stroke();
  }
  x.restore();
}
function drawPage(x,doc,page,{k=1,side=1600,t=null,skip=null,lead=0,focus=null}={}){
  const caps=t==null?page.items.filter(i=>i.role==='caption'):[],cap=caps.find(i=>focus?.has(i.id))||caps[0]; // while editing, one caption at a time
  const W=doc.w,H=doc.h;x.save();x.setTransform(k,0,0,k,0,0);x.imageSmoothingQuality='high';x.clearRect(0,0,W,H);
  if(page.bg){x.fillStyle=paint(x,page.bg,W,H);x.fillRect(0,0,W,H)}
  page.items.forEach((it,i)=>{if(!it.hide&&it.id!==skip&&!(it.role==='caption'&&t==null&&it!==cap))drawItem(x,it,{k,side,t,i,secs:page.secs||4,lead})});
  x.restore();
}
async function readyFor(doc,side){
  const all=new Map();await needFonts(doc.pages.flatMap(p=>p.items));
  for(const p of doc.pages)for(const it of p.items)if(!it.hide&&(media(it)&&it.src||it.type==='logo'))all.set(picKey(it,side),it);
  await Promise.all([...all.keys()].map(u=>pic(u).ready));
  if([...all.keys()].some(u=>pic(u).bad)){for(const u of all.keys())if(pic(u).bad)pics.delete(u);throw Error('One of the photos could not be loaded. Remove it or choose it again, then save.')}
}
