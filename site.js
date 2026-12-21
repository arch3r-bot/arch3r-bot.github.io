const one=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const work=one('#work'),pin=one('.pinned'),tiles=all('.canvas .art'),caps=all('.captions article'),links=all('.index button');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const total=links.length,clamp=x=>Math.min(1,Math.max(0,x));
let active=-1,planned=false;
function select(n){
 one('#projectPick').value=n;
 if(n===active)return;
 pin.classList.toggle('reverse',n<active);
 const previous=active;
 active=n;
 pin.style.setProperty('--active',n);
 links.forEach((link,i)=>{
  link.setAttribute('aria-pressed',i===n);
  tiles[i].classList.toggle('departing',i===previous && !motion.matches);
  tiles[i].setAttribute('aria-hidden',i!==n);
  caps[i].setAttribute('aria-hidden',i!==n);
 });
 one('.canvas').setAttribute('aria-label','Enlarge '+links[n].textContent+' image');
 one('#prev').setAttribute('aria-label',n===0?'Back to introduction':'Previous project');
 one('#next').setAttribute('aria-label',n===total-1?'Continue to process':'Next project');
}
function draw(){
 planned=false;
 const area=work.getBoundingClientRect();
 if(area.height-pin.offsetHeight<2){if(active<0)select(0);follow();return} const position=clamp(-area.top/(area.height-pin.offsetHeight));
 select(Math.min(total-1,Math.floor(position*total)));
 follow();
}
function schedule(){if(!planned){planned=true;requestAnimationFrame(draw)}}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
window.addEventListener('pageshow',schedule);
motion.addEventListener('change',schedule);
document.fonts.ready.then(schedule);
function jump(i){
 if(i<0 || i>=total){one(i<0?'#top':'#process').scrollIntoView();return}
 const area=work.getBoundingClientRect();
 if(area.height-pin.offsetHeight<2){select(i);return} window.scrollTo({top:scrollY+area.top+(i+.5)*(area.height-pin.offsetHeight)/total,behavior:'instant'});
 select(i);
}
links.forEach((link,i)=>{
 link.onclick=()=>jump(i);
 link.onkeydown=e=>{
  const k={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:total-1}[e.key];
  if(k===undefined)return;
  e.preventDefault();
  if(links[k]){links[k].focus({preventScroll:true});jump(k)}
 };
});
one('#prev').onclick=()=>jump(active-1);
one('#next').onclick=()=>jump(active+1);
pin.addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT')return; if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(active+(e.key==='ArrowLeft'?-1:1))}
});
const viewer=one('#viewer'),bio=one('#bio');

