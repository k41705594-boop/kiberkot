import * as T from './three.module.min.js';
const $=s=>document.querySelector(s),c=$('#cake'),f=$('#cf'),stage=$('.stage'),still=matchMedia('(prefers-reduced-motion: reduce)').matches,small=innerWidth<821;
const R=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,small?2:1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.0;
const S=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.5,80),PI=Math.PI,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t*t*(3-2*t);
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;

// свет: настоящая студия, снятая в HDR
async function light(){const b=new Uint8Array(await(await fetch('media/studio.bin')).arrayBuffer()),w=192,h=96,d=new Float32Array(w*h*4);for(let i=0;i<w*h;i++){const e=Math.pow(2,b[i*4+3]-136);d[i*4]=b[i*4]*e+.3;d[i*4+1]=b[i*4+1]*e+.28;d[i*4+2]=b[i*4+2]*e+.25;d[i*4+3]=1}
const t=new T.DataTexture(d,w,h,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;const p=new T.PMREMGenerator(R);S.environment=p.fromEquirectangular(t).texture;S.environmentIntensity=.6}
const sun=new T.DirectionalLight(0xfff0dc,2.5);sun.position.set(-4.5,7.5,4.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-3.6,right:3.6,top:4.6,bottom:-3,near:1,far:20});sun.shadow.radius=7;sun.shadow.bias=-.0004;sun.shadow.normalBias=.018;S.add(sun,new T.HemisphereLight(0xfff6ea,0xffd9a0,.75));
const blob=(()=>{const k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d'),r=g.createRadialGradient(128,128,10,128,128,126);r.addColorStop(0,'rgba(70,20,5,.62)');r.addColorStop(.42,'rgba(70,20,5,.34)');r.addColorStop(.75,'rgba(70,20,5,.08)');r.addColorStop(1,'rgba(70,20,5,0)');g.fillStyle=r;g.fillRect(0,0,256,256);return new T.CanvasTexture(k)})();
const shade=(s)=>{const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,toneMapped:false}));m.rotation.x=-PI/2;m.position.y=.004;return m};

const root=new T.Group(),body=new T.Group(),cut=new T.Group(),cutIn=new T.Group();S.add(root);root.add(body,cut);cut.add(cutIn);
const phys=(color,o={})=>new T.MeshPhysicalMaterial({color,roughness:.5,...o});
const V=(a,r,y)=>new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r);
const mesh=(g,m,sh=true)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=sh;return o};
const turn=(p,m,n=128,a=0,l=PI*2)=>mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n,a,l),m);

// посуда
const china=phys(0xffffff,{side:T.DoubleSide,roughness:.28,clearcoat:.35,clearcoatRoughness:.15});
const stand=new T.Group();stand.add(shade(5.4),turn([[0,0],[.98,0],[1.02,.03],[1,.07],[.62,.12],[.32,.24],[.22,.42],[.23,.55],[.4,.66],[1.2,.715],[1.86,.74],[1.93,.79],[1.95,.86],[1.91,.87],[1.86,.8],[1.7,.785],[0,.785]],china));S.add(stand);const Y0=.785;
const dish=new T.Group();dish.add(shade(3),turn([[0,.02],[.5,.02],[.52,0],[.56,0],[.6,.04],[1.02,.1],[1.06,.14],[1.04,.15],[.98,.125],[.6,.07],[0,.07]],china,96));S.add(dish);

// материалы
const cnv=(w,h,fn)=>{const k=document.createElement('canvas');k.width=w;k.height=h;fn(k.getContext('2d'),w,h);return k};
const spat=new T.CanvasTexture(cnv(2048,256,(g,w,h)=>{seed=5;g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<520;i++){const y=rnd()*h,x=rnd()*w,l=260+rnd()*900,v=rnd()>.5?150:105;g.strokeStyle=`rgba(${v},${v},${v},${.05+rnd()*.13})`;g.lineWidth=1+rnd()*9;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+l*.3,y+rnd()*8-4,x+l*.7,y+rnd()*8-4,x+l,y);g.stroke();if(x+l>w){g.beginPath();g.moveTo(x-w,y);g.lineTo(x+l-w,y);g.stroke()}}}));spat.wrapS=T.RepeatWrapping;spat.anisotropy=8;
const COAT={cream:0xfff1dc,pink:0xf4a0b0,blue:0xa4cfe6,choc:0x54281a};
const mats={};const M=(k,fn)=>mats[k]??=fn();
const coatM=k=>M('c'+k,()=>phys(COAT[k],{roughness:k==='choc'?.36:.6,bumpMap:spat,bumpScale:k==='choc'?1.2:1.7,sheen:k==='choc'?0:.35,sheenRoughness:.6,sheenColor:new T.Color(0xffffff)}));
const creamM=k=>M('k'+k,()=>phys(k==='choc'?0x6d3825:k==='cream'?0xfff6e8:new T.Color(COAT[k]).lerp(new T.Color(0xffffff),.35),{roughness:.48,sheen:.3,sheenRoughness:.5}));
const glazeM=k=>k==='white'?M('gw',()=>phys(0xfffaf0,{roughness:.3,clearcoat:.5,clearcoatRoughness:.12})):M('gd',()=>phys(0x2c0e07,{roughness:.26,clearcoat:.55,clearcoatRoughness:.1,envMapIntensity:.8}));

