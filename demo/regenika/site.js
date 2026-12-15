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
(()=>{const rows=[...document.querySelectorAll('.row')],vs=[...document.querySelectorAll('.stage video')];rows.forEach(r=>r.onclick=()=>{const open=r.getAttribute('aria-expanded')==='true';rows.forEach(x=>x.setAttribute('aria-expanded',x===r&&!open));vs.forEach(v=>v.classList.toggle('on',v.poster.endsWith('/'+r.dataset.v+'.webp')))})})();