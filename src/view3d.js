// Rendered 3D view for Cabinets. Input is plain data from scene3D() in index.html (mm); build: see README.
import {Scene,PerspectiveCamera,WebGLRenderer,Group,Mesh,BoxGeometry,CylinderGeometry,TorusGeometry,ExtrudeGeometry,ShapeGeometry,Shape,PlaneGeometry,MeshStandardMaterial,MeshBasicMaterial,LineSegments,LineBasicMaterial,EdgesGeometry,CanvasTexture,RepeatWrapping,SRGBColorSpace,DirectionalLight,HemisphereLight,Vector3,Vector2,Box3,Raycaster,NeutralToneMapping,PCFShadowMap,PMREMGenerator,Color} from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const M=v=>v/1000;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shade=(hex,f)=>{const c=new Color(hex);f<0?c.lerp(new Color('#000'),-f):c.lerp(new Color('#fff'),f);return '#'+c.getHexString()};
const lum=hex=>{const n=parseInt(hex.slice(1),16);return (.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255};
const texCache=new Map();
function canvasTex(key,w,h,draw){if(texCache.has(key))return texCache.get(key);const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;t.colorSpace=SRGBColorSpace;t.anisotropy=8;texCache.set(key,t);return t}
// 1 texture = 0.6 m across the grain by 1.2 m along it; tiles both ways
const wood=col=>canvasTex('w'+col,512,1024,(g,w,h)=>{const r=rng(7);g.fillStyle=col;g.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){const x=r()*w,bw=20+r()*70;for(const o of[-w,0,w]){const gr=g.createLinearGradient(x+o-bw,0,x+o+bw,0),c=shade(col,r()<.6?-.22:.16);gr.addColorStop(0,c+'00');gr.addColorStop(.5,c+'66');gr.addColorStop(1,c+'00');g.fillStyle=gr;g.fillRect(x+o-bw,0,bw*2,h)}}
  for(let i=0;i<230;i++){const x=r()*w,a=1+r()*7,p=r()*6.28,k=1+Math.floor(r()*2);g.strokeStyle=shade(col,-.25-r()*.25);g.globalAlpha=.08+r()*.24;g.lineWidth=.5+r()*1.5;for(const o of[-w,0,w]){g.beginPath();for(let y=0;y<=h;y+=16)g.lineTo(x+o+a*Math.sin(p+y/h*6.2832*k),y);g.stroke()}}
  g.globalAlpha=1});
const stone=(col,amt)=>canvasTex('s'+col+amt,512,512,(g,w,h)=>{const r=rng(3);g.fillStyle=col;g.fillRect(0,0,w,h);for(let i=0;i<9000*amt;i++){g.fillStyle=shade(col,r()<.5?-.35*r():.45*r());g.globalAlpha=.25+r()*.5;const s=.6+r()*2.2;g.fillRect(r()*w,r()*h,s,s)}g.globalAlpha=1});
const planks=col=>canvasTex('p'+col,1024,1024,(g,w,h)=>{const r=rng(5),n=6;for(let i=0;i<n;i++){const y=i*h/n,cut=r()*w;for(const[x0,x1]of[[0,cut],[cut,w]]){g.fillStyle=shade(col,(r()-.55)*.22);g.fillRect(x0,y,x1-x0,h/n);for(let j=0;j<26;j++){g.strokeStyle=shade(col,-.35);g.globalAlpha=.05+r()*.13;g.beginPath();const yy=y+r()*h/n;g.moveTo(x0,yy);g.bezierCurveTo(x0+(x1-x0)*.3,yy+r()*6-3,x0+(x1-x0)*.6,yy+r()*6-3,x1,yy);g.stroke()}g.globalAlpha=.45;g.strokeStyle=shade(col,-.5);g.strokeRect(x0,y,x1-x0,h/n);g.globalAlpha=1}}});
const tiles=col=>canvasTex('t'+col,512,512,(g,w,h)=>{const r=rng(9);g.fillStyle=col;g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=shade(col,(r()-.5)*.14);g.globalAlpha=.35;g.fillRect(r()*w,r()*h,2+r()*5,2+r()*3)}g.globalAlpha=1;g.strokeStyle=shade(col,-.2);g.lineWidth=4;g.strokeRect(0,0,w,h)});