// начинки: рисуем разрез
const FILL={
raspberry:{n:'Малина и ваниль',s:['#EFCB8B','#D9A95F','#FBE3B4'],c:'#FFF4E3',j:'#B40F34',bits:['#8E0A28','#D83A58']},
cherry:{n:'Шоколад и вишня',s:['#4B2416','#2E130B','#6B3A27'],c:'#8A5138',j:'#6A0A20',bits:['#3D0412','#97203A']},
caramel:{n:'Карамель и орех',s:['#E2B26C','#BF8A43','#F3D199'],c:'#FBE5BF',j:'#B9631A',bits:['#7A3E12','#E9B36A']},
carrot:{n:'Морковный с кремом',s:['#C27A36','#8F5220','#E0A25A'],c:'#FFF8EC',j:null,bits:['#E8731A','#5E3113']}};
const crumb={};function crumbM(k,coat){const id=k+coat;return crumb[id]??=(()=>{const F=FILL[k],W=1024,H=1024,t=new T.CanvasTexture(cnv(W,H,(g)=>{seed=33;
const wave=(y0,a)=>{const p=rnd()*9,q=rnd()*9;return x=>y0+Math.sin(x/90+p)*a+Math.sin(x/31+q)*a*.45};
const band=(y,h,col,a=4)=>{const u=wave(y,a),d=wave(y+h,a);g.fillStyle=col;g.beginPath();g.moveTo(0,u(0));for(let x=0;x<=W;x+=8)g.lineTo(x,u(x));for(let x=W;x>=0;x-=8)g.lineTo(x,d(x));g.fill()};
g.fillStyle=F.s[0];g.fillRect(0,0,W,H);
for(let i=0;i<15000;i++){const x=rnd()*W,y=rnd()*H,r=.8+Math.pow(rnd(),4)*8;g.globalAlpha=.16+rnd()*.34;g.fillStyle=rnd()>.48?F.s[1]:F.s[2];g.beginPath();g.ellipse(x,y,r*(1+rnd()*.7),r*.75,rnd()*3,0,7);g.fill()}
if(k==='carrot')for(let i=0;i<420;i++){g.globalAlpha=.85;g.fillStyle=F.bits[i%3?0:1];g.save();g.translate(rnd()*W,rnd()*H);g.rotate(rnd()*3);g.fillRect(-7,-2,8+rnd()*12,3+rnd()*4);g.restore()}
g.globalAlpha=1;
for(let i=0;i<3;i++){const y=H*(.215+i*.245);band(y,62,F.c,3.5);
if(F.j&&i!==1||F.j&&k==='caramel'){band(y+20,25,F.j,4);for(let q=0;q<90;q++){g.globalAlpha=.75;g.fillStyle=F.bits[q%2];g.beginPath();g.ellipse(rnd()*W,y+33+rnd()*10-5,3+rnd()*9,3+rnd()*5,rnd(),0,7);g.fill()}g.globalAlpha=1}
else if(k==='raspberry'||k==='cherry')for(let q=0;q<13;q++){const x=30+q*76+rnd()*60,r=17+rnd()*15,z=g.createRadialGradient(x-5,y+26,2,x,y+31,r);z.addColorStop(0,F.bits[1]);z.addColorStop(1,F.j);g.fillStyle=z;g.beginPath();g.ellipse(x,y+31,r*1.1,r,0,0,7);g.fill()}
const sh=g.createLinearGradient(0,y+58,0,y+78);sh.addColorStop(0,'rgba(60,20,0,.22)');sh.addColorStop(1,'rgba(60,20,0,0)');g.fillStyle=sh;g.fillRect(0,y+58,W,20)}
const cc='#'+new T.Color(COAT[coat]).getHexString();g.fillStyle=cc;g.fillRect(W-44,0,44,H);g.fillRect(0,0,W,40);for(let i=0;i<260;i++){g.fillStyle=rnd()>.5?cc:F.s[0];g.beginPath();g.arc(W-44+rnd()*6-3,rnd()*H,2+rnd()*4,0,7);g.fill()}}));
t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return phys(0xffffff,{map:t,bumpMap:t,bumpScale:2.2,roughness:.82,side:T.DoubleSide})})()}

// корпус яруса
const edge=.085;const prof=(r,h)=>{const p=[[r-.01,0],[r,.02]];for(let i=0;i<=12;i++){const a=i/12*PI/2;p.push([r-edge+Math.cos(a)*edge,h-edge+Math.sin(a)*edge])}p.push([r*.5,h],[0,h]);return p};
const A0=.1,A1=.82;// сектор отрезанного куска
function faces(r,h,m,parent){const s=new T.Shape();s.moveTo(0,0);for(const[x,y]of prof(r,h))s.lineTo(x,y);const g0=new T.ShapeGeometry(s,1),p=g0.attributes.position,u=g0.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/r,p.getY(i)/h);for(const a of[A0,A1]){const o=mesh(g0,m);o.rotation.y=a-PI/2;parent.add(o)}}

