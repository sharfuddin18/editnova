// The gold thread: one flowing ribbon of gold that runs down the page as you scroll, passes through a real HATO ring
// and leads to the login. World units are page pixels, so everything lines up with the text around it.
import * as T from '../vendor/three.module.min.js';
const loader=new T.TextureLoader(),still=matchMedia('(prefers-reduced-motion:reduce)').matches,ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
const DEPTH=1500;
function studioLight(r){ // soft boxes for the metal to reflect
  const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#fffaf0');g.addColorStop(.36,'#f0d3a0');g.addColorStop(.5,'#8f5a2b');g.addColorStop(.62,'#3a1c0c');g.addColorStop(1,'#120603');x.fillStyle=g;x.fillRect(0,0,1024,512);
  for(const [a,b,w,h,q] of [[60,50,150,120,1],[330,20,60,250,.95],[560,70,220,60,1],[860,40,90,200,.9],[470,330,200,22,.8],[80,300,260,14,.6],[800,350,160,18,.7]]){x.save();x.filter='blur(12px)';x.globalAlpha=q;x.fillStyle='#fffaf0';x.fillRect(a,b,w,h);x.restore()}
  const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;const p=new T.PMREMGenerator(r),e=p.fromEquirectangular(t).texture;t.dispose();p.dispose();return e;
}
const picture=url=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=url});
async function card(url,w,h,rad){ // rounded photo with its own soft shadow
  const i=await picture(url);if(!i)return null;const m=60,k=2,c=document.createElement('canvas');c.width=(w+m*2)*k;c.height=(h+m*2)*k;const x=c.getContext('2d');x.scale(k,k);x.shadowColor='#1a0a0466';x.shadowBlur=34*k;x.shadowOffsetY=16*k;x.fillStyle='#fff';x.beginPath();x.roundRect(m,m,w,h,rad);x.fill();x.shadowColor='transparent';x.clip();x.imageSmoothingQuality='high';x.drawImage(i,m-1,m-1,w+2,h+2);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return{t,w:w+m*2,h:h+m*2};
}
export class Gold{
  constructor(host,canvas,plan,{follow}={}){Object.assign(this,{host,canvas,plan,follow});this.r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});this.r.toneMapping=T.NeutralToneMapping;this.r.toneMappingExposure=1.18;
    this.scene=new T.Scene();this.scene.environment=studioLight(this.r);const sun=new T.DirectionalLight('#fff1d6',1.6);sun.position.set(-.5,1,1.2);this.scene.add(sun);this.cam=new T.PerspectiveCamera(40,1,50,6000);this.tip=0;this.px=0;this.py=0;this.mx=0;this.my=0;this.last=0;this.dead=false;
    this.onMove=e=>{this.mx=e.clientX/innerWidth-.5;this.my=e.clientY/innerHeight-.5};addEventListener('pointermove',this.onMove,{passive:true});let w=0;this.ro=new ResizeObserver(()=>{clearTimeout(w);w=setTimeout(()=>this.build(),this.ready?180:0)});this.ro.observe(host);this.tick=this.tick.bind(this)}
  async build(){
    if(this.dead)return;const n=this.turn=(this.turn||0)+1,W=this.canvas.clientWidth,H=this.canvas.clientHeight;if(!W||!H)return;const P=this.plan(W,H),pics=await Promise.all(P.planes.map(p=>p.cut?picture(p.url).then(i=>{if(!i)return null;const t=new T.Texture(i);t.needsUpdate=true;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{t,w:p.w,h:p.h}}):card(p.url,p.w,p.h,p.rad||18)));if(n!==this.turn||this.dead)return;
    if(this.group){this.scene.remove(this.group);this.group.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})}
    this.W=W;this.H=H;const g=this.group=new T.Group();this.scene.add(g);this.r.setPixelRatio(Math.min(devicePixelRatio||1,1.6));this.r.setSize(W,H,false);this.cam.aspect=W/H;this.cam.fov=2*Math.atan(H/2/DEPTH)*180/Math.PI;this.cam.updateProjectionMatrix();
    // ribbon
    const curve=new T.CatmullRomCurve3(P.points.map(p=>new T.Vector3(p[0],-p[1],p[2]||0)),false,'centripetal');curve.arcLengthDivisions=1600;const len=this.len=curve.getLength(),N=Math.min(2600,Math.round(len/7)),M=16,F=curve.computeFrenetFrames(N,false),pos=new Float32Array((N+1)*(M+1)*3),nor=new Float32Array(pos.length),mid=new Float32Array(pos.length),at=new Float32Array((N+1)*(M+1)),idx=[],pts=this.pts=[];
    const v=new T.Vector3(),q=new T.Vector3(),R=P.radius;
    for(let i=0;i<=N;i++){const c=curve.getPointAt(i/N),d=i/N*len;pts.push(c);const fat=R*(.86+.3*Math.sin(d*.0041+1)+.2*Math.sin(d*.0113)+.1*Math.sin(d*.027)),tw=d*.0032;
      for(let j=0;j<=M;j++){const a=j/M*Math.PI*2,k=i*(M+1)+j,cx=Math.cos(a)*fat*1.25,sy=Math.sin(a)*fat*.62,ca=Math.cos(tw),sa=Math.sin(tw),u=cx*ca-sy*sa,w=cx*sa+sy*ca;v.copy(F.normals[i]).multiplyScalar(u).addScaledVector(F.binormals[i],w);const nx=Math.cos(a)/1.25,ny=Math.sin(a)/.62;q.copy(F.normals[i]).multiplyScalar(nx*ca-ny*sa).addScaledVector(F.binormals[i],nx*sa+ny*ca).normalize();pos.set([c.x+v.x,c.y+v.y,c.z+v.z],k*3);nor.set([q.x,q.y,q.z],k*3);mid.set([c.x,c.y,c.z],k*3);at[k]=d;if(i<N&&j<M)idx.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1)}}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setAttribute('mid',new T.BufferAttribute(mid,3));geo.setAttribute('at',new T.BufferAttribute(at,1));geo.setIndex(idx);
    this.u={tip:{value:0},time:{value:0}};const mat=new T.MeshPhysicalMaterial({color:'#ffd68c',metalness:1,roughness:.171,clearcoat:.6,clearcoatRoughness:.12,envMapIntensity:1.25,side:T.DoubleSide});
    mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTip:this.u.tip,uTime:this.u.time});s.vertexShader='attribute vec3 mid;attribute float at;uniform float uTip,uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`float gap=uTip-at;float live=step(0.,gap)*sqrt(clamp(gap/46.,0.,1.));float head=1.+.75*exp(-pow((gap-52.)/44.,2.));float wave=1.+.09*sin(at*.05-uTime*3.2)+.05*sin(at*.017+uTime*1.7);
      vec3 transformed=mid+(position-mid)*live*head*wave;`)};
    const rib=new T.Mesh(geo,mat);rib.frustumCulled=false;g.add(rib);
    // drops of gold thrown off the ribbon
    const D=Math.round(len/52);this.drops=new T.InstancedMesh(new T.SphereGeometry(1,14,12),new T.MeshPhysicalMaterial({color:'#ffd68c',metalness:1,roughness:.15,envMapIntensity:1.25}),D);this.drops.frustumCulled=false;this.dp=[];let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    for(let i=0;i<D;i++){const d=rnd()*len,c=curve.getPointAt(d/len),a=rnd()*6.28,l=R*(1.6+rnd()*rnd()*4.4);this.dp.push({d,c,dx:Math.cos(a)*l,dy:Math.sin(a)*l,dz:(rnd()-.5)*90,s:R*(.09+rnd()*rnd()*.36),p:rnd()*6})}g.add(this.drops);
    // pictures
    this.planes=[];P.planes.forEach((p,i)=>{const t=pics[i];if(!t)return;const m=new T.Mesh(new T.PlaneGeometry(t.w,t.h),new T.MeshBasicMaterial({map:t.t,transparent:true,depthWrite:false,toneMapped:false}));m.position.set(p.x,-p.y,p.z||0);m.renderOrder=2+i;let near=0;if(p.pop){let b=1e9;pts.forEach((c,k)=>{const e=Math.hypot(c.x-p.x,c.y+p.y);if(e<b){b=e;near=k/N*len}})}m.userData={...p,near};g.add(m);this.planes.push(m)});
    // how far the gold may run for each depth of the page
    let top=-1e9;this.reach=pts.map(c=>top=Math.max(top,-c.y));if(!this.ready){this.ready=true;this.host.classList.add('gold');requestAnimationFrame(this.tick)}this.tick0=true;
  }
  tick(now){
    if(this.dead)return;requestAnimationFrame(this.tick);if(this.host.hidden||document.hidden||!this.host.isConnected){this.last=0;return}
    const dt=Math.min(.05,this.last?(now-this.last)/1e3:.016);this.last=now;const s=this.follow?this.follow():0;if(this.follow)this.host.classList.toggle('past',s>this.H*.35);const end=this.follow?Math.max(0,1-(this.host.scrollHeight-this.host.clientHeight-s)/(this.H*.35)):0,line=s+this.H*(this.follow?.8+end:9),N=this.reach.length;let lo=0,hi=N-1;while(lo<hi){const m=(lo+hi+1)>>1;if(this.reach[m]<=line)lo=m;else hi=m-1}
    const goal=lo/(N-1)*this.len+(lo===N-1?200:0),far=goal-this.tip;if(still)this.tip=goal;else this.tip+=Math.sign(far)*Math.min(Math.abs(far),Math.max(620,Math.abs(far)*2.6)*dt*(this.follow?1.5:1));
    this.px+=(this.mx-this.px)*dt*3;this.py+=(this.my-this.py)*dt*3;this.u.tip.value=this.tip;this.u.time.value=still?0:now/1e3;
    this.cam.position.set(this.W/2+this.px*70,-s-this.H/2-this.py*40,DEPTH);this.cam.lookAt(this.W/2+this.px*14,-s-this.H/2-this.py*8,0);
    const o=new T.Object3D();this.dp.forEach((d,i)=>{const e=ss(0,260,this.tip-d.d),b=still?0:Math.sin(now/900+d.p)*4;o.position.set(d.c.x+d.dx*e,d.c.y+d.dy*e+b,d.c.z+d.dz*e);o.scale.setScalar(Math.max(.001,d.s*e));o.updateMatrix();this.drops.setMatrixAt(i,o.matrix)});this.drops.instanceMatrix.needsUpdate=true;
    for(const m of this.planes){const p=m.userData;if(p.pop){if(p.wait!=null&&s+this.H*.86>p.y-p.h*.2){p.age=(p.age||0)+dt}const e=p.wait!=null?(still?1:ss(p.wait,p.wait+.8,p.age||0)):ss(-40,300,this.tip-p.near),k=e<1?e*(1+.12*Math.sin(e*Math.PI)):1;m.material.opacity=Math.min(1,e*1.6);m.scale.setScalar(.35+.65*k);m.rotation.z=(p.rot||0)+(1-e)*(p.spin||.5);m.position.y=-p.y-(1-e)*70}else{m.rotation.z=(p.rot||0)+(still?0:Math.sin(now/1900)*.006)}}
    this.r.render(this.scene,this.cam);
  }
  end(){this.dead=true;this.ro.disconnect();removeEventListener('pointermove',this.onMove);this.r.dispose()}
}
// ---------- the welcome story ----------
export function story(G){
  const cv=G.querySelector('canvas'),part=k=>{const e=G.querySelector('.'+k);return{y:e.offsetTop,h:e.offsetHeight}};
  return new Gold(G,cv,(W,H)=>{
    const s=part('s-shoot'),f=part('s-finish'),l=part('s-login'),slot=G.querySelector('.slot'),box=slot.getBoundingClientRect(),gx=box.left+box.width/2,gy=box.top+G.scrollTop+box.height/2,small=W<820;
    const rh=small?H*.36:Math.min(H*.66,W*.42),rw=rh*.7825,rx=small?W*.56:W*.72,ry=small?H*.72:H*.53,hx=rx+(.44-.5)*rw,hy=ry+(.67-.5)*rh; // hx,hy: the open middle of the ring
    const pw=small?W*.42:250,px=small?W*.7:W*.66,py=s.y+(small?H*.3:H*.36),cw=small?W*.25:Math.min(210,W/7.6),row=s.y+s.h-(small?H*.42:H*.36),six=[0,1,2,3,4,5].map(i=>small?{x:W*(.2+.3*(i%3)),y:row+(i>2?cw*1.42:-cw*.1),r:(i%3-1)*.05}:{x:W/2+(i-2.5)*cw*1.12,y:row+Math.pow(i-2.5,2)*7,r:(i-2.5)*.035});
    const ty=f.y+(small?H*.72:H*.74),th=small?H*.42:Math.min(560,H*.68),trio=[['post',-.96,.7,.8],['reel',.98,.8,.5625],['standee',0,1,.5]],gap=small?W*.3:th*.6,ex=small?W*.47:th*1.02,ey=th*.11,cr=Math.max(box.width,box.height)*(small?.56:.62);
    const loop=(cx,cy,a,b,z,from,turns,n)=>[...Array(n+1)].map((_,i)=>{const t=from+turns*Math.PI*2*i/n;return[cx+Math.cos(t)*a,cy+Math.sin(t)*b,Math.sin(t)*z]});
    return{radius:small?9:17,points:[
      [W*1.04,-120,-160],[W*.93,H*.12,-190],[rx+rw*.42,ry-rh*.02,-170],[hx+rw*.12,hy-rh*.02,-60],[hx-rw*.06,hy+rh*.03,45],[rx-rw*.55,ry+rh*.42,150],[rx-rw*.42,ry+rh*.68,150],[rx+rw*.25,ry+rh*.62,130],[rx+rw*.62,ry+rh*.72,60],
      [W*.9,s.y+H*.12,-40],[px+pw*.62,py-pw*.42,-150],[px-pw*.35,py-pw*.55,-170],[px-pw*.74,py,20],[px-pw*.2,py+pw*.46,170],[px+pw*.62,py+pw*.3,120],...(small?[[px+pw*.5,py+pw*.86,40],[W*.42,row-cw*1.35,-60]]:[[W*.94,py+pw*1.1,30],[W*.9,s.y+H*1.02,20],[W*.7,s.y+H*1.2,0],[W*.36,s.y+H*1.215,-30]]),
      [six[0].x-cw*.7,row-cw*.3,-120],[six[0].x-cw*.4,six[0].y+cw*.5,110],[six[1].x,six[1].y+cw*.2,-120],...(small?[]:[[six[2].x,six[2].y+cw*.5,130],[six[3].x,six[3].y+cw*.15,-130]]),[six[4].x,six[4].y+cw*.45,130],[six[5].x,six[5].y,-120],[Math.min(W*.985,six[5].x+cw*.72),six[5].y+cw*.75,40],
      [W*.8,f.y+H*.14,0],[W/2+ex*.95,ty-th*.42,-120],...loop(W/2,ty+th*.37,ex,ey,260,-.35,1.72,26),
      [W*.2,l.y-H*.02,40],[small?W*.2:W*.42,l.y+H*.02,0],...loop(gx,gy,cr,cr,30,-Math.PI*.72,-1.04,24)],
     planes:[{url:'../welcome/ring.webp',cut:1,w:rw,h:rh,x:rx,y:ry},{url:'../welcome/plain.webp',w:pw,h:pw,x:px,y:py,rot:-.04,rad:14},...six.map((c,i)=>({url:`../welcome/set${i}.webp`,w:cw,h:cw*1.25,x:c.x,y:c.y,rot:-c.r,pop:1,spin:(i%2?.7:-.7)})),...trio.map(([n,o,k,a])=>({url:`../welcome/${n}.webp`,w:th*k*a,h:th*k,x:W/2+o*gap,y:ty+th*(1-k)/2,pop:1,spin:0,rad:10,wait:n==='standee'?0:n==='post'?.18:.32}))]};
  },{follow:()=>G.scrollTop});
}
// ---------- the quiet version on the dashboard ----------
export function banner(el){
  return new Gold(el,el.querySelector('canvas'),(W,H)=>{const small=W<700,rh=small?H*.38:H*.84,rw=rh*.834,rx=small?W*.64:W-rw*1.05-24,ry=small?H*.24:H*.5,hx=rx-rw*.1,hy=ry+rh*.14;const into=[[W+60,H*.05,-90],[rx+rw*.7,H*.12,-110],[rx+rw*.28,hy-rh*.12,-80],[hx,hy,0]],out=small?[[rx-rw*.55,hy+rh*.14,60],[W*.12,hy-rh*.02,20],[-60,hy-rh*.1,0]]:W<1150?[[rx-rw*.5,hy+rh*.24,70],[rx-rw*1.1,H*.93,40],[W*.3,H*.96,0],[-60,H*.97,0]]:[[rx-rw*.6,hy+rh*.2,70],[rx-rw*1.15,hy+rh*.02,70],[rx-rw*.85,hy-rh*.34,20],[rx-rw*.62,hy+rh*.05,-30],[rx-rw*1.5,H*.88,30],[W*.42,H*.95,0],[W*.2,H*.93,0],[-60,H*.97,0]];return{radius:8,points:[...into,...out],planes:[{url:'../welcome/ring2.webp',cut:1,w:rw,h:rh,x:rx,y:ry}]}});
}