function mats(f){
  const board=(b,k)=>new MeshStandardMaterial({color:b.grain?'#fff':b.col,map:b.grain?wood(b.col):null,roughness:b.gloss?.12:.55,metalness:0,envMapIntensity:b.gloss?1:.6});
  const std=(color,roughness,metalness=0,o={})=>new MeshStandardMaterial({color,roughness,metalness,...o});
  return {front:board(f.front),carc:board(f.carcass),back:std('#f1f0ec',.8),
    top:new MeshStandardMaterial({color:'#fff',map:f.top.kind==='wood'?wood(f.top.col):stone(f.top.col,f.top.speck),roughness:f.top.kind==='wood'?.5:.25}),
    wall:std(f.wall,.95),ext:std('#c9ccd3',1),floor:new MeshStandardMaterial({color:'#fff',map:f.floor.kind==='wood'?planks(f.floor.col):tiles(f.floor.col),roughness:.6}),
    black:std('#17181b',.4,.3),steel:std('#c3c7cc',.28,.9),runner:std('#8b9097',.4,.7),white:std('#f5f6f7',.35),app:std('#d3d6da',.32,.55),glassD:std('#0d1117',.08,.2),
    glass:new MeshBasicMaterial({color:'#cfe4f5'}),trim:std('#fbfbfa',.6),plug:std('#ffffff',.4),drum:std('#26303c',.12,.4),box:std('#eceae4',.6),
    line:new LineBasicMaterial({color:lum(f.front.col)<.3?'#000000':'#2a2d36',transparent:true,opacity:lum(f.front.col)<.3?.75:.42}),
    lineC:new LineBasicMaterial({color:'#3a3f4a',transparent:true,opacity:.28}),hot:new LineBasicMaterial({color:'#d7263d'})};
}
// box from its low corner, mm; texture scaled to real size, grain 'v' up, 'h' along x, 'd' along z
let seed=0;
function box(g,m,x,y,z,w,h,d,o={}){
  if(w<=0||h<=0||d<=0)return null;const G=new BoxGeometry(M(w),M(h),M(d));
  if(m.map){const P=G.attributes.position,N=G.attributes.normal,U=G.attributes.uv,gr=o.grain||'v',ox=o.world?0:(seed=(seed*16807+11)%2147483647)/2147483647,oy=o.world?0:(ox*7.3)%1,tx=o.tile?o.tile[0]:.6,ty=o.tile?o.tile[1]:1.2,wx=o.world?o.world[0]+M(x+w/2):0,wz=o.world?o.world[1]+M(z+d/2):0;
    for(let i=0;i<P.count;i++){const p=[P.getX(i)+wx,P.getY(i),P.getZ(i)+wz],n=[Math.abs(N.getX(i)),Math.abs(N.getY(i)),Math.abs(N.getZ(i))],ax=n[0]>.5?0:n[1]>.5?1:2,al=gr==='v'?1:gr==='h'?0:2;let a=al;if(a===ax)a=(ax+1)%3;const c=3-ax-a;U.setXY(i,p[c]/tx+ox,p[a]/ty+oy)}}
  const b=new Mesh(G,m);b.position.set(M(x+w/2),M(y+h/2),M(z+d/2));b.castShadow=o.cast!==false;b.receiveShadow=true;
  if(o.edge){b.add(new LineSegments(new EdgesGeometry(G),o.edge))}
  g.add(b);return b}
function cyl(g,m,x,y,z,r,h,axis='y',seg=20){const b=new Mesh(new CylinderGeometry(M(r),M(r),M(h),seg),m);b.position.set(M(x),M(y),M(z));if(axis==='x')b.rotation.z=Math.PI/2;if(axis==='z')b.rotation.x=Math.PI/2;b.castShadow=true;b.receiveShadow=true;g.add(b);return b}
function slab(g,m,poly,y,h,o={}){const s=new Shape(poly.map(q=>new Vector2(M(q[0]),-M(q[1])))),G=new ExtrudeGeometry(s,{depth:M(h),bevelEnabled:false});G.rotateX(-Math.PI/2);
  if(m.map){const P=G.attributes.position,U=G.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/.6,(P.getZ(i)+P.getY(i))/1.2)}
  const b=new Mesh(G,m);b.position.y=M(y);b.castShadow=b.receiveShadow=true;if(o.edge)b.add(new LineSegments(new EdgesGeometry(G,30),o.edge));g.add(b);return b}