// глазурь: сплошная поверхность, край стекает каплями
function dripSet(r){const n=Math.round(r*13),L=[];let a=rnd()*.3;for(let i=0;i<n;i++){const step=PI*2/n;L.push({a:a+i*step+(rnd()-.5)*step*.42,w:(.066+rnd()*.034)/r,l:.16+Math.pow(rnd(),1.25)*.62})}return L}
function glaze(r,h,D,a0,a1,m){const full=a1-a0>6,N=Math.round((a1-a0)/(PI*2)*(small?900:1300)),top=5,arc=7,down=26,nv=top+arc+down,pos=new Float32Array((N+1)*(nv+1)*3),idx=[];let k=0;const base=.1,t0=.03,maxL=h*.72;
for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N;let q=2,d=null;for(const e of D){let x=Math.abs(((a-e.a)%(PI*2)+PI*3)%(PI*2)-PI)/e.w;if(x<q){q=x;d=e}}
const bl=base+.018*Math.sin(a*9)+.012*Math.sin(a*23+1),cov=q<1.75?.05*Math.pow(1-q/1.75,2):0,len=q<1?d.l*maxL*Math.pow(1-Math.pow(q,3.2),.5):0,Lh=bl+cov+len,sn=Math.sin(a),cs=Math.cos(a);
for(let v=0;v<=nv;v++){let rr,y;if(v<=top){rr=(r-edge)*v/top;y=h+t0*(.55+.45*v/top)}else if(v<=top+arc){const b=(v-top)/arc*PI/2;rr=r-edge+Math.sin(b)*(edge+t0);y=h-edge+Math.cos(b)*(edge+t0)}
else{const s=(v-top-arc)/down,dd=edge+(Lh-edge)*(1-Math.pow(1-s,1.7)),left=Lh-dd,lat=q<1?Math.sqrt(1-q*q):0,tip=q<1?Math.exp(-Math.pow((left-.07)/.075,2)):0,deep=ease(clamp((dd-bl*.6)/.13)),th=lerp(t0,(.058+.028*tip)*lat+.004,q<1?deep:0),rd=Math.sqrt(clamp(1-Math.pow(1-clamp(left/.055),2)));rr=r-.004+th*rd;y=h-dd}
pos[k++]=sn*rr;pos[k++]=y;pos[k++]=cs*rr}}
for(let i=0;i<N;i++)for(let v=0;v<nv;v++){const p=i*(nv+1)+v,q=p+nv+1;idx.push(p,p+1,q,q,p+1,q+1)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();if(full){const n=g.attributes.normal;for(let v=0;v<=nv;v++){const e=N*(nv+1)+v,x=n.getX(v)+n.getX(e),y=n.getY(v)+n.getY(e),z=n.getZ(v)+n.getZ(e),l=Math.hypot(x,y,z)||1;n.setXYZ(v,x/l,y/l,z/l);n.setXYZ(e,x/l,y/l,z/l)}}return mesh(g,m)}

