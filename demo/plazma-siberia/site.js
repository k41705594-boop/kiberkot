(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const io=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:on})=>{if(on){if(v.dataset.src){v.src=v.dataset.src;delete v.dataset.src}if(!still)v.play().catch(()=>{})}else v.pause()}),{rootMargin:'150px'});
$$('video').forEach(v=>io.observe(v));
const bar=$('.bar'),hero=$('.hero');if(bar&&hero)new IntersectionObserver(([e])=>bar.classList.toggle('on',!e.isIntersecting)).observe(hero);
const d=$('#book'),form=$('form',d),pick=$('.pick',d),done=$('.done',d);let chosen='';
window.book=t=>{chosen=t||'';pick.hidden=!chosen;pick.textContent=chosen;form.hidden=false;done.hidden=true;$('.err',d).hidden=true;d.showModal()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(b)window.book(b.dataset.book);else if(e.target===d||e.target.closest('.x'))d.close()});
form.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(form),tel=(f.get('tel')||'').replace(/\D/g,'');if(tel.length<10){$('.err',d).hidden=false;form.elements.tel.focus();return}
const day=f.get('day')?new Date(f.get('day')+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long'}):'';
$('.sent',d).textContent=['Новая заявка с сайта',chosen,f.get('name')&&'Имя: '+f.get('name'),'Телефон: '+f.get('tel'),day&&'Удобный день: '+day,f.get('time')&&'Время: '+f.get('time')].filter(Boolean).join('\n');form.hidden=true;done.hidden=false;$('.x',d).focus()});
const day=form.elements.day;if(day)day.min=new Date(Date.now()+864e5).toISOString().slice(0,10);
})();
const Z=[["Лицо и веки", "15 000 ₽", "Комплексная процедура холодной плазмой. Выравнивает тон и рельеф, повышает плотность кожи."], ["Овал и шея", "7 000 ₽", "Работаем с шеей и овалом лица: тонус, тон кожи, мелкая сетка морщин."], ["Веки", "7 000 ₽", "Бережная обработка верхних и нижних век: отёчность, «гусиные лапки»."], ["Декольте", "7 000 ₽", "Пигментация, мелкие морщины и тонус кожи."], ["Руки", "6 500 ₽", "Сухость, неровный тон, пигментные пятна на кистях."], ["Растяжки", "5 000 ₽", "Процедуры для кожи бёдер. Растяжки смягчаются постепенно, нужен курс."], ["Рубцы и шрамы", "5 000 ₽", "Постепенно смягчаем ткань, сглаживаем рельеф и выравниваем цвет."], ["Рубец после кесарева", "9 000 ₽", "Работаем и с рубцами после аппендицита."], ["Волосы", "7 000 ₽", "Уход за кожей головы при истончении и выпадении волос."]];(()=>{const $=i=>document.getElementById(i),bs=[...document.querySelectorAll('.words button')];bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));const z=Z[b.dataset.i];$('zp').textContent=z[1];$('zt').textContent=z[2];$('zb').dataset.book=z[0]+', '+z[1]})})();
(()=>{const c=document.getElementById('pl'),g=c.getContext('webgl',{antialias:false});if(!g)return;
const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',fs=`precision highp float;uniform vec2 r,m;uniform float t,k,z;uniform sampler2D f0;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
void main(){float s=min(r.x,r.y*1.25);vec2 p=gl_FragCoord.xy/s,o=m/s;
vec2 c=vec2(r.x/s*(r.x>r.y?.71:.5),r.y/s*(r.x>r.y?.56:.67));float R=r.x>r.y?.33:.42;vec2 d=p-c;float l=length(d);vec2 pd=o-c;float pa=atan(pd.y,pd.x);
vec3 col=vec3(.051,.031,.157);float glow=0.,core=0.;
for(int i=0;i<11;i++){float f=float(i);float a=f*.571+sin(t*.17+f*2.3)*.5+t*.05;float near=0.;if(i<3){a=mix(a,pa+(f-1.)*.07,k);near=k;}
vec2 u=vec2(cos(a),sin(a));float al=dot(d,u),ac=dot(d,vec2(-u.y,u.x));float q=clamp(al/R,0.,1.);
float w=(fb(vec2(al*9.-t*.9,f*9.+t*.35))-.5)*.2*q*(1.15-q*.4)+(fb(vec2(al*30.-t*2.,f*5.+t))-.5)*.035*q;float x=abs(ac-w);float on=smoothstep(-.01,.03,al)*smoothstep(R+.004,R-.02,al);float b=.45+.55*n(vec2(t*1.7,f*4.));b=mix(b,1.35,near);
core+=on*b*.0011/(x+.0011);glow+=on*b*.010/(x+.022);}
vec2 uv=d/R*.5*(1.-.1*dot(d,d)/(R*R))+.5;vec3 ph=texture2D(f0,uv).rgb;float lu=dot(ph,vec3(.3,.59,.11));vec3 sk=mix(vec3(lu)*vec3(.72,.58,1.15),ph,.4);float li=.3+glow*.42;col=mix(col,sk*li*1.5,z*smoothstep(R,R-.01,l)*(1.-.45*smoothstep(R*.5,R,l)));
col+=vec3(.36,.2,.95)*glow*.2+vec3(.86,.8,1.)*core*.85;
float rim=abs(l-R);col+=vec3(.42,.28,.95)*(.0028/(rim+.005))*.8;col+=vec3(.25,.13,.7)*smoothstep(R,.0,l)*.08+vec3(.2,.1,.55)*exp(-max(l-R,0.)*5.)*.35;
col+=vec3(1.,.94,1.)*.0012/(l*l+.0012)*.75;vec2 hit=c+normalize(pd+1e-4)*R;col+=vec3(.9,.7,1.)*k*.0007/(dot(p-hit,p-hit)+.0011);
col=1.-exp(-col*1.25);col+=(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(col,1.);}`;
const P=g.createProgram();[[35633,vs],[35632,fs]].forEach(([T,s])=>{const x=g.createShader(T);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,35713))console.error(g.getShaderInfoLog(x));g.attachShader(P,x)});g.linkProgram(P);g.useProgram(P);
g.bindBuffer(34962,g.createBuffer());g.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);const A=g.getAttribLocation(P,'a');g.enableVertexAttribArray(A);g.vertexAttribPointer(A,2,5126,false,0,0);const U=n=>g.getUniformLocation(P,n),ur=U('r'),um=U('m'),ut=U('t'),uk=U('k'),uz=U('z');let z=0;const im=new Image();im.onload=()=>{g.bindTexture(3553,g.createTexture());g.pixelStorei(37440,true);g.texImage2D(3553,0,6407,6407,5121,im);g.texParameteri(3553,10242,33071);g.texParameteri(3553,10243,33071);g.texParameteri(3553,10241,9729);z=1;if(still)draw(4000)};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,sec=c.parentElement;let q=.8,W,H,mx=0,my=0,tx=0,ty=0,k=0,tk=0,on=true,raf=0,last=0,slow=0;
function draw(n){g.uniform2f(ur,W,H);g.uniform2f(um,mx*q,my*q);g.uniform1f(ut,n/1000);g.uniform1f(uk,k);g.uniform1f(uz,z);g.drawArrays(4,0,3)}
const fit=()=>{const b=c.getBoundingClientRect();W=c.width=b.width*q;H=c.height=b.height*q;g.viewport(0,0,W,H);draw(4000)};fit();addEventListener('resize',fit);
sec.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();tx=e.clientX-b.left;ty=b.bottom-e.clientY;if(!tk){mx=tx;my=ty}tk=1});sec.addEventListener('pointerleave',()=>tk=0);
function loop(n){raf=0;if(!on)return;mx+=(tx-mx)*.14;my+=(ty-my)*.14;k+=(tk-k)*.07;draw(n);if(last&&n-last>30&&n-last<400&&++slow===25&&q>.4){q*=.65;slow=0;fit()}last=n;raf=requestAnimationFrame(loop)}
if(!still)new IntersectionObserver(([e])=>{on=e.isIntersecting;last=0;if(on&&!raf)raf=requestAnimationFrame(loop)}).observe(c)})();