const handle=(g,m,x,y,z,len,vert)=>{const L=len+20;if(vert){box(g,m,x-5,y-L/2,z+24,10,L,8);[-len/2,len/2].forEach(o=>box(g,m,x-4,y+o-4,z,8,8,25))}else{box(g,m,x-L/2,y-5,z+24,L,10,8);[-len/2,len/2].forEach(o=>box(g,m,x+o-4,y-4,z,8,8,25))}};

function tap(g,m,x,y,z){cyl(g,m.steel,x,y+10,z,24,20);cyl(g,m.steel,x,y+130,z,11,260);const t=new Mesh(new TorusGeometry(M(75),M(10),10,24,Math.PI),m.steel);t.position.set(M(x),M(y+260),M(z+75));t.rotation.y=Math.PI/2;t.castShadow=true;g.add(t);cyl(g,m.steel,x,y+240,z+150,11,45);box(g,m.steel,x+14,y+60,z-6,55,10,12)}
function worktop(g,m,it,world){const u=it.u,w=+u.w,d=+u.d+20,y=it.y0+ +u.h,n=it.sink?(w>=1400?2:1):0,o={world,tile:[.6,1.2],grain:'h',cast:true};
  if(!n){box(g,m.top,it.x,y,0,w,30,d,o);return}
  const bw=Math.min(500,w/n-120),bd=Math.min(400,d-150),z0=Math.max(80,(d-bd)/2+10),cells=w/n;
  box(g,m.top,it.x,y,0,w,30,z0,o);box(g,m.top,it.x,y,z0+bd,w,30,d-z0-bd,o);
  for(let j=0;j<n;j++){const c=it.x+cells*j,s=(cells-bw)/2,X=c+s,B=it.u.type==='vanity'?m.white:m.steel;box(g,m.top,c,y,z0,s,30,bd,o);box(g,m.top,X+bw,y,z0,s,30,bd,o);
    const t=4,dp=150;box(g,B,X,y+30-dp,z0,bw,t,bd);box(g,B,X,y+30-dp,z0,t,dp+2,bd);box(g,B,X+bw-t,y+30-dp,z0,t,dp+2,bd);box(g,B,X,y+30-dp,z0,bw,dp+2,t);box(g,B,X,y+30-dp,z0+bd-t,bw,dp+2,t);
    box(g,B,X-14,y+30,z0-14,bw+28,2,14);box(g,B,X-14,y+30,z0+bd,bw+28,2,14);box(g,B,X-14,y+30,z0,14,2,bd);box(g,B,X+bw,y+30,z0,14,2,bd);cyl(g,m.black,X+bw/2,y+36-dp,z0+bd/2,28,4);
    tap(g,m,X+bw/2,y+30,Math.max(30,z0-42))}}

function appliance(g,m,it){const u=it.u,x=it.x,y=it.y0,w=+u.w,h=+u.h,d=+u.d,t=u.type;
  if(t==='mw'){box(g,m.black,x+3,y+3,4,w-6,h-6,d-4);box(g,m.glassD,x+25,y+30,d,w*.68,h-60,8);box(g,m.app,x+w*.76,y+30,d,w*.2,h-60,6);handle(g,m.steel,x+w*.71,y+h/2,d+4,h*.55,true);return}
  if(t==='stove'){box(g,m.app,x+3,40,20,w-6,h-46,d-20);box(g,m.black,x+20,0,60,w-40,40,d-120);box(g,m.glassD,x+3,h-6,20,w-6,8,d-20);
    [[.27,.3,75],[.73,.3,95],[.27,.7,95],[.73,.7,75]].forEach(q=>{const r=new Mesh(new TorusGeometry(M(q[2]),M(1.5),6,40),m.app);r.rotation.x=Math.PI/2;r.position.set(M(x+w*q[0]),M(h+3),M(20+(d-20)*q[1]));g.add(r)});
    box(g,m.black,x+3,h-125,d,w-6,112,10);for(let j=0;j<5;j++)cyl(g,m.steel,x+70+j*(w-140)/4,h-70,d+20,17,22,'z');
    box(g,m.app,x+6,130,d,w-12,h-270,22);box(g,m.glassD,x+55,190,d+20,w-110,h-420,5);handle(g,m.steel,x+w/2,h-180,d+20,w-140,false);box(g,m.app,x+6,45,d,w-12,78,18);return}
  if(t==='fridge'){const sp=h*.38;box(g,m.app,x+4,20,20,w-8,h-24,d-70);box(g,m.app,x+4,20,d-46,w-8,sp-26,46,{edge:m.lineC});box(g,m.app,x+4,sp,d-46,w-8,h-sp-4,46,{edge:m.lineC});const hl=Math.min(420,h*.3);handle(g,m.steel,x+50,sp+60+hl/2,d,hl,true);handle(g,m.steel,x+50,sp-60-110,d,200,true);return}
  if(t==='dw'){box(g,m.app,x+4,90,20,w-8,h-94,d-40);box(g,m.black,x+4,0,60,w-8,90,d-120);box(g,m.app,x+4,95,d-20,w-8,h-215,20,{edge:m.lineC});box(g,m.black,x+4,h-115,d-20,w-8,111,20);handle(g,m.steel,x+w/2,h-165,d,w-200,false);return}
  box(g,m.white,x+4,15,20,w-8,h-19,d-20,{edge:m.lineC});box(g,m.app,x+4,h-125,d,w-8,118,5);cyl(g,m.steel,x+w*.72,h-66,d+14,27,24,'z');box(g,m.glassD,x+w*.36,h-90,d+4,110,46,4);
  const r=Math.min(w,h)*.29,cy=h*.43;cyl(g,m.app,x+w/2,cy,d+8,r+28,22,'z',48);cyl(g,m.drum,x+w/2,cy,d+14,r,24,'z',48)}

