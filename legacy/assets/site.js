(()=>{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bg=$('#bg'),lk=$('#lk');bg.addEventListener('click',()=>{const o=lk.classList.toggle('open');bg.setAttribute('aria-expanded',o)});
const dd=$('#dd'),ddb=$('#ddb');ddb.addEventListener('click',e=>{e.stopPropagation();const o=dd.classList.toggle('open');ddb.setAttribute('aria-expanded',o)});
document.addEventListener('click',e=>{if(!dd.contains(e.target)){dd.classList.remove('open');ddb.setAttribute('aria-expanded','false')}});
const pg=document.createElement('div');pg.className='prog';document.body.appendChild(pg);
addEventListener('scroll',()=>{const h=document.documentElement;pg.style.transform='scaleX('+(scrollY/(h.scrollHeight-innerHeight||1))+')'},{passive:true});
const rv=$$('.in,.ven,.ft,.svl,.showc,.two>div,.steps li,.pt,.cen,.cinfo div,form,details,.band h2');
rv.forEach((e,i)=>{e.classList.add('rv');e.style.setProperty('--dl',(i%4)*.08+'s')});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('is-in');io.unobserve(x.target)}}),{threshold:.1});rv.forEach(e=>io.observe(e));
if(!RM&&matchMedia('(hover:hover)').matches){$$('.in,.ven,.ft').forEach(c=>{c.classList.add('tl');
c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.transform='perspective(900px) rotateY('+((x-.5)*10)+'deg) rotateX('+((.5-y)*10)+'deg) translateY(-6px)';c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')});
c.addEventListener('pointerleave',()=>{c.style.transform=''})});
$$('.btn').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18)+'px,'+((e.clientY-r.top-r.height/2)*.25-2)+'px)'});b.addEventListener('pointerleave',()=>b.style.transform='')})}
const f=$('#f');if(f){const t=new URLSearchParams(location.search).get('topic'),sel=$('#topic');
if(t&&sel){let hit=0;[...sel.options].forEach((o,i)=>{if(o.text===t){sel.selectedIndex=i;hit=1}});$('#msg').value='I would like to discuss: '+t}
const ok=$('#ok'),sb=f.querySelector('button[type=submit]');function say(m,bad){ok.textContent=m;ok.classList.toggle('err',!!bad);ok.style.display='block'}
f.addEventListener('submit',async e=>{e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}
sb.disabled=true;const old=sb.innerHTML;sb.textContent='Sending…';
try{const res=await window.zSend(f);if(res.ok){say('Thank you! Your message has been sent — we will get back to you soon.');f.reset()}else say(res.error,true)}
catch(_){say('Sorry, your message could not be sent. Please email us directly at info@zaware.org.',true)}finally{sb.disabled=false;sb.innerHTML=old}})}
})();