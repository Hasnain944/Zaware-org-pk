(()=>{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* preloader: mark this browser session only after the first logo intro has completed */
const pre=$('#pre');if(pre){const hide=()=>{pre.classList.add('out');try{sessionStorage.zpre_v3=1}catch(_){}};if(document.readyState==='complete')setTimeout(hide,RM?0:2200);else addEventListener('load',()=>setTimeout(hide,RM?0:2200),{once:true});setTimeout(hide,2600)}
/* header: shrink + hide on scroll down */
const top=$('.top');if(top){let ly=scrollY;addEventListener('scroll',()=>{const y=scrollY,open=$('#lk.open')||$('#dd.open');top.classList.toggle('sm',y>40);top.classList.toggle('hid',y>ly&&y>360&&!open);ly=y},{passive:true})}
/* word-by-word headlines */
if(!RM)$$('.hero h1,.ph h1').forEach(h=>{let i=0;const mk=n=>{const o=document.createElement('span');o.className='wd';const k=document.createElement('span');k.style.animationDelay=(.2+i++*.08)+'s';k.append(n);o.append(k);return o};
[...h.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;f.append(w.trim()?mk(document.createTextNode(w)):document.createTextNode(' '))});c.replaceWith(f)}else if(c.nodeType===1){const p=c.parentNode,ph=document.createComment('');p.replaceChild(ph,c);p.replaceChild(mk(c),ph)}})});
/* constellation in page heroes */
$$('.ph').forEach(ph=>{const c=document.createElement('canvas');c.className='cst';c.setAttribute('aria-hidden','true');ph.prepend(c);const g=c.getContext('2d');let W,H,pts=[],mx=-999,my=-999,vis=true;
function rs(){const r=ph.getBoundingClientRect();W=r.width;H=r.height;const d=Math.min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);pts=Array.from({length:Math.max(24,Math.round(W*H/15000))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.45,vy:(Math.random()-.5)*.45,o:Math.random()<.18}))}
rs();addEventListener('resize',rs);ph.addEventListener('pointermove',e=>{const r=ph.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});ph.addEventListener('pointerleave',()=>mx=my=-999);
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(ph);
(function fr(){requestAnimationFrame(fr);if(!vis)return;g.clearRect(0,0,W,H);
for(const p of pts){if(!RM){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;const dx=mx-p.x,dy=my-p.y;if(dx*dx+dy*dy<22500){p.x+=dx*.014;p.y+=dy*.014}}
g.fillStyle=p.o?'#F26A3D':'#10B7A5';g.beginPath();g.arc(p.x,p.y,p.o?2.3:1.6,0,7);g.fill()}
for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const a=pts[i],b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<125){g.strokeStyle='rgba(16,183,165,'+(1-d/125)*.38+')';g.lineWidth=1;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}
if(mx>0)for(const p of pts){const d=Math.hypot(mx-p.x,my-p.y);if(d<160){g.strokeStyle='rgba(242,106,61,'+(1-d/160)*.55+')';g.beginPath();g.moveTo(mx,my);g.lineTo(p.x,p.y);g.stroke()}}})()});
/* custom cursor */
if(!RM&&matchMedia('(hover:hover) and (pointer:fine)').matches){const r=document.createElement('div'),d=document.createElement('div');r.className='cur';d.className='cdot';document.body.append(r,d);let x=0,y=0,tx=0,ty=0;
addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;d.style.transform='translate('+tx+'px,'+ty+'px)';r.classList.add('on');d.classList.add('on')});
document.addEventListener('mouseleave',()=>{r.classList.remove('on');d.classList.remove('on')});
document.addEventListener('pointerover',e=>{r.classList.toggle('big',!!e.target.closest('a,button,summary,select,[role=tab]'));r.classList.toggle('txt',!!e.target.closest('input,textarea'))});
(function f(){x+=(tx-x)*.17;y+=(ty-y)*.17;r.style.transform='translate('+x+'px,'+y+'px)';requestAnimationFrame(f)})()}
/* back to top with progress ring */
const bt=document.createElement('button');bt.className='totop';bt.setAttribute('aria-label','Back to top');bt.innerHTML='<svg viewBox="0 0 54 54" aria-hidden="true"><circle class="tr" cx="27" cy="27" r="22"/><circle class="tp" cx="27" cy="27" r="22"/></svg><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="position:static"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';document.body.append(bt);
const tp=bt.querySelector('.tp');addEventListener('scroll',()=>{const h=document.documentElement,p=scrollY/(h.scrollHeight-innerHeight||1);tp.style.strokeDashoffset=138.2*(1-p);bt.classList.toggle('show',scrollY>500)},{passive:true});
bt.addEventListener('click',()=>scrollTo({top:0,behavior:RM?'auto':'smooth'}));
/* page transitions */
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
const u=new URL(a.href,location.href);if(u.origin!==location.origin||(u.pathname===location.pathname&&u.hash)||!/\.html?$|\/$/.test(u.pathname))return;
e.preventDefault();document.body.classList.add('leave');setTimeout(()=>location.href=u.href,230)});
addEventListener('pageshow',e=>{if(e.persisted)document.body.classList.remove('leave')});
/* insights filter */
const chips=$$('.chip');chips.forEach(c=>c.addEventListener('click',()=>{chips.forEach(x=>x.setAttribute('aria-pressed',x===c));$$('.in').forEach(a=>a.classList.toggle('hide',c.dataset.f!=='All'&&a.dataset.cat!==c.dataset.f))}));
})();