function unit(g,m,it,movers,world){
  const u=it.u,F=it.F,x=it.x,y0=it.y0,w=+u.w,h=+u.h,d=+u.d,t=it.t,ft=it.ft,own=it.own;
  if(it.legs){const L=(X,Z)=>{cyl(g,m.black,X,50,Z,16,100,'y',14);cyl(g,m.black,X,4,Z,26,8,'y',18);cyl(g,m.black,X,96,Z,26,8,'y',18)};
    if(it.diag)it.diag.legs.forEach(q=>L(x+q[0],q[1]));else for(const X of w>900?[60,w/2,w-60]:[60,w-60])for(const Z of[60,d-70])L(x+X,Z)}
  if(it.diag){const P=it.diag.poly.map(q=>[q[0]+x,q[1]]),n=P.length;
    slab(g,m.carc,P,y0,t);slab(g,m.carc,P,y0+h-t,t,{edge:m.lineC});for(let j=1;j<=(+u.shelves||0);j++)slab(g,m.carc,P,y0+j*(h-t)/((+u.shelves||0)+1),t);
    const wallP=(a,b,th,mt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),q=new Group();q.position.set(M(a[0]),0,M(a[1]));q.rotation.y=Math.atan2(-dz,dx);g.add(q);return [q,L]};
    const cor=P[u.bside==='R'?0:0];// back corner is always the first or second point; panels follow the outline
    for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],fr=i>=2&&i<n-2;const [q,L]=wallP(a,b);
      // which side is outside: away from the outline's centre
      const cx=P.reduce((s,v)=>s+v[0],0)/n,cz=P.reduce((s,v)=>s+v[1],0)/n,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,bk=u.bside==='R'?[x+w,0]:[x,0],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,out=(nx*(mx-(fr?bk[0]:cx))+nz*(mz-(fr?bk[1]:cz)))>0?1:-1;
      if(!fr){box(q,m.carc,0,y0,out>0?-t:0,L,h,t);continue}
      const door=it.diag.L||(i===3),G=new Group(),z=out>0?0:-ft;if(L<8)continue;
      G.position.y=M(y0+1.5);q.add(G);const nD=door&&!it.diag.L?Math.max(1,F.n):1,dw=(L-3*nD)/nD;
      for(let j=0;j<nD;j++){const D=new Group(),hr=nD>1?j===1:false,X=1.5+j*(dw+3);D.position.set(M(hr?X+dw:X),0,0);G.add(D);box(D,m.front,hr?-dw:0,0,z,dw,h-3,ft,{edge:m.line});
        if(door&&(!it.diag.L||i===2)){const hx=hr?-dw+40:dw-40,hy=it.wl?110:h-150;const H=new Group();if(out<0){H.scale.z=-1;H.position.z=M(-ft)}else H.position.z=M(ft);D.add(H);handle(H,m.black,hx,hy,0,128,true)}
        if(door&&!it.diag.L)movers.push({o:D,ry:(hr?1:-1)*out*1.6})}}
    if(it.top)slab(g,m.top,it.diag.top.map(q=>[q[0]+x,q[1]]),y0+h,30);return}
  if(u.type==='mwc'){const td=Math.min(d,300),S=new Shape([[0,0],[d,0],[td,h],[0,h]].map(q=>new Vector2(M(q[0]),M(q[1]))));for(const X of[x,x+w-t]){const G=new ExtrudeGeometry(S,{depth:M(t),bevelEnabled:false});G.rotateY(-Math.PI/2);const b=new Mesh(G,m.carc);b.position.set(M(X+t),M(y0),0);b.castShadow=b.receiveShadow=true;b.add(new LineSegments(new EdgesGeometry(G,30),m.lineC));g.add(b)}
    box(g,m.carc,x+t,y0,0,w-2*t,t,d,{grain:'h'});box(g,m.carc,x+t,y0+h-t,0,w-2*t,t,td,{grain:'h'});box(g,m.back,x+2,y0+2,0,w-4,h-4,3);const mh=Math.min(290,h-60),mw=Math.min(480,w-60),mz=Math.min(d-20,340);box(g,m.black,x+(w-mw)/2,y0+t+8,20,mw,mh,mz-20);box(g,m.glassD,x+(w-mw)/2+18,y0+t+30,mz,mw*.66,mh-44,6);box(g,m.app,x+(w-mw)/2+mw*.76,y0+t+30,mz,mw*.2,mh-44,5);return}
  // carcass
  const C=(...a)=>box(g,m.carc,...a);
  C(x,y0,0,t,h,d,{edge:m.lineC});C(x+w-t,y0,0,t,h,d,{edge:m.lineC});C(x+t,y0,0,w-2*t,t,d,{grain:'h'});box(g,m.back,x+2,y0+2,0,w-4,h-4,3);
  if(it.rails){C(x+t,y0+h-t,d-100,w-2*t,t,100,{grain:'h'});C(x+t,y0+h-t,0,w-2*t,t,100,{grain:'h'})}else C(x+t,y0+h-t,0,w-2*t,t,d,{grain:'h'});
  const Y=it.lay;if(Y){if(Y.sec===2)C(x+t+Y.sw,y0+t,3,t,h-2*t,d-3);Y.shelves.forEach(s=>C(x+s.xs+1,s.y,3,Y.sw-2,t,d-20,{grain:'h'}));Y.rails.forEach(r=>cyl(g,m.steel,x+r.xs+Y.sw/2,r.y,d/2,12.5,Y.sw,'x'))}
  if(F.off)box(g,m.carc,x+F.bX,y0+1.5,d,F.off-1.5,F.H,ft,{edge:m.line});
  let top=y0+h-1.5;
  for(let j=0;j<F.k;j++){const D=new Group();g.add(D);const b=top-F.dfH,bh=Math.max(70,Math.min(F.dfH-50,180)),bw=w-2*t-26,L=Math.min(d-30,550);
    box(D,m.front,x+1.5,b,d,F.Wf,F.dfH,ft,{edge:m.line,grain:it.dgrain});handle(D,m.black,x+w/2,b+F.dfH/2,d+ft,128,false);
    const by=Math.max(y0+t+4,b+20),X=x+t+13;box(D,m.box,X,by,d-L,t,bh,L);box(D,m.box,X+bw-t,by,d-L,t,bh,L);box(D,m.box,X+t,by,d-L,bw-2*t,bh,t);box(D,m.box,X+t,by,d-t,bw-2*t,bh,t);box(D,m.back,X,by,d-L,bw,4,L);
    [X-11,X+bw+1].forEach(q=>box(D,m.runner,q,by+30,d-L,10,45,L));
    movers.push({o:D,z:M(L*(.72-.2*j)),dl:j*.08});top=b-3}
  for(let j=0;j<F.n&&F.doorH>0;j++){const dx=x+F.dOff+1.5+j*(F.dw+3),hr=!(F.n>1&&j%2===0),D=new Group();D.position.set(M(hr?dx+F.dw:dx),0,M(d));g.add(D);
    box(D,m.front,hr?-F.dw:0,top-F.doorH,0,F.dw,F.doorH,ft,{edge:m.line});
    const hx=hr?-F.dw+40:F.dw-40,hy=it.wl?top-F.doorH+114:it.tall?Math.min(top-114,1100):top-114;handle(D,m.black,hx,hy,ft,128,true);movers.push({o:D,ry:(hr?1:-1)*1.75,dl:j*.05})}
  if(it.top)worktop(g,m,it,world)}

