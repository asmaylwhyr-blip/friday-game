/* إعدادات اللعبة. عدّل هنا وبس. */
window.CONFIG = {
  gameName: 'لعبة الجمعة',
  currency: 'كيوبكس',
  startBalance: 100,
  coinValue: 5,
  /* بصمة (SHA-256) رمز الأونر. الرمز نفسه لا تكتبه هنا.
     لتغييره: لوحة الأونر ← "رمز أونر جديد" ثم الصق البصمة هنا. */
  ownerCodeHash: '46782a3719dfffa621a008232506b32641113008084ddeb955b6a1ad7bd8295d'
};
;
/* أدوات: تخزين، تشفير، حسابات */
(function(){
const mem={};
const Store={
  get(k,d){try{const v=localStorage.getItem('cb_'+k);if(v!==null)return JSON.parse(v)}catch(e){} return k in mem?JSON.parse(mem[k]):d},
  set(k,v){mem[k]=JSON.stringify(v);try{localStorage.setItem('cb_'+k,mem[k]);return true}catch(e){return false}},
};
function sha256(str){
  const K=[],H=[];let n=2,c=0;const frac=x=>((x-Math.floor(x))*4294967296)>>>0;
  while(c<64){let p=true;for(let i=2;i*i<=n;i++)if(n%i===0){p=false;break}if(p){if(c<8)H[c]=frac(Math.sqrt(n));K[c]=frac(Math.cbrt(n));c++}n++}
  const b=Array.from(new TextEncoder().encode(str)),len=b.length;b.push(128);while(b.length%64!==56)b.push(0);
  const bits=len*8;for(let i=7;i>=0;i--)b.push(Math.floor(bits/Math.pow(2,8*i))&255);
  const r=(x,s)=>(x>>>s)|(x<<(32-s));
  for(let o=0;o<b.length;o+=64){const w=[];for(let i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];
    for(let i=16;i<64;i++){const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3),s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
    let [a,bb,cc,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){const t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&bb)^(a&cc)^(bb&cc)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=cc;cc=bb;bb=a;a=(t1+t2)|0}
    [a,bb,cc,d,e,f,g,h].forEach((v,i)=>H[i]=(H[i]+v)>>>0)}
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
const DEFAULT_LOOK={skin:'#f1c27d',hair:'short',hairColor:'#2b1b12',face:'smile',shirtColor:'#2f9e8f',pantsColor:'#34405c'};
const Accounts={
  user:null,
  all(){return Store.get('accounts',{})},
  key(n){return n.trim().toLowerCase()},
  signup(name,pass){
    name=name.trim();
    if(name.length<3||name.length>16)throw 'اسم المستخدم من 3 إلى 16 حرف';
    if(pass.length<4)throw 'كلمة السر 4 خانات على الأقل';
    const a=this.all(),k=this.key(name);
    if(Object.prototype.hasOwnProperty.call(a,k)||k==='__proto__')throw 'الاسم محجوز في هذا الجهاز، اختر غيره';
    const salt=Math.random().toString(36).slice(2,10);
    a[k]={name,salt,hash:sha256(salt+pass),balance:CONFIG.startBalance,owned:[],equipped:{},look:{...DEFAULT_LOOK},created:false,owner:false,best:{}};
    Store.set('accounts',a);Store.set('session',k);this.user=a[k];
  },
  login(name,pass){
    const a=this.all(),k=this.key(name),u=Object.prototype.hasOwnProperty.call(a,k)?a[k]:null;
    if(!u||u.hash!==sha256(u.salt+pass))throw 'الاسم أو كلمة السر غلط';
    this.user=u;Store.set('session',k);
  },
  resume(){const k=Store.get('session',null),a=this.all();if(k&&a[k]){this.user=a[k];return true}return false},
  save(){if(!this.user)return;const a=this.all();a[this.key(this.user.name)]=this.user;Store.set('accounts',a)},
  logout(){this.user=null;Store.set('session',null)},
  exportCode(){return btoa(unescape(encodeURIComponent(JSON.stringify(this.user))))},
  importCode(code){
    let u;try{u=JSON.parse(decodeURIComponent(escape(atob(code.trim()))))}catch(e){throw 'كود الحفظ غير صحيح'}
    if(!u||typeof u.name!=='string'||!u.hash||!u.salt||!u.look)throw 'كود الحفظ غير صحيح';
    u.lv=u.lv&&typeof u.lv==='object'?u.lv:{};u.owned=Array.isArray(u.owned)?u.owned:[];u.equipped=u.equipped||{};u.best=u.best||{};u.balance=Number(u.balance)||0;
    const a=this.all(),k=this.key(u.name);if(k==='__proto__')throw 'كود الحفظ غير صحيح';
    a[k]=u;Store.set('accounts',a);Store.set('session',k);this.user=u;
  }
};
const Items={
  custom(){return Store.get('items',[])},
  all(){const m=new Map();[...ITEMS,...this.custom()].forEach(i=>m.set(i.id,i));return [...m.values()]},
  get(id){return this.all().find(i=>i.id===id)}
};
const SALEH={skin:'#c68a5b',hair:'short',hairColor:'#15110f',face:'happy',shirtColor:'#1d1f27',pantsColor:'#c68a5b'};
const HUSAIN={skin:'#b9784c',hair:'puff',hairColor:'#14100e',face:'happy',shirtColor:'#f6f3ea',pantsColor:'#f6f3ea'};
function hero(u,eq){
  const chr=u.chr===1&&u.c1?1:u.chr===2&&u.c2?2:0;eq=eq||u.equipped;
  if(!chr)return {look:u.look,eq,scale:1};
  const out=chr===1?{...Items.get('sh_saleh'),c:u.tb||'#1d1f27',c2:u.tb&&u.tb!=='#1d1f27'?'#6d7587':'#aeb6c6',pattern:u.tp}:{...Items.get('sh_husain'),c:u.hb||'#f6f3ea'};
  return {look:chr===1?SALEH:HUSAIN,eq:{shirt:out,hat:eq.hat,glasses:eq.glasses,back:eq.back},scale:chr===2?.86:1};
}
window.drawHero=(u,pos,yaw,anim,eq)=>{const h=hero(u,eq);drawAvatar(pos,yaw,h.look,h.eq,{...anim,scale:h.scale})};
const Maps={
  builtIn:[],
  register(m){this.builtIn.push(m)},
  local(){return Store.get('maps',[])},
  all(){const loc=this.local();return [...this.builtIn,...loc.map(m=>({...m,local:true}))]},
  saveLocal(m){const l=this.local(),i=l.findIndex(x=>x.id===m.id);const c=JSON.parse(JSON.stringify(m));delete c.local;if(i<0)l.push(c);else l[i]=c;return Store.set('maps',l)},
  remove(id){Store.set('maps',this.local().filter(m=>m.id!==id))},
  validate(m){
    const n=v=>typeof v==='number'&&isFinite(v),v3=a=>Array.isArray(a)&&a.length===3&&a.every(n);
    if(!m||typeof m.name!=='string'||!v3(m.spawn)||!Array.isArray(m.boxes)||m.boxes.length>3000)return false;
    if(!m.boxes.every(b=>v3(b.p)&&v3(b.s)&&typeof b.c==='string'))return false;
    m.coins=(m.coins||[]).filter(v3);return true;
  }
};
Object.assign(window,{Store,sha256,Accounts,Items,Maps,DEFAULT_LOOK});
})();
;
/* ملابس المتجر. تقدر تضيف سطر جديد أو تصدّرها من لوحة الأونر. */
window.ITEMS = [
 {id:'sh_saleh',type:'shirt',name:'ثوب صالح',price:0,c:'#1d1f27',c2:'#aeb6c6',style:'robe',hidden:true},
 {id:'sh_husain',type:'shirt',name:'لبس حسين',price:0,c:'#f6f3ea',style:'palm',hidden:true},
 {id:'sh_star',type:'shirt',name:'تيشيرت النجمة',price:80,c:'#2f4b8a',c2:'#ffd54a',style:'star'},
 {id:'sh_bolt',type:'shirt',name:'تيشيرت البرق',price:100,c:'#222831',c2:'#ffd54a',style:'bolt'},
 {id:'ht_kufi',type:'hat',name:'طاقية',price:70,c:'#f6f3ea',c2:'#cfc7b0',style:'kufi'},
 {id:'ht_wiz',type:'hat',name:'قبعة ساحر',price:100,c:'#5b3fb5',c2:'#ffd54a',style:'wiz'},
 {id:'fc_mus',type:'glasses',name:'شنب',price:50,c:'#17120f',style:'mus'},
 {id:'fc_beard',type:'glasses',name:'لحية',price:90,c:'#17120f',style:'beard'},
 {id:'bk_shield',type:'back',name:'درع',price:90,c:'#8a93a6',c2:'#2f4b8a',style:'shield'},
 {id:'bk_jet',type:'back',name:'جيت باك',price:200,c:'#cfd6e4',c2:'#e5484d',style:'jet'},
 {id:'sh_owner',type:'shirt',name:'لبس الأونر',price:0,c:'#fbf9fc',c2:'#222127',style:'layered',ownerOnly:true},
 {id:'nk_owner',type:'neck',name:'سماعات الأونر',price:0,c:'#3a393f',c2:'#d9d9df',style:'neckphones',ownerOnly:true},
 {id:'sh_red',type:'shirt',name:'تيشيرت أحمر',price:50,c:'#e5484d',style:'plain'},
 {id:'sh_stripe',type:'shirt',name:'فنيلة مخططة',price:90,c:'#2f6fed',c2:'#ffffff',style:'stripes'},
 {id:'sh_green',type:'shirt',name:'فنيلة المنتخب',price:150,c:'#0b7a43',c2:'#ffffff',style:'jersey'},
 {id:'sh_hoodie',type:'shirt',name:'هودي أسود',price:180,c:'#22242b',c2:'#ffd23f',style:'hoodie'},
 {id:'sh_suit',type:'shirt',name:'بدلة رسمية',price:300,c:'#1f2a44',c2:'#d7263d',style:'suit'},
 {id:'sh_thobe',type:'shirt',name:'ثوب أبيض',price:200,c:'#f6f4ee',c2:'#cfcabc',style:'thobe'},
 {id:'sh_gold',type:'shirt',name:'درع ذهبي',price:900,c:'#f2b705',c2:'#8a5a00',style:'armor'},
 {id:'pa_jeans',type:'pants',name:'جينز',price:60,c:'#3b5b92',c2:'#222222'},
 {id:'pa_black',type:'pants',name:'بنطلون أسود',price:60,c:'#1b1c22',c2:'#eeeeee'},
 {id:'pa_camo',type:'pants',name:'بنطلون عسكري',price:120,c:'#5c6b3a',c2:'#33281c'},
 {id:'pa_neon',type:'pants',name:'بنطلون نيون',price:250,c:'#8b2cf5',c2:'#00f5d4'},
 {id:'ht_cap',type:'hat',name:'كاب',price:80,c:'#e5484d',style:'cap'},
 {id:'ht_shemagh',type:'hat',name:'شماغ وعقال',price:150,c:'#f4f1ec',c2:'#c62a2f',style:'shemagh'},
 {id:'ht_phones',type:'hat',name:'سماعات قيمر',price:220,c:'#22242b',c2:'#00e0ff',style:'phones'},
 {id:'ht_tophat',type:'hat',name:'قبعة طويلة',price:260,c:'#15151a',c2:'#d7263d',style:'tophat'},
 {id:'ht_crown',type:'hat',name:'تاج الملك',price:1200,c:'#ffcc29',c2:'#e5484d',style:'crown'},
 {id:'ht_halo',type:'hat',name:'حلقة مضيئة',price:700,c:'#fff3a0',style:'halo'},
 {id:'fc_glasses',type:'glasses',name:'نظارة شمسية',price:110,c:'#101014',style:'shades'},
 {id:'fc_visor',type:'glasses',name:'نظارة سايبر',price:340,c:'#00e0ff',style:'visor'},
 {id:'bk_bag',type:'back',name:'شنطة ظهر',price:100,c:'#f08c00',style:'bag'},
 {id:'bk_bisht',type:'back',name:'بشت',price:500,c:'#4a3220',c2:'#e0b33a',style:'bisht'},
 {id:'bk_cape',type:'back',name:'عباءة البطل',price:400,c:'#c1121f',style:'cape'},
 {id:'bk_sword',type:'back',name:'سيف على الظهر',price:450,c:'#cfd6e4',c2:'#7a4b1f',style:'sword'},
 {id:'bk_wings',type:'back',name:'أجنحة',price:1500,c:'#ffffff',c2:'#9fd8ff',style:'wings'}
];
;
/* محرك رسم مكعبات بسيط بـ WebGL، بدون أي مكتبات خارجية */
(function(){
const M={
  id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
  mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  tr:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],
  sc:(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
  ry(a){const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
  rx(a){const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
  rz(a){const c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
  persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return [t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]},
  look(e,t){const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const z=nm(sub(e,t)),x=nm(cr([0,1,0],z)),y=cr(z,x);return {m:[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1],x,y,z}}
};
const canvas=document.getElementById('gl');
const gl=canvas.getContext('webgl',{antialias:true,premultipliedAlpha:true});
const cache={};
function rgb(h){return cache[h]||(cache[h]=(()=>{const n=parseInt(String(h).slice(1),16)||0;return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]})())}
let loc,camState={eye:[0,5,10],x:[1,0,0],y:[0,1,0],z:[0,0,1],fov:1.05,shift:[0,0]},fog=[.6,.8,1];
if(gl){
  const vs=`attribute vec3 p,n;uniform mat4 vp,m;uniform vec3 eye;varying vec3 N,L,S;varying float D;
  void main(){vec4 w=m*vec4(p,1.);N=normalize(mat3(m)*(n/vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz))));
  L=p;S=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz));D=distance(w.xyz,eye);gl_Position=vp*w;}`;
  const fs=`precision mediump float;uniform vec3 col,fogc;uniform float alpha,glow,edge,fogk;varying vec3 N,L,S;varying float D;
  void main(){float l=.58+.42*max(dot(N,normalize(vec3(.4,.75,.55))),0.)+.08*max(-N.x,0.);
  vec3 d=(0.5-abs(L))*S;float a=d.x,b=d.y,c=d.z;float s=a+b+c-max(a,max(b,c))-min(a,min(b,c));
  float e=1.-edge*(1.-smoothstep(.015,.055,s));vec3 k=col*mix(l,1.1,glow)*e;
  float f=clamp((D-45.*fogk)/(110.*fogk),0.,1.);gl_FragColor=vec4(mix(k,fogc,f),alpha);}`;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  const v=[];
  [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]].forEach(([ax,s])=>{const u=(ax+1)%3,w=(ax+2)%3;const q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
    q.forEach(([a,b])=>{const p=[0,0,0],n=[0,0,0];p[ax]=.5*s;p[u]=.5*a;p[w]=.5*b;n[ax]=s;v.push(...p,...n)})});
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  ['p','n'].forEach((name,i)=>{const a=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)});
  loc={};['vp','m','eye','col','fogc','alpha','glow','edge','fogk'].forEach(n=>loc[n]=gl.getUniformLocation(pr,n));
  gl.enable(gl.DEPTH_TEST);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
}
function begin(sky,eye,target,opt={}){
  const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  if(!gl)return;
  fog=rgb(sky);gl.viewport(0,0,w,h);if(opt.grad){if(canvas.dataset.bg!==opt.grad){canvas.dataset.bg=opt.grad;canvas.style.background=opt.grad}gl.clearColor(0,0,0,0)}else gl.clearColor(...fog,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const L=M.look(eye,target),P=M.persp(opt.fov||1.05,w/h,.2,400);
  const sx=opt.shiftX||0,sy=opt.shiftY||0;P[8]=-sx;P[9]=-sy;
  camState={eye,x:L.x,y:L.y,z:L.z,fov:opt.fov||1.05,shift:[sx,sy]};
  camState.vp=M.mul(P,L.m);gl.uniformMatrix4fv(loc.vp,false,camState.vp);gl.uniform3fv(loc.eye,eye);gl.uniform3fv(loc.fogc,fog);gl.uniform1f(loc.fogk,opt.fogk||1);
}
function draw(m,color,o={}){
  if(!gl)return;const a=o.alpha===undefined?1:o.alpha;
  if(a<1){gl.enable(gl.BLEND);gl.depthMask(false)}
  gl.uniformMatrix4fv(loc.m,false,m);gl.uniform3fv(loc.col,rgb(color));gl.uniform1f(loc.alpha,a);gl.uniform1f(loc.glow,o.glow||0);gl.uniform1f(loc.edge,o.edge===undefined?.22:o.edge);
  gl.drawArrays(gl.TRIANGLES,0,36);
  if(a<1){gl.disable(gl.BLEND);gl.depthMask(true)}
}
const box=(p,s,c,o)=>draw([s[0],0,0,0,0,s[1],0,0,0,0,s[2],0,p[0],p[1],p[2],1],c,o);
/* شعاع من نقطة على الشاشة */
function ray(px,py){
  const r=canvas.getBoundingClientRect(),c=camState,t=Math.tan(c.fov/2);
  const nx=((px-r.left)/r.width*2-1-c.shift[0])*t*r.width/r.height,ny=(1-(py-r.top)/r.height*2-c.shift[1])*t;
  const d=[0,1,2].map(i=>c.x[i]*nx+c.y[i]*ny-c.z[i]),l=Math.hypot(...d);return {o:c.eye,d:d.map(v=>v/l)};
}
function hit(o,d,p,s){
  let t0=-1e9,t1=1e9,ax=0;
  for(let i=0;i<3;i++){const lo=p[i]-s[i]/2,hi=p[i]+s[i]/2;
    if(Math.abs(d[i])<1e-8){if(o[i]<lo||o[i]>hi)return null;continue}
    let a=(lo-o[i])/d[i],b=(hi-o[i])/d[i];if(a>b)[a,b]=[b,a];if(a>t0){t0=a;ax=i}if(b<t1)t1=b}
  if(t0>t1||t0<0)return null;const n=[0,0,0];n[ax]=d[ax]>0?-1:1;return {t:t0,n};
}
function project(p){const m=camState.vp;if(!m)return null;const v=[0,1,3].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]);if(v[2]<=.2)return null;return [(v[0]/v[2]+1)/2*canvas.clientWidth,(1-v[1]/v[2])/2*canvas.clientHeight]}
window.Gfx={M,canvas,ok:!!gl,begin,draw,box,ray,hit,project};
})();
;
/* رسم الشخصية: كلها مكعبات */
(function(){
const {M,draw}=Gfx;
function drawAvatar(pos,yaw,look,equipped,anim={}){
  const k_=anim.scale||1;const root=M.mul(M.tr(...pos),M.mul(M.ry(yaw),M.sc(k_,k_,k_)));
  const items={};Object.entries(equipped||{}).forEach(([k,id])=>{const it=id&&(typeof id==='object'?id:Items.get(id));if(it)items[k]=it});
  const part=(base,p,s,c,o)=>draw(M.mul(base,M.mul(M.tr(...p),M.sc(...s))),c,o||{edge:.14});
  const sh=items.shirt,pa=items.pants,hat=items.hat,gl=items.glasses,bk=items.back,nk=items.neck;
  const layered=sh&&sh.style==='layered';
  const robe=sh&&sh.style==='robe',palm=sh&&sh.style==='palm';
  const skin=look.skin,shirt=sh?sh.c:look.shirtColor,pants=pa?pa.c:look.pantsColor,thobe=sh&&sh.style==='thobe';
  const t=anim.t||0,w=anim.walk||0,air=anim.air;
  const swing=air?0:Math.sin(t*10)*.8*w;
  [-1,1].forEach(s=>{
    const leg=M.mul(root,M.mul(M.tr(s*.21,.8,0),M.rx(air?s*.35:swing*s)));
    part(leg,[0,-.4,0],[.39,.8,.4],thobe?'#e8e4da':robe?skin:palm?sh.c:pants);
    part(leg,[0,-.74,.03],[.41,.13,.47],robe||palm?skin:pa?pa.c2||'#222222':'#23252d');
    const arm=M.mul(root,M.mul(M.tr(s*.59,1.5,0),M.mul(M.rz(air?s*2.4:s*.04),M.rx(air?0:-swing*s))));
    part(arm,[0,-.2,0],[.34,.5,.38],shirt);
    if(layered){part(arm,[0,-.6,0],[.32,.34,.36],sh.c2);part(arm,[0,-.8,0],[.28,.1,.3],skin)}
    else part(arm,[0,-.6,0],[.32,.32,.36],sh&&['hoodie','suit','thobe','armor'].includes(sh.style)?shirt:skin);
    if(sh&&['hoodie','suit','thobe','armor'].includes(sh.style))part(arm,[0,-.78,0],[.28,.1,.3],skin);
  });
  part(root,[0,1.2,0],[.82,.8,.42],shirt);
  if(thobe){part(root,[0,.62,0],[.84,.46,.45],shirt);part(root,[0,1.3,.215],[.05,.52,.02],sh.c2);part(root,[0,1.58,0],[.42,.07,.44],sh.c2)}
  if(robe){const c2=sh.c2||'#aeb6c6';part(root,[0,.62,0],[.86,.9,.48],shirt);
    [-.32,-.16,0,.16,.32].forEach(x=>[.25,-.25].forEach(zz=>{if(sh.pattern==='dots')[.35,.6,.85,1.1,1.35].forEach(y=>part(root,[x,y,zz*.99],[.04,.04,.02],c2,{edge:0}));else if(sh.pattern!=='')part(root,[x,.86,zz*.94],[.018,1.38,.02],c2,{edge:0})}));
    part(root,[0,1.52,.215],[.2,.17,.025],skin,{edge:0});part(root,[.22,1.32,.225],[.18,.2,.02],c2,{edge:0});part(root,[.22,1.31,.235],[.15,.17,.02],shirt,{edge:0})}
  if(palm){const g='#2e9e5b',tr='#8a5a2b';[-.2,.22].forEach((x,i)=>{const y=1.12+i*.2;part(root,[x,y,.215],[.05,.24,.02],tr,{edge:0});part(root,[x,y+.14,.22],[.24,.06,.02],g,{edge:0});[-.07,.07].forEach(d=>part(root,[x+d,y+.19,.22],[.08,.05,.02],g,{edge:0}))});part(root,[0,.84,0],[.84,.08,.44],'#2f4b8a')}
  if(sh){const c2=sh.c2||'#ffffff';
    if(sh.style==='star'){part(root,[0,1.27,.215],[.32,.1,.02],c2);part(root,[0,1.27,.218],[.1,.34,.02],c2);part(M.mul(root,M.mul(M.tr(0,1.27,.222),M.rz(.78))),[0,0,0],[.2,.2,.02],c2)}
    if(sh.style==='bolt'){[[.06,1.4,-.5],[0,1.26,.9],[-.05,1.12,-.5]].forEach(([x,y,r])=>part(M.mul(root,M.mul(M.tr(x,y,.22),M.rz(r))),[0,0,0],[.09,.2,.02],c2))}
    if(sh.style==='stripes')[1.0,1.22,1.44].forEach(y=>part(root,[0,y,0],[.84,.08,.44],c2));
    if(sh.style==='jersey'){part(root,[0,1.27,.215],[.1,.34,.02],c2);part(root,[0,1.57,0],[.4,.07,.44],c2)}
    if(sh.style==='hoodie'){part(root,[0,1.03,.22],[.46,.2,.04],c2);[-.1,.1].forEach(x=>part(root,[x,1.43,.22],[.04,.28,.02],c2));part(root,[0,1.58,-.25],[.56,.28,.16],shirt)}
    if(sh.style==='suit'){part(root,[0,1.38,.215],[.28,.44,.02],'#ffffff');part(root,[0,1.34,.23],[.09,.38,.02],c2)}
    if(sh.style==='armor'){part(root,[0,1.3,.22],[.5,.4,.06],c2);part(root,[0,1.3,.26],[.18,.18,.04],'#ff4d6d',{glow:.8});[-1,1].forEach(s=>part(root,[s*.58,1.57,0],[.44,.18,.48],c2))}
  }
  if(layered){part(root,[0,1.67,0],[.46,.16,.44],sh.c2);[-1,1].forEach(s=>part(root,[s*.27,1.595,.2],[.07,.04,.04],'#cfccd4',{edge:0}));part(root,[0,1.54,.215],[.5,.035,.02],'#cfccd4',{edge:0})}
  const head=M.mul(root,M.tr(0,layered?2.05:1.96,0));
  part(head,[0,0,0],[.68,.66,.62],skin);
  const ink='#1a1a1f',z=.315;
  const f=look.face;
  [-1,1].forEach(s=>{
    if(f==='calm'){const x=s*.16;part(head,[x,.045,z],[.09,.035,.02],ink,{edge:0});[-1,1].forEach(k=>part(M.mul(head,M.mul(M.tr(x+k*.063,.024,z),M.rz(-k*.55))),[0,0,0],[.065,.034,.02],ink,{edge:0}));part(M.mul(head,M.mul(M.tr(x,.15,z),M.rz(-s*.1))),[0,0,0],[.17,.028,.02],ink,{edge:0})}
    else if(f==='wink'&&s>0)part(head,[s*.15,.07,z],[.13,.035,.02],ink,{edge:0});
    else if(f==='happy'){part(head,[s*.15,.1,z],[.1,.04,.02],ink,{edge:0});part(head,[s*.15-.06,.065,z],[.035,.04,.02],ink,{edge:0});part(head,[s*.15+.06,.065,z],[.035,.04,.02],ink,{edge:0})}
    else part(head,[s*.15,.07,z],[.085,.12,.02],ink,{edge:0});
    if(f==='cool')part(head,[s*.15,.18,z],[.17,.045,.02],ink,{edge:0});
  });
  if(f==='calm'){part(head,[-.02,-.16,z],[.17,.027,.02],ink,{edge:0});part(M.mul(head,M.mul(M.tr(.095,-.14,z),M.rz(.6))),[0,0,0],[.085,.027,.02],ink,{edge:0});part(M.mul(head,M.mul(M.tr(-.125,-.148,z),M.rz(-.4))),[0,0,0],[.05,.027,.02],ink,{edge:0});part(head,[0,-.045,z],[.04,.03,.02],'#c08552',{edge:0})}
  else if(f==='wow')part(head,[0,-.14,z],[.12,.13,.02],ink,{edge:0});
  else{part(head,[0,-.15,z],[.22,.045,.02],ink,{edge:0});if(f!=='cool')[-1,1].forEach(s=>part(head,[s*.13,-.115,z],[.05,.045,.02],ink,{edge:0}))}
  const hc=look.hairColor,covered=hat&&hat.style==='shemagh';
  if(look.hair==='messy'){[-1,1].forEach(s=>{part(head,[s*.37,-.02,.02],[.08,.2,.13],skin);part(head,[s*.413,-.025,.03],[.012,.1,.06],'#a8683f',{edge:0})})}
  if(look.hair==='messy'&&!covered){
    const lock=(x,y,zz,w_,h,d,r)=>part(M.mul(head,M.mul(M.tr(x,y,zz),M.rz(r))),[0,0,0],[w_,h,d],hc,{edge:.1});
    lock(0,.39,-.02,.76,.17,.7,0);lock(0,.07,-.34,.76,.56,.1,0);
    lock(-.2,.49,0,.36,.15,.58,.2);lock(.18,.5,-.02,.4,.16,.6,-.18);lock(0,.53,-.06,.34,.14,.46,.05);
    lock(-.02,.65,0,.09,.18,.12,.45);lock(-.09,.73,0,.13,.07,.1,.2);
    lock(-.27,.285,.325,.22,.19,.07,-.4);lock(-.09,.265,.34,.17,.24,.07,.5);lock(.07,.25,.335,.1,.2,.06,.75);lock(.24,.31,.325,.22,.13,.07,-.55);lock(.34,.23,.31,.1,.22,.07,-.15);
    [-1,1].forEach(s=>{lock(s*.37,.25,-.1,.09,.28,.46,0);lock(s*.37,.14,.2,.09,.26,.14,s*.15);lock(s*.43,.4,-.02,.2,.11,.4,s*.55);lock(s*.46,.23,-.14,.18,.09,.28,-s*.4);lock(s*.36,-.17,-.24,.12,.24,.2,s*.35);lock(s*.45,-.2,-.25,.14,.07,.14,-s*.3);lock(s*.43,.07,-.26,.14,.09,.22,s*.2)});
  }
  else if(look.hair!=='none'&&!covered){
    part(head,[0,.37,0],[.74,.14,.68],hc);part(head,[0,.13,-.33],[.74,.44,.08],hc);
    [-1,1].forEach(s=>part(head,[s*.36,.18,-.08],[.06,.32,.46],hc));
    if(look.hair==='long'){part(head,[0,-.3,-.32],[.76,.5,.12],hc);[-1,1].forEach(s=>part(head,[s*.37,-.2,-.14],[.09,.5,.3],hc))}
    if(look.hair==='spiky')[[-.22,.1],[0,.2],[.22,.1],[-.12,-.18],[.14,-.15]].forEach(([x,zz],i)=>part(head,[x,.5+(i%2)*.04,zz],[.16,.2,.16],hc));
    if(look.hair==='puff')part(head,[0,.52,-.03],[.84,.34,.76],hc);
  }
  if(hat){const c=hat.c,c2=hat.c2||'#222222',s_=hat.style;
    const top=look.hair==='puff'?.28:0;
    if(s_==='cap'){part(head,[0,.43+top,0],[.76,.2,.7],c);part(head,[0,.36+top,.45],[.62,.06,.3],c)}
    if(s_==='tophat'){part(head,[0,.46+top,0],[.94,.07,.9],c);part(head,[0,.77+top,0],[.56,.56,.54],c);part(head,[0,.55+top,0],[.58,.11,.56],c2)}
    if(s_==='crown'){part(head,[0,.49+top,0],[.7,.14,.64],c);[[-.28,.26],[0,.26],[.28,.26],[-.28,-.26],[0,-.26],[.28,-.26]].forEach(([x,zz])=>part(head,[x,.66+top,zz],[.13,.22,.12],c,{glow:.4}));part(head,[0,.5+top,.33],[.13,.1,.03],c2,{glow:.7})}
    if(s_==='kufi'){part(head,[0,.46+top,-.01],[.7,.19,.64],c);part(head,[0,.4+top,0],[.72,.04,.66],c2)}
    if(s_==='wiz'){[[.9,.42],[.62,.62],[.44,.84],[.27,1.05],[.13,1.25]].forEach(([w_,y],i)=>part(head,[0,y+top,0],[w_,i?.22:.07,w_],c));part(head,[0,.64+top,.32],[.14,.14,.03],c2,{glow:.9})}
    if(s_==='halo')[[0,.34,.7,.08],[0,-.34,.7,.08],[.34,0,.08,.6],[-.34,0,.08,.6]].forEach(([x,zz,a,b])=>part(head,[x,.78+top+Math.sin(t*3)*.03,zz],[a,.07,b],c,{glow:1,edge:0}));
    if(s_==='phones'){part(head,[0,.46+top,0],[.82,.08,.16],c);[-1,1].forEach(s=>{part(head,[s*.4,.24+top/2,0],[.07,.44+top,.14],c);part(head,[s*.41,0,0],[.15,.3,.28],c);part(head,[s*.49,0,0],[.03,.16,.16],c2,{glow:1})})}
    if(s_==='shemagh'){part(head,[0,.37,-.01],[.76,.18,.72],c);part(head,[0,-.16,-.36],[.8,.9,.1],c);[-1,1].forEach(s=>part(head,[s*.39,-.13,-.1],[.08,.84,.5],c));
      [-.24,0,.24].forEach(x=>{part(head,[x,.465,0],[.07,.015,.72],c2,{edge:0});part(head,[x,-.16,-.415],[.07,.88,.015],c2,{edge:0})});
      [.42,.5].forEach(y=>{part(head,[0,y,.31],[.8,.055,.1],'#111114');part(head,[0,y,-.35],[.8,.055,.1],'#111114');[-1,1].forEach(s=>part(head,[s*.39,y,-.02],[.1,.055,.7],'#111114'))})}
  }
  if(nk){const c=nk.c,c2=nk.c2||'#d9d9df';
    part(root,[0,1.6,-.29],[.66,.09,.1],c);
    [-1,1].forEach(s=>{part(root,[s*.35,1.59,-.05],[.09,.08,.5],c);
      const cup=M.mul(root,M.mul(M.tr(s*.31,1.5,.29),M.mul(M.ry(s*.38),M.rz(-s*.2))));
      part(cup,[0,0,0],[.25,.34,.15],c);part(cup,[0,0,.08],[.11,.19,.02],'#121115',{edge:0});part(cup,[s*.15,0,-.005],[.07,.31,.15],c2,{glow:.25});part(cup,[s*.195,0,-.005],[.03,.25,.12],'#222126')})}
  if(gl&&(gl.style==='mus'||gl.style==='beard')){part(head,[0,-.09,.34],[.34,.06,.05],gl.c);[-1,1].forEach(s=>part(head,[s*.19,-.12,.34],[.07,.08,.05],gl.c));
    if(gl.style==='beard'){part(head,[0,-.31,.31],[.6,.2,.1],gl.c);[-1,1].forEach(s=>part(head,[s*.31,-.15,.26],[.1,.32,.14],gl.c))}}
  else if(gl){if(gl.style==='shades'){[-1,1].forEach(s=>part(head,[s*.16,.07,.35],[.25,.17,.04],gl.c));part(head,[0,.11,.35],[.1,.035,.03],gl.c);[-1,1].forEach(s=>part(head,[s*.35,.1,.12],[.03,.04,.46],gl.c))}
    else{part(head,[0,.08,.34],[.74,.17,.06],gl.c,{glow:.9});[-1,1].forEach(s=>part(head,[s*.36,.08,.1],[.05,.1,.44],'#222833'))}}
  if(bk){const c=bk.c,c2=bk.c2||'#ffffff',s_=bk.style,flap=.12+w*.5+Math.sin(t*4)*.04;
    if(s_==='bag'){part(root,[0,1.18,-.36],[.58,.62,.3],c);part(root,[0,1.04,-.54],[.38,.24,.07],c)}
    if(s_==='jet'){[-.18,.18].forEach(x=>{part(root,[x,1.18,-.38],[.26,.7,.28],c);part(root,[x,.77,-.38],[.18,.12,.2],c2);if(air)part(root,[x,.52-Math.random()*.1,-.38],[.12,.34,.12],'#ff9d3c',{glow:1,edge:0})})}
    if(s_==='shield'){part(root,[0,1.18,-.29],[.74,.78,.1],c);part(root,[0,1.18,-.36],[.46,.5,.05],c2);part(root,[0,1.18,-.4],[.16,.16,.04],'#ffd54a',{glow:.6})}
    if(s_==='cape'){const h=M.mul(root,M.mul(M.tr(0,1.58,-.25),M.rx(flap)));part(h,[0,-.62,-.03],[.84,1.24,.06],c)}
    if(s_==='bisht'){part(root,[0,1.02,-.27],[1.0,1.18,.08],c);[-1,1].forEach(s=>{part(root,[s*.38,1.05,.24],[.2,1.1,.05],c);part(root,[s*.27,1.05,.27],[.04,1.1,.02],c2,{glow:.3})});part(root,[0,1.6,0],[1.02,.08,.54],c2)}
    if(s_==='sword'){const h=M.mul(root,M.mul(M.tr(0,1.2,-.29),M.rz(.65)));part(h,[0,-.15,0],[.15,1.1,.06],c,{glow:.3});part(h,[0,.45,0],[.42,.09,.1],c2);part(h,[0,.64,0],[.1,.3,.09],c2)}
    if(s_==='wings')[-1,1].forEach(s=>{const h=M.mul(root,M.mul(M.tr(s*.12,1.4,-.28),M.ry(s*(.35+Math.sin(t*(air?14:3))*.3))));part(h,[s*.5,.22,0],[.9,.3,.07],c);part(h,[s*.7,-.04,0],[.9,.24,.06],c2);part(h,[s*.5,-.27,0],[.58,.22,.05],c)});
  }
}
window.drawAvatar=drawAvatar;
})();
;
/* مراحل وقصص «لعبة الجمعة» */
window.FRIDAY = {"worlds":[{"n":"الجمعة 🌙 جري وقفز","g":["#1b2a4a","#7a4f8a","#f2a65a","#ffd98a"],"gr":"#3b2a52","ln":"#ffc46b","ob":"#6b5a80"},{"n":"الصحراء 🏜️ صيد التمر","g":["#ff9d3c","#ffc468","#ffe3a3","#f6c98a"],"gr":"#c98a4b","ln":"#8a5a2b","ob":"#2e7d4f"},{"n":"الفضاء 🚀 طيران","g":["#05060f","#12163a","#241a52","#2d1f66"],"gr":"#2b2f55","ln":"#7ce0ff","ob":"#8b8fa8"},{"n":"الثلج 🧠 ذاكرة","g":["#8ec5ff","#cfe8ff","#eef7ff","#ffffff"],"gr":"#dfefff","ln":"#9cc7f0","ob":"#6aa0cf"},{"n":"التوصيل 🚚 وصّل الأغراض","g":["#ffb877","#ffe2a8","#8fd18f","#5fae6a"],"gr":"#5fae6a","ln":"#d9c08a","ob":"#999"},{"n":"الغابة 🌳 جري","g":["#0d2b1f","#1f5a3a","#4c9a5b","#a8d98a"],"gr":"#2f5a34","ln":"#b5e08a","ob":"#5a3d2b"},{"n":"الشاطئ 🏖️ صيد","g":["#3aa6d9","#7fd0ee","#bfeaf7","#f7e2b0"],"gr":"#e9cf93","ln":"#c9a45c","ob":"#2e7d4f"},{"n":"المجرة 🌌 طيران","g":["#02030a","#1a0f3d","#3b1b6e","#6a2a9a"],"gr":"#2a1a4a","ln":"#ff7ce0","ob":"#9a8fc8"},{"n":"القصة 📖 رحلة النجمة","g":["#ffb877","#ffe2a8","#8fd18f","#5fae6a"],"gr":"#5fae6a","ln":"#d9c08a","ob":"#999"}],"ST0":[[{"th":0,"npc":"👴","nm":"الجد سالم","a":["صباح الخير يا بطل! اليوم جمعة، واليوم تضيء نجمة الجمعة الكبيرة سماء قريتنا ✨","لكن الليلة الماضية سقطت النجمة من السماء وتفتّتت، وانطفأ ضوء القرية 😢","أنت الوحيد اللي يقدر يرجّعها يا بطل. بس الطريق مظلم، جيب لي الفانوس القديم من تحت الشجرة."],"it":"🏮","b":["هذا فانوس جدّك الأول! الله يحفظك ويسلّمك 🤲","روح للخباز، هو أول من شاف النجمة تسقط."]},{"th":0,"npc":"👨‍🍳","nm":"الخباز","a":["أهلًا بالبطل! شفت النجمة تسقط ناحية الجبل البعيد 🏔️","بس الطريق طويل وأنت جوعان. جيب لي كيس الدقيق من الطاحونة، وأخبز لك خبز الزاد."],"it":"🌾","b":["ما شاء الله عليك! الله يعطيك العافية 🍞","خذ هالخبز زاد للطريق، وروح لريم بنت الجيران، عندها شي يخصّك."]},{"th":0,"npc":"👧","nm":"ريم","a":["أنا ريم! لقيت قطعة صغيرة من نور النجمة بالساحة ✨","بس أخاف منها، تلمع بقوة! أنا أعطيك إياها لو جبت لي دبدوبي 🧸 اللي نسيته تحت الشجرة."],"it":"🧸","b":["شكرًا شكرًا! هذي قطعة النور، خذها معك 🌟","النجمة تحتاج ثلاث قطع، والباقي بالصحراء والغابة."]},{"th":0,"npc":"👳","nm":"العم راشد","a":["قبل ما تسافر خذ دعوة خير مني: الله يحفظك ويوفقك ويرجعك سالم 🤲","الجمعة يوم الدعاء والخير يا بطل. جيب لي المصحف من المسجد، وأقرأ لك شي يطمّن قلبك."],"it":"📖","b":["بارك الله فيك. توكل على الله، والنية الطيبة تفتح كل باب 🌙","هيا، بوابة القرية مفتوحة... الرحلة الكبيرة تبدأ الحين!"]}],[{"th":1,"npc":"🐪","nm":"الجمل صالح","a":["غررر.. أنا صالح، أمشي بهالصحراء من سنين.","ضاعت مني قربة الماي، وبدونها ما أقدر أوصّلك للواحة 💧","جيب لي القربة من عند الخيمة هناك."],"it":"💧","b":["الله يسقيك! اركب ظهري وأوصّلك لواحة النخيل بسرعة 🌴"]},{"th":2,"npc":"🧓","nm":"عم خالد","a":["واحة النخيل! شفت قطعة النجمة الثانية تمر فوق الواحة ✨","لكن اللي أخذها ثعلب ماكر يحب التمر 🦊","جيب لي تمر من النخلة، وأدلّك على بيته."],"it":"🌰","b":["تمر طازج ما شاء الله! بيت الثعلب بالغابة وراء الواحة 🌳","وانتبه، هو ذكي بس قلبه طيب."]},{"th":3,"npc":"🦊","nm":"الثعلب","a":["هههه! من جاب لك الخبر؟ أنا اللي أخذت قطعة النجمة 😏","كنت أبغى لعبة، وما عندي أحد ألعب معه ... لو جبت لي كرتي اللي طاحت بين الأشجار، أرجّع لك القطعة."],"it":"⚽","b":["يا سلام! شكرًا يا صديقي. خذ القطعة 🌟","أنا مو شرير، بس كنت وحيد. وإذا احتجتني، أنا معك."]},{"th":3,"npc":"🦉","nm":"البومة الحكيمة","a":["هوووو! معك قطعتين من نور النجمة، والثالثة عند ملك القمر فوق الجبل 🌙","ولا تنسى: النور ما يرجع بالقوة، يرجع بالخير.","جيب لي قلمي من الجذع القديم، وأرسم لك خريطة الطريق."],"it":"🖋️","b":["هذي خريطتك 🗺️ اتبع النجم الصغير ونجمة القطب.","طريق الجبل شاق، لكن قلبك قوي. توكل على الله!"]}],[{"th":4,"npc":"🐐","nm":"التيس الجبلي","a":["ميييع! الطريق للقمة زلق، والثلج بدأ ينزل ❄️","جيب لي الحبل من كوخ الراعي، وأوصّلك للصخرة العالية."],"it":"🪢","b":["ممتاز! امسك ظهري، نصعد سوا ⛰️"]},{"th":4,"npc":"☃️","nm":"رجل الثلج","a":["أهلًا! أنا أحرس الممر الأخير ❄️","ما أفتح الباب إلا لمن يحمل نور الدفء. جيب لي شمعة من الكهف."],"it":"🕯️","b":["يدفّي القلب! تفضّل، الممر مفتوح ✨","ملك القمر بانتظارك فوق."]},{"th":5,"npc":"🌙","nm":"ملك القمر","a":["أهلًا بالبطل الصغير. أنا أحتفظ بالنجمة من يوم سقطت.","حاولت أرجّعها، لكنها ما رضيت... لأنها لا ترجع إلا بقلب طيب.","أنت ساعدت الجد والخباز وريم والجمل والثعلب والبومة ... وهذا هو النور الحقيقي ✨","بقي شي أخير: جيب لي وردة من سفح الجبل 🌹 تكون رمز الشكر."],"it":"🌹","b":["وردة جميلة. الحين تحقق الشرط...","خذ النجمة ⭐ وأرجعها للسماء بيدك!"]},{"th":6,"npc":"⭐","nm":"نجمة الجمعة","a":["رجعت النجمة للسماء، وأضاءت الجبل والصحراء والغابة بنورها ✨","وفي القرية ضحك الجد سالم وهو يشوف النور في السماء 👴","ووزّع الخباز الخبز على الناس 🍞، ولعبت ريم مع الثعلب ومعها دبدوبها 🧸","وكتبت البومة قصة البطل بقلمها 🖋️، وشرب الجمل صالح ماء بارد 💧","ورجع البطل لبيته، وكل جمعة بعدها... النجمة تلمع من أجله 🌟","جمعة مباركة 🌙 ... النهاية 📖"]}]],"STT0":["الجزء الأول: النجمة الساقطة 🌟","الجزء الثاني: الصحراء والغابة 🐪","الجزء الثالث: جبل القمر 🌙"],"ST":[{"t":"صباح الجمعة","s":[{"th":0,"npc":"📜","nm":"الراوي","a":["في قرية صغيرة بين النخيل والجبال، اسمها قرية الضياء، يبدأ الصباح بصوت الأذان وريحة الخبز الطازج 🌅","وكل جمعة، يرفع أهل القرية أعينهم للسماء، لأن فوقهم نجمة كبيرة اسمها «نجمة الجمعة» ✨","هذي النجمة تذكّر الناس بالخير: يعطون المحتاج، ويزورون الجار، ويبتسمون لبعض 💛","وبعد رحلتك الأولى ورجوع النجمة للسماء، عاشت القرية أيامًا هادئة وسعيدة 🌟","وأنت يا بطل، ولد القرية الشجاع... بس هالجمعة راح تواجه أخطر تحدٍّ في حياتك 🌙"],"cut":1},{"th":0,"npc":"🕌","nm":"صوت الأذان","a":["الله أكبر الله أكبر... 🕌","الناس يلبسون الثوب الأبيض ويتعطرون ويتجهزون للصلاة، والأطفال يلعبون قدام البيوت 🏡"],"cut":1},{"th":0,"npc":"👴","nm":"الجد سالم","a":["صباح الخير يا بطل! اليوم جمعة، واليوم تضيء نجمة الجمعة سماء قريتنا ✨","بس الفانوس القديم اللي نعلّقه بالساحة كل جمعة ضاع مني. جيبه لي من تحت الشجرة."],"it":"🏮","b":["هذا فانوس جدّك الأول! الله يحفظك ويسلّمك 🤲","روح للخباز، الظاهر إنه يبغى مساعدة."]}],"bs":-1},{"t":"سقوط النجمة","s":[{"th":6,"npc":"⛈️","nm":"السماء","a":["بعد العصر، تغيّر لون السماء فجأة... غيمة سودا غريبة غطّت الأفق 🌑","شق السماء برق أسود، ودوّى صوت يهز الأرض: «ما يضيء أحد غيري!» ⚡","وانكسرت نجمة الجمعة! تفتّتت إلى خمس شظايا طارت بعيد في كل اتجاه 💫","وانطفأت الفوانيس واحد واحد... وساد الظلام على القرية 🕯️"],"cut":1},{"th":6,"npc":"👨‍🍳","nm":"الخباز","a":["يا ولد! شفت اللي صار؟! النجمة انكسرت! 😨","أنا شفت شظية تسقط ناحية الكهف الأسود فوق التلة. الطريق طويل، جيب لي كيس الدقيق من الطاحونة وأخبز لك زاد."],"it":"🌾","b":["الله يعطيك العافية 🍞 خذ هالخبز زاد للطريق.","روح لريم بنت الجيران، تقول إنها شافت شي غريب."]}],"bs":-1},{"t":"الساحة المظلمة","s":[{"th":6,"npc":"👧","nm":"ريم","a":["أنا خايفة من الظلام! 😢 دبدوبي طاح مني تحت الشجرة...","جيبه لي وأعطيك سر!"],"it":"🧸","b":["شكرًا شكرًا! 🧸 السر: الضوء ما يخاف من الظلام، الظلام هو اللي يخاف من الضحكة 😊","روح للجد سالم، يبغاك."]},{"th":6,"npc":"👴","nm":"الجد سالم","a":["يا بطل، هذا مو ظلام عادي. فيه سحر قديم.","جيب لي المصحف من المسجد، نقرأ ونطمّن قلوب الناس."],"it":"📖","b":["تلاوة تطمّن القلب 🌙 الناس بدأت تهدأ.","روح للعم راشد عند المسجد، عنده حكاية لازم تسمعها."]}],"bs":-1},{"t":"حكاية الحرّاس","s":[{"th":5,"npc":"👳","nm":"العم راشد","a":["اجلس يا بطل، أحكي لك الحكاية القديمة 📖","قبل مئات السنين، حرس النجمة خمسة حرّاس طيبين: في الكهف، والصحراء، والغابة، والجبل... وخامسهم أقواهم 🛡️","لكن «سيّد العتمة» كان يحسد النور. وحين انكسرت النجمة، سحر الحرّاس وحوّل قلوبهم للغضب 🌑","وكل واحد منهم يحمل الحين شظية. وإذا اجتمعت الشظايا الخمس، يرجع النور للسماء ✨"],"cut":1},{"th":5,"npc":"👳","nm":"العم راشد","a":["قلبك صافي يا بطل، والنور يرجع بالقلب الصافي 🤲","قبل لا تسافر خذ دعوة خير مني. بس جيب لي عصاي من عند الباب."],"it":"🪵","b":["الله يحفظك ويوفقك ويرجعك سالم 🌙","روح للجدة نورة، عندها هدية لك."]}],"bs":-1},{"t":"هدية الجدة","s":[{"th":6,"npc":"👵","nm":"الجدة نورة","a":["يا ولدي، هذي خريطة قديمة تبيّن لك مواقع الحرّاس 🗺️","بس الخريطة ممزقة من طرفها... جيب لي الخيط من السوق نخيّطها."],"it":"🧵","b":["تمت الخريطة 🗺️ الكهف الأسود هو أول محطة.","وخذ هالدعوة من جدتك: الله يردّك لنا سالم 💛"]},{"th":6,"npc":"👦","nm":"الراعي سلطان","a":["شفت خفاش ضخم يطير فوق الكهف، وعيونه حمرا! 😰","اللي يروح بدون استعداد ما يرجع. جيب لي قربة الماي، أمشي معك لين باب الكهف."],"it":"💧","b":["الله يسقيك! يلا نمشي سوا 🌙","أنا أعرف شي عن الكهف... خلنا نوصل أول."]}],"bs":-1},{"t":"معركة: الخفاش الأسود","s":[{"th":7,"npc":"🌑","nm":"باب الكهف","a":["وصلت أخيرًا لباب الكهف الأسود، والظلام كثيف حتى ما تشوف يدك 🌑","من داخله سمعت أجنحة تخفق... وعيون حمرا تلمع 🦇"],"cut":1},{"th":7,"npc":"👦","nm":"الراعي سلطان","a":["هذا الكهف! الخفاش الأسود كان حارس طيب، بس العتمة غيّرته 😔","ما تقدر تواجهه بيدين فاضية. خذ مقلاعي القديم، وارمه بالحجارة لين يزول السحر.","المقلاع عند الصخرة هناك، روح خذه."],"it":"🪨","b":["ممتاز! امسك المقلاع بقوة 🪨","اسحب الدائرة للتحرّك، واضغط زر الإطلاق وهو مضغوط للرمي. الله معك يا بطل!"]}],"bs":0,"p":[{"th":7,"npc":"🦇","nm":"الخفاش","a":["...وين أنا؟ يا للهول، شو سوّيت؟ 😢","كان في عيوني سحر أسود، أنا آسف يا بطل! خذ الشظية الأولى 💫","والحارس الثاني في الصحراء، وهو أقوى مني. اصبر وتوكل على الله 🤲"],"cut":1}]},{"t":"بوابة الصحراء","s":[{"th":0,"npc":"📜","nm":"الراوي","a":["ما إن لمست الشظية الأولى، حسّيت بدفء غريب في صدرك 💫","ودّعك أهل القرية عند البوابة، ولوّحت لك ريم بدبدوبها 🧸","وأمامك الصحراء الواسعة... رمل ذهبي ما له نهاية 🏜️"],"cut":1},{"th":1,"npc":"🐪","nm":"الجمل صالح","a":["غررر.. أنا صالح، أمشي بهالصحراء من سنين.","ضاعت مني قربة الماي، وبدونها ما أقدر أوصّلك للواحة 💧","جيب لي القربة من عند الخيمة هناك."],"it":"💧","b":["الله يسقيك! اركب ظهري وأوصّلك 🐪","بس انتبه: الطريق فيه عواصف."]}],"bs":-1},{"t":"العاصفة الرملية","s":[{"th":1,"npc":"🌪️","nm":"العاصفة","a":["هبّت عاصفة رملية ضخمة! ما عاد تشوف قدّامك 🌪️","اختبأت مع الجمل صالح خلف كثيب كبير، وانتظرتوا تهدأ... وكانت أطول ساعة في حياتك 😮"],"cut":1},{"th":1,"npc":"🧔","nm":"التاجر منصور","a":["أهلًا يا مسافر! أنا منصور تاجر القوافل. العاصفة غيّرت الطريق وضيّعت بوصلتي 🧭","جيبها لي، طاحت قريب من الكثيب."],"it":"🧭","b":["بوصلتي! الله يجزاك خير 🧭","الواحة من هالجهة. واحذر: العقرب العملاق يتجول بالليل."]}],"bs":-1},{"t":"واحة النخيل","s":[{"th":2,"npc":"🧓","nm":"عم خالد","a":["واحة النخيل! شفت وهج الشظية الثانية يمر فوق الواحة ✨","لكنها طاحت عند العقرب العملاق 🦂 وسكن تحت الرمل.","جيب لي تمر من النخلة، وأحكي لك عن عرينه."],"it":"🌰","b":["تمر طازج ما شاء الله 🌴","العقرب كان حارس الرمال الطيب. العتمة هي اللي غيّرته."]},{"th":2,"npc":"👧","nm":"مريم","a":["دلوي سقط في البئر 😢 وأمي تبغى الماي.","جيب لي الحبل من عند النخلة وأسحبه."],"it":"🪢","b":["الله يخليك! 🌴","خذ هالعلبة... فيها تمر وقهوة للطريق ☕"]}],"bs":-1},{"t":"عين الصقر","s":[{"th":2,"npc":"🦅","nm":"الصقر هلال","a":["كييييك! أنا الصقر هلال، أشوف الصحراء كلها من فوق 🦅","شفت العقرب يدفن الشظية داخل عرينه، وحوله رمال متحركة"],"cut":1},{"th":2,"npc":"🦅","nm":"الصقر هلال","a":["العقرب يرمي شظايا سامة، لازم تتحرك دايم 🧪","جيب لي القفاز الجلدي من الخيمة، وأدلك على الطريق."],"it":"🧤","b":["قفازي! الله يعطيك العافية 🦅","اتبع ظلي، أنا أوصّلك لكثيب العقرب."]}],"bs":-1},{"t":"ليلة تحت النجوم","s":[{"th":5,"npc":"🔥","nm":"نار المخيم","a":["جلست مع صالح والصقر حول نار المخيم، والنجوم بعيدة عن عيونكم بسبب الغيمة السودا ⭐","حكى الجمل عن قوافل زمان: الصحراء تعلّم الصبر، والطيبة ما تضيع 🤲","ونمت وأنت تحلم بالنجمة وهي ترجع مكانها بالسماء 🌙"],"cut":1},{"th":5,"npc":"👴","nm":"الحداد يوسف","a":["أنا الحداد يوسف، أصلّح للقوافل كل شي 🔨","سمعت إنك رايح للعقرب. هالرحلة تبغى سلاح أقوى من المقلاع.","جيب لي المطرقة من الخيمة، أجهّز لك شي."],"it":"🔨","b":["المطرقة! الله يعطيك العافية 🔨","بكرة الصبح أعطيك سلاحك. انتبه، الليلة باردة."]}],"bs":-1},{"t":"معركة: العقرب العملاق","s":[{"th":1,"npc":"🦂","nm":"عرين العقرب","a":["وصلت إلى كثيب ضخم، وتحته كهف... هنا عرين العقرب العملاق 🦂","الأرض تهتز، والرمال تتطاير... وظل كبير يقترب منك"],"cut":1},{"th":1,"npc":"👴","nm":"الحداد يوسف","a":["صبّحت بالخير يا بطل! جهزت لك قوس أبوي القديم 🏹","جلد العقرب قاسي، والمقلاع ما يكفي. القوس سهامه أقوى وأسرع.","القوس معلّق عند الخيمة هناك، خذه."],"it":"🏹","b":["قوس ممتاز يا بطل! 🏹","اضغط زر الإطلاق وهو مضغوط، وتحرّك دايم عشان ما يصيبك سمّه. توكل على الله!"]}],"bs":1,"p":[{"th":1,"npc":"🦂","nm":"العقرب","a":["أحس كأن حجر ثقيل انزاح من صدري... 🥹","كنت حارس الرمال قبل ما تسحرني العتمة. خذ الشظية الثانية، وخذ دعائي معك 🤲","الغابة الثالثة تنتظرك، والثعبان الأخضر هناك أسرع مني."],"cut":1}]},{"t":"حدود الغابة","s":[{"th":3,"npc":"📜","nm":"الراوي","a":["عبرت الصحراء أخيرًا، وظهرت غابة كثيفة أشجارها تمس السماء 🌳","الهواء رطب والطيور تهمس... بس كل شي ساكت أكثر من اللازم 🤫"],"cut":1},{"th":3,"npc":"🦊","nm":"الثعلب","a":["هههه! من جاب لك الخبر؟ أنا ثعلب الغابة 😏","كنت أبغى ألعب، بس ما عندي أحد. لو جبت لي كرتي اللي طاحت بين الأشجار، أدلّك على طريق الشظية."],"it":"⚽","b":["يا سلام! شكرًا يا صديقي 🦊","أنا مو شرير، بس كنت وحيد. وإذا احتجتني، أنا معك."]}],"bs":-1},{"t":"همس الأشجار","s":[{"th":3,"npc":"🌳","nm":"الغابة","a":["سمعت همسات بين الأشجار: «ارجع... ارجع...» 👂","بس قلبك قوي، وكملت الطريق وأنت تردد دعاء السفر 🤲"],"cut":1},{"th":3,"npc":"🦉","nm":"البومة الحكيمة","a":["هوووو! الثعبان الأخضر يحمي شظية الغابة، وقلبه حزين من العتمة 🌑","جيب لي قلمي من الجذع القديم، أرسم لك خريطة الطريق."],"it":"🖋️","b":["هذي خريطتك 🗺️ اتبع اليراعات.","النور ما يرجع بالقوة، يرجع بالخير. تذكّر هالشي."]}],"bs":-1},{"t":"اليراعات","s":[{"th":5,"npc":"✨","nm":"اليراعات","a":["مع الغروب، ظهرت آلاف اليراعات تضيء الطريق بنور أخضر ناعم ✨","عرفت إن العتمة ما غطّت كل شي، فيه نور صغير يقاوم 💚"],"cut":1},{"th":3,"npc":"🐿️","nm":"السنجاب سعدون","a":["يا بطل! خبّأت جوزي بحفرة وما أذكر وينها 😭","جيب لي الجوزة الكبيرة اللي طاحت هناك."],"it":"🥜","b":["الله يخليك! 🐿️","أنا أعرف مخرج سري، من هنا نختصر الطريق."]}],"bs":-1},{"t":"جسر الوادي","s":[{"th":3,"npc":"🌉","nm":"جسر الوادي","a":["وصلت لوادي عميق وجسره الخشبي مكسور 😬","وتحته ماي يجري بسرعة... كيف تعبر؟"],"cut":1},{"th":3,"npc":"🐸","nm":"الضفدع الحكيم","a":["قرررر... أنا أحرس هالجسر من زمان 🐸","جيب لي لوح خشب قوي من الجذع هناك، ونركّبه سوا."],"it":"🪵","b":["ممتاز! تم الجسر 🌉","اعبر وانتبه... الوكر قريب."]}],"bs":-1},{"t":"عش الطيور","s":[{"th":3,"npc":"🐦","nm":"أم العصافير","a":["غصن ثقيل كسر عشّي وبيضتي طاحت 😢","جيب لي البيضة من بين العشب هناك."],"it":"🥚","b":["بيضتي سالمة! الله يجزاك خير 🐦","شفت الثعبان يلتف حول شجرة عملاقة قريب، والشظية تلمع بين جذوره."]},{"th":3,"npc":"🌲","nm":"قلب الغابة","a":["شفت لمعة بعيدة بين الأشجار... شظية النجمة تلمع وسط الظلام 💫","قلبك يدق بسرعة، والمعركة الثالثة قريبة ⚔️"],"cut":1}],"bs":-1},{"t":"معركة: الثعبان الأخضر","s":[{"th":3,"npc":"🐍","nm":"وكر الثعبان","a":["على ضفة النهر، وجدت شجرة عملاقة ملتفة بجذورها... هنا وكر الثعبان الأخضر 🐍","عيون صفراء تراقبك من بين الأوراق"],"cut":1},{"th":3,"npc":"🦊","nm":"الثعلب","a":["الثعبان كان حارس الغابة الطيب، بس السحر خلاه عنيف 😔","خذ مسدس النور، صنعه الحداد للقوافل. يطلق شعاع يبدد السحر ويسرع بالرمي 🔫","هو بين الجذور جنب الشجرة."],"it":"🔫","b":["مسدس النور! سريع الإطلاق 🔫","الثعبان يرمي سموم متفرقة، لا تقف بمكانك أبدًا!"]}],"bs":2,"p":[{"th":3,"npc":"🐍","nm":"الثعبان","a":["الحمد لله... رجع عقلي، كنت في كابوس طويل 😮","خذ الشظية الثالثة. والجبل الثلجي بعيد، والدب الثلجي أقوى حارس، اصبر وتوكل 🤲"],"cut":1}]},{"t":"أول الثلج","s":[{"th":4,"npc":"❄️","nm":"الراوي","a":["كل ما صعدت، زاد البرد... وبدأ الثلج يغطي الأرض ❄️","نفسك صار بخار، وأصابعك تجمّدت. لكن الشظايا الثلاث تدفّي صدرك 💫"],"cut":1},{"th":4,"npc":"🐐","nm":"التيس الجبلي","a":["ميييع! الطريق للقمة زلق والثلج بدأ ينزل ❄️","جيب لي الحبل من كوخ الراعي، وأوصلك للصخرة العالية."],"it":"🪢","b":["ممتاز! امسك ظهري، نصعد سوا ⛰️"]}],"bs":-1},{"t":"كوخ الراعي","s":[{"th":4,"npc":"🧔","nm":"العم سليمان","a":["أهلًا يا مسافر! أنا راعي الجبل 🏔️ بردان؟ عندي معطف دافي...","بس تركته بالكوخ الثاني، جيبه لي."],"it":"🧥","b":["الله يدفيك! خذ المعطف 🧥","أنا شفت الدب الثلجي، حزين ويزأر بالليل. العتمة عذبته."]}],"bs":-1},{"t":"الممر المتجمد","s":[{"th":4,"npc":"☃️","nm":"رجل الثلج","a":["أهلًا! أنا أحرس الممر المتجمد ❄️","ما أفتح الباب إلا لمن يحمل نور الدفء. جيب لي شمعة من الكهف."],"it":"🕯️","b":["يدفّي القلب! تفضل 🕯️","الممر مفتوح. بس الليلة العاصفة قادمة."]},{"th":4,"npc":"🌨️","nm":"العاصفة","a":["أطلقت العاصفة الثلجية صفيرها الكبير... وما عاد تشوف قدامك 🌨️","اتكأت على صخرة وقلت دعاء السفر، وكملت خطوة خطوة 🤲"],"cut":1}],"bs":-1},{"t":"الغزال الضائع","s":[{"th":4,"npc":"🦌","nm":"الغزال","a":["ضعت من قطيعي بسبب العاصفة 😢","طاحت قلادتي بالثلج، جيبها لي."],"it":"📿","b":["قلادتي! الله يجزاك خير 🦌","أعرف ممر سري يوصلك للقمة قبل الفجر."]}],"bs":-1},{"t":"نور في الظلام","s":[{"th":4,"npc":"🌌","nm":"القمة البعيدة","a":["من بعيد، شفت وهج الشظية الرابعة يلمع على القمة 💫","وسمعت زئير الدب يهز الجبل ⛰️"],"cut":1},{"th":4,"npc":"⛺","nm":"المتسلق ماجد","a":["أنا متسلق الجبال ماجد. أنا هنا من أسبوع! 😅","جيب لي الفانوس عند الخيمة، أضيء لك الطريق."],"it":"🔦","b":["فانوسي! الله يعطيك العافية 🔦","القمة وراء هالصخرة. الله معك!"]}],"bs":-1},{"t":"معركة: الدب الثلجي","s":[{"th":4,"npc":"🏔️","nm":"قمة الجبل","a":["وصلت القمة وكل شي أبيض... وزئير يهز الجبل 🏔️","الدب الثلجي العملاق يحمل شظية الجبل، والثلج يتطاير حوله ❄️"],"cut":1},{"th":4,"npc":"☃️","nm":"رجل الثلج","a":["يا بطل! الدب أقوى حارس 😨","خذ رشاش النجوم، يرمي نجمتين في كل مرة 🌟","هو مخبّأ جنب الصخرة هناك."],"it":"🌟","b":["رشاش النجوم! 🌟","الدب يرمي كور ثلج دائرية وينقض عليك! تحرّك دايم."]}],"bs":3,"p":[{"th":4,"npc":"🐻","nm":"الدب الثلجي","a":["أووف... كنت نايم نوم طويل ومظلم 🥱","شكرًا يا بطل. خذ الشظية الرابعة 💫","الشظية الأخيرة مع سيّد العتمة نفسه في قلعته. وأنا ما راح أنسى فضلك 🤲"],"cut":1}]},{"t":"الطريق إلى القلعة","s":[{"th":8,"npc":"📜","nm":"الراوي","a":["نزلت من الجبل وفي يدك أربع شظايا تضيء كالنجوم 💫","وفي الأفق ظهرت قلعة سودا بين غيوم الرعد... قلعة سيّد العتمة 🏰","وكل خطوة نحوها كانت أثقل من اللي قبلها"],"cut":1},{"th":8,"npc":"🦉","nm":"البومة الحكيمة","a":["هوووو! عرفت إنك راح تجي 🦉","سيّد العتمة كان الحارس الخامس، بس الناس نسوا حضوره لما صارت النجمة كل شي، فحسد وتحوّل للغضب 😔","جيب لي الكتاب القديم من الجذع هناك، أقرأ لك سرّه."],"it":"📚","b":["هذا هو... «العتمة تنتهي حين يتذكرها أحد بالخير» 📚","فكّر فيها يا بطل."]}],"bs":-1},{"t":"الأصدقاء يعودون","s":[{"th":8,"npc":"🤝","nm":"الأصدقاء","a":["فجأة سمعت صوت وراك: «ما راح نخليك لحالك!» 😃","كانوا هم! الجد سالم والخباز وريم والجمل صالح والثعلب... كلهم جاؤوا يشدّون أزرك 💛","قال الجد سالم: «ما نقاتل معك، لكن نضيء لك الطريق بدعواتنا» 🤲"],"cut":1},{"th":8,"npc":"👧","nm":"ريم","a":["أنا جبت لك دبدوبي يحفظك! 🧸","بس باب القلعة مقفل... جيب لي المفتاح من عند الحارس هناك."],"it":"🗝️","b":["المفتاح! الله يجزاك خير 🗝️","افتح الباب يا بطل، وتوكل على الله."]}],"bs":-1},{"t":"بوابة القلعة","s":[{"th":8,"npc":"🚪","nm":"بوابة القلعة","a":["فتحت الباب الضخم... وصدى صوتك رجع بين الجدران العالية 🏰","وسمعت همسات: «ارجع... ما فيه فايدة...» لكن قلبك أقوى من الخوف 💪"],"cut":1},{"th":5,"npc":"🌙","nm":"ملك القمر","a":["أنا ملك القمر، أتابع رحلتك من فوق 🌙","كل مرة ساعدت أحد، زاد نور الشظايا في يدك ✨","جيب لي وردة من الحديقة هناك، رمز شكر لمن ساعدوك."],"it":"🌹","b":["وردة جميلة! 🌹","الشظايا الأربع جاهزة... بقي الجزء الأخير."]}],"bs":-1},{"t":"ممرات العتمة","s":[{"th":8,"npc":"🌑","nm":"الممر","a":["دخلت ممرات القلعة المظلمة، وسمعت أصوات تتهكم عليك 😈","«ارجع! ما أحد يحتاج النور!» لكنك ردّدت: نور الجمعة يسكن القلب 💛"],"cut":1},{"th":8,"npc":"⭐","nm":"نجمة صغيرة","a":["أنا بقية نور من النجمة الكبيرة، ما انكسرت كلها ✨","ساعدني، شمعتي طفت. جيب لي شمعة جديدة من الركن."],"it":"🕯️","b":["الله يجزاك خير! عاد النور يضيء 🌟","بعطيك سلاح قبل لقاء السيّد، بس بعدين."]}],"bs":-1},{"t":"همسة قبل المعركة","s":[{"th":8,"npc":"🏮","nm":"الفانوس","a":["أخرجت الفانوس القديم، وفجأة اشتعل بنور دافي 🏮","وسمعت صوت الجد سالم من بعيد: «يا بطل، النور ما يرجع بالقوة، يرجع بالرحمة»","«كل اللي ساعدتهم اليوم هم النور الحقيقي... تذكّر هالشي ولا تنسى الدعاء» 🤲"],"cut":1},{"th":8,"npc":"👑","nm":"سيّد العتمة","a":["أخيرًا وصلت يا صغير! 😈","ظنّوا الناس إن النجمة هي كل شي... ونسوا اللي يحرس الليل مثلي!","تعال وخذ الشظية الأخيرة... إن قدرت! ⚔️"],"cut":1}],"bs":-1},{"t":"المعركة الأخيرة","s":[{"th":8,"npc":"🏰","nm":"قاعة العرش","a":["دخلت قاعة العرش الكبيرة، وكل شي أسود إلا شظية تلمع في يد السيّد 💫","ما فيه مفر الحين... هذي المعركة الأخيرة ⚔️"],"cut":1},{"th":8,"npc":"⭐","nm":"نجمة صغيرة","a":["يا بطل، هذي لحظة الحقيقة 🌟","خذ صاعقة الجمعة، سلاح مصنوع من نور الشظايا الأربع ⚡","هي هناك على الدرج، خذها بسرعة!"],"it":"⚡","b":["صاعقة الجمعة! ثلاث أشعة في كل مرة ⚡","السيّد قوي جدًا ويمر بثلاث مراحل... لا تيأس واثبت! الله معك!"]}],"bs":4,"p":[{"th":8,"npc":"👑","nm":"سيّد العتمة","a":["...آه، النور ما أحرقني 😮","أحسست بدفء ما أحسست به من آلاف السنين... كنت وحيدًا بس 😔","سامحني يا بطل، وخذ الشظية الأخيرة 💫"],"cut":1},{"th":8,"npc":"📜","nm":"الراوي","a":["رفعت الشظايا الخمس نحو السماء، وبدأت تلمع واحدة واحدة 💫","واتحدت بنور عظيم... ورجعت نجمة الجمعة تضيء ✨"],"cut":1},{"th":0,"npc":"⭐","nm":"نجمة الجمعة","a":["رجعت النجمة للسماء، وأضاءت الجبل والصحراء والغابة بنورها ✨","وفي القرية ضحك الجد سالم وهو يشوف النور 👴 ووزّع الخباز الخبز على الناس 🍞","ولعبت ريم مع الثعلب ومعها دبدوبها 🧸، وكتبت البومة قصة البطل بقلمها 🖋️","وسيّد العتمة صار حارس النجمة بالليل، يسهر على القرية مع القمر 🌙","وكل جمعة بعدها... النجمة تلمع من أجلك يا بطل 🌟","جمعة مباركة 🌙 ... النهاية 📖"],"cut":1}]}],"ST2":[{"t":"حكاية صالح 🧵:١ — سوق الأقمشة","s":[{"th":0,"npc":"📜","nm":"الراوي","a":["في سوق الأقمشة القديم، كان صالح يمشي بثوبه المقلّم الأسود يدوّر على قماش جديد 🧵","وفجأة نزلت من السقف خيوط فضية لامعة، ولفّت صالح بسرعة وسحبته للأعلى 🕸️","وما بقي منه غير صدى صوته: «يا بطل! تعال!» 💙"],"cut":1},{"th":0,"npc":"🧔","nm":"الخيّاط أبو ماجد","a":["يا ولد! شفت اللي صار؟ العنكبوت الحائك أخذ صالح وهرب 😨","شباكه ما تنقطع إلا بمقص خاص، وأنا أصنعه لك. بس جيب لي الإبرة الذهبية من الدرج 🪡"],"it":"🪡","b":["ممتاز! الله يعطيك العافية ✂️","خذ المقص. واسأل الدودة الحريرية بالوادي، هي تعرف الطريق."]}],"bs":-1},{"t":"حكاية صالح 🧵:٢ — وادي الحرير","s":[{"th":3,"npc":"🐛","nm":"الدودة الحريرية","a":["أنا أنسج الحرير هنا من زمان 🐛 والعنكبوت الحائك يسرق خيوطي كل ليلة!","أقول لك الطريق لو جبت لي ورقة توت طازجة 🍃، أنا جوعانة."],"it":"🍃","b":["لذيذة! شكرًا يا بطل 🍃","عشه فوق جبل الشباك. وانتبه: الخيوط الفضية تتحرك لو لمستها."]}],"bs":-1},{"t":"حكاية صالح 🧵:٣ — نهر الألوان","s":[{"th":2,"npc":"🧑‍🎨","nm":"الصبّاغ فارس","a":["نهر الألوان توقف من ضربة العنكبوت 🎨 والماي صار رمادي!","جيب لي سطل الصبغ الأحمر من الشاطئ 🪣 ونرجّع الألوان."],"it":"🪣","b":["شكرًا! رجعت الألوان للنهر 🌈","خذ هالخيط الملوّن، يضيء لك في الظلام."]}],"bs":-1},{"t":"حكاية صالح 🧵:٤ — جبل الشباك","s":[{"th":4,"npc":"🦋","nm":"فراشة الليل","a":["أنا أشوف في الظلام، وأعرف وين سجن العنكبوت صالح 🦋","بس جناحي تعبان. جيب لي قطرة ندى من الصخرة 💧"],"it":"💧","b":["انتعشت! تعال اتبعني ✨","العش قدامك. ضعف الحائك في جرس الخيّاط 🔔"]}],"bs":-1},{"t":"حكاية صالح 🧵:٥ — عش الحائك","s":[{"th":7,"npc":"🕸️","nm":"الراوي","a":["وصلت لعش العنكبوت، وكل شي ملفوف بخيوط فضية تلمع في العتمة 🕸️","ومن بعيد سمعت صوت صالح: «يا بطل! أنا هنا!» 💙"],"cut":1},{"th":7,"npc":"🐜","nm":"النملة الشجاعة","a":["أنا هربت من العش قبل يومين 🐜 العنكبوت يخاف من صوت الجرس.","جيب لي الجرس من الصندوق، وأفتح لك الباب السري."],"it":"🔔","b":["دق دق! رن الجرس 🔔","ادخل بهدوء، وصالح محبوس في الشبكة الكبيرة."]}],"bs":-1},{"t":"حكاية صالح 🧵:٦ — العنكبوت الحائك","s":[{"th":8,"npc":"🕷️","nm":"العنكبوت الحائك","a":["هههه! جيت لحالك تنقذ الفتى المقلّم؟ 😈","أنا أحب الأثواب الجميلة، وثوبه أحلى ثوب شفته... وما راح أرجّعه!","إذا بغيته، اهزمني! 🔥"],"cut":1}],"bs":5,"p":[{"th":8,"npc":"👦","nm":"صالح","a":["يا بطل!! شكرًا شكرًا 🥹 كنت أعرف إنك بتجي","الحائك كان وحيد، يبغى أحد يلبس خيوطه... وبعد ما انكسرت شباكه رجعت الألوان للسوق ✨","وصرت من الحين معك! اختارني من خانة الشخصيات 👳"],"cut":1},{"th":0,"npc":"📜","nm":"الراوي","a":["نهاية حكاية صالح 📖"],"cut":1}]}],"ST3":[{"t":"حكاية حسين 🏖️:١ — شاطئ الصباح","s":[{"th":2,"npc":"📜","nm":"الراوي","a":["حسين ولد مرح يحب البحر، لبس قميصه المرسوم عليه النخيل 🌴 وركض للشاطئ يلعب بالرمل 🏖️","وفجأة جاءت موجة ضخمة وسحبته معها بعيد داخل البحر 🌊","وصار صوته يضيع بين الأمواج: «يا بطل! ساعدني!» 💙"],"cut":1},{"th":2,"npc":"👨‍🦳","nm":"الصياد مبارك","a":["يا ولد! الموجة أخذت حسين! 😨 هذي موجة غريبة مو عادية.","قاربي ينفع، بس مجدافي طاح بين الصخور. جيب لي المجداف وأوصّلك للبحر العميق."],"it":"🛶","b":["الله يعطيك العافية! 🛶","اركب. أول واحد تلاقيه الدلفين دلّول، هو يعرف كل شي في البحر."]}],"bs":-1},{"t":"حكاية حسين 🏖️:٢ — الدلفين دلّول","s":[{"th":2,"npc":"🐬","nm":"الدلفين دلّول","a":["هههه أهلًا! أنا دلّول 🐬 شفت الموجة تاخذ حسين وهو يضحك أول ما طاح!","أنا جوعان وما أقدر أسبح بسرعة. جيب لي سمكة وأوصلك على ظهري."],"it":"🐟","b":["نم نم! شكرًا 🐟","اركب ظهري! بس انتبه، قدامنا منطقة القرش."]}],"bs":-1},{"t":"حكاية حسين 🏖️:٣ — القرش أبو زعنفة","s":[{"th":5,"npc":"🌊","nm":"الراوي","a":["فجأة اسودّ الماي وانتفضت الأمواج، وخرجت زعنفة كبيرة تشق السطح! 💥","قرش ضخم ينطلق نحوكم بسرعة، والدلفين يقفز ويدور بينكم 🦈"],"cut":1},{"th":5,"npc":"🦈","nm":"القرش أبو زعنفة","a":["كفّوا! ما أبغى أذيكم 😠 أنا غاضب لأن خيط صيد قاسي ملتف على زعنفتي ويألمني.","جيب لي المقص ✂️ وأقطعه، وأصير صديقك."],"it":"✂️","b":["آه ارتحت! 🦈 الحين أنا صديقك للأبد.","الأخطبوط العملاق خطف حسين لكهفه. أنا أعرف الطريق، اتبعني!"]}],"bs":-1},{"t":"حكاية حسين 🏖️:٤ — غابة المرجان","s":[{"th":3,"npc":"🐢","nm":"السلحفاة الحكيمة","a":["الأخطبوط العملاق كان طيب قبل، بس سرقوا لؤلؤته وصار يلتقط كل شي لامع 🐢","أنا أعرف نقطة ضعفه: يخاف من الضوء القوي. جيب لي الصدفة المضيئة 🐚"],"it":"🐚","b":["ما شاء الله! هذي أقوى صدفة 🐚","خذها، تضيء لك الكهف. وتوكل على الله."]}],"bs":-1},{"t":"حكاية حسين 🏖️:٥ — كهف الأخطبوط","s":[{"th":7,"npc":"🐙","nm":"الراوي","a":["دخلتم الكهف المظلم، وتحت الأضواء الباهتة لمحت أذرع ضخمة تتحرك في الظلام 🐙","ومن بعيد سمعت صوت حسين: «أنا هنا يا بطل!» 💙"],"cut":1},{"th":7,"npc":"🦀","nm":"السلطعون سلطان","a":["أنا حارس مدخل الكهف 🦀 وأقدر أفتح لك الباب.","بس مفتاحي طاح بالرمل. جيب لي المفتاح 🗝️"],"it":"🗝️","b":["كلاك! انفتح الباب 🚪","هذا هو. الأخطبوط العملاق بالداخل... الله معك!"]}],"bs":-1},{"t":"حكاية حسين 🏖️:٦ — الأخطبوط العملاق","s":[{"th":7,"npc":"🐙","nm":"الأخطبوط العملاق","a":["مين دخل كهفي؟! 😠 أخذت هالولد لأنه الوحيد اللي ابتسم لي... وما أبغى أرجّعه!","إذا بغيته، اهزمني! 🔥"],"cut":1}],"bs":6,"p":[{"th":2,"npc":"👦","nm":"حسين","a":["يا بطل!! شكرًا شكرًا 🥹 كنت أعرف إنك بتجي","الأخطبوط كان وحيد وخاف منه الناس، وبعد ما انكسر غضبه رجع طيب 🐙💎","الدلفين والقرش صاروا أصحابي، وصرت معك من الحين! اختارني من خانة الشخصيات 🏖️"],"cut":1},{"th":2,"npc":"📜","nm":"الراوي","a":["نهاية حكاية حسين 📖"],"cut":1}]}],"CHN":["قرية الضياء","رمال الصحراء","غابة الهمس","جبال الثلج","قلعة العتمة"],"BOSS":[{"n":"الخفاش الأسود","e":"🦇","hp":30,"c":"#b266ff","rt":1.15,"sv":2.6,"ty":0},{"n":"العقرب العملاق","e":"🦂","hp":60,"c":"#ff8a3d","rt":1,"sv":2.9,"ty":1},{"n":"الثعبان الأخضر","e":"🐍","hp":95,"c":"#7aff7a","rt":0.95,"sv":3.1,"ty":2},{"n":"الدب الثلجي","e":"🐻","hp":140,"c":"#9fe3ff","rt":0.95,"sv":3,"ty":3},{"n":"سيّد العتمة","e":"🐲","hp":520,"c":"#ff4d6d","rt":0.9,"sv":3.2,"ty":4},{"n":"العنكبوت الحائك","e":"🕷️","hp":230,"c":"#c58bff","rt":0.92,"sv":3,"ty":4},{"n":"الأخطبوط العملاق","e":"🐙","hp":250,"c":"#ff6fae","rt":0.9,"sv":3.1,"ty":4}],"MSG":["جمعة مباركة 🌙","ما شاء الله ✨","اسعد نفسك 😊","جمعة طيبة 💛","صلّ على النبي ﷺ"],"EM":["🌙","⭐","🕌","📖","🌴","🕋","🌹","☕","🐪","🍇"],"EMO":["🍞","🥛","🌹","📖","🍇","🕯️"],"WC":["#7a4f8a","#e0913a","#3d4aa8","#5aa3d6","#4caf6a","#2e9e5b","#e0a43a","#8a3dd6","#c9772e","#e0a43a"]};
;
/* مراحل «لعبة الجمعة» بالثلاثي الأبعاد */
(function(){
const F=window.FRIDAY,NL=57,MW=[0,1,2,3,4,0,1,2,5];
const worldOf=i=>i>=27&&i<57?9:i<27?Math.floor(i/3):-1;
const isStory=i=>i>=24;
const kindOf=i=>i<0?0:isStory(i)?5:MW[Math.floor(i/3)];
const unlocked=(i,u)=>i<=0||i===100||i===200||u.lv[i-1]>0||u.allOpen;
const next=u=>{for(let i=0;i<NL;i++)if(!(u.lv[i]>0))return i;return NL};
function label(i){return i<0?'مفتوح بلا نهاية':i>=200?'حكاية حسين '+(i-199):i>=100?'حكاية صالح '+(i-99):i>=27?'القصة الكبرى '+(i-26):'مرحلة '+(i+1)}
function quest(i){
  if(i>=200)return F.ST3[i-200];if(i>=100)return F.ST2[i-100];
  if(i<27)return {t:F.STT0[i-24],s:F.ST0[i-24],bs:-1};return F.ST[i-27];
}
function prng(seed){let s=(seed*9301+49297)%233280;return (a,b)=>{s=(s*9301+49297)%233280;return a+s/233280*(b-a)}}
const B=(p,s,c,t,m)=>{const b={p,s,c};if(t)b.t=t;if(m)b.m=m;return b};
const THEMES=F.worlds;
const grad=w=>`linear-gradient(${w.g[0]},${w.g[1]} 35%,${w.g[2]} 65%,${w.g[3]})`;
function base(i,th,extra){const w=THEMES[th];return Object.assign({id:'st_'+i,stage:i,name:label(i),desc:'',sky:w.g[2],grad:grad(w),spawn:[0,.05,0],boxes:[],coins:[],reward:0,theme:th},extra)}
function prop(m,x,z,th,R){
  const w=THEMES[th];
  if(th===1||th===6){m.boxes.push(B([x,1.3,z],[.6,2.6,.6],'#8a5a2b'),B([x,2.8,z],[2.6,.35,.7],'#2e7d4f'),B([x,2.8,z],[.7,.35,2.6],'#2e7d4f'),B([x,3.1,z],[.9,.4,.9],'#3ea862'))}
  else if(th===3){const h=R(1.4,3);m.boxes.push(B([x,h/2,z],[1.8,h,1.8],'#cfe8ff'),B([x,h+.4,z],[1,.8,1],'#ffffff'))}
  else if(th===2||th===7){m.boxes.push(B([x,R(1,5),z],[R(1,2.4),R(1,2),R(1,2)],w.ob))}
  else if(th===4){m.boxes.push(B([x,1.2,z],[2.4,2.4,2.4],F.WC[Math.floor(R(0,9))]),B([x,2.7,z],[2.8,.6,2.8],'#7a3b2e'))}
  else{m.boxes.push(B([x,1,z],[.6,2,.6],'#5a3d2b'),B([x,2.8,z],[2.2,1.8,2.2],th===0?'#4a3260':'#2e7d4f'))}
}
function arena(m,half,th,R){
  const w=THEMES[th];
  m.boxes.push(B([0,-.5,0],[half*2,1,half*2],w.gr));
  [[0,-half-.5,half*2+2,1],[0,half+.5,half*2+2,1],[-half-.5,0,1,half*2],[half+.5,0,1,half*2]].forEach(([x,z,a,b])=>m.boxes.push(B([x,1.6,z],[a,3.2,b],w.ob)));
  for(let k=0;k<14;k++){const s=k%2?1:-1;prop(m,s*(half+R(3,9)),R(-half-6,half),th,R)}
  for(let k=0;k<6;k++)prop(m,R(-half,half),-half-R(3,8),th,R);
}
function runner(i,th){
  const R=prng(i+7),m=base(i,th,{double:true,mode:'run',desc:'اجرِ ونط. تقدر تنط مرتين، ووصّل للعلم.'}),w=THEMES[th];
  const lvl=i<0?6:i<15?i%3+(i>2?2:0):(i%3)+4,n=i<0?90:9+lvl*2;
  let z=6;const plat=(len)=>{m.boxes.push(B([0,-.5,z-len/2],[6,1,len],w.gr),B([0,-.45,z-len/2],[.35,.92,len],w.ln));const mid=z-len/2;z-=len;return mid};
  plat(14);
  for(let k=0;k<n;k++){
    let r=R(0,1);if(lvl<1&&r>.32)r=r%.32;else if(lvl<2&&r>.52)r=r%.52;else if(lvl<4&&r>.7)r=r%.7;
    if(r>.7){z-=R(3,4.4)}
    const len=R(10,13),mid=plat(len);
    if(r<.32)m.boxes.push(B([R(-1,1),R(.5,.75),mid],[R(3.4,6),1.3,1.2],w.ob));
    else if(r<.52)m.boxes.push(B([0,.25,mid],[6,.5,1.3],'#ff4a4a','hazard'));
    else if(r<.7)m.boxes.push(B([0,1,mid],[1.4,.8,.9],'#2b2030','hazard',{a:'x',r:2.3,s:1.4+lvl*.12,o:k}));
    m.coins.push([R(-1.8,1.8),1.1,mid+3],[0,r<.7?3:1.1,mid]);
    if(k%4===3){const c=plat(5);m.boxes.push(B([0,-.46,c],[6,.96,3],'#1f9d6b','check'))}
    if(k%2===0){prop(m,-R(7,12),mid,th,R);prop(m,R(7,12),mid-3,th,R)}
  }
  const f=plat(10);m.boxes.push(B([0,-.44,f],[6,.96,6],'#f4f4f4','finish'));
  return m;
}
function space(i,th){
  const R=prng(i+31),m=base(i,th,{gravity:.45,double:true,mode:'run',desc:'جاذبية خفيفة. نط بين الصخور ووصّل للعلم.'}),w=THEMES[th];
  const n=9+(i%3)*3+(th===7?4:0);let z=0,y=0,x=0;
  m.boxes.push(B([0,-.5,0],[8,1,8],w.gr));let half=4;
  for(let k=0;k<n;k++){
    const s=R(3.2,4.6),gap=R(4,6.4);z-=half+gap+s/2;half=s/2;x=Math.max(-5,Math.min(5,x+R(-3.5,3.5)));y+=R(-.8,1.5);
    const check=k%4===3;
    m.boxes.push(B([x,y-.5,z],[s,1,s],check?'#1f9d6b':k%2?w.ob:w.gr,check?'check':null));
    m.coins.push([x,y+1.2,z],[x,y+3,z+s/2+gap/2]);
    if(k%3===1)m.boxes.push(B([x,y+3.2,z+s/2+gap/2],[1.3,1.3,1.3],w.ln,'hazard',{a:'x',r:5,s:.9+(i%3)*.2,o:k}));
  }
  z-=half+9;m.boxes.push(B([x,y-.5,z],[8,1,8],'#f4f4f4','finish'));
  for(let k=0;k<45;k++)m.boxes.push(B([(k%2?1:-1)*R(11,34),R(-10,22),R(z,8)],[.5,.5,.5],'#fff3b0'));
  m.floor=-22;return m;
}
function collect(i,th){
  const R=prng(i+53),k=i%3,m=base(i,th,{mode:'collect',spawn:[0,.05,6],goal:12+k*6+(th===6?4:0),desc:(th===6?'صيد السمك':'صيد التمر')+': اجمع اللي ينزل من السما وانتبه من الأخطار.'});
  m.icon=th===6?'🐟':'🌴';arena(m,12,th,R);
  for(let j=0;j<2+k;j++)m.boxes.push(B([0,.4,-7+j*4.2],[1,.8,1],th===6?'#e8503a':'#1f6b3f','hazard',{a:'x',r:10,s:.55+j*.17+k*.08,o:j*2}));
  return m;
}
const COLS=['#e5484d','#2f6fed','#ffd23f','#12a16b','#8b5cf6','#ec4899','#f08c00','#14b8a6'];
function memory(i,th){
  const R=prng(i+71),n=[4,6,8][i%3],m=base(i,th,{mode:'memory',spawn:[0,.05,8],desc:'طابق البطاقات: امشِ على بطاقتين متشابهتين.'});
  arena(m,12,th,R);
  const a=F.EM.slice(0,n).concat(F.EM.slice(0,n)).sort(()=>Math.random()-.5),cols=4,rows=a.length/cols;
  m.cards=a.map((e,j)=>{const p=[(j%cols-1.5)*3.6,.15,(Math.floor(j/cols)-(rows-1)/2)*3.6-1];m.boxes.push(B(p,[2.4,.3,2.4],'#4a4a78'));return {e,box:m.boxes.length-1}});
  return m;
}
function delivery(i,th){
  const R=prng(i+97),n=[2,3,4][i%3],m=base(i,th,{mode:'delivery',spawn:[0,.05,8],desc:'خذ الغرض ووصّله لبيته واطق الباب.'});
  m.action='طق 🚪';arena(m,13,5,R);
  const em=F.EMO.slice().sort(()=>Math.random()-.5).slice(0,n);
  m.houses=em.map((e,j)=>{const x=(j-(n-1)/2)*6.2;m.boxes.push(B([x,1.8,-11],[4.4,3.6,3],['#f2b8a0','#a8d8ea','#f7e08a','#c7b8ea'][j]),B([x,3.9,-11],[5,.6,3.6],'#7a3b2e'),B([x,1,-9.45],[1.3,2,.15],'#5b3a22'));return {e,x,z:-8.4,door:m.boxes.length-1,done:false}});
  m.items=em.slice().sort(()=>Math.random()-.5).map((e,j)=>({e,x:(j-(n-1)/2)*5+R(-1.5,1.5),z:R(-1,7)}));
  for(let j=0;j<1+i%3;j++)m.boxes.push(B([0,.4,-4.5+j*4],[1.2,.8,.7],'#8a5a2b','hazard',{a:'x',r:10,s:.6+j*.2,o:j*3}));
  return m;
}
function story(i){
  const q=quest(i),th=q.s[0].th,R=prng(i+113),m=base(i,th,{mode:'quest',spawn:[0,.05,8],desc:q.t,action:'كلّم 💬'});
  m.name=label(i)+'، '+q.t;arena(m,13,th,R);
  for(let j=0;j<7;j++)prop(m,(j%2?1:-1)*R(7,11),R(-10,9),th,R);
  m.q=q;return m;
}
function build(i){
  const k=kindOf(i),th=i<0?0:i<24?Math.floor(i/3):0;
  const m=k===5?story(i):[runner,collect,space,memory,delivery][k](i,th);
  return m;
}

/* منطق اللعب */
function init(G,h){
  const m=G.m;G.S={h,over:false};const S=G.S;
  if(m.mode==='collect'){S.got=0;S.falls=[];S.cd=0}
  if(m.mode==='memory'){S.open=[];S.found=new Set();S.tries=0;S.wait=0;S.last=-1}
  if(m.mode==='delivery'){S.carry=null;S.done=0}
  if(m.mode==='quest'){S.i=0;S.cd=0;loadStep(G)}
}
function win(G,stars){if(G.S.over)return;G.S.over=true;G.done=true;G.S.h.win(stars)}
const near=(G,x,z,r)=>Math.hypot(G.pos[0]-x,G.pos[2]-z)<r;
function loadStep(G){
  const S=G.S,s=G.m.q.s[S.i];S.state=s.cut?'talk':'meet';S.line=0;S.item=null;
  S.npc={x:s.cut?0:Math.random()*12-6,z:-7};
  if(s.cut)openTalk(G,s.a);
}
function free(G,x,z){return !G.boxes.some(b=>b.p[1]+b.s[1]/2>.1&&b.p[1]-b.s[1]/2<2&&Math.abs(x-b.p[0])<b.s[0]/2+.8&&Math.abs(z-b.p[2])<b.s[2]/2+.8)}
function openTalk(G,lines){const s=G.m.q.s[G.S.i];G.paused=true;G.S.h.talk(s.npc+' '+s.nm,lines,()=>{G.paused=false;talked(G)})}
function talked(G){
  const S=G.S,s=G.m.q.s[S.i];
  if(S.state==='talk'&&!s.cut&&S.pending==='a'){S.state='seek';let x,z;do{x=Math.random()*20-10;z=Math.random()*14-5}while(near(G,x,z,5)||!free(G,x,z));S.item={x,z};S.h.toast('دوّر على '+s.it);return}
  G.collected+=s.cut?1:5;if(!s.cut)G.S.h.coins(5);
  S.i++;
  if(S.i>=G.m.q.s.length){S.i--;if(G.m.q.bs>=0)boss(G);else win(G);return}
  loadStep(G);
}
function boss(G){
  const d=FRIDAY.BOSS[G.m.q.bs],S=G.S;G.m.mode='boss';G.m.action='أطلق 🔥';S.state='boss';S.item=null;S.npc=null;
  S.boss={d,hp:d.hp,x:0,z:-8,t:0,cd:2.5,fire:0};G.pos=[0,.05,8];G.vel=[0,0,0];G.spawn=[0,.05,8];G.lives=Math.max(G.lives,G.maxLives+2);G.shots=[];
  S.h.toast('معركة: '+d.n);S.h.rebuild();
}
function action(G){
  const S=G.S;if(!S||G.paused||S.over)return;
  if(G.m.mode==='delivery'){
    const q=G.m.houses.find(q=>!q.done&&near(G,q.x,q.z,2.4));
    if(!q)return S.h.toast('اقترب من الباب 🚪');if(!S.carry)return S.h.toast('معك شي؟ 🤔');
    if(q.e!==S.carry)return S.h.toast('مو أنا اللي طلبته ❌');
    q.done=true;S.carry=null;S.done++;G.collected+=3;S.h.coins(3);Game.beep(784,.2,'triangle',.08,400);S.h.toast(['جزاك الله خير 💛','جمعة مباركة 🌙','ما قصرت ✨','الله يعطيك العافية 😊'][S.done%4]);
    if(S.done>=G.m.houses.length)win(G);
  }
  if(G.m.mode==='quest'){
    const s=G.m.q.s[S.i];
    if(S.state==='seek')return S.h.toast('دوّر على '+s.it);
    if(S.state==='meet'||S.state==='back'){
      if(!near(G,S.npc.x,S.npc.z,3))return S.h.toast('اقترب منه 👈');
      S.pending=S.state==='meet'?'a':'b';const lines=S.state==='meet'?s.a:s.b;S.state='talk';
      if(S.pending==='a'&&!s.it){S.pending='b'}
      openTalk(G,lines);
    }
  }
}
function update(dt,G){
  const S=G.S,m=G.m;if(!S||S.over||G.paused)return;
  if(m.mode==='collect'){
    if((S.cd-=dt)<=0){S.cd=.75;const bad=Math.random()<.18;S.falls.push({x:Math.random()*20-10,z:Math.random()*20-10,y:11,bad,life:5})}
    S.falls=S.falls.filter(f=>{f.y=Math.max(.7,f.y-5*dt);if(f.y<=.7)f.life-=dt;
      if(near(G,f.x,f.z,1.1)&&Math.abs(f.y-(G.pos[1]+1))<1.4){if(f.bad)G.hurt();else{S.got++;G.collected++;S.h.coins(1);Game.beep(988,.1,'square',.04,500)}return false}
      return f.life>0});
    if(S.got>=m.goal)win(G);
  }
  if(m.mode==='memory'){
    if(S.wait>0){if((S.wait-=dt)<=0){S.open.forEach(j=>G.boxes[m.cards[j].box].c='#4a4a78');S.open=[]}}
    let on=m.cards.findIndex(c=>G.ground===G.boxes[c.box]);
    if(on>=0&&on!==S.last&&S.wait<=0&&!S.found.has(on)&&!S.open.includes(on)){
      S.open.push(on);G.boxes[m.cards[on].box].c=COLS[FRIDAY.EM.indexOf(m.cards[on].e)%8];Game.beep(520,.08,'sine',.06);
      if(S.open.length===2){S.tries++;const [a,b]=S.open;if(m.cards[a].e===m.cards[b].e){S.found.add(a);S.found.add(b);S.open=[];G.collected++;S.h.coins(2);Game.beep(784,.2,'triangle',.08,400);
        if(S.found.size===m.cards.length){const n=m.cards.length/2;win(G,S.tries<=n+2?3:S.tries<=n*2?2:1)}}else S.wait=1}
    }
    S.last=on;
  }
  if(m.mode==='delivery'&&!S.carry){const k=m.items.findIndex(t=>near(G,t.x,t.z,1.2));if(k>=0){S.carry=m.items[k].e;m.items.splice(k,1);S.h.toast('أخذت '+S.carry);Game.beep(660,.12,'triangle',.08,300)}}
  if(m.mode==='quest'&&S.state==='seek'&&S.item&&near(G,S.item.x,S.item.z,1.2)){S.item=null;S.state='back';S.h.toast('لقيتها، ارجع له');Game.beep(880,.15,'triangle',.08,300)}
  if(m.mode==='boss'){
    const b=S.boss,d=b.d;b.t+=dt;b.x=Math.sin(b.t*(.8+d.ty*.12))*8;b.z=-8+Math.sin(b.t*.6)*1.5;b.fire-=dt;
    if(Game.input.act&&b.fire<=0){b.fire=.22;const p=[G.pos[0],G.pos[1]+1.3,G.pos[2]],q=[b.x,2.2,b.z],v=q.map((x,j)=>x-p[j]),l=Math.hypot(...v)||1;G.shots.push({p,v:v.map(x=>x/l*24),mine:true,life:2,c:'#ffd54a'});Game.beep(700,.05,'square',.02,200)}
    if((b.cd-=dt)<=0){b.cd=d.rt*1.5;const a=Math.atan2(G.pos[0]-b.x,G.pos[2]-b.z),spread=d.ty%5===0?[0]:d.ty===1?[-.3,.3]:d.ty<4?[-.35,0,.35]:[-.5,-.25,0,.25,.5],sp=5+d.sv;
      spread.forEach(o=>G.shots.push({p:[b.x,1.1,b.z],v:[Math.sin(a+o)*sp,0,Math.cos(a+o)*sp],life:5,c:d.c}))}
    G.shots=G.shots.filter(s=>{s.life-=dt;for(let j=0;j<3;j++)s.p[j]+=s.v[j]*dt;
      if(s.mine){if(Math.hypot(s.p[0]-b.x,s.p[2]-b.z)<1.9&&s.p[1]<4.5){b.hp-=3;return false}}
      else if(near(G,s.p[0],s.p[2],.75)&&s.p[1]>G.pos[1]-.2&&s.p[1]<G.pos[1]+2.1){G.hurt();return false}
      return s.life>0&&Math.abs(s.p[0])<14&&Math.abs(s.p[2])<14});
    if(b.hp<=0){G.collected+=20;S.h.coins(20);win(G)}
  }
}
/* رسم الأشياء الخاصة وبطاقات الأسماء */
function draw(G,labels){
  const S=G.S,m=G.m;if(!S)return;const t=G.t;
  const cube=(x,y,z,c,s=.6)=>Gfx.draw(Gfx.M.mul(Gfx.M.tr(x,y,z),Gfx.M.mul(Gfx.M.ry(t*2),Gfx.M.sc(s,s,s))),c,{glow:.5});
  if(m.mode==='collect')S.falls.forEach(f=>{cube(f.x,f.y,f.z,f.bad?'#333344':'#ff8a1e');labels.push([[f.x,f.y+.8,f.z],f.bad?'💣':m.icon]);Gfx.box([f.x,.03,f.z],[.8,.02,.8],'#000000',{alpha:.3,glow:1,edge:0})});
  if(m.mode==='memory')m.cards.forEach((c,j)=>{if(S.found.has(j)||S.open.includes(j))labels.push([[c.p?c.p[0]:G.boxes[c.box].p[0],1.2,G.boxes[c.box].p[2]],c.e])});
  if(m.mode==='delivery'){m.houses.forEach(q=>{labels.push([[q.x,5,-10],q.done?'✅':q.e]);Gfx.box([q.x,.04,q.z],[2,.04,1.4],q.done?'#2ee59d':'#ffd54a',{alpha:.6,glow:1})});
    m.items.forEach(i=>{cube(i.x,.8,i.z,'#ffffff',.5);labels.push([[i.x,1.8,i.z],i.e])});if(S.carry)labels.push([[G.pos[0],G.pos[1]+3.3,G.pos[2]],S.carry])}
  if(m.mode==='quest'){const s=m.q.s[S.i];
    drawAvatar([S.npc.x,0,S.npc.z],Math.atan2(G.pos[0]-S.npc.x,G.pos[2]-S.npc.z),{skin:'#d9a06b',hair:'short',hairColor:'#4a3526',face:'smile',shirtColor:F.WC[S.i%9],pantsColor:'#34405c'},{},{t});
    labels.push([[S.npc.x,3.7,S.npc.z],s.npc+' '+s.nm]);if(S.state==='meet'||S.state==='back')cube(S.npc.x,4.6,S.npc.z,'#ffd54a',.35);
    if(S.item){cube(S.item.x,.9,S.item.z,'#ffd54a',.55);Gfx.box([S.item.x,4,S.item.z],[.15,5,.15],'#fff3b0',{alpha:.35,glow:1,edge:0});labels.push([[S.item.x,2,S.item.z],s.it])}}
  if(m.mode==='boss'){const b=S.boss,c=b.d.c,y=2+Math.sin(t*3)*.25;
    Gfx.box([b.x,y,b.z],[3,2.4,2.2],c);Gfx.box([b.x,y+1.6,b.z],[2,1,1.6],c);[-1,1].forEach(s=>{Gfx.box([b.x+s*.55,y+1.7,b.z+.82],[.45,.35,.06],'#ffffff',{glow:1});Gfx.box([b.x+s*.55,y+1.68,b.z+.87],[.18,.22,.04],'#c1121f',{glow:1});
      Gfx.box([b.x+s*2.1,y+Math.sin(t*6+s)*.5,b.z],[1.3,.5,1],c);Gfx.box([b.x+s*.7,y+2.35,b.z],[.35,.6,.35],'#222233')});Gfx.box([b.x,y+.05,b.z+1.12],[1.4,.35,.06],'#1a1020');
    labels.push([[b.x,y+3.7,b.z],b.d.e+' '+b.d.n])}
  (G.shots||[]).forEach(s=>Gfx.box(s.p,s.mine?[.25,.25,.25]:[.6,.6,.6],s.c,{glow:1,edge:0}));
}
function status(G){
  const S=G.S,m=G.m;if(!S)return '🪙 '+G.collected+'/'+G.coins.length;
  if(m.mode==='collect')return m.icon+' '+S.got+'/'+m.goal;
  if(m.mode==='memory')return 'أزواج '+S.found.size/2+'/'+m.cards.length/2+'، محاولات '+S.tries;
  if(m.mode==='delivery')return '📦 '+S.done+'/'+m.houses.length;
  if(m.mode==='quest')return 'المشهد '+(S.i+1)+'/'+m.q.s.length;
  if(m.mode==='boss')return 'دم البوس '+Math.max(0,Math.ceil(S.boss.hp/S.boss.d.hp*100))+'%';
  return '🪙 '+G.collected+'/'+G.coins.length;
}
window.Stages={NL,worldOf,kindOf,unlocked,next,label,quest,build,init,update,action,draw,status,grad};
})();
;
/* اللعب: فيزياء، كاميرا، تحكم */
(function(){
const {M,box,draw}=Gfx;
const TYPES={block:'مكعب',lava:'لافا',jump:'نطاط',speed:'سرعة',check:'نقطة حفظ',finish:'النهاية',move:'متحرك'};
const input={keys:new Set(),joy:[0,0],jump:false,act:false};
const cam={yaw:0,pitch:.38,dist:9};
let audio=null,muted=false;
function beep(f,d=.09,type='square',v=.05,slide=0){
  if(muted)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,n);if(slide)o.frequency.exponentialRampToValueAtTime(f+slide,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(audio.destination);o.start(n);o.stop(n+d)}catch(e){}
}
const NPC_LOOKS=[{skin:'#c68642',hair:'short',hairColor:'#111111',face:'smile',shirtColor:'#e5484d',pantsColor:'#222831'},{skin:'#f1c27d',hair:'long',hairColor:'#7a3b12',face:'happy',shirtColor:'#8b5cf6',pantsColor:'#334155'},{skin:'#8d5524',hair:'puff',hairColor:'#17120f',face:'cool',shirtColor:'#f59f00',pantsColor:'#1e3a5f'}];
let G=null;
function start(map,hooks){
  const m=JSON.parse(JSON.stringify(map));
  G={m,hooks,t:0,time:0,boxes:m.boxes.map(b=>({...b,t:b.t||'block',p:[...b.p],base:[...b.p],d:[0,0,0]})),
    coins:(m.coins||[]).map(c=>({p:c,got:false})),spawn:[...m.spawn],
    pos:[...m.spawn],vel:[0,0,0],yaw:Math.PI,ground:null,walk:0,boost:0,done:false,collected:0,deaths:0,
    npcs:(m.npcs||[]).map((n,i)=>({...n,look:NPC_LOOKS[i%3],i:0,pos:[...n.path[0]],yaw:0,pause:0}))};
  cam.yaw=m.camYaw||0;cam.pitch=m.mode&&m.mode!=='run'?.62:.38;cam.dist=m.mode&&m.mode!=='run'?13:9;input.jump=false;input.act=false;
  G.paused=false;G.jumps=0;G.held=false;G.inv=0;G.shots=[];G.maxLives=hooks.lives||3;G.lives=G.maxLives;G.hurts=0;G.S=null;
  G.hurt=()=>{if(G.inv>0||G.done)return;G.inv=1.6;G.lives--;G.hurts++;beep(220,.3,'sawtooth',.06,-160);G.vel[1]=9;G.ground=null;if(G.lives<=0){G.done=true;G.paused=true;G.hooks.lose()}};
  if(m.stage!==undefined&&m.mode!=='run')Stages.init(G,hooks.stage);
}
const HW=.38,HH=2.1;
function overlaps(p,b){return Math.abs(p[0]-b.p[0])<HW+b.s[0]/2-1e-4&&Math.abs(p[2]-b.p[2])<HW+b.s[2]/2-1e-4&&p[1]<b.p[1]+b.s[1]/2-1e-4&&p[1]+HH>b.p[1]-b.s[1]/2+1e-4}
function die(){if(G.m.stage!==undefined){G.inv=0;G.hurt();if(G.lives<=0)return}else beep(220,.3,'sawtooth',.06,-160);G.pos=[...G.spawn];G.vel=[0,0,0];G.deaths++;G.ground=null;G.hooks.toast('رجعت لآخر نقطة حفظ')}
function touch(b){
  if(b.t==='lava')return die(),true;
  if(b.t==='jump'){G.vel[1]=24;beep(300,.2,'sine',.08,500)}
  if(b.t==='speed')G.boost=2.5;
  if(b.t==='check'){const s=[b.p[0],b.p[1]+b.s[1]/2+.05,b.p[2]];if(Math.hypot(s[0]-G.spawn[0],s[1]-G.spawn[1],s[2]-G.spawn[2])>.5){G.spawn=s;beep(660,.15,'triangle',.08,330);G.hooks.toast('انحفظت نقطتك')}}
  if(b.t==='finish'&&!G.done){G.done=true;[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.18,'triangle',.08),i*110));G.hooks.finish(G.time,G.deaths)}
  return false;
}
function step(dt){
  G.t+=dt;if(G.paused)return;if(!G.done)G.time+=dt;G.inv-=dt;
  for(const b of G.boxes)if(b.t==='move'||b.m){const mv=b.m||{a:'x',r:3,s:1},i={x:0,y:1,z:2}[mv.a]||0,old=b.p[i];b.p[i]=b.base[i]+Math.sin(G.t*mv.s+(mv.o||0))*mv.r;b.d=[0,0,0];b.d[i]=b.p[i]-old}
  if(G.ground&&G.ground.d)for(let i=0;i<3;i++)G.pos[i]+=G.ground.d[i];
  const k=input.keys,down=(...c)=>c.some(x=>k.has(x));
  let fx=input.joy[0]+(down('KeyD','ArrowRight')?1:0)-(down('KeyA','ArrowLeft')?1:0);
  let fz=input.joy[1]+(down('KeyW','ArrowUp')?1:0)-(down('KeyS','ArrowDown')?1:0);
  const len=Math.hypot(fx,fz);if(len>1){fx/=len;fz/=len}
  const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw),speed=G.boost>0?14:7.5;G.boost-=dt;
  const wx=fx*c-fz*s,wz=-fx*s-fz*c,blend=Math.min(1,dt*(G.ground?14:7));
  G.vel[0]+=(wx*speed-G.vel[0])*blend;G.vel[2]+=(wz*speed-G.vel[2])*blend;
  G.vel[1]=Math.max(G.vel[1]-32*(G.m.gravity||1)*dt,-40);
  const jp=input.jump||k.has('Space'),press=jp&&!G.held;G.held=jp;if(G.ground)G.jumps=0;
  if((jp&&G.ground)||(press&&G.m.double&&!G.ground&&G.jumps<2)){G.jumps=G.ground?1:2;G.vel[1]=G.m.gravity?10:12.2;G.ground=null;beep(380,.08,'square',.03,180)}
  if(len>.1){const target=Math.atan2(wx,wz);let d=target-G.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));G.yaw+=d*Math.min(1,dt*14)}
  G.walk+=(Math.min(1,len)-G.walk)*Math.min(1,dt*12);
  const wasGround=!!G.ground;G.ground=null;
  for(const axis of [1,0,2]){
    const move=G.vel[axis]*dt;G.pos[axis]+=move;
    for(const b of G.boxes){
      if(b.t==='hazard'||!overlaps(G.pos,b))continue;
      const top=b.p[1]+b.s[1]/2;
      if(axis!==1&&(wasGround||G.ground)&&top-G.pos[1]<=.56){const q=[G.pos[0],top+.001,G.pos[2]];if(!G.boxes.some(o=>o.t!=='hazard'&&overlaps(q,o))){G.pos[1]=q[1];G.ground=b;if(touch(b))return;continue}}
      if(axis===1){if(G.pos[1]+HH/2>b.p[1]){G.pos[1]=top;G.vel[1]=0;G.ground=b}else{G.pos[1]=b.p[1]-b.s[1]/2-HH;G.vel[1]=Math.min(G.vel[1],0)}}
      else{const half=b.s[axis]/2+HW;G.pos[axis]=G.pos[axis]<b.p[axis]?b.p[axis]-half:b.p[axis]+half;G.vel[axis]=0}
      if(touch(b))return;
    }
  }
  for(const b of G.boxes)if(b.t==='hazard'&&overlaps(G.pos,b)){G.hurt();break}
  if(G.pos[1]<(G.m.floor===undefined?-18:G.m.floor))return die();
  Stages.update(dt,G);
  for(const co of G.coins)if(!co.got&&Math.hypot(co.p[0]-G.pos[0],co.p[1]-(G.pos[1]+1),co.p[2]-G.pos[2])<1.2){co.got=true;G.collected++;beep(988,.1,'square',.04,500);G.hooks.coin()}
  for(const n of G.npcs){if(n.pause>0){n.pause-=dt;continue}const q=n.path[(n.i+1)%n.path.length],dx=q[0]-n.pos[0],dz=q[2]-n.pos[2],d=Math.hypot(dx,dz);
    if(d<.15){n.i=(n.i+1)%n.path.length;n.pause=1}else{n.pos[0]+=dx/d*3*dt;n.pos[2]+=dz/d*3*dt;n.yaw=Math.atan2(dx,dz)}}
}
function drawBlock(b,t){
  const o={};let c=b.c;
  if(b.t==='lava'){o.glow=.7+Math.sin(t*5+b.p[0])*.3;o.edge=0}
  if(b.t==='check'||b.t==='finish')o.glow=.4;
  box(b.p,b.s,c,o);
  const y=b.p[1]+b.s[1]/2+.02,w=Math.min(b.s[0],b.s[2]);
  if(b.t==='jump')box([b.p[0],y,b.p[2]],[w*.55,.05,w*.55],'#ffffff',{glow:1});
  if(b.t==='speed')[-.25,.05,.35].forEach(z=>box([b.p[0],y,b.p[2]+z*b.s[2]*.8],[b.s[0]*.6,.04,.1],'#ffffff',{glow:1,edge:0}));
  if(b.t==='finish')for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)box([b.p[0]+(i-1.5)*b.s[0]/4,y,b.p[2]+(j-1.5)*b.s[2]/4],[b.s[0]/4,.03,b.s[2]/4],'#16171d',{edge:0});
  if(b.t==='check'){box([b.p[0]+b.s[0]*.38,y+.9,b.p[2]],[.12,1.8,.12],'#e8e8ee');box([b.p[0]+b.s[0]*.38-.35,y+1.55,b.p[2]],[.6,.4,.06],'#2ee59d',{glow:.8})}
}
function drawCoin(p,t){const m=M.mul(M.tr(p[0],p[1]+Math.sin(t*3+p[0])*.12,p[2]),M.ry(t*3));draw(M.mul(m,M.sc(.62,.62,.14)),'#ffc933',{glow:.45});draw(M.mul(m,M.sc(.26,.26,.17)),'#fff1b0',{glow:.8})}
function cameraFor(target){
  const d=[Math.sin(cam.yaw)*Math.cos(cam.pitch),Math.sin(cam.pitch),Math.cos(cam.yaw)*Math.cos(cam.pitch)];
  return target.map((v,i)=>v+d[i]*cam.dist);
}
function render(user){
  const labels=[];
  const target=[G.pos[0],G.pos[1]+1.8,G.pos[2]];
  let eye=cameraFor(target);
  const dir=eye.map((v,i)=>(v-target[i])/cam.dist);let near=cam.dist;
  for(const b of G.boxes){if(b.s[0]*b.s[1]*b.s[2]<6)continue;const h=Gfx.hit(target,dir,b.p,b.s);if(h&&h.t<near)near=h.t}
  eye=target.map((v,i)=>v+dir[i]*Math.max(1.5,near-.3));
  Gfx.begin(G.m.sky,eye,target,G.m.grad?{grad:G.m.grad}:{});
  G.boxes.forEach(b=>drawBlock(b,G.t));
  G.coins.forEach(c=>{if(!c.got)drawCoin(c.p,G.t)});
  G.npcs.forEach(n=>drawAvatar(n.pos,n.yaw,n.look,{},{t:G.t,walk:n.pause>0?0:.7}));
  if(!(G.inv>0&&Math.floor(G.t*12)%2))drawHero(user,G.pos,G.yaw,{t:G.t,walk:G.walk,air:!G.ground&&Math.abs(G.vel[1])>2});
  Stages.draw(G,labels);
  let floor=null;for(const b of G.boxes){const top=b.p[1]+b.s[1]/2;if(top<=G.pos[1]+.05&&Math.abs(G.pos[0]-b.p[0])<b.s[0]/2&&Math.abs(G.pos[2]-b.p[2])<b.s[2]/2&&(floor===null||top>floor))floor=top}
  if(floor!==null){const s=Math.max(.3,.85-(G.pos[1]-floor)*.08);box([G.pos[0],floor+.015,G.pos[2]],[s,.01,s],'#000000',{alpha:.28,edge:0,glow:1})}
  return labels;
}
window.Game={TYPES,input,cam,beep,start,step,render,drawBlock,drawCoin,cameraFor,get state(){return G},toggleMute(){muted=!muted;return muted}};
})();
;
/* محرر المابات */
(function(){
const {box}=Gfx;
const SIZES=[[1,1,1],[2,1,2],[4,1,4],[8,1,8],[1,4,1],[4,4,1],[1,4,4],[16,1,16]];
const COLORS=['#58b368','#8d6e53','#9aa3af','#f4f1ea','#2f6fed','#ffd23f','#f08c00','#e5484d','#8b5cf6','#ec4899','#14b8a6','#2b2d36'];
const FIXED={lava:'#ff4a1c',jump:'#b14cff',speed:'#00b4d8',check:'#1f9d6b',finish:'#f4f4f4'};
const E={map:null,tool:'add',type:'block',size:1,color:COLORS[0],target:[0,1,0],hover:null,undo:[],t:0,up:0};
const blank=()=>({id:'map_'+Date.now().toString(36),name:'مابي الجديد',desc:'ماب من صنعي',sky:'#8fd0ff',reward:100,spawn:[0,.05,0],coins:[],boxes:[{p:[0,-.5,0],s:[16,1,16],c:'#58b368'}]});
function open(map){
  E.map=JSON.parse(JSON.stringify(map||blank()));delete E.map.local;E.map.coins=E.map.coins||[];E.undo=[];E.hover=null;
  E.target=[E.map.spawn[0],E.map.spawn[1]+1,E.map.spawn[2]];Game.cam.yaw=.6;Game.cam.pitch=.7;Game.cam.dist=22;
}
function pick(x,y){
  const r=Gfx.ray(x,y);let best=null;
  const test=(p,s,kind,i)=>{const h=Gfx.hit(r.o,r.d,p,s);if(h&&(!best||h.t<best.t))best={...h,kind,i,p,s}};
  E.map.boxes.forEach((b,i)=>test(b.p,b.s,'box',i));E.map.coins.forEach((c,i)=>test(c,[.8,.8,.5],'coin',i));
  if(!best&&r.d[1]<-.01){const t=-r.o[1]/r.d[1];if(t>0)best={t,n:[0,1,0],kind:'ground'}}
  if(best)best.at=r.o.map((v,i)=>v+r.d[i]*best.t);
  return best;
}
function place(h,size){
  return [0,1,2].map(i=>{
    if(h.n[i]){const face=h.kind==='ground'?0:h.p[i]+h.n[i]*h.s[i]/2;return face+h.n[i]*size[i]/2}
    return Math.round(h.at[i]-size[i]/2)+size[i]/2;
  });
}
function snapshot(){E.undo.push(JSON.stringify(E.map));if(E.undo.length>60)E.undo.shift()}
function tap(x,y){
  const h=pick(x,y);if(!h)return;
  if(E.tool==='erase'){if(h.kind==='ground')return;snapshot();(h.kind==='coin'?E.map.coins:E.map.boxes).splice(h.i,1)}
  else if(E.tool==='paint'){if(h.kind!=='box')return;snapshot();E.map.boxes[h.i].c=E.color}
  else if(E.tool==='coin'){snapshot();const p=place(h,[1,1,1]);E.map.coins.push([p[0],p[1]+.3,p[2]])}
  else if(E.tool==='spawn'){snapshot();const p=place(h,[1,1,1]);E.map.spawn=[p[0],p[1]-.45,p[2]]}
  else{if(E.map.boxes.length>=1500)return 'وصلت الحد الأعلى للمكعبات';snapshot();const s=SIZES[E.size],b={p:place(h,s),s:[...s],c:FIXED[E.type]||E.color};
    if(E.type!=='block')b.t=E.type;if(E.type==='move')b.m={a:'x',r:4,s:1};E.map.boxes.push(b)}
  Game.beep(E.tool==='erase'?200:520,.05,'square',.03);
}
function undo(){if(E.undo.length)E.map=JSON.parse(E.undo.pop())}
function update(dt){
  E.t+=dt;const k=Game.input.keys,j=Game.input.joy,c=Game.cam;
  const fx=j[0]+(k.has('KeyD')||k.has('ArrowRight')?1:0)-(k.has('KeyA')||k.has('ArrowLeft')?1:0);
  const fz=j[1]+(k.has('KeyW')||k.has('ArrowUp')?1:0)-(k.has('KeyS')||k.has('ArrowDown')?1:0);
  const v=14*dt;E.target[0]+=(fx*Math.cos(c.yaw)-fz*Math.sin(c.yaw))*v;E.target[2]+=(-fx*Math.sin(c.yaw)-fz*Math.cos(c.yaw))*v;
  E.target[1]+=(E.up+(k.has('KeyE')?1:0)-(k.has('KeyQ')?1:0))*v;
}
function render(user){
  Gfx.begin(E.map.sky,Game.cameraFor(E.target),E.target,{fogk:1.8});
  E.map.boxes.forEach(b=>Game.drawBlock(b,E.t));
  E.map.coins.forEach(c=>Game.drawCoin(c,E.t));
  drawAvatar(E.map.spawn,Math.PI,user.look,user.equipped,{t:E.t});
  box([E.map.spawn[0],E.map.spawn[1]+.03,E.map.spawn[2]],[1.4,.04,1.4],'#ffffff',{alpha:.5,glow:1});
  if(E.hover){const h=pick(...E.hover);if(h){
    if((E.tool==='erase'||E.tool==='paint')&&h.kind!=='ground')box(h.p,h.s.map(v=>v+.08),E.tool==='erase'?'#ff2d2d':E.color,{alpha:.45,glow:1});
    else if(E.tool==='add'){const s=SIZES[E.size];box(place(h,s),s,FIXED[E.type]||E.color,{alpha:.5,glow:.5})}
    else if(E.tool==='coin'||E.tool==='spawn')box(place(h,[1,1,1]),[.7,.7,.7],'#ffffff',{alpha:.5,glow:1})}}
}
function toFile(m){return '/* ماب: '+m.name.replace(/\*\//g,'')+' */\nMaps.register('+JSON.stringify(m)+');\n'}
function parse(text){
  const a=text.indexOf('{'),b=text.lastIndexOf('}');let m;
  try{m=JSON.parse(text.slice(a,b+1))}catch(e){return null}
  if(!Maps.validate(m))return null;m.id='map_'+Date.now().toString(36);return m;
}
window.Editor={E,SIZES,COLORS,open,tap,undo,update,render,toFile,parse};
})();
;
/* أضف اسم ملف الماب الجديد هنا (بدون .js) بعد ما ترفعه في مجلد maps */
window.MAP_FILES = ['sky-jumps', 'cube-city'];
;
/* ماب: قفزات السماء */
Maps.register({"id":"sky-jumps","name":"قفزات السماء","desc":"باركور فوق الغيوم: لافا، منصات متحركة، ونطاط. وصّل للنهاية.","sky":"#8fd0ff","reward":250,"spawn":[0,0.05,2],"boxes":[{"p":[0,-0.5,0],"s":[10,1,10],"c":"#58b368"},{"p":[-4,3,-4.5],"s":[1,6,1],"c":"#f4f1ea"},{"p":[4,3,-4.5],"s":[1,6,1],"c":"#f4f1ea"},{"p":[0,6.5,-4.5],"s":[9,1,1],"c":"#8b5cf6"},{"p":[0,-0.5,-8.5],"s":[3,1,3],"c":"#e5484d"},{"p":[1.5,-0.04999999999999999,-13.7],"s":[3,1,3],"c":"#f08c00"},{"p":[-1,0.4,-18.9],"s":[3,1,3],"c":"#ffd23f"},{"p":[-2,0.8500000000000001,-24.099999999999998],"s":[3,1,3],"c":"#58b368"},{"p":[0,1.3,-29.299999999999997],"s":[3,1,3],"c":"#2f6fed"},{"p":[2,1.75,-34.5],"s":[3,1,3],"c":"#8b5cf6"},{"p":[0,2.2,-39.7],"s":[3,1,3],"c":"#ec4899"},{"p":[0,2.5,-45.900000000000006],"s":[6,1,6],"c":"#1f9d6b","t":"check"},{"p":[0,1.5,-57.400000000000006],"s":[8,1,18],"c":"#ff4a1c","t":"lava"},{"p":[0,2.5,-50.400000000000006],"s":[2,1,2],"c":"#9aa3af"},{"p":[-2,2.5,-54.2],"s":[2,1,2],"c":"#9aa3af"},{"p":[1,2.5,-58.00000000000001],"s":[2,1,2],"c":"#9aa3af"},{"p":[2,2.5,-61.800000000000004],"s":[2,1,2],"c":"#9aa3af"},{"p":[-1,2.5,-65.60000000000001],"s":[2,1,2],"c":"#9aa3af"},{"p":[0,2.5,-70.9],"s":[6,1,6],"c":"#1f9d6b","t":"check"},{"p":[0,2.5,-77.9],"s":[3,0.8,3],"c":"#2f6fed","t":"move","m":{"a":"x","r":4,"s":1.1}},{"p":[0,2.5,-83.9],"s":[3,0.8,3],"c":"#14b8a6","t":"move","m":{"a":"x","r":4,"s":1.4,"o":2}},{"p":[0,2.5,-89.9],"s":[3,0.8,3],"c":"#2f6fed","t":"move","m":{"a":"z","r":1.5,"s":1.2}},{"p":[0,2.5,-96.9],"s":[6,1,6],"c":"#1f9d6b","t":"check"},{"p":[0,2.5,-101.9],"s":[3,1,3],"c":"#b14cff","t":"jump"},{"p":[0,9.5,-109.4],"s":[7,1,7],"c":"#f4f1ea"},{"p":[0,9.5,-118.9],"s":[1,1,12],"c":"#ffd23f"},{"p":[0,10.6,-116.4],"s":[1,1.2,0.8],"c":"#ff4a1c","t":"lava","m":{"a":"x","r":2.2,"s":1.7,"o":-7}},{"p":[0,10.6,-120.4],"s":[1,1.2,0.8],"c":"#ff4a1c","t":"lava","m":{"a":"x","r":2.2,"s":1.7,"o":-11}},{"p":[0,9.5,-127.9],"s":[6,1,6],"c":"#1f9d6b","t":"check"},{"p":[0.0,9.6,-134.4],"s":[2.6,0.8,2.6],"c":"#e5484d"},{"p":[3.4,10.5,-137.0],"s":[2.6,0.8,2.6],"c":"#f08c00"},{"p":[5.0,11.4,-139.6],"s":[2.6,0.8,2.6],"c":"#ffd23f"},{"p":[3.9,12.299999999999999,-142.2],"s":[2.6,0.8,2.6],"c":"#58b368"},{"p":[0.7,13.2,-144.8],"s":[2.6,0.8,2.6],"c":"#2f6fed"},{"p":[-2.9,14.1,-147.4],"s":[2.6,0.8,2.6],"c":"#8b5cf6"},{"p":[-4.9,15.0,-150.0],"s":[2.6,0.8,2.6],"c":"#ec4899"},{"p":[-4.3,15.9,-152.6],"s":[2.6,0.8,2.6],"c":"#e5484d"},{"p":[-1.4,16.8,-155.2],"s":[2.6,0.8,2.6],"c":"#f08c00"},{"p":[2.3,17.700000000000003,-157.8],"s":[2.6,0.8,2.6],"c":"#ffd23f"},{"p":[0,18.1,-166.8],"s":[10,1,10],"c":"#f4f4f4","t":"finish"},{"p":[-5.5,20.1,-171.8],"s":[1,4,1],"c":"#ffd23f"},{"p":[5.5,20.1,-171.8],"s":[1,4,1],"c":"#ffd23f"},{"p":[0,22.6,-171.8],"s":[12,1,1],"c":"#ffd23f"},{"p":[31.0,-4.8,-96.4],"s":[7.1,1.2,4.3],"c":"#ffffff"},{"p":[-19.9,6.2,-155.6],"s":[3.2,1.2,1.9],"c":"#ffffff"},{"p":[20.9,7.2,-123.5],"s":[3.3,1.2,2.0],"c":"#ffffff"},{"p":[-31.0,8.0,-54.9],"s":[3.3,1.2,2.0],"c":"#ffffff"},{"p":[13.9,7.4,-126.9],"s":[3.7,1.2,2.2],"c":"#ffffff"},{"p":[15.7,1.4,-145.1],"s":[7.1,1.2,4.2],"c":"#ffffff"},{"p":[-15.0,-1.5,-65.4],"s":[3.5,1.2,2.1],"c":"#ffffff"},{"p":[-23.7,5.9,-57.0],"s":[5.7,1.2,3.4],"c":"#ffffff"},{"p":[21.8,2.7,-3.5],"s":[4.2,1.2,2.5],"c":"#ffffff"},{"p":[-26.3,7.8,-122.9],"s":[5.6,1.2,3.4],"c":"#ffffff"},{"p":[26.9,17.5,-115.2],"s":[3.6,1.2,2.2],"c":"#ffffff"},{"p":[16.1,16.4,-105.7],"s":[5.1,1.2,3.1],"c":"#ffffff"},{"p":[-27.5,15.0,-65.1],"s":[4.6,1.2,2.7],"c":"#ffffff"},{"p":[24.3,4.9,-63.9],"s":[7.2,1.2,4.3],"c":"#ffffff"},{"p":[22.0,-4.5,-49.0],"s":[6.5,1.2,3.9],"c":"#ffffff"},{"p":[18.4,10.0,-98.0],"s":[3.1,1.2,1.9],"c":"#ffffff"},{"p":[19.8,5.8,-58.4],"s":[4.1,1.2,2.5],"c":"#ffffff"},{"p":[15.5,3.4,-122.3],"s":[7.4,1.2,4.4],"c":"#ffffff"},{"p":[-16.2,0.7,-95.2],"s":[3.7,1.2,2.2],"c":"#ffffff"},{"p":[29.4,4.0,-116.9],"s":[4.8,1.2,2.9],"c":"#ffffff"},{"p":[31.2,-1.8,-139.3],"s":[4.2,1.2,2.5],"c":"#ffffff"},{"p":[-13.2,-1.6,-19.7],"s":[4.4,1.2,2.6],"c":"#ffffff"},{"p":[-21.0,7.6,-100.9],"s":[7.8,1.2,4.7],"c":"#ffffff"},{"p":[-21.7,16.8,-12.7],"s":[6.4,1.2,3.8],"c":"#ffffff"},{"p":[20.6,5.6,-96.5],"s":[5.0,1.2,3.0],"c":"#ffffff"},{"p":[-14.3,-2.1,-129.1],"s":[4.7,1.2,2.8],"c":"#ffffff"},{"p":[-14.9,6.9,-66.2],"s":[7.7,1.2,4.6],"c":"#ffffff"},{"p":[-14.3,3.0,-129.2],"s":[6.2,1.2,3.7],"c":"#ffffff"},{"p":[24.4,-3.2,-82.4],"s":[5.4,1.2,3.3],"c":"#ffffff"},{"p":[22.1,-2.5,-111.0],"s":[6.7,1.2,4.0],"c":"#ffffff"},{"p":[22.1,6.4,-44.1],"s":[4.0,1.2,2.4],"c":"#ffffff"},{"p":[15.8,-5.4,-70.3],"s":[5.6,1.2,3.4],"c":"#ffffff"},{"p":[-26.2,2.8,-119.9],"s":[3.8,1.2,2.3],"c":"#ffffff"},{"p":[-23.1,1.9,-28.8],"s":[4.1,1.2,2.5],"c":"#ffffff"},{"p":[-28.3,11.8,-21.9],"s":[4.1,1.2,2.5],"c":"#ffffff"},{"p":[19.8,-5.3,-160.7],"s":[4.4,1.2,2.6],"c":"#ffffff"}],"coins":[[0,1.2,-8.5],[1.5,1.65,-13.7],[-1,2.1,-18.9],[-2,2.55,-24.099999999999998],[0,3.0,-29.299999999999997],[2,3.45,-34.5],[0,3.9000000000000004,-39.7],[-2,4.2,-54.2],[2,4.2,-61.800000000000004],[0,4.3,-89.9],[-2,11.2,-109.4],[2,11.2,-109.4],[3.4,12.1,-137.0],[0.7,14.799999999999999,-144.8],[-4.3,17.5,-152.6]]});
;
/* ماب: مدينة المكعبات */
Maps.register({"id":"cube-city","name":"مدينة المكعبات","desc":"تجوّل بالمدينة، اطلع فوق العماير، واجمع العملات.","sky":"#ffcf9e","reward":0,"spawn":[0,0.1,6],"boxes":[{"p":[0,-0.5,0],"s":[80,1,80],"c":"#6fbf73"},{"p":[0,-0.46,0],"s":[8,1,80],"c":"#454955"},{"p":[0,-0.45,0],"s":[80,1,8],"c":"#454955"},{"p":[0,0.07,-36],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[-36,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,-30],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[-30,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,-24],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[-24,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,-18],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[-18,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,-12],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[-12,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,-6],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[-6,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,6],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[6,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,12],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[12,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,18],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[18,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,24],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[24,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,30],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[30,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[0,0.07,36],"s":[0.3,0.02,2.4],"c":"#ffd23f"},{"p":[36,0.07,0],"s":[2.4,0.02,0.3],"c":"#ffd23f"},{"p":[-14,5.0,-14],"s":[9,10,8],"c":"#e07a5f"},{"p":[-14,10.2,-14],"s":[9.4,0.4,8.4],"c":"#2b2d36"},{"p":[-16.25,2.6,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-11.75,2.6,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-16.25,5.0,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-11.75,5.0,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-16.25,7.4,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-11.75,7.4,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-14,0.9,-9.95],"s":[1.4,1.8,0.1],"c":"#5a3a22"},{"p":[-27,7.5,-15],"s":[8,15,8],"c":"#3d5a80"},{"p":[-27,15.2,-15],"s":[8.4,0.4,8.4],"c":"#2b2d36"},{"p":[-29.0,2.6,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-25.0,2.6,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-29.0,5.0,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-25.0,5.0,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-29.0,7.4,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-25.0,7.4,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-29.0,9.8,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-25.0,9.8,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-29.0,12.200000000000001,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-25.0,12.200000000000001,-10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-27,0.9,-10.95],"s":[1.4,1.8,0.1],"c":"#5a3a22"},{"p":[-14,3.5,-28],"s":[8,7,7],"c":"#f2cc8f"},{"p":[-14,7.2,-28],"s":[8.4,0.4,7.4],"c":"#2b2d36"},{"p":[-16.0,2.6,-24.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-12.0,2.6,-24.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-16.0,5.0,-24.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-12.0,5.0,-24.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-14,0.9,-24.45],"s":[1.4,1.8,0.1],"c":"#5a3a22"},{"p":[14,9.0,-26],"s":[9,18,8],"c":"#9d8189"},{"p":[14,18.2,-26],"s":[9.4,0.4,8.4],"c":"#2b2d36"},{"p":[11.75,2.6,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[16.25,2.6,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[11.75,5.0,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[16.25,5.0,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[11.75,7.4,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[16.25,7.4,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[11.75,9.8,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[16.25,9.8,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[11.75,12.200000000000001,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[16.25,12.200000000000001,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[11.75,14.600000000000001,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[16.25,14.600000000000001,-21.97],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[14,0.9,-21.95],"s":[1.4,1.8,0.1],"c":"#5a3a22"},{"p":[28,4.0,-14],"s":[8,8,8],"c":"#81b29a"},{"p":[28,8.2,-14],"s":[8.4,0.4,8.4],"c":"#2b2d36"},{"p":[26.0,2.6,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[30.0,2.6,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[26.0,5.0,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[30.0,5.0,-9.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[28,0.9,-9.95],"s":[1.4,1.8,0.1],"c":"#5a3a22"},{"p":[-28,3.5,15],"s":[9,7,8],"c":"#8d99ae"},{"p":[-28,7.2,15],"s":[9.4,0.4,8.4],"c":"#2b2d36"},{"p":[-30.25,2.6,10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-25.75,2.6,10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-30.25,5.0,10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-25.75,5.0,10.969999999999999],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[-28,0.9,10.95],"s":[1.4,1.8,0.1],"c":"#5a3a22"},{"p":[27,6.0,27],"s":[9,12,9],"c":"#e5989b"},{"p":[27,12.2,27],"s":[9.4,0.4,9.4],"c":"#2b2d36"},{"p":[24.75,2.6,22.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[29.25,2.6,22.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[24.75,5.0,22.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[29.25,5.0,22.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[24.75,7.4,22.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[29.25,7.4,22.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[24.75,9.8,22.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[29.25,9.8,22.47],"s":[1.2,1.1,0.08],"c":"#bfe8ff"},{"p":[27,0.9,22.45],"s":[1.4,1.8,0.1],"c":"#5a3a22"},{"p":[-8.4,0.25,-9.5],"s":[2,0.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,0.5,-10.0],"s":[2,1.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,0.75,-10.5],"s":[2,1.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,1.0,-11.0],"s":[2,2.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,1.25,-11.5],"s":[2,2.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,1.5,-12.0],"s":[2,3.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,1.75,-12.5],"s":[2,3.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,2.0,-13.0],"s":[2,4.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,2.25,-13.5],"s":[2,4.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,2.5,-14.0],"s":[2,5.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,2.75,-14.5],"s":[2,5.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,3.0,-15.0],"s":[2,6.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,3.25,-15.5],"s":[2,6.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,3.5,-16.0],"s":[2,7.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,3.75,-16.5],"s":[2,7.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,4.0,-17.0],"s":[2,8.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,4.25,-17.5],"s":[2,8.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,4.5,-18.0],"s":[2,9.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,4.75,-18.5],"s":[2,9.5,0.5],"c":"#c9ccd3"},{"p":[-8.4,5.0,-19.0],"s":[2,10.0,0.5],"c":"#c9ccd3"},{"p":[-8.4,10.15,-20.2],"s":[2.2,0.4,2],"c":"#c9ccd3"},{"p":[14,0.15,14],"s":[2.6,0.5,2.6],"c":"#b14cff","t":"jump"},{"p":[19,5.5,14],"s":[5,0.6,5],"c":"#ffd23f"},{"p":[19,5.95,14],"s":[2,0.3,2],"c":"#b14cff","t":"jump"},{"p":[25,11,14],"s":[6,0.6,6],"c":"#f08c00"},{"p":[11,0.35,24],"s":[7,0.7,0.6],"c":"#cfd3da"},{"p":[11,0.35,30],"s":[7,0.7,0.6],"c":"#cfd3da"},{"p":[7.8,0.35,27],"s":[0.6,0.7,5.4],"c":"#cfd3da"},{"p":[14.2,0.35,27],"s":[0.6,0.7,5.4],"c":"#cfd3da"},{"p":[11,0.2,27],"s":[5.8,0.4,5.4],"c":"#4cc9f0"},{"p":[11,1.2,27],"s":[1,2,1],"c":"#cfd3da"},{"p":[11,2.4,27],"s":[1.8,0.4,1.8],"c":"#4cc9f0"},{"p":[-8,1.2,8],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[-8,3.2,8],"s":[3,2,3],"c":"#2f8f4e"},{"p":[-8,4.6,8],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[-14,1.2,22],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[-14,3.2,22],"s":[3,2,3],"c":"#2f8f4e"},{"p":[-14,4.6,22],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[-8,1.2,32],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[-8,3.2,32],"s":[3,2,3],"c":"#2f8f4e"},{"p":[-8,4.6,32],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[-20,1.2,32],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[-20,3.2,32],"s":[3,2,3],"c":"#2f8f4e"},{"p":[-20,4.6,32],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[22,1.2,8],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[22,3.2,8],"s":[3,2,3],"c":"#2f8f4e"},{"p":[22,4.6,8],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[33,1.2,6],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[33,3.2,6],"s":[3,2,3],"c":"#2f8f4e"},{"p":[33,4.6,6],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[7,1.2,16],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[7,3.2,16],"s":[3,2,3],"c":"#2f8f4e"},{"p":[7,4.6,16],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[34,1.2,-30],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[34,3.2,-30],"s":[3,2,3],"c":"#2f8f4e"},{"p":[34,4.6,-30],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[-35,1.2,-32],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[-35,3.2,-32],"s":[3,2,3],"c":"#2f8f4e"},{"p":[-35,4.6,-32],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[-35,1.2,30],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[-35,3.2,30],"s":[3,2,3],"c":"#2f8f4e"},{"p":[-35,4.6,30],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[18,1.2,34],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[18,3.2,34],"s":[3,2,3],"c":"#2f8f4e"},{"p":[18,4.6,34],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[7,1.2,-10],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[7,3.2,-10],"s":[3,2,3],"c":"#2f8f4e"},{"p":[7,4.6,-10],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[7,1.2,-34],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[7,3.2,-34],"s":[3,2,3],"c":"#2f8f4e"},{"p":[7,4.6,-34],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[-20,1.2,7],"s":[0.8,2.4,0.8],"c":"#7a4b2a"},{"p":[-20,3.2,7],"s":[3,2,3],"c":"#2f8f4e"},{"p":[-20,4.6,7],"s":[1.8,1,1.8],"c":"#3ea862"},{"p":[2,0.08,22],"s":[3,0.05,8],"c":"#00b4d8","t":"speed"},{"p":[-2,0.75,-20],"s":[2.2,0.8,4],"c":"#e5484d"},{"p":[-2,1.4,-20],"s":[1.6500000000000001,0.6,2.4],"c":"#bfe8ff"},{"p":[20,0.75,2],"s":[4,0.8,2.2],"c":"#ffd23f"},{"p":[20,1.4,2],"s":[3.0,0.6,1.32],"c":"#bfe8ff"},{"p":[-24,0.75,-2],"s":[4,0.8,2.2],"c":"#2f6fed"},{"p":[-24,1.4,-2],"s":[3.0,0.6,1.32],"c":"#bfe8ff"},{"p":[0,1.5,-40.5],"s":[82,3,1],"c":"#b08968"},{"p":[0,1.5,40.5],"s":[82,3,1],"c":"#b08968"},{"p":[-40.5,1.5,0],"s":[1,3,80],"c":"#b08968"},{"p":[40.5,1.5,0],"s":[1,3,80],"c":"#b08968"}],"coins":[[0,1.2,-10],[0,1.2,-18],[0,1.2,-30],[10,1.2,0],[24,1.2,0],[-12,1.2,0],[-32,1.2,0],[0,1.2,14],[0,1.2,32],[-14,11.8,-14],[-12,11.8,-12],[-16,11.8,-16],[19,7,12],[25,12.4,14],[23,12.4,12],[27,12.4,16],[11,4,27],[-14,1.2,14],[-30,1.2,30],[32,1.2,-32],[-2,2.8,-20],[20,2.8,2]],"npcs":[{"path":[[5,0.05,5],[5,0.05,34],[-5,0.05,34],[-5,0.05,5]]},{"path":[[-30,0.05,5],[-6,0.05,5],[-6,0.05,-5],[-30,0.05,-5]]},{"path":[[5,0.05,-5],[34,0.05,-5],[34,0.05,-9],[5,0.05,-9]]}]});
;
window.MAPS_INLINE=true
;
/* الواجهات والتنقل */
(function(){
const ui=document.getElementById('ui'),toastEl=document.getElementById('toast');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>ui.querySelector(s);
const U=()=>Accounts.user;
const money=n=>Number(n).toLocaleString('en-US')+' '+CONFIG.currency;
let mode='intro',tab='maps',tryOn=null,shopType='all',stageYaw=.35,playingMap=null,fromEditor=false,banner=0,clock=0;
let downloads=null,audioOK=false;addEventListener('pointerdown',()=>audioOK=true,{once:true});
if(window.claude&&window.claude.use)window.claude.use('downloads').then(d=>downloads=d).catch(()=>{});
let toastTimer;
function toast(t){toastEl.textContent=t;toastEl.className='on';clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.className='',2200)}
function screen(html,actions={}){
  ui.innerHTML=html;
  ui.onclick=e=>{const el=e.target.closest('[data-a]');if(!el||!ui.contains(el))return;const f=actions[el.dataset.a];if(f)f(el.dataset.v,el)};
}
const press=(v)=>`aria-pressed="${v}"`;

/* المقدمة */
function intro(){
  mode='intro';
  screen(`<div class="intro"><h1 class="logo">${esc(CONFIG.gameName)}</h1><p>اصنع شخصيتك، العب المابات، وابنِ عالمك</p><button class="primary" data-a="go">ابدأ اللعب</button></div>`,
    {go(){Game.beep(600,.15,'triangle',.07,400);if(Accounts.resume())afterLogin();else auth('login')}});
}
function auth(kind){
  mode='menu';const sign=kind==='signup';
  screen(`<div class="panel side"><div class="head"><h2>${sign?'حساب جديد':'تسجيل الدخول'}</h2></div><div class="body">
  <div class="row"><button data-a="k" data-v="login" ${press(!sign)}>دخول</button><button data-a="k" data-v="signup" ${press(sign)}>حساب جديد</button></div>
  <form class="stack" id="f"><label>اسم المستخدم<input id="u" maxlength="16" autocomplete="username"></label>
  <label>كلمة السر<input id="p" type="password" autocomplete="${sign?'new-password':'current-password'}"></label>
  <div class="err" id="e"></div><button class="primary" type="submit">${sign?'أنشئ الحساب':'ادخل'}</button></form>
  <div class="muted">الحساب ينحفظ في هذا المتصفح. لنقله لجهاز ثاني استخدم «كود الحفظ» من صفحة حسابي.</div>
  <details><summary>عندي كود حفظ</summary><div class="stack" style="margin-top:8px"><textarea id="code" aria-label="كود الحفظ"></textarea><button data-a="imp">استرجع حسابي</button></div></details>
  </div></div>`,{k:v=>auth(v),imp(){try{Accounts.importCode($('#code').value);afterLogin()}catch(e){$('#e').textContent=e}}});
  $('#f').onsubmit=e=>{e.preventDefault();try{Accounts[kind]($('#u').value,$('#p').value);afterLogin()}catch(x){$('#e').textContent=typeof x==='string'?x:'صار خطأ، جرّب مرة ثانية'}};
}
function ownerSkin(){
  const u=U();Object.assign(u.look,{skin:'#e8b07a',hair:'messy',hairColor:'#272125',face:'calm',shirtColor:'#f2f0f3',pantsColor:'#1b1c22'});
  ['sh_owner','nk_owner'].forEach(id=>{if(!u.owned.includes(id))u.owned.push(id)});
  u.equipped={shirt:'sh_owner',neck:'nk_owner'};u.ownerSkin=true;Accounts.save();
}
function afterLogin(){tryOn=null;U().lv=U().lv||{};if(U().owner&&!U().ownerSkin)ownerSkin();if(!U().created)creator();else home('menu')}

/* إنشاء الشخصية */
const OPT={
  skin:['لون البشرة',['#ffe0bd','#f1c27d','#e0ac69','#c68642','#8d5524','#5c3a21']],
  hair:['قصة الشعر',[['short','قصير'],['long','طويل'],['spiky','شوكي'],['puff','كيرلي'],['none','بدون']]],
  hairColor:['لون الشعر',['#111111','#2b1b12','#7a3b12','#e8b84a','#c1121f','#2f6fed','#ec4899']],
  face:['الوجه',[['smile','مبتسم'],['happy','مبسوط'],['cool','واثق'],['wink','غمزة'],['wow','متفاجئ']]],
  shirtColor:['لون القميص',['#2f9e8f','#e5484d','#2f6fed','#ffd23f','#8b5cf6','#f4f4f4','#222222']],
  pantsColor:['لون البنطلون',['#34405c','#1b1c22','#8d6e53','#58b368','#9aa3af','#7f1d1d']]
};
function lookControls(){
  const mine={hair:['messy','مبعثر (الأونر)'],face:['calm','رايق (الأونر)']};
  return Object.entries(OPT).map(([k,[name,base]])=>[k,[name,U().owner&&mine[k]?[...base,mine[k]]:base]]).map(([k,[name,list]])=>`<div class="stack" style="gap:6px"><b>${name}</b><div class="row">${list.map(o=>Array.isArray(o)?`<button data-a="look" data-v="${k}:${o[0]}" ${press(U().look[k]===o[0])}>${o[1]}</button>`:`<button class="swatch" data-a="look" data-v="${k}:${o}" style="background:${o}" aria-label="${name} ${o}" ${press(U().look[k]===o)}></button>`).join('')}</div></div>`).join('');
}
function setLook(v){const [k,x]=v.split(':');U().look[k]=x;const map={shirtColor:'shirt',pantsColor:'pants'};if(map[k])delete U().equipped[map[k]];Accounts.save()}
function keepScroll(fn){const b=$('.body'),y=b?b.scrollTop:0;fn();const n=$('.body');if(n)n.scrollTop=y}
function creator(){
  mode='menu';
  screen(`<div class="panel side"><div class="head"><h2>اصنع شخصيتك</h2></div><div class="body">${lookControls()}<button class="primary" data-a="done">خلصت، ادخل اللعبة</button></div></div>`,
  {look(v){setLook(v);keepScroll(creator)},done(){U().created=true;Accounts.save();home('menu');toast('أهلاً '+U().name+'، رصيدك '+money(U().balance))}});
}

/* الرئيسية */
const TITLES={maps:'المراحل',shop:'المتجر',chars:'الشخصيات',avatar:'عدّل شخصيتك',build:'صناعة ماب',owner:'الأونر',account:'الحفظ'};
function home(t){
  if(t!==tab){tryOn=null}tab=t;mode='menu';const u=U();u.lv=u.lv||{};
  if(t==='menu'){
    const done=Object.keys(u.lv).filter(k=>k<Stages.NL&&u.lv[k]>0).length,n=Stages.next(u);
    screen(`<div class="title"><h1>${esc(CONFIG.gameName)}</h1><small>🌙 جمعة مباركة 🌙</small></div><div class="panel main"><div class="body">
    <div>${esc(u.name)}${u.owner?' (الأونر)':''}، المراحل المكتملة ${done}/${Stages.NL}</div>
    ${n<Stages.NL?`<button class="primary big" data-a="next">▶ كمّل: ${Stages.label(n)}</button>`:'<div>🏆 ختمت اللعبة! مبروك</div>'}
    <button class="primary big" data-a="tab" data-v="maps">🗺️ المراحل والمابات</button>
    <button class="primary big" data-a="tab" data-v="shop">🛍️ المتجر</button>
    <button class="primary big" data-a="tab" data-v="chars">🧑‍🎤 الشخصيات</button>
    <div class="row two"><button data-a="tab" data-v="build">🧱 صناعة ماب</button><button data-a="tab" data-v="owner">👑 الأونر</button><button data-a="tab" data-v="account">💾 الحفظ</button></div>
    <div><span class="money">🪙 ${money(u.balance)}</span></div></div></div>`,{tab:v=>home(v),next:()=>startStage(n)});
    return;
  }
  const views={maps:vMaps,shop:vShop,chars:vChars,avatar:vAvatar,build:vBuild,owner:vOwner,account:vAccount};
  const [html,actions]=views[t]();
  screen(`<div class="panel main sub"><div class="head"><button data-a="tab" data-v="menu">رجوع</button><h2>${TITLES[t]}</h2><span class="money">🪙 ${Number(u.balance).toLocaleString('en-US')}</span></div><div class="body">${html}</div></div>`,
  {tab:v=>home(v),...actions});
}
const refresh=()=>keepScroll(()=>home(tab));
function lvBtn(i,text){const u=U(),o=Stages.unlocked(i,u),st=u.lv[i]||0;return `<button class="lv" data-a="stage" data-v="${i}" ${o?'':'disabled'} aria-label="${Stages.label(i)}"><span>${o?text:'🔒'}</span><i>${st?'⭐'.repeat(st):'·'}</i></button>`}
const section=(name,color,inner)=>`<div class="world"><b style="background:${color}">${esc(name)}</b><div class="row">${inner}</div></div>`;
function vMaps(){
  const u=U(),F=FRIDAY,stars=Object.values(u.lv).reduce((a,b)=>a+(Number(b)||0),0);
  const worlds=F.worlds.map((w,k)=>section(w.n,F.WC[k],[0,1,2].map(j=>lvBtn(k*3+j,k*3+j+1)).join('')+(k===0?'<button class="lv" data-a="stage" data-v="-1" aria-label="بلا نهاية"><span>♾️</span><i>'+(u.endBest||0)+'</i></button>':''))).join('');
  const big=F.CHN.map((n,c)=>section('📖 الفصل '+(c+1)+': '+n,F.WC[9],[0,1,2,3,4,5].map(j=>lvBtn(27+c*6+j,j===5?'⚔️':c*6+j+1)).join(''))).join('');
  const free=Maps.all().map(m=>`<div class="card"><h3>${esc(m.name)}</h3><div>${esc(m.desc||'')}</div><div class="muted">العملات: ${(m.coins||[]).length}${m.local?'، محفوظ في جهازك':''}${u.best[m.id]?'، أفضل وقت: '+u.best[m.id].toFixed(1)+' ث':''}</div><button class="primary" data-a="play" data-v="${esc(m.id)}">العب</button></div>`).join('');
  return [`<div class="gold">⭐ ${stars} / ${(Stages.NL+12)*3}</div><h3 class="gold">مابات حرة</h3>${free}<h3 class="gold">المراحل</h3>${worlds}<h3 class="gold">القصة الكبرى 🌟</h3>${big}`,
  {play:id=>play(Maps.all().find(m=>m.id===id),false),stage:v=>startStage(+v)}];
}
function vChars(){
  const u=U(),cur=u.chr===1&&u.c1?1:u.chr===2&&u.c2?2:0;
  const card=(chr,name,story)=>{const open=chr===0||!!(chr===1?u.c1:u.c2);return `<div class="card"><h3>${open?name:'❓ ؟؟؟'}</h3>${open?(cur===chr?'<div class="gold">✅ مختارة</div>':`<button class="primary" data-a="pick" data-v="${chr}">اختيار</button>`):'<div>🔒 مقفل، أنقذه بإكمال حكايته (6 مراحل)</div>'}${story}</div>`};
  const tale=(base,name)=>`<div class="gold">📖 ${name}</div><div class="row">${[0,1,2,3,4,5].map(j=>lvBtn(base+j,j===5?'⚔️':j+1)).join('')}</div>`;
  const colors=(key,list)=>`<div class="row">${list.map(c=>`<button class="swatch" data-a="col" data-v="${key}:${c}" style="background:${c}" aria-label="لون ${c}" ${press(u[key]===c)}></button>`).join('')}</div>`;
  return [card(0,'👤 شخصيتك','<button data-a="tab" data-v="avatar">عدّل الشكل</button>')
   +card(1,'👳 صالح',(u.c1?'<div class="muted">لون الثوب ونقشته</div>'+colors('tb',['#1d1f27','#f4f1ea','#d8cbb0','#8a93a6','#2f4b8a','#2e7d4f','#7a1f2b'])+`<div class="row"><button data-a="col" data-v="tp:stripe">مقلّم</button><button data-a="col" data-v="tp:dots">منقّط</button><button data-a="col" data-v="tp:">سادة</button></div>`:'')+tale(100,'حكاية صالح'))
   +card(2,'🏖️ حسين',(u.c2?colors('hb',['#f6f3ea','#2f4b8a','#e8503a','#2e9e5b','#f2c230','#7c4dff','#222222']):'')+tale(200,'حكاية حسين'))
   +'<div class="card"><h3>❓ ؟؟؟</h3><div>🔒 مقفل، قريبًا</div></div>'+(u.owner?'<button data-a="all">👑 أونر: افتح كل المراحل والشخصيات</button>':''),
  {pick(v){u.chr=+v;Accounts.save();refresh()},col(v){const [k,c]=v.split(':');u[k]=c;if(k!=='hb')u.chr=1;else u.chr=2;Accounts.save();refresh()},stage:v=>startStage(+v),all(){u.allOpen=true;u.c1=u.c2=true;Accounts.save();toast('انفتح كل شي');refresh()}}];
}
const TYPE_NAMES={shirt:'ملابس علوية',pants:'بناطيل',hat:'قبعات',glasses:'للوجه',neck:'للرقبة',back:'للظهر'};
function vShop(){
  const u=U(),list=Items.all().filter(i=>!i.hidden&&(!i.ownerOnly||u.owner)&&(shopType==='all'||i.type===shopType));
  return [`<div class="card"><b>❤️ قلب إضافي دائم في كل مرحلة</b>${u.heart?'<div class="gold">✅ مملوك</div>':`<button class="primary" data-a="heart" ${u.balance<5000?'disabled':''}>اشترِ بـ ${money(5000)}</button>`}</div><div class="row">${[['all','الكل'],...Object.entries(TYPE_NAMES)].map(([k,n])=>`<button data-a="type" data-v="${k}" ${press(shopType===k)}>${n}</button>`).join('')}</div>
  <div class="muted">اضغط على القطعة عشان تجربها على شخصيتك.</div>
  <div class="grid">${list.map(i=>{const own=u.owned.includes(i.id),on=u.equipped[i.type]===i.id;return `<div class="card item"><button class="chip" data-a="try" data-v="${esc(i.id)}" style="background:linear-gradient(135deg,${esc(i.c)} 65%,${esc(i.c2||i.c)} 65%)" aria-label="جرّب ${esc(i.name)}"></button><b>${esc(i.name)}</b>
  <span class="muted">${own?'عندك':money(i.price)}</span>${own?`<button class="${on?'':'blue'}" data-a="wear" data-v="${esc(i.id)}">${on?'افصخ':'البس'}</button>`:`<button class="primary" data-a="buy" data-v="${esc(i.id)}" ${u.balance<i.price?'disabled':''}>اشترِ</button>`}</div>`}).join('')}</div>`,
  {heart(){if(u.heart||u.balance<5000)return;u.balance-=5000;u.heart=true;Accounts.save();toast('صار عندك قلب زيادة');refresh()},type:v=>{shopType=v;home('shop')},try:id=>{const i=Items.get(id);tryOn={...(tryOn||{}),[i.type]:id};toast('تجربة: '+i.name)},
   buy(id){const i=Items.get(id);if(u.owned.includes(id)||u.balance<i.price)return;u.balance-=i.price;u.owned.push(id);u.equipped[i.type]=id;tryOn=null;Accounts.save();Game.beep(784,.2,'triangle',.08,400);toast('اشتريت '+i.name);refresh()},
   wear(id){const i=Items.get(id);if(u.equipped[i.type]===id)delete u.equipped[i.type];else u.equipped[i.type]=id;tryOn=null;Accounts.save();refresh()}}];
}
function vAvatar(){return [lookControls()+'<button data-a="strip">افصخ كل الملابس المشتراة</button>',{look(v){setLook(v);refresh()},strip(){U().equipped={};Accounts.save();toast('تم')}}]}

/* المحرر من القائمة */
function ownerOnly(){return [`<div class="card"><h3>للأونر فقط</h3><div>فعّل صلاحية الأونر برمزك السري.</div><button class="primary" data-a="tab" data-v="owner">تفعيل الأونر</button></div>`,{}]}
function vBuild(){
  if(!U().owner)return ownerOnly();
  const local=Maps.local();
  return [`<button class="primary" data-a="new">ماب جديد</button>
  ${local.map(m=>`<div class="card"><h3>${esc(m.name)}</h3><div class="row"><button class="blue" data-a="edit" data-v="${esc(m.id)}">عدّل</button><button data-a="del" data-v="${esc(m.id)}">احذف</button></div></div>`).join('')}
  <div class="card"><b>انسخ ماب جاهز وعدّل عليه</b><div class="row">${Maps.builtIn.map(m=>`<button data-a="copy" data-v="${esc(m.id)}">${esc(m.name)}</button>`).join('')}</div></div>
  <div class="card"><b>استيراد ماب</b><textarea id="imp" aria-label="محتوى ملف الماب" placeholder="الصق محتوى ملف الماب"></textarea><button data-a="import">استورد</button></div>`,
  {new:()=>edit(null),edit:id=>edit(Maps.local().find(m=>m.id===id)),
   copy(id){const m=JSON.parse(JSON.stringify(Maps.builtIn.find(x=>x.id===id)));m.id='map_'+Date.now().toString(36);m.name+=' (نسخة)';edit(m)},
   del(id,el){if(el.dataset.sure){Maps.remove(id);refresh()}else{el.dataset.sure=1;el.textContent='متأكد؟ اضغط مرة ثانية';el.className='danger'}},
   import(){const m=Editor.parse($('#imp').value);if(!m)return toast('الملف مو صحيح');Maps.saveLocal(m);toast('انضاف الماب');refresh()}}];
}

/* لوحة الأونر */
function vOwner(){
  const u=U();
  if(!u.owner)return [`<div class="card"><h3>تفعيل الأونر</h3><label>الرمز السري<input id="oc" type="password" autocomplete="off"></label><div class="err" id="e"></div><button class="primary" data-a="unlock">فعّل</button></div>`,
    {unlock(){if(sha256($('#oc').value.trim())!==CONFIG.ownerCodeHash){$('#e').textContent='الرمز غلط';return}u.owner=true;ownerSkin();toast('صرت الأونر ولبست شخصيتك الخاصة');refresh()}}];
  const accs=Object.entries(Accounts.all());
  return [`<div class="card"><h3>شخصية الأونر</h3><button class="blue" data-a="skin">البس شخصيتي الخاصة</button></div>
  <div class="card"><h3>تزويد ${esc(CONFIG.currency)}</h3><label>الحساب<select id="who">${accs.map(([k,a])=>`<option value="${esc(k)}" ${a.name===u.name?'selected':''}>${esc(a.name)}</option>`).join('')}</select></label>
  <label>الكمية<input id="amt" type="number" min="1" value="1000" inputmode="numeric"></label>
  <div class="row"><button class="primary" data-a="give" data-v="1">أضف</button><button data-a="give" data-v="-1">اخصم</button></div></div>
  <div class="card"><h3>قطعة ملابس جديدة</h3><label>الاسم<input id="in" maxlength="24"></label>
  <label>الشكل<select id="it">${styleList().map((s,i)=>`<option value="${i}">${s[2]}</option>`).join('')}</select></label>
  <div class="row"><label>اللون<input id="c1" type="color" value="#2f6fed"></label><label>لون ثاني<input id="c2" type="color" value="#ffffff"></label></div>
  <label>السعر<input id="pr" type="number" min="0" value="100" inputmode="numeric"></label><button class="primary" data-a="mk">أضف للمتجر</button>
  ${Items.custom().length?`<div class="row">${Items.custom().map(i=>`<button data-a="rm" data-v="${esc(i.id)}">احذف ${esc(i.name)}</button>`).join('')}</div><button data-a="exp">صدّر ملف items.js</button><div class="muted">ارفعه مكان data/items.js في جيت هاب عشان يطلع للكل.</div>`:''}</div>
  <div class="card"><h3>رمز أونر جديد</h3><input id="nc" aria-label="الرمز الجديد" placeholder="اكتب رمز طويل"><button data-a="hash">طلّع البصمة</button><input id="nh" readonly dir="ltr" aria-label="البصمة"><div class="muted">الصق البصمة في ownerCodeHash داخل js/config.js.</div></div>`,
  {skin(){ownerSkin();tryOn=null;toast('لبست شخصية الأونر');refresh()},give(sign){const k=$('#who').value,n=Math.floor(Number($('#amt').value));if(!(n>0))return toast('اكتب كمية صحيحة');const all=Accounts.all(),t=Accounts.key(u.name)===k?u:all[k];t.balance=Math.max(0,Math.min(1e12,t.balance+n*sign));if(t===u)Accounts.save();else Store.set('accounts',all);Game.beep(988,.15,'square',.05,400);toast('رصيد '+t.name+': '+money(t.balance));refresh()},
   mk(){const name=$('#in').value.trim(),s=styleList()[$('#it').value],price=Math.max(0,Math.floor(Number($('#pr').value)||0));if(!name)return toast('اكتب اسم القطعة');const c=Store.get('items',[]);c.push({id:'cu_'+Date.now().toString(36),type:s[0],style:s[1],name,price,c:$('#c1').value,c2:$('#c2').value});Store.set('items',c);toast('انضافت للمتجر');refresh()},
   rm(id){Store.set('items',Items.custom().filter(i=>i.id!==id));refresh()},
   exp(){saveFile('items.js','/* ملابس المتجر */\nwindow.ITEMS = '+JSON.stringify(Items.all(),null,1)+';\n')},
   hash(){const v=$('#nc').value.trim();if(v.length<8)return toast('خله 8 خانات على الأقل');$('#nh').value=sha256(v);$('#nh').select()}}];
}
function styleList(){return [['shirt','plain','تيشيرت'],['shirt','stripes','فنيلة مخططة'],['shirt','jersey','فنيلة رياضية'],['shirt','hoodie','هودي'],['shirt','suit','بدلة'],['shirt','thobe','ثوب'],['shirt','armor','درع'],['pants','plain','بنطلون'],['hat','cap','كاب'],['hat','shemagh','شماغ'],['hat','crown','تاج'],['hat','tophat','قبعة طويلة'],['hat','phones','سماعات'],['hat','halo','حلقة'],['glasses','shades','نظارة شمسية'],['glasses','visor','نظارة سايبر'],['back','bag','شنطة'],['back','cape','عباءة'],['back','bisht','بشت'],['back','sword','سيف'],['back','wings','أجنحة'],['neck','neckphones','سماعات رقبة'],['shirt','star','تيشيرت نجمة'],['shirt','bolt','تيشيرت برق'],['hat','kufi','طاقية'],['hat','wiz','قبعة ساحر'],['glasses','mus','شنب'],['glasses','beard','لحية'],['back','jet','جيت باك'],['back','shield','درع']]}
function vAccount(){
  const u=U();
  return [`<div class="card"><h3>${esc(u.name)}</h3><div>الرصيد: ${money(u.balance)}</div><div>القطع اللي عندك: ${u.owned.length}</div></div>
  <div class="card"><b>كود الحفظ</b><div class="muted">انسخه واحفظه. تقدر تسترجع فيه حسابك بأي جهاز.</div><button data-a="code">طلّع الكود</button><textarea id="sc" readonly aria-label="كود الحفظ" hidden></textarea></div>
  <div class="row"><button class="danger" data-a="out">تسجيل خروج</button></div>`,
  {code(){const t=$('#sc');t.hidden=false;t.value=Accounts.exportCode();copy(t)},out(){Accounts.logout();auth('login')}}];
}
function copy(t){t.select();const fail=()=>toast('حدّد النص وانسخه');try{navigator.clipboard.writeText(t.value).then(()=>toast('انتسخ'),fail)}catch(e){fail()}}
function saveFile(name,text){
  const show=()=>{const d=document.createElement('div');d.className='panel modal';d.innerHTML=`<div class="head"><h2>${esc(name)}</h2></div><div class="body"><div>انسخ المحتوى والصقه في ملف بنفس الاسم.</div><textarea readonly aria-label="محتوى الملف"></textarea><div class="row"><button class="primary">انسخ</button><button>إغلاق</button></div></div>`;
    const t=d.querySelector('textarea');t.value=text;const [c,x]=d.querySelectorAll('button');c.onclick=e=>{e.stopPropagation();copy(t)};x.onclick=e=>{e.stopPropagation();d.remove()};ui.appendChild(d)};
  if(window.claude){if(downloads)downloads.save({filename:name,data:text}).catch(show);else show();return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

/* التحكم باللمس */
function stick(){
  const j=$('.joy');if(!j)return;const knob=j.firstElementChild;let id=null;
  const move=e=>{if(e.pointerId!==id)return;const r=j.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/45,y=(e.clientY-r.top-r.height/2)/45;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}Game.input.joy=[x,-y];knob.style.transform=`translate(${x*38}px,${y*38}px)`};
  const end=e=>{if(e.pointerId!==id)return;id=null;Game.input.joy=[0,0];knob.style.transform=''};
  j.onpointerdown=e=>{id=e.pointerId;j.setPointerCapture(id);move(e)};j.onpointermove=move;j.onpointerup=j.onpointercancel=end;
}
function hold(el,on,off){el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);on()};el.onpointerup=el.onpointercancel=off}
function clearInput(){Game.input.act=false;Game.input.keys.clear();Game.input.joy=[0,0];Game.input.jump=false;Editor.E.up=0}

/* اللعب */
const labelsEl=document.createElement('div');labelsEl.id='labels';document.getElementById('app').insertBefore(labelsEl,ui);
function showLabels(list){while(labelsEl.children.length<list.length)labelsEl.appendChild(document.createElement('span'));
  [...labelsEl.children].forEach((el,i)=>{const l=list[i],q=l&&Gfx.project(l[0]);el.hidden=!q;if(q){if(el.textContent!==l[1])el.textContent=l[1];el.style.transform=`translate(${q[0]}px,${q[1]}px) translate(-50%,-50%)`}})}
function modal(title,inner,actions){const d=document.createElement('div');d.className='panel modal';d.innerHTML=`<div class="head"><h2>${title}</h2></div><div class="body">${inner}</div>`;d.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-m]');if(b)actions[b.dataset.m]()};ui.appendChild(d);clearInput()}
function talk(who,lines,done){
  clearInput();const d=document.createElement('div');d.className='panel dialog';d.innerHTML='<div class="body"><b class="gold"></b><div class="line" aria-live="polite"></div><button class="primary">التالي</button></div>';
  let i=0;const [w,l]=[d.querySelector('b'),d.querySelector('.line')],btn=d.querySelector('button');w.textContent=who;l.textContent=lines[0];
  btn.onclick=e=>{e.stopPropagation();if(++i<lines.length){l.textContent=lines[i];Game.beep(660,.05,'triangle',.05)}else{d.remove();done()}};ui.appendChild(d);btn.focus();
}
function startStage(i){if(i>=0&&!Stages.unlocked(i,U()))return;play(Stages.build(i),false)}
function play(map,editorTest){
  playingMap=map;fromEditor=editorTest;clearInput();mode='play';clock=0;
  const st=map.stage!==undefined,i=map.stage,me=U();
  const pay=n=>{if(!fromEditor){me.balance+=n;Accounts.save();hud()}};
  ui.innerHTML='';
  const lose=()=>modal('انتهت المحاولة 💔',`<div>جمعت ${Game.state.collected}، رصيدك ${money(me.balance)}</div><div class="row"><button class="primary" data-m="again">مرة ثانية</button><button data-m="maps">المراحل</button><button data-m="shop">المتجر</button></div>`,{again:()=>st?startStage(i):play(playingMap,fromEditor),maps:()=>leave('maps'),shop:()=>leave('shop')});
  const win=(stars)=>{
    const g=Game.state;g.done=true;if(!stars)stars=1+(!g.coins.length||g.coins.filter(c=>c.got).length>=g.coins.length*.5?1:0)+(g.hurts===0?1:0);
    const reward=i<0?0:20+(i>=200?i-200:i>=100?i-100:i)*5;me.balance+=reward;if(i>=0)me.lv[i]=Math.max(me.lv[i]||0,stars);
    let extra='';if(i===105){me.c1=true;me.chr=1;extra='<div class="gold">أنقذت صالح، وانفتحت شخصيته 👳</div>'}if(i===205){me.c2=true;me.chr=2;extra='<div class="gold">أنقذت حسين، وانفتحت شخصيته 🏖️</div>'}
    Accounts.save();[523,659,784,1046].forEach((f,k)=>setTimeout(()=>Game.beep(f,.18,'triangle',.08),k*110));
    const n=i+1,hasNext=i>=0&&n!==Stages.NL&&n!==106&&n!==206;
    modal('🏁 مبروك! أنهيت المرحلة',`<div class="stars">${'⭐'.repeat(stars)}</div><div>مكافأة ${money(reward)}، رصيدك ${money(me.balance)}</div>${extra}<div class="row">${hasNext?'<button class="primary" data-m="next">المرحلة التالية ▶</button>':''}<button data-m="again">أعدها</button><button data-m="maps">المراحل</button></div>`,{next:()=>startStage(n),again:()=>startStage(i),maps:()=>leave('maps')});
  };
  const hooks={toast,lives:3+(me.heart?1:0),lose,coin(){pay(st?1:CONFIG.coinValue);hud()},
    finish(time,deaths){
      if(st)return win();
      let reward=0;if(!fromEditor){reward=Math.max(0,Math.min(1000,Number(map.reward)||0));me.balance+=reward;if(!me.best[map.id]||time<me.best[map.id])me.best[map.id]=time;Accounts.save()}
      hud();modal('وصلت للنهاية',`<div>الوقت: <b>${time.toFixed(1)} ثانية</b></div><div>مرات الرجوع: ${deaths}</div><div>${fromEditor?'هذي تجربة، ما فيه جائزة.':'الجائزة: <b>'+money(reward)+'</b>'}</div><div class="row"><button class="primary" data-m="again">العب من جديد</button><button data-m="exit">خروج</button></div>`,{again:()=>play(playingMap,fromEditor),exit:()=>leave('maps')})},
    stage:{toast,talk,win,coins:pay,rebuild:()=>{hudHTML();hud()}}};
  Game.start(map,hooks);hudHTML();
  if(map.mode==='quest'){const d=ui.querySelector('.banner');if(d)d.remove()}
  hud();
}
function leave(t){clearInput();if(fromEditor){editorUI();mode='edit';Game.cam.dist=22;Game.cam.pitch=.7}else home(t||'maps')}
function hudHTML(){
  const map=Game.state.m;
  const keep=[...ui.querySelectorAll('.dialog,.modal')];
  screen(`<div class="hud"><div class="row"><button data-a="exit">${fromEditor?'ارجع للمحرر':'خروج'}</button><button data-a="reset">رجوع للنقطة</button></div><div class="row"><span class="tag" id="hearts"></span><span class="tag" id="stats"></span><span class="money" id="bal"></span></div></div>
  <div class="banner"><h1>${esc(map.name)}</h1><div>${esc(map.desc||'')}</div><div class="hint">الحركة: العصا أو WASD، القفز: مسافة، اسحب الشاشة لتدوير الكاميرا${map.action?'، الزر الخاص: F':''}</div></div>
  <div class="joy" aria-label="عصا الحركة"><i></i></div><button class="jumpbtn">قفز</button>${map.action?`<button class="actbtn">${esc(map.action)}</button>`:''}`,
  {exit:()=>leave('maps'),reset(){const g=Game.state;g.pos=[...g.spawn];g.vel=[0,0,0]}});
  keep.forEach(e=>ui.appendChild(e));
  if(map.mode==='boss'||map.mode==='quest'){const d=$('.banner');if(d)d.remove()}
  stick();hold($('.jumpbtn'),()=>Game.input.jump=true,()=>Game.input.jump=false);const a=$('.actbtn');if(a)hold(a,act,()=>Game.input.act=false);
}
function act(){Game.input.act=true;if(!$('.dialog')&&!$('.modal'))Stages.action(Game.state)}
function hud(){const g=Game.state,s=$('#stats');if(!s||!g)return;const st=g.m.stage!==undefined;
  s.textContent=st?Stages.status(g):`العملات ${g.collected}/${g.coins.length}، الوقت ${Math.floor(g.time)} ث`;
  const h=$('#hearts');h.hidden=!st;h.textContent='❤️'.repeat(Math.max(0,g.lives));$('#bal').textContent='🪙 '+Number(U().balance).toLocaleString('en-US');
  if(g.m.stage===-1){const d=Math.max(0,Math.floor(-g.pos[2]));if(d>(U().endBest||0)){U().endBest=d;Accounts.save()}s.textContent+='، المسافة '+d}}

/* المحرر */
function edit(map){clearInput();Editor.open(map);mode='edit';editorUI()}
const TOOL_NAMES=[['add','أضف'],['erase','امسح'],['paint','لوّن'],['coin','عملة'],['spawn','نقطة البداية']];
function editorUI(){
  const E=Editor.E,m=E.map;
  const old=$('.tools'),y=old?old.scrollTop:0;
  screen(`<div class="edbar"><button data-a="back">خروج</button><button class="primary" data-a="save">احفظ</button><button class="blue" data-a="test">جرّب</button><button data-a="undo">تراجع</button><button data-a="export">صدّر لجيت هاب</button><button data-a="opts">إعدادات الماب</button></div>
  <div class="tools"><div class="row">${TOOL_NAMES.map(([k,n])=>`<button data-a="tool" data-v="${k}" ${press(E.tool===k)}>${n}</button>`).join('')}</div>
  ${E.tool==='add'?`<div class="row">${Object.entries(Game.TYPES).map(([k,n])=>`<button data-a="bt" data-v="${k}" ${press(E.type===k)}>${n}</button>`).join('')}</div>
  <div class="row">${Editor.SIZES.map((s,i)=>`<button data-a="size" data-v="${i}" ${press(E.size===i)} dir="ltr">${s.join('×')}</button>`).join('')}</div>`:''}
  ${E.tool==='add'||E.tool==='paint'?`<div class="row">${Editor.COLORS.map(c=>`<button class="swatch" style="background:${c}" data-a="color" data-v="${c}" aria-label="لون ${c}" ${press(E.color===c)}></button>`).join('')}</div>`:''}
  <div class="muted">المس مكعب أو الأرض للتنفيذ. اسحب لتدوير الكاميرا. العصا للتحرك.</div></div>
  <div class="joy" aria-label="عصا التحرك"><i></i></div><div class="updown"><button id="up">فوق</button><button id="dn">تحت</button></div>`,
  {tool:v=>{E.tool=v;editorUI()},bt:v=>{E.type=v;editorUI()},size:v=>{E.size=+v;editorUI()},color:v=>{E.color=v;editorUI()},
   undo(){Editor.undo();toast('تراجعت')},
   save(){toast(Maps.saveLocal(E.map)?'انحفظ الماب':'ما قدرت أحفظ، صدّر الملف')},
   test(){play(E.map,true)},
   export(){const f=E.map.id.replace(/[^a-z0-9_-]/gi,'');saveFile(f+'.js',Editor.toFile(E.map));toast('ارفعه في maps وأضف '+f+' في maps/list.js')},
   back(_,el){if(el.dataset.sure){clearInput();home('build')}else{el.dataset.sure=1;el.textContent='تأكد إنك حفظت، اضغط مرة ثانية'}},
   opts(){const d=document.createElement('div');d.className='panel modal';d.innerHTML=`<div class="head"><h2>إعدادات الماب</h2></div><div class="body"><label>الاسم<input id="mn" maxlength="30"></label><label>الوصف<input id="md" maxlength="100"></label><label>لون السماء<input id="ms" type="color"></label><label>جائزة النهاية<input id="mr" type="number" min="0" max="1000"></label><button class="primary" data-a="ok">تم</button></div>`;
     ui.appendChild(d);$('#mn').value=m.name;$('#md').value=m.desc||'';$('#ms').value=m.sky;$('#mr').value=m.reward||0},
   ok(){const M_=Editor.E.map;M_.name=$('#mn').value.trim()||'ماب بدون اسم';M_.desc=$('#md').value;M_.sky=$('#ms').value;M_.reward=Math.max(0,Math.min(1000,+$('#mr').value||0));editorUI()}});
  $('.tools').scrollTop=y;stick();hold($('#up'),()=>E.up=1,()=>E.up=0);hold($('#dn'),()=>E.up=-1,()=>E.up=0);
}

/* الكاميرا والكيبورد */
const pts=new Map();let drag=0,pinch=0;
const cv=Gfx.canvas;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)drag=0;else drag=99;pinch=0;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()});
cv.addEventListener('pointermove',e=>{
  if(mode==='edit'&&e.pointerType==='mouse')Editor.E.hover=[e.clientX,e.clientY];
  const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom((pinch-d)*.05);pinch=d;return}
  drag+=Math.abs(dx)+Math.abs(dy);
  if(mode==='menu')stageYaw+=dx*.01;
  else if(drag>8){Game.cam.yaw-=dx*.006;Game.cam.pitch=Math.max(-.25,Math.min(1.4,Game.cam.pitch+dy*.005))}
});
const lift=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(e.type==='pointerup'&&mode==='edit'&&drag<=8&&e.button!==2&&!$('.modal')){const msg=Editor.tap(e.clientX,e.clientY);if(msg)toast(msg)}};
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
function zoom(d){if(mode==='play'||mode==='edit')Game.cam.dist=Math.max(4,Math.min(mode==='edit'?70:22,Game.cam.dist+d))}
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.sign(e.deltaY)*1.2)},{passive:false});
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||(mode!=='play'&&mode!=='edit'))return;Game.input.keys.add(e.code);if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();if(mode==='edit'&&e.code==='KeyZ'&&(e.ctrlKey||e.metaKey))Editor.undo()});
addEventListener('keydown',e=>{if(mode==='play'&&(e.code==='KeyF'||e.code==='Enter')&&!e.repeat&&e.target.tagName!=='BUTTON')act()});
addEventListener('keyup',e=>{if(e.code==='KeyF'||e.code==='Enter')Game.input.act=false;Game.input.keys.delete(e.code);if(e.code==='Space')e.preventDefault()});
addEventListener('blur',clearInput);

/* منصة العرض في القوائم */
const GUEST={look:{skin:'#e8b07a',hair:'messy',hairColor:'#272125',face:'calm',shirtColor:'#f2f0f3',pantsColor:'#1b1c22'},equipped:{shirt:'sh_owner',neck:'nk_owner'}};
const NIGHT='radial-gradient(circle at 79% 13%,#5e4a80 0 31px,transparent 32px),radial-gradient(circle at calc(79% - 16px) calc(13% + 8px),#ffe9a8 0 33px,transparent 34px),radial-gradient(1.5px 1.5px at 12% 9%,#fff 99%,transparent),radial-gradient(1.5px 1.5px at 31% 22%,#fff 99%,transparent),radial-gradient(2px 2px at 63% 6%,#fff 99%,transparent),radial-gradient(1.5px 1.5px at 90% 31%,#fff 99%,transparent),radial-gradient(1.5px 1.5px at 7% 38%,#fff 99%,transparent),radial-gradient(2px 2px at 47% 17%,#fff 99%,transparent),linear-gradient(#1b2a4a,#7a4f8a 42%,#f2a65a 74%,#ffd98a)';
function stage(){
  const introMode=mode==='intro',small=!introMode&&tab==='menu';
  const opt={fov:.85,shiftY:introMode?-.38:small?.43:.6,grad:NIGHT};
  Gfx.begin('#7a4f8a',[0,2.6,introMode?11:small?12.5:9],[0,1.35,0],opt);
  Gfx.box([0,-1,0],[90,1,60],'#3b2a52');Gfx.box([0,-.25,0],[3.2,.5,3.2],'#4a3260');Gfx.box([0,-.45,0],[3.5,.1,3.5],'#ffc46b',{glow:.8});
  [[-7,1,-6,2,2,2],[7,2,-8,2,4,2],[-10,3,-12,3,6,3],[10,.5,-3,1,1,1],[-4,.5,-9,3,1,2]].forEach(([x,y,z,w,h,d])=>Gfx.box([x,y-.5,z],[w,h,d],'#6b5a80'));
  for(let i=0;i<16;i++)Gfx.box([Math.sin(i*7.3)*7,1+((i*.73+clock*.12)%4),-3-(i%5)*2],[.07,.07,.07],'#ffe08a',{glow:1,edge:0});
  [-1,1].forEach((s,i)=>Game.drawCoin([s*2.4,1+i*.6,-1],clock));
  const me=U();
  drawHero(me||GUEST,[0,0,0],introMode?Math.sin(clock*.8)*.5:stageYaw,{t:clock,walk:0},me?{...me.equipped,...(tryOn||{})}:GUEST.equipped);
}
let last=performance.now(),acc=0,hudT=0;
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;
  if(mode!=='play')showLabels([]);
  if(mode==='play'){acc+=dt;while(acc>=1/120){Game.step(1/120);acc-=1/120}showLabels(Game.render(U()));if((hudT+=dt)>.25){hudT=0;hud()}}
  else if(mode==='edit'){Editor.update(dt);Editor.render(U())}
  else stage();
  requestAnimationFrame(loop);
}
function loadMaps(done){
  if(window.MAPS_INLINE)return done();
  let i=0;(function next(){const f=window.MAP_FILES[i++];if(!f)return done();const s=document.createElement('script');s.src='maps/'+encodeURIComponent(f)+'.js';s.onload=next;s.onerror=()=>{console.warn('ما لقيت الماب',f);next()};document.body.appendChild(s)})();
}
loadMaps(()=>{
  if(!Gfx.ok){ui.innerHTML='<div class="intro"><p>متصفحك ما يدعم WebGL. جرّب متصفح ثاني.</p></div>';return}
  intro();requestAnimationFrame(loop);
  const mu=document.createElement('button');mu.id='mu';let off=Store.get('mute',false);if(off)Game.toggleMute();const paint=()=>{mu.textContent=off?'🔇':'🔊';mu.setAttribute('aria-label',off?'شغّل الصوت':'اكتم الصوت')};paint();
  mu.onclick=()=>{off=Game.toggleMute();Store.set('mute',off);paint();mu.blur()};document.getElementById('app').appendChild(mu);
  const song=[0,2,4,2,3,4,2,1],scale=[0,2,4,7,9];let n=0;setInterval(()=>{if(!audioOK||document.hidden||mode==='intro')return;const k=n++%16;Game.beep(261.6*Math.pow(2,(scale[song[k%8]]+(k>7?12:0))/12),.22,'triangle',.018)},270);
});
window.App={play,home,edit,get mode(){return mode}};
})();