one('.canvas').onclick=()=>{
 const copy=tiles[active].cloneNode(true);
 if(active===0&&!copy.classList.contains('replaced'))copy.querySelectorAll('img:not(.front)').forEach(img=>img.remove());
 copy.removeAttribute('aria-hidden');
 viewer.appendChild(copy);
 viewer.showModal();
};
viewer.onclose=()=>viewer.querySelector('.art')?.remove();
one('#close').onclick=()=>viewer.close();
one('.bioButton').onclick=()=>bio.showModal();
one('#bio .line').onclick=()=>bio.close();
one('.dismiss').onclick=()=>bio.close();
for(const dlg of [bio,viewer])dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
const meter=one('#meter'),track=one('.runway'),nameText=one('h1');
const anchors=['#top','#work','#process','#experience','#contact'].map(one);
const sections=['Home','Selected work','Process','Experience','Contact'];
let limit=0,stops=[],held=false;
function measure(){
 const width=document.documentElement.clientWidth;

 limit=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 stops=anchors.map((a,i)=>i===4?limit:Math.max(0,Math.min(limit,a.getBoundingClientRect().top+scrollY)));
 all('.runway i').forEach((dot,i)=>dot.style.top=(100*stops[i]/limit)+'%');
 schedule();
}
function follow(){
 if(scrollY>1&&!document.body.classList.contains('moved')){
  document.body.classList.add('moved');
  one('.opening').classList.add('skipIntro');
 }
 const p=clamp(scrollY/limit);
 one('.quick').hidden=scrollY<one('.opening').offsetHeight*.82;
 
 let i=0;
 while(i<4 && (scrollY+1>=stops[i+1]||p>=.99999))i++;
 const title=i===1?('Work '+String(active+1).padStart(2,'0')+' / 06'):sections[i];
 all('.quick a').forEach((a,n)=>{if(n===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 meter.style.setProperty('--step',p*100+'%');
 meter.setAttribute('aria-valuenow',Math.round(p*100));
 meter.setAttribute('aria-valuetext',title+', '+Math.round(100*p)+' percent');
 if(one('.where').textContent!==title)one('.where').textContent=title;
}
function seek(e){
 const bounds=track.getBoundingClientRect();
 window.scrollTo({top:limit*clamp((e.clientY-bounds.top)/bounds.height),behavior:'instant'});
}
meter.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 meter.setPointerCapture(e.pointerId);
 held=true;meter.classList.add('held');seek(e)
};
meter.onpointermove=e=>{if(held&&meter.hasPointerCapture(e.pointerId))seek(e)};
meter.onlostpointercapture=()=>{held=false;meter.classList.remove('held')};
meter.onkeydown=e=>{
 const k={Home:0,End:limit,ArrowDown:scrollY+limit/100,ArrowUp:scrollY-limit/100,PageDown:scrollY+innerHeight*.8,PageUp:scrollY-innerHeight*.8}[e.key];
 if(k!==undefined){e.preventDefault();window.scrollTo({top:k,behavior:'instant'})}
};
window.addEventListener('resize',measure);
window.addEventListener('load',measure);
document.fonts.ready.then(measure);
if('ResizeObserver' in window)new ResizeObserver(measure).observe(document.body);
measure();

draw();

all('.readJob').forEach(btn=>btn.onclick=()=>{
 const list=document.getElementById(btn.getAttribute('aria-controls'));
 const open=list.hidden;
 list.hidden=!open;
 btn.setAttribute('aria-expanded',String(open));
 btn.firstChild.nodeValue=open?'Close details ':'View role ';
 btn.setAttribute('aria-label',(open?'Close details for ':'View details for ')+btn.closest('article').querySelector('h3').textContent);
 measure();
 if(open && list.getBoundingClientRect().bottom>innerHeight){
  const y=Math.min(list.getBoundingClientRect().top-90,list.getBoundingClientRect().bottom-innerHeight+25);
  if(y>0)window.scrollBy({top:y,behavior:motion.matches?'instant':'smooth'});
 }
});

const counter=one('#tc'),began=Date.now();
if(!motion.matches)setInterval(()=>{
 if(scrollY>one('.opening').offsetHeight||document.hidden||motion.matches)return;
 counter.textContent=new Date(Date.now()-began).toISOString().slice(11,19)
},1000);
all('.bill').forEach(b=>b.onclick=()=>b.closest('.position').querySelector('.readJob').click());
const study=one('#study'),pages=all('.story'),pick=one('#projectPick');
pick.onchange=()=>jump(+pick.value);
let page=0;
function displayCase(i){
 page=i;
 pages.forEach((p,j)=>{
 p.hidden=j!==i;
 const c=p.querySelector('.cover');c.replaceChildren();
 if(j===i){const img=tiles[i].querySelector('img').cloneNode(true);img.removeAttribute('aria-hidden');c.append(img)}
 });
 study.setAttribute('aria-label',links[i].textContent+' case study');
 one('#caseNext').textContent='Next · '+links[(i+1)%total].textContent+' →';
 study.scrollTop=0;
}
one('.studyBtn').onclick=()=>{displayCase(active);study.showModal();study.scrollTop=0};
one('#caseClose').onclick=()=>study.close();
one('#caseNext').onclick=()=>{displayCase((page+1)%total);one('#caseClose').focus({preventScroll:true})};
study.onclose=()=>{if(page!==active)jump(page)};
study.onclick=e=>{
 if(e.target===study){const r=study.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)study.close()}};
one('.end a:last-child').onclick=e=>{
 if(motion.matches)return;
 e.preventDefault();document.body.classList.add('rewinding');
 setTimeout(()=>{window.scrollTo({top:0,behavior:'instant'});one('header .logo').focus({preventScroll:true});history.replaceState(null,'','#top')},240);
 setTimeout(()=>document.body.classList.remove('rewinding'),550)
};


const detailPhoto=document.getElementById('detailPhoto'),detailImage=document.createElement('img');
function zoomProject(img){
 detailPhoto.append(detailImage);detailImage.className='';detailImage.src=img.src;detailImage.alt=img.alt;detailPhoto.showModal();detailPhoto.scrollTo(0,0);
}
detailPhoto.onclose=()=>detailImage.remove();
detailImage.onclick=()=>detailImage.classList.toggle('full');
detailPhoto.querySelector('button').onclick=()=>detailPhoto.close();
document.querySelectorAll('.enlarge').forEach(btn=>btn.onclick=()=>zoomProject(btn.querySelector('img')));
const brandCover=pages[1].querySelector('.cover');
if(!pages[1].querySelector('.zoomCover'))brandCover.insertAdjacentHTML('afterend','<button class="zoomCover">View identity sheet ↗</button>');
const sheetButton=pages[1].querySelector('.zoomCover');
brandCover.parentElement.insertBefore(sheetButton,brandCover.nextSibling);
sheetButton.onclick=()=>zoomProject(brandCover.querySelector('img'));


(()=>{
 const frame=tiles[0],bar=one('.storeControls'),pause=bar.querySelector('.storePlay'),choices=[...bar.querySelectorAll('[data-slide]')];
 let current=0,paused=motion.matches,visible=false,timer;
 const labels=['Herbal Tea','Ashwagandha','Turbo Sweat'];
 function schedule(){
   clearTimeout(timer);
   if(!paused&&visible&&active===0&&!document.hidden&&!document.querySelector('dialog[open]')&&!frame.classList.contains('replaced'))timer=setTimeout(()=>show((current+1)%3),8000)
 }
 function show(n){
   current=n;
   [...frame.querySelectorAll('img')].forEach((img,j)=>{img.classList.toggle('front',n===j);img.setAttribute('aria-hidden',String(n!==j))});
   choices.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(n===j)));
   bar.querySelector('span').textContent=labels[n];
   pause.textContent=paused?'▶':'Ⅱ';
   pause.setAttribute('aria-label',(paused?'Play':'Pause')+' storefront preview');
   schedule()
 }
 function setup(){
   frame.querySelectorAll('img:not(:first-child)').forEach(i=>i.remove());
   if(!frame.classList.contains('replaced'))frame.append(one('#storeFrames').content.cloneNode(true));
   show(0)
 }
 setup();
 new MutationObserver(([m])=>{if(m.oldValue.split(' ').includes('replaced')!==frame.classList.contains('replaced'))setup()}).observe(frame,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
 choices.forEach((btn,i)=>btn.onclick=()=>{paused=true;show(i)});
 pause.onclick=()=>{paused=!paused;show(current)};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()},{threshold:.25}).observe(frame);
 new MutationObserver(schedule).observe(frame,{attributeFilter:['aria-hidden']});
 document.querySelectorAll('dialog').forEach(el=>new MutationObserver(schedule).observe(el,{attributeFilter:['open']}));
 document.addEventListener('visibilitychange',schedule);
 motion.addEventListener('change',()=>{paused=motion.matches;show(current)})
})();



if(location.protocol==='file:'){const s=document.createElement('script');s.src='offline.js';document.body.appendChild(s)}