function wallGeo(w){const s=new Shape(),L=M(w.len),H=M(w.H),D=w.ops.filter(o=>o.type==='door'&&o.x+o.w<w.len&&o.x>0).sort((a,b)=>a.x-b.x);
  s.moveTo(0,0);D.forEach(o=>{s.lineTo(M(o.x),0);s.lineTo(M(o.x),M(Math.min(o.h,w.H-20)));s.lineTo(M(o.x+o.w),M(Math.min(o.h,w.H-20)));s.lineTo(M(o.x+o.w),0)});s.lineTo(L,0);s.lineTo(L,H);s.lineTo(0,H);s.closePath();
  w.ops.filter(o=>o.type!=='door').forEach(o=>{const h=new Shape(),a=M(Math.max(5,o.x)),b=M(Math.min(w.len-5,o.x+o.w)),c=M(Math.max(5,o.sill)),e=M(Math.min(w.H-5,o.sill+o.h));if(b<=a||e<=c)return;h.moveTo(a,c);h.lineTo(a,e);h.lineTo(b,e);h.lineTo(b,c);h.closePath();s.holes.push(h)});
  const G=new ExtrudeGeometry(s,{depth:.11,bevelEnabled:false});G.translate(0,0,-.11);return G}

function build(S){seed=1;const root=new Group(),m=mats(S.fin),movers=[],walls=[],units=new Group();root.add(units);
  // floor
  const fs=new Shape(S.floor.map(q=>new Vector2(M(q[0]),-M(q[1])))),fg=new ShapeGeometry(fs);{const P=fg.attributes.position,U=fg.attributes.uv,k=S.fin.floor.kind==='wood'?1.1:.6;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/k,P.getY(i)/k)}fg.rotateX(-Math.PI/2);const fl=new Mesh(fg,m.floor);fl.receiveShadow=true;root.add(fl);
  S.walls.forEach(w=>{const g=new Group();g.position.set(M(w.a[0]),0,M(w.a[1]));g.rotation.y=Math.atan2(-w.t[1],w.t[0]);const fix=new Group();g.add(fix);root.add(g);w.g=g;
    const b=new Mesh(wallGeo(w),[m.wall,m.ext]);b.receiveShadow=true;b.castShadow=false;fix.add(b);
    w.ops.forEach(o=>{if(o.type==='door'){const h=Math.min(o.h,w.H-20);box(fix,m.trim,o.x+6,0,-80,o.w-12,h-6,40,{edge:m.lineC});box(fix,m.trim,o.x-60,0,0,60,h+60,12);box(fix,m.trim,o.x+o.w,0,0,60,h+60,12);box(fix,m.trim,o.x,h,0,o.w,60,12);handle(fix,m.steel,o.x+o.w-110,1000,-40,90,false)}
      else{const e=new Mesh(new PlaneGeometry(M(o.w),M(o.h)),m.glass);e.position.set(M(o.x+o.w/2),M(o.sill+o.h/2),-.07);fix.add(e);const T=45,F=(...a)=>box(fix,m.trim,...a);F(o.x,o.sill,-75,o.w,T,45);F(o.x,o.sill+o.h-T,-75,o.w,T,45);F(o.x,o.sill,-75,T,o.h,45);F(o.x+o.w-T,o.sill,-75,T,o.h,45);const n=Math.max(1,Math.round(o.w/600));for(let j=1;j<n;j++)F(o.x+o.w*j/n-20,o.sill,-75,40,o.h,45);F(o.x-40,o.sill-25,-20,o.w+80,25,60)}});
    w.plugs.forEach(s=>{box(fix,m.plug,s.x-70,s.h-42,0,140,84,9,{edge:m.lineC});[-32,32].forEach(o=>{[[0,14,4],[-9,-6,3],[9,-6,3]].forEach(q=>cyl(fix,m.black,s.x+o+q[0],s.h+q[1],9.5,q[2],1,'z',10))})});
    walls.push({fix,a:new Vector3(M(w.a[0]),0,M(w.a[1])),n:new Vector3(w.n[0],0,w.n[1])})});
  S.items.forEach(it=>{const W=S.walls[it.w],h=new Group();h.position.copy(W.g.position);h.rotation.copy(W.g.rotation);const g=new Group();h.add(g);units.add(h);g.userData.i=it.i;
    if(it.gap){appliance(g,m,it);if(it.top)worktop(g,m,{...it,y0:0,sink:0},[it.w*.37,0])}else unit(g,m,it,movers,[it.w*.37,0])});
  return {root,m,movers,walls,units}}

function frame(S,B,cam,aspect){// aim at the cabinets, from the side the runs face
  B.root.updateMatrixWorld(true);const bb=new Box3();S.items.length?bb.setFromObject(B.units):bb.setFromObject(B.root);bb.min.y=0;bb.max.y=Math.max(bb.max.y,M(Math.min(...S.walls.map(w=>w.H)))*.93);
  let n=new Vector3();S.face.forEach(i=>n.add(new Vector3(S.walls[i].n[0],0,S.walls[i].n[1])));if(n.length()<.2)n.set(S.walls[S.main].n[0],0,S.walls[S.main].n[1]);n.normalize();
  const one=S.face.length<2;if(one)n.applyAxisAngle(new Vector3(0,1,0),.42);const dir=n.clone().multiplyScalar(Math.cos(one?.13:.36));dir.y=Math.sin(one?.13:.36);
  const c=bb.getCenter(new Vector3());cam.aspect=aspect;cam.fov=30;cam.updateProjectionMatrix();const pts=[];for(let i=0;i<8;i++)pts.push(new Vector3(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z));
  let lo=1,hi=60;for(let k=0;k<26;k++){const D=(lo+hi)/2;cam.position.copy(c).addScaledVector(dir,D);cam.lookAt(c);cam.updateMatrixWorld(true);pts.every(p=>{const q=p.clone().project(cam);return Math.abs(q.x)<.93&&Math.abs(q.y)<.93&&q.z<1})?hi=D:lo=D}
  cam.position.copy(c).addScaledVector(dir,hi);cam.lookAt(c);cam.near=.05;cam.far=120;cam.updateProjectionMatrix();return {c,dir,bb,D:hi}}