// крем из мешка
const kissG=(()=>{const p=[],id=[],U=56,H=22;for(let j=0;j<=H;j++){const t=j/H;for(let i=0;i<=U;i++){const u=i/U*PI*2,e=Math.pow(Math.max(0,1-Math.pow(t,2)),.85)*(t<.12?.86+t*1.2:1),r=.118*e*(1+.2*(1-t*.6)*Math.cos(6*u+t*5.5)),w=.012*t*t;p.push(Math.cos(u)*r+w,t*.205+(t>.9?(t-.9)*.25:0),Math.sin(u)*r)}}for(let j=0;j<H;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,b=a+U+1;id.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g})();
function kisses(list,m,par){if(!list.length)return;const o=new T.InstancedMesh(kissG,m,list.length),q=new T.Matrix4(),e=new T.Quaternion();list.forEach(([v,s],i)=>{e.setFromAxisAngle(new T.Vector3(0,1,0),i*1.3);o.setMatrixAt(i,q.compose(v,e,new T.Vector3(s,s,s)))});o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();par.add(o)}

// ягоды
const sr=t=>.2*Math.pow(Math.sin(PI*Math.pow(t,.6)),.66)*(1-.12*t)+.0001,SH=.47,sp=[];for(let i=0;i<=26;i++)sp.push(new T.Vector2(sr(i/26),i/26*SH));
const strawG=new T.LatheGeometry(sp,36),halfG=new T.LatheGeometry(sp,20,0,PI),seedG=new T.SphereGeometry(.0105,7,6);seedG.scale(.8,1.5,.5);
const redM=phys(0xc90f22,{roughness:.2,clearcoat:.85,clearcoatRoughness:.12}),tipM=phys(0xffffff,{roughness:.2,clearcoat:.85,clearcoatRoughness:.12,map:(()=>{const t=new T.CanvasTexture(cnv(8,256,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#A90A1C');r.addColorStop(.55,'#CC1024');r.addColorStop(.86,'#DE3A35');r.addColorStop(1,'#F0B48E');g.fillStyle=r;g.fillRect(0,0,w,h)}));t.colorSpace=T.SRGBColorSpace;return t})()}),seedM=phys(0xe9b94c,{roughness:.45}),leafM=phys(0x4f8f2c,{roughness:.5,side:T.DoubleSide,sheen:.4});
// у ягоды хвостик внизу координат, носик вверху
const leafG=(()=>{const g=new T.PlaneGeometry(.07,.2,4,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=clamp((p.getY(i)+.1)/.2),x=p.getX(i)*Math.sin(PI*Math.pow(t,.7)*.97+.05)*1.1;p.setXYZ(i,x,t*.19,.045*Math.sin(t*2.6)+x*x*5)}g.computeVertexNormals();return g})();
function seeds(half){const n=half?44:92,o=new T.InstancedMesh(seedG,seedM,n),q=new T.Matrix4(),e=new T.Object3D();for(let i=0;i<n;i++){const t=.08+.86*(i+.5)/n,a=half?.12+((i*2.4)%(PI*2))/(PI*2)*(PI-.24):i*2.39996,r=sr(t);e.position.set(Math.sin(a)*(r-.001),t*SH,Math.cos(a)*(r-.001));e.rotation.set(0,a,0);e.updateMatrix();o.setMatrixAt(i,e.matrix)}return o}
function straw(){const g=new T.Group();g.add(mesh(strawG,tipM),seeds());for(let i=0;i<7;i++){const l=mesh(leafG,leafM);l.rotation.order='YXZ';l.rotation.y=i*.9;l.rotation.x=1.05+rnd()*.35;l.position.y=.012;g.add(l)}return g}
const fleshM=phys(0xffffff,{roughness:.28,clearcoat:.5,side:T.DoubleSide,map:(()=>{const t=new T.CanvasTexture(cnv(256,256,(g)=>{const r=g.createRadialGradient(128,140,6,128,140,128);r.addColorStop(0,'#FFE9DF');r.addColorStop(.24,'#FBC3B4');r.addColorStop(.55,'#EE5B50');r.addColorStop(.85,'#CF1526');r.addColorStop(1,'#B00C1D');g.fillStyle=r;g.fillRect(0,0,256,256);g.strokeStyle='rgba(255,226,214,.55)';g.lineWidth=2;for(let i=0;i<26;i++){const a=i/26*PI*2;g.beginPath();g.moveTo(128+Math.cos(a)*34,140+Math.sin(a)*40);g.lineTo(128+Math.cos(a)*98,140+Math.sin(a)*104);g.stroke()}}));t.colorSpace=T.SRGBColorSpace;return t})()});
const fleshG=(()=>{const s=new T.Shape();s.moveTo(0,0);sp.forEach(p=>s.lineTo(p.x,p.y));[...sp].reverse().forEach(p=>s.lineTo(-p.x,p.y));const g=new T.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.44+.5,p.getY(i)/SH);g.rotateY(PI/2);return g})();
function half(){const g=new T.Group();g.add(mesh(halfG,tipM),seeds(true),mesh(fleshG,fleshM));return g}
const dG=new T.SphereGeometry(.041,12,9),rB=[];for(let y=0;y<6;y++){const n=[9,10,9,8,6,3][y],r=[.102,.113,.106,.088,.061,.026][y];for(let i=0;i<n;i++){const a=(i+y%2*.5)/n*PI*2;rB.push([Math.cos(a)*r,y*.036+.02,Math.sin(a)*r])}}
const raspM=phys(0xc01338,{roughness:.3,clearcoat:.45,clearcoatRoughness:.3,sheen:.7,sheenRoughness:.35,sheenColor:new T.Color(0xff8fa6)});
function rasp(){const o=new T.InstancedMesh(dG,raspM,rB.length),q=new T.Matrix4();rB.forEach((p,i)=>o.setMatrixAt(i,q.makeTranslation(...p)));o.castShadow=o.receiveShadow=true;return o}
const blueM=phys(0x2b3566,{roughness:.62,sheen:1,sheenRoughness:.7,sheenColor:new T.Color(0x93a6dc)}),blueG=new T.LatheGeometry([[0,0],[.05,.004],[.088,.035],[.1,.082],[.088,.128],[.056,.158],[.047,.168],[.04,.157],[.03,.145],[0,.142]].map(p=>new T.Vector2(...p)),28);
const blue=()=>mesh(blueG,blueM);
const macG=(()=>{const p=[[0,0],[.118,0],[.135,.012],[.13,.024],[.143,.032],[.14,.05],[.12,.078],[.07,.096],[0,.1]];return new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),36)})(),macF=new T.CylinderGeometry(.122,.122,.05,36),mcol=[0xf39ab0,0xfff0d6,0xb7d99a,0xf7c25c,0xc9a7dd].map(x=>phys(x,{roughness:.55,sheen:.3}));
function mac(i){const g=new T.Group(),m=mcol[i%5],t=mesh(macG,m),b=mesh(macG,m);t.position.y=.14;b.scale.y=-1;b.position.y=.1;const w=mesh(macF,creamM('cream'));w.position.y=.12;g.add(t,b,w);return g}
const ballG=new T.SphereGeometry(1,36,24),ballM=[phys(0x3a1509,{roughness:.16,clearcoat:1}),phys(0xe0a53a,{roughness:.22,metalness:.85}),phys(0xfff3e0,{roughness:.2,clearcoat:1}),phys(0x8a4527,{roughness:.18,clearcoat:1})];
const mintG=(()=>{const g=new T.PlaneGeometry(.17,.27,8,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=clamp((p.getY(i)+.135)/.27),u=p.getX(i)/.085,w=Math.sin(PI*Math.pow(clamp(t,.001,.999),.8))*.085*(1+.05*Math.cos(t*60));p.setXYZ(i,u*w,t*.27,.05*Math.sin(t*2.3)-Math.abs(u)*.018+.006*Math.sin(t*38-Math.abs(u)*3))}g.computeVertexNormals();return g})(),mintM=phys(0x3f8f3a,{roughness:.42,side:T.DoubleSide,clearcoat:.25});

// свеча-цифра
const NUM=window.DIGITS||{};const digG={};function digit(ch){return digG[ch]??=(()=>{const sh=new T.ShapePath();for(const o of NUM[ch].p){if(o[0]==='M')sh.moveTo(o[1],o[2]);else if(o[0]==='L')sh.lineTo(o[1],o[2]);else if(o[0]==='Q')sh.quadraticCurveTo(...o.slice(1));else if(o[0]==='C')sh.bezierCurveTo(...o.slice(1))}const a=sh.toShapes(true),b=a.length?a:sh.toShapes(false),g=new T.ExtrudeGeometry(b,{depth:.1,bevelEnabled:true,bevelThickness:.022,bevelSize:.018,bevelSegments:5,curveSegments:14});g.translate(-NUM[ch].w/2,0,-.05);return g})()}
const numM=phys(0xf2b02c,{roughness:.3,metalness:.3,clearcoat:.8}),flameT=new T.CanvasTexture(cnv(64,128,(g)=>{g.save();g.translate(32,78);g.scale(1,2.1);const r=g.createRadialGradient(0,4,1,0,0,26);r.addColorStop(0,'rgba(255,255,235,1)');r.addColorStop(.3,'rgba(255,224,120,.95)');r.addColorStop(.62,'rgba(255,140,30,.5)');r.addColorStop(1,'rgba(255,90,0,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,30,0,7);g.fill();g.restore()}));
let flames=[];function flame(p,par){const s=new T.Sprite(new T.SpriteMaterial({map:flameT,transparent:true,depthWrite:false,toneMapped:false}));s.position.copy(p);s.scale.set(.3,.56,1);flames.push(s);par.add(s)}

// надпись
function label(txt,r,h,col){const F="200px Pacifico",k=cnv(8,8,()=>{}),g0=k.getContext('2d');g0.font=F;const w=Math.ceil(g0.measureText(txt).width)+90;k.width=w;k.height=380;const g=k.getContext('2d');g.font=F;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(txt,w/2,190);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const hh=Math.min(.66,1.62*r*380/w),ar=hh*w/380/r,m=new T.Mesh(new T.CylinderGeometry(r+.006,r+.006,hh,80,1,true,-ar/2,ar),phys(0xffffff,{map:t,transparent:true,alphaTest:.02,roughness:.22,clearcoat:1,bumpMap:t,bumpScale:3,polygonOffset:true,polygonOffsetFactor:-3}));m.position.y=h;return m}

const val=n=>f.elements[n].value;let H=2.4,lab=null,pop=0,popV=0,cx=new T.Vector3();
const inCut=a=>{a=((a%(PI*2))+PI*2)%(PI*2);return a>A0&&a<A1};
const keep=new Set([kissG,strawG,halfG,seedG,leafG,fleshG,dG,blueG,macG,macF,ballG,mintG]);
function build(bounce){for(const G of[body,cutIn]){G.traverse(o=>{if(o.geometry&&!keep.has(o.geometry)&&!Object.values(digG).includes(o.geometry))o.geometry.dispose()});G.clear()}flames=[];lab=null;seed=77;
const g=+val('g'),co=val('c'),dr=val('d'),top=val('t'),fi=val('f'),age=val('n').replace(/\D/g,'').slice(0,2),txt=val('s').trim(),n=g<=18?1:g<=36?2:3,cm=coatM(co),km=creamM(co==='cream'?'cream':co),gm=glazeM(dr),fm=crumbM(fi,co);
let y=Y0,r=n===1?1.16+.2*(g-6)/12:1.46,R0=r;const tiers=[];for(let i=0;i<n;i++){tiers.push([r,y,n===1?1.3:i?.92:1.12]);y+=tiers[i][2];R0=r;r*=.68}
tiers.forEach(([r,y,h],i)=>{const last=i===n-1,D=dripSet(r),a=new T.Group(),b=new T.Group();a.position.y=b.position.y=y;body.add(a);cutIn.add(b);
const pts=prof(r,h);a.add(turn(pts,cm,150,A1,PI*2-(A1-A0)));b.add(turn(pts,cm,36,A0,A1-A0));faces(r,h,fm,a);faces(r,h,fm,b);
if(dr!=='no'){a.add(glaze(r,h,D,A1,A0+PI*2,gm));b.add(glaze(r,h,D,A0,A1,gm))}
const k1=[],k2=[],N=Math.round(r*23);for(let j=0;j<N;j++){const t=j/N*PI*2;(inCut(t)?k2:k1).push([V(t,r+.015,-.005),.62])}kisses(k1,km,a);kisses(k2,km,b);
if(i===0&&txt){lab=label(txt,r,y+(n===1?h*.3:h*.33),co==='choc'?'#FFE9CC':dr==='white'&&co!=='cream'?'#FFFFFF':'#A30D2E');if(co==='pink'||co==='blue')lab.material.map&&0;body.add(lab)}});
// верх
const ty=y+(dr==='no'?0:.03),put=(o,a,d,yy,s=1,rx=0,rz=0)=>{o.position.copy(V(a,d,yy));o.rotation.set(rx,rnd()*6.3,rz);o.scale.setScalar(s);(d>.36&&inCut(a)?cutIn:body).add(o);return o};
const pk1=[],pk2=[],kn=Math.round(R0*9.5);for(let j=0;j<kn;j++){const a=j/kn*PI*2+.16;(inCut(a)?pk2:pk1).push([V(a,R0*.8,ty-.004),1.12])}kisses(pk1,km,body);kisses(pk2,km,cutIn);
const spots=[];const free=(x,z,q)=>spots.every(s=>Math.hypot(s[0]-x,s[1]-z)>(s[2]+q)*.86);
const scatter=(q,tries,rmax,fn,cnt)=>{let k=0;for(let i=0;i<tries&&k<cnt;i++){const a=rnd()*PI*2,d=Math.sqrt(rnd())*rmax,x=Math.sin(a)*d,z=Math.cos(a)*d;if(!free(x,z,q))continue;spots.push([x,z,q]);fn(a,d,k++)}};
if(age){const dx=.3;[...age].forEach((ch,i)=>{if(!NUM[ch])return;const x=(i-(age.length-1)/2)*.56,o=mesh(digit(ch),numM);o.position.set(x,ty+.1,.02);body.add(o);const s=mesh(new T.CylinderGeometry(.014,.014,.2,8),numM);s.position.set(x,ty+.05,.02);body.add(s);flame(new T.Vector3(x,ty+.1+.9,.02),body);spots.push([x,.02,.2],[x-.16,.02,.14],[x+.16,.02,.14])})}
const rm=R0*.6;
if(top==='berry'){const s=R0>1?1:.82;scatter(.17*s,500,rm,(a,d,k)=>{if(k%3===2){const h2=half();put(h2,a,d,ty+.1*s,s*1.02,0,0);h2.rotation.set(0,a-PI/2+(rnd()-.5),PI/2-.35)}else{const o=straw(),w=new T.Group();o.rotation.z=1.25+rnd()*.3;o.position.set(.2,.15,0);w.add(o);put(w,a,d,ty,s)}},R0>1?8:4);
scatter(.115*s,700,rm*1.06,(a,d)=>put(rasp(),a,d,ty,s*1.05,(rnd()-.5)*.7,(rnd()-.5)*.7),R0>1?14:7);scatter(.085*s,900,rm*1.12,(a,d)=>put(blue(),a,d,ty,s*(.85+rnd()*.25),(rnd()-.5)*1.1,(rnd()-.5)*1.1),R0>1?22:10);
for(let i=0;i<(age?2:5);i++){const a=i*2.4+.5,o=new T.Group(),l=straw();l.rotation.z=.75+rnd()*.5;l.position.set(.1,.1,0);o.add(l);put(o,a,age?rm*.75:R0*.2*Math.sqrt(i+.2),ty+(age?.2:.23),s)}
for(let i=0;i<9;i++){const o=mesh(mintG,mintM);put(o,i*2.2+.9,rm*(.45+rnd()*.5),ty+.17+rnd()*.12,1.05);o.rotation.set(-.5-rnd()*.7,rnd()*6.3,rnd()*.6)}}
else if(top==='mac'){scatter(.15,600,rm,(a,d,k)=>{const o=mac(k),w=new T.Group();if(k%3===0){o.rotation.z=PI/2-.12;o.position.set(.12,.14,0)}w.add(o);put(w,a,d,ty,1.12)},R0>1?11:5);scatter(.11,700,rm*1.05,(a,d)=>put(rasp(),a,d,ty,1),R0>1?9:4);for(let i=0;i<(age?1:4);i++){const o=mac(i+1),w=new T.Group();o.rotation.z=.35;w.add(o);put(w,i*1.7+.3,age?rm*.8:R0*.17,ty+.24,1.12)}}
else{const z=[.25,.2,.17,.14,.11,.08,.06];z.forEach((q,j)=>scatter(q,500,rm*1.02,(a,d,k)=>put(mesh(ballG,ballM[(k+j)%4]),a,d,ty+q*.96,q),[2,3,4,5,7,9,12][j]))}
tiers.slice(0,-1).forEach(([r,y,h],i)=>{const c=i?.55:-.62,Y=y+h+(dr==='no'?0:.03),q=r*.85;for(let j=0;j<(top==='berry'?11:8);j++){const a=c+(j-5)*.135/r*1.2,d=q+(j%2?.075:-.05);if(top==='ball'){const z=[.15,.1,.12,.08][j%4];put(mesh(ballG,ballM[j%4]),a,d,Y+z*.96,z)}else if(top==='mac'){const o=j%2?rasp():mac(j);put(o,a,d,Y,j%2?.95:.9)}else if(j%4===1){const o=straw(),w=new T.Group();o.rotation.z=1.3;o.position.set(.2,.15,0);w.add(o);put(w,a,d,Y,.78)}else if(j%4===3){const o=mesh(mintG,mintM);put(o,a,d,Y+.1,.95);o.rotation.set(-.7,a+rnd()-.5,.4)}else put(j%4?blue():rasp(),a,d,Y,.98)}});
H=ty+(age?1.15:.62);cx.copy(V((A0+A1)/2,tiers[0][0]*.62,0));cutIn.position.copy(cx).negate();
$('#kg').textContent=String(Math.round(g*.17*2)/2).replace('.',',');$('#gn').textContent=g;$('#tn').textContent=['один ярус','два яруса','три яруса'][n-1];$('#fn').textContent=FILL[fi].n;stage.dataset.f=fi;if(bounce&&!still)popV=.05;wake()}

// камера и прокрутка
let W=1,Hh=1,vis=false,ok=false,raf=0,ry=0,vy=0,drag=null,cur=null,tl=0;
function target(){const b=stage.getBoundingClientRect(),vh=Hh,p=clamp(-b.top/(b.height-vh),0,1),o=p<.5?ease(clamp((p-.14)/.26)):1-ease(clamp((p-.6)/.22)),e=ease(clamp((p-.6)/.24)),m=W<821;
const h0=m?{fw:1.04,fh:.47,x:0,y:-.05}:{fw:.5,fh:.68,x:0,y:-.115},h1=m?{fw:1.02,fh:.44,x:.03,y:.19}:{fw:.64,fh:.7,x:-.165,y:-.01},h2=m?{fw:.92,fh:.42,x:0,y:.235}:{fw:.42,fh:.76,x:.21,y:-.01};
const mix=k=>e>0?lerp(h1[k],h2[k],e):lerp(h0[k],h1[k],ease(clamp((p-.1)/.3)));return{fw:mix('fw'),fh:mix('fh'),x:mix('x'),y:mix('y'),open:o,h:H,tilt:lerp(m?.27:.2,.33,o),lab:e}}
function frame(t){raf=0;const g=target();if(!cur||still)cur=g;else for(const k in g)cur[k]+=(g[k]-cur[k])*.11;
const o=cur.open,sw=still?0:Math.sin(t/3200)*.2*(1-o);if(drag===null){ry+=vy;vy*=.93;ry*=(1-.02*o)}
root.rotation.y=sw+ry-o*.12;popV+=(0-pop)*.16;popV*=.8;pop+=popV;root.scale.set(1-pop*.5,1+pop,1-pop*.5);root.position.y=Y0*-pop;
const q=ease(clamp(o*1.25)),lift=Math.sin(clamp(o*1.25)*PI)*.35;cut.position.set(lerp(cx.x,2.75,q),lerp(0,.07-Y0,ease(clamp(o*1.5-.5)))+lift,lerp(cx.z,1.15,q));cut.rotation.y=q*.95;cut.rotation.x=0;dish.visible=o>.02;dish.position.set(2.75,0,1.15);dish.scale.setScalar(.001+ease(clamp(o*1.8)));dish.rotation.y=0;
if(o>.02){const a=-root.rotation.y,x=cut.position.x,z=cut.position.z;cut.position.x=lerp(x,x*Math.cos(a)+z*Math.sin(a),q);cut.position.z=lerp(z,-x*Math.sin(a)+z*Math.cos(a),q);cut.rotation.y+=a*q}
if(lab){lab.visible=o<.5;lab.material.opacity=1-clamp(o*4)}
flames.forEach((s,i)=>{s.scale.y=.56+Math.sin(t/70+i*2)*.02+Math.sin(t/190+i)*.02;s.scale.x=.3+Math.sin(t/110+i)*.008});
const tan=Math.tan(cam.fov*PI/360),wide=lerp(4.1,6,o),td=Math.max(cur.h/(2*tan*cur.fh),wide/(2*tan*cam.aspect*cur.fw))+1.1,cy=cur.h*.5;cam.position.set(o*.75,cy+td*Math.sin(cur.tilt),td*Math.cos(cur.tilt));cam.lookAt(o*.75,cy,0);cam.setViewOffset(W,Hh,cur.x*W,cur.y*Hh,W,Hh);
R.render(S,cam);if(!c.classList.contains('on'))c.classList.add('on');const settle=Object.keys(g).some(k=>Math.abs(g[k]-cur[k])>.0015);if(vis&&(!still||settle||drag!==null||Math.abs(vy)>.0005))raf=requestAnimationFrame(frame)}
function wake(){if(vis&&ok&&!raf)raf=requestAnimationFrame(frame)}
function size(){W=c.parentElement.clientWidth;Hh=c.parentElement.clientHeight;R.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix();if(still)cur=null;wake()}
const pad=$('.sticky');pad.addEventListener('pointerdown',e=>{drag=e.clientX;pad.setPointerCapture(e.pointerId);vy=0});pad.addEventListener('pointermove',e=>{if(drag===null)return;vy=(e.clientX-drag)*.0075;ry+=vy;drag=e.clientX;wake()});['pointerup','pointercancel'].forEach(n=>pad.addEventListener(n,()=>{drag=null;wake()}));
addEventListener('scroll',wake,{passive:true});

// форма
const steps=[...document.querySelectorAll('.step')],tabs=[...document.querySelectorAll('.steps button')],go=i=>{steps.forEach((s,k)=>s.hidden=k!==i);tabs.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});{const b=tabs[i],p=b.parentElement;p.scrollLeft=b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2};$('#next').hidden=i===steps.length-1;$('#ord').hidden=i!==steps.length-1;f.dataset.i=i};
tabs.forEach((b,i)=>{b.onclick=()=>go(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const k=(i+d+tabs.length)%tabs.length;go(k);tabs[k].focus()}}});$('#next').onclick=()=>go(Math.min(steps.length-1,+f.dataset.i+1));go(0);
const PRE={child:{g:14,f:'raspberry',c:'blue',d:'white',t:'mac',s:'Тёме 5 лет',n:'5'},mom:{g:12,f:'raspberry',c:'cream',d:'choc',t:'berry',s:'Любимой маме',n:''},wed:{g:48,f:'caramel',c:'cream',d:'no',t:'berry',s:'',n:''},work:{g:30,f:'cherry',c:'choc',d:'choc',t:'ball',s:'С юбилеем!',n:''}};
const sync=()=>{const s=val('f');document.querySelectorAll('[data-fill]').forEach(i=>i.checked=i.value===s)};
document.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{const p=PRE[b.dataset.pre];for(const k in p)f.elements[k].value=p[k];document.querySelectorAll('[data-pre]').forEach(x=>x.setAttribute('aria-pressed',x===b));sync();build(true)});
document.querySelectorAll('[data-fill]').forEach(i=>i.onchange=()=>{f.elements.f.value=i.value;build(false)});
let tm;f.addEventListener('input',e=>{clearTimeout(tm);const r=e.target.type==='radio';tm=setTimeout(()=>{sync();build(r)},r?0:70)});f.addEventListener('submit',e=>e.preventDefault());
const w={cream:'сливочное',pink:'розовое',blue:'голубое',choc:'шоколадное'};
function shot(type){const keepCur={...cur};frame(4000);const k=document.createElement('canvas'),s=Math.min(c.width*(W<821?1:.56),c.height*(W<821?.5:.94));k.width=k.height=Math.min(1000,s);const g=k.getContext('2d');g.fillStyle=getComputedStyle(stage).backgroundColor;g.fillRect(0,0,k.width,k.height);g.drawImage(c,c.width*(.5-cur.x)-s/2,c.height*(.5-cur.y)-s/2,s,s,0,0,k.width,k.height);cur=keepCur;return k}
$('#ord').onclick=()=>{const u=shot().toDataURL('image/jpeg',.86),t=`Торт на ${val('g')} гостей, примерно ${$('#kg').textContent} кг, ${$('#tn').textContent}. Начинка: ${FILL[val('f')].n.toLowerCase()}. Покрытие ${w[val('c')]}, глазурь: ${{choc:'шоколад',white:'белая',no:'без глазури'}[val('d')]}, сверху ${{berry:'ягоды',mac:'макаруны',ball:'шоколадные шары'}[val('t')]}${val('n')?`, свеча «${val('n')}»`:''}${val('s').trim()?`, надпись «${val('s').trim()}»`:''}`;book(t);const i=new Image();i.src=u;i.alt='Ваш торт';$('#book .pick').prepend(i);const d=$('#book .done');d.querySelector('img')?.remove();const j=i.cloneNode();d.insertBefore(j,d.querySelector('.sent'))};
$('#save').onclick=()=>{const a=document.createElement('a');a.download='tort.jpg';a.href=shot().toDataURL('image/jpeg',.92);a.click()};
// свой эскиз
const up=$('#sk');if(up)up.onchange=()=>{const x=up.files[0];if(!x||!x.type.startsWith('image/'))return;const i=$('#skp');i.src=URL.createObjectURL(x);i.hidden=false;$('#skt').textContent='Картинка готова, можно отправлять';$('#sks').hidden=false};
new ResizeObserver(size).observe(c.parentElement);new IntersectionObserver(([e])=>{vis=e.isIntersecting;wake()},{rootMargin:'80px'}).observe(stage);
size();Promise.all([light(),document.fonts.load('200px Pacifico','Торт')]).then(()=>{build();cur=null;return R.compileAsync(S,cam)}).then(()=>{ok=true;wake()});