function lights(scene){const k=new DirectionalLight('#fff4e6',2.35),h=new HemisphereLight('#ffffff','#b9ad9e',.42);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.normalBias=.012;k.shadow.bias=-.0004;k.shadow.radius=4;scene.add(k,k.target,h);
  return f=>{const r=f.bb.getSize(new Vector3()).length()/2+.4,side=new Vector3(-f.dir.z,0,f.dir.x).normalize(),flat=new Vector3(f.dir.x,0,f.dir.z).normalize();k.target.position.copy(f.c);k.position.copy(f.c).addScaledVector(flat,r*1.5).addScaledVector(side,r*.9).add(new Vector3(0,r*1.7,0));const s=k.shadow.camera;s.left=s.bottom=-r;s.right=s.top=r;s.near=.1;s.far=r*5;s.updateProjectionMatrix()}}
function gl(canvasBg){const r=new WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap;r.toneMapping=NeutralToneMapping;r.toneMappingExposure=.86;
  const pm=new PMREMGenerator(r),env=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose();return {r,env}}
const cull=(B,cam)=>B.walls.forEach(w=>{w.fix.visible=cam.position.clone().sub(w.a).dot(w.n)>-.02});
const pose=(B,v)=>B.movers.forEach(q=>{const e=Math.max(0,Math.min(1,v*1.4-(q.dl||0)*2)),s=e*e*(3-2*e);if(q.ry)q.o.rotation.y=q.ry*s;if(q.z)q.o.position.z=q.z*s});
const free=B=>B.root.traverse(o=>{o.geometry&&o.geometry.dispose()});

function create(el,cb={}){
  const {r,env}=gl(),scene=new Scene(),cam=new PerspectiveCamera(30,1,.05,120),light=lights(scene);scene.environment=env;scene.environmentIntensity=.42;
  const cv=r.domElement;cv.style.cssText='display:block;width:100%;height:100%;outline:none';el.appendChild(cv);r.setPixelRatio(Math.min(2,devicePixelRatio||1));
  const ctl=new OrbitControls(cam,cv);ctl.enableDamping=false;ctl.maxPolarAngle=1.54;ctl.minDistance=.6;ctl.maxDistance=20;ctl.enableZoom=false;cv.style.touchAction='pan-y';ctl.zoomSpeed=.8;
  let S=null,B=null,f=null,open=0,goal=0,raf=0,full=false,hot=null,sig='';
  const draw=()=>{raf=0;if(!B)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
    if(open!==goal){open+=Math.sign(goal-open)*.045;if(Math.abs(goal-open)<.05)open=goal;pose(B,open);if(open!==goal)ask()}
    cull(B,cam);r.render(scene,cam)};
  const ask=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  const size=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();ask()};
  new ResizeObserver(()=>{size();if(f&&!f.moved)reset()}).observe(el);
  ctl.addEventListener('change',ask);ctl.addEventListener('start',()=>{if(f)f.moved=true});
  cv.addEventListener('pointerdown',()=>{ctl.enableZoom=true},true);cv.addEventListener('pointerleave',e=>{if(!full&&e.pointerType==='mouse')ctl.enableZoom=false});
  let dn=null;cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY]});cv.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6||!B)return;const b=cv.getBoundingClientRect(),q=new Raycaster();q.setFromCamera(new Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);
    const hit=q.intersectObject(B.units,true).find(h=>h.object.isMesh);let o=hit&&hit.object;while(o&&o.userData.i===undefined)o=o.parent;mark(o);cb.pick&&cb.pick(o?o.userData.i:null)});
  function mark(o){if(hot){hot.parent&&hot.parent.remove(hot);hot.geometry.dispose();hot=null}if(o){const p=o.parent.rotation.y;const pr=o.parent;const sp=pr.position.clone();pr.rotation.y=0;pr.position.set(0,0,0);pr.updateMatrixWorld(true);const bb=new Box3().setFromObject(o);pr.rotation.y=p;pr.position.copy(sp);const s=bb.getSize(new Vector3()),c=bb.getCenter(new Vector3());const G=new BoxGeometry(s.x+.01,s.y+.01,s.z+.01);hot=new LineSegments(new EdgesGeometry(G),B.m.hot);hot.position.copy(c);pr.add(hot);pr.updateMatrixWorld(true)}ask()}
  function reset(){if(!B)return;const w=el.clientWidth||800,h=el.clientHeight||400;const p=open;pose(B,0);f=frame(S,B,cam,w/h);pose(B,p);ctl.target.copy(f.c);ctl.update();light(f);ask()}
  return {canvas:cv,redraw:ask,reset,
    set(s,key){if(key===sig){ask();return}sig=key;const sh=JSON.stringify([s.walls.map(w=>[w.a,w.len]),s.face,s.main]),keep=f&&f.moved&&S&&S._sh===sh;if(B){hot=null;scene.remove(B.root);free(B)}S=s;S._sh=sh;B=build(s);scene.add(B.root);pose(B,open);size();if(keep){light(f);ask()}else reset()},
    open(v){goal=v?1:0;if(matchMedia('(prefers-reduced-motion:reduce)').matches){open=goal;B&&pose(B,open)}ask()},
    zoom(k){const d=cam.position.clone().sub(ctl.target).multiplyScalar(k);if(d.length()>.6&&d.length()<20){cam.position.copy(ctl.target).add(d);if(f)f.moved=true;ctl.update();ask()}},
    full(v){full=v;ctl.enableZoom=v;cv.style.touchAction=v?'none':'pan-y';requestAnimationFrame(()=>{size();reset()})},
    clear(){mark(null)},
    png(){const pr=r.getPixelRatio(),w=el.clientWidth,h=el.clientHeight;const bg=scene.background;scene.background=new Color('#eef2fa');r.setPixelRatio(Math.min(3,2000/w));r.setSize(w,h,false);cull(B,cam);r.render(scene,cam);const u=cv.toDataURL('image/png');scene.background=bg;r.setPixelRatio(pr);size();return u}}
}
// still picture for the quote
let sn=null;
function snap(S,w,h){if(!sn){const {r,env}=gl(),scene=new Scene();scene.environment=env;scene.environmentIntensity=.42;scene.background=new Color('#eef2fa');sn={r,scene,cam:new PerspectiveCamera(30,w/h,.05,120),light:lights(scene)}}
  const B=build(S);sn.scene.add(B.root);sn.r.setPixelRatio(1);sn.r.setSize(w,h,false);const f=frame(S,B,sn.cam,w/h);sn.light(f);cull(B,sn.cam);sn.r.render(sn.scene,sn.cam);const u=sn.r.domElement.toDataURL('image/jpeg',.9);sn.scene.remove(B.root);free(B);return u}
window.Cab3D={create,snap};
