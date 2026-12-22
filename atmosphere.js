'use strict';
(()=>{
const $=q=>document.querySelector(q);
const themes={
 'price-of-your-dream':[255,203,62],
 'making-a-living':[255,156,56],
 'keep-going':[255,58,18],
 'survive-alone':[85,183,255],
 'always-so-calm':[255,42,41]
};
const film=$('#player video'),box=$('#player'),music=$('#track'),sky=$('#ambient');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let songSkin='always-so-calm',source='fragile-minor-key',musicPlaying=false,preview=null;
const posterList=[...document.querySelectorAll('.film')];
const stage=$('.artwork'),spotlight=$('#discover'),secret=$('#secret');
let secretStart=null,rest=0;
function palette(){
 const key=box.open?box.dataset.slug:preview|| (musicPlaying?songSkin:null);
 document.documentElement.style.setProperty('--glow',(themes[key]||[255,193,89]).join(','));
 document.body.dataset.scene=key||'';
}
window.stillScene={envelopes:{},selectSong(s,k,playing){songSkin=s;source=k;musicPlaying=playing;palette()}};
box.addEventListener('scenechange',()=>{preview=null;requestAnimationFrame(palette)});
box.addEventListener('close',()=>{preview=null;palette()});
new MutationObserver(()=>{
 if(box.open){box.prepend(sky);sky.classList.add('theater')}else{document.body.append(sky);sky.classList.remove('theater')}
 palette()
}).observe(box,{attributes:true,attributeFilter:['open']});
if(box.open)box.prepend(sky);
palette();
const active=new Set();
const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)active.add(e.target);else active.delete(e.target)}));
for(const node of [...posterList,stage,spotlight])observer.observe(node);
for(const card of posterList){
 const show=()=>{preview=card.dataset.slug;palette()},stop=()=>{if(preview===card.dataset.slug){preview=null;palette()}};
 card.addEventListener('pointerenter',show);card.addEventListener('focus',show);
 for(const type of ['pointerleave','blur','pointercancel','pointerup'])card.addEventListener(type,stop);
}
const tau=2*Math.PI, rand=i=>Math.abs(Math.sin(i*12.9347+11)*43758.5453)%1;
function fit(c){
 const w=c.clientWidth,h=c.clientHeight,r=Math.min(devicePixelRatio||1,c===sky?1.1:1.75);
 if(!w||!h)return;
 if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}
 const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);return [g,w,h];
}
function halo(g,x,y,r,color,strength){
 const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'rgba('+color+','+strength+')');f.addColorStop(1,'rgba('+color+',0)');
 g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
}
function shape(g,x,y,rx,ry,col,rotation=0){
 g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,rotation,0,tau);g.fill()
}
function line(g,points,width,color){
 g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...points[0]);points.slice(1).forEach(p=>g.lineTo(...p));g.stroke()
}
function gear(g,x,y,r,a){
 g.save();g.translate(x,y);g.rotate(a);g.strokeStyle='#ffae57';g.lineWidth=r*.11;g.beginPath();g.arc(0,0,.8*r,0,tau);g.stroke();
 for(let i=0;i<14;i++){g.rotate(tau/14);g.fillStyle='#ffae57';g.fillRect(-r*.1,-r,r*.2,.2*r);if(!(i%2))g.fillRect(-.04*r,0,.08*r,r*.82)}
 g.restore();
}
function energy(src,el){return (window.stillScene.envelopes[src]?.[Math.floor(el.currentTime*20)]||0)*.01}
function paint(c,key,t,power){
 const dims=fit(c);if(!dims||!themes[key])return;
 const [g,w,h]=dims,ambient=c===sky,n=ambient?Math.min(98,Math.round(w/14)+22):c.parentNode===stage?42:19;
 const color=themes[key].join(','),s=ambient?1.65:Math.min(1.3,w/235);
 const calm=key==='always-so-calm',fire=key==='keep-going',rain=key==='survive-alone',gold=key==='making-a-living',leaves=key==='price-of-your-dream';
 const pulse=power*power;
 if(ambient){
  for(const x of [0,w])halo(g,x,h*.53,Math.min(w*.44,700),color,.14+pulse*.45);
 }else{
  halo(g,w*(.5+.29*Math.sin(t*.81)),h*(leaves?.55:.68),w*.6,color,.09+pulse*.32);
 }
 if(gold){
  g.globalAlpha=ambient?.16:.17;gear(g,w*.03,h*.28,s*47,t*.28);gear(g,w*.97,h*.16,s*52,-t*.26);g.globalAlpha=1;
 }
 if(rain){
  const light=Math.pow(Math.max(Math.sin(t*1.04),0),75)*.18;
  if(light>.012){g.fillStyle='rgba(153,219,255,'+light+')';g.fillRect(0,0,w,h);line(g,[[.17*w,0],[.12*w,h*.08],[w*.16,h*.07],[.1*w,h*.16]],s,'rgba(226,246,255,'+light*2+')')}
 }
 if(calm){
  if(ambient){
   for(const x of [.155,.845]){
    halo(g,x*w,h*.42,w*.14,color,.16+pulse*.36);
    g.save();g.translate(w*x,h*.42);g.scale(x<.5?1:-1,1);g.globalAlpha=.26+pulse*.39;g.fillStyle='#ff4437';g.beginPath();g.moveTo(-w*.058,-h*.042);g.quadraticCurveTo(-w*.04,h*.04,w*.044,h*.011);g.closePath();g.fill();g.restore();
   }
  }else{
   const eyesY=h*.5-w*(c.parentNode===stage?.13:.245);
   for(const x of [.4,.6])halo(g,x*w,eyesY,w*.135,color,.26+.1*Math.sin(t*3)+.45*pulse);
  }
 }
 if(fire)for(let j=0;j<6;j++)halo(g,(j+.5)*w/6,h*(1+.04*Math.sin(t*4+j)),w*(.18+pulse*.12),j%2?'255,45,7':'255,132,22',.24+pulse*.32);
 for(let i=1;i<=n;i++){
  const z=rand(i+20),u=(rand(i+60)+t*(.062+z*.138)*(rain?2.45:fire?1.35:1))%1;
  const x=w*rand(i)+(rain?(.47-u)*h*.2:Math.sin(t*1.7+43*i)*s*12),y=h*(rain||leaves?u:1-u);
  if(ambient&&box.open&&x>w*.32&&x<w*.68)continue;
  const rad=(.7+z*1.55+pulse*1.7)*s;
  g.globalAlpha=Math.min(.94,Math.sin(u*Math.PI)*(.38+z*.51+pulse*.25));
  if(rain)line(g,[[x,y],[x-rad*1.5,y+rad*8]],s*.65,'#c7e9ff');
  else if(leaves&&i%3===0)shape(g,x,y,rad*2.7,rad,'#ffcc51',t*2+i);
  else if(gold&&i%5===0)shape(g,x,y,rad*2,.4*rad+Math.abs(Math.sin(t*3+i))*rad*1.6,'#ffd56c',-.48);
  else{
   if(z>.54)halo(g,x,y,rad*4,color,.52);
   if(fire||calm)line(g,[[x,y],[x+rad*.64,y-rad*2]],s*(.6+z),i%3?'#ff8b45':'#ffe5ae');
   else shape(g,x,y,rad*.86,rad*.86,'#fff2a1');
  }
 }
 g.globalAlpha=1;
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function scene(t){
 const dims=fit(secret);if(!dims)return;
 const [g,w,h]=dims,k=h/240;
 const e=secretStart===null?-1:t-secretStart;
 const bloom=smooth((e-2.8)/2.25),light=smooth((e-.15)/1),skyStart=light*(1-bloom);
 const sx=w*.5;
 g.translate(sx,0);g.scale(k,k);
 const width=w/k;
 halo(g,0,150,Math.min(width*.47,290),'54,128,194',.28);
 const center=32;
 halo(g,center,172,140,'255,169,46',bloom*.6);
 for(let i=0;i<85;i++){
  const x=(rand(i)-.5)*Math.min(width,540),y=(rand(i+70)*270+t*(107+rand(i+1)*89))%270;
  if(y>187||y>106&&Math.abs(x)<bloom*120)continue;
  const f=Math.max(0,1-Math.abs(x)/(width*.49));
  line(g,[[x,y],[x-2,y+9]],.9,'rgba(158,207,246,'+(.34*f)+')')
 }
 for(let i=0;i<21;i++){
  const spread=((t*.96+rand(i))%1),x=rand(i+49)*350-175;
  g.globalAlpha=.4*(1-spread);g.strokeStyle=Math.abs(x)<100&&bloom>.4?'#ffe89b':'#699fc3';g.beginPath();g.ellipse(x,190+rand(i)*42,spread*25,spread*3,0,0,tau);g.stroke()
 }
 g.globalAlpha=1;
 const fall=smooth((e-.25)/1.6),seedX=166-134*fall,seedY=30+155*fall**2;
 if(e>0){
  halo(g,seedX,seedY,47,'255,183,65',light*.84);
  for(let i=0;i<5;i++)shape(g,seedX+i*(1-fall)*5,seedY-i*(1-fall)*4,Math.max(1,5-i)*light,Math.max(1,5-i)*light,'#ffe49b');
 }
 const grow=smooth((e-1.96)/1.52);
 if(grow){
  const top=185-99*grow;
  g.lineWidth=3.5;g.strokeStyle='#ffe07f';g.beginPath();g.moveTo(32,185);g.quadraticCurveTo(41-24*grow,131,32,top);g.stroke();
  shape(g,32-9*grow,top+18*grow,17*grow,5*grow,'#ffcd56',.46);
  shape(g,32+10*grow,top+23*grow,17*grow,6*grow,'#ffe27b',-.63);
 }
 if(bloom){
  g.save();g.translate(32,85);g.scale(bloom,bloom);
  halo(g,-20,0,130,'255,180,69',.55);
  const gold=g.createLinearGradient(0,-29,0,29);gold.addColorStop(0,'#ffefa1');gold.addColorStop(1,'#ff951b');
  g.beginPath();g.moveTo(-117,22);g.bezierCurveTo(-93,-43,59,-40,103,23);g.quadraticCurveTo(20,14,-4,27);g.quadraticCurveTo(-54,14,-117,22);g.fillStyle=gold;g.fill();
  for(let j of [-83,-36,43,82]){g.beginPath();g.moveTo(-5,-24);g.quadraticCurveTo(j*.75,-7,j,18);g.lineWidth=1.5;g.strokeStyle='#cb7027';g.stroke()}
  g.restore()
 }
 // Seated figure looks up, reaches for the seed, then relaxes under the canopy.
 const reach=smooth((e-1.1)/.8)*(1-smooth((e-2.2)/1.25)),up=smooth(e*2)*(1-smooth((e-1)/.9))+bloom;
 const back='#030b13',rim=bloom>.28?'#ffbb57':'#739db9';
 const limb=(pts,a=9)=>{line(g,pts,a+1.6,rim);line(g,pts,a,back)};
 limb([[-36,183],[-17,161],[1,189],[9,189]],10);limb([[-36,183],[-28,157],[-13,188],[-6,188]],11);
 limb([[-36,182],[-38+reach*6,151]],16);
 limb([[-34+reach*6,152],[-13+reach*7,165],[0+reach*29,159+22*reach]],8);
 line(g,[[-47,149],[-67,149+4*Math.sin(t*3)],[-82,144+4*Math.sin(t*4)]],6,'#cd3347');
 g.save();g.translate(-32+8*reach-5*up,132-6*up+Math.sin(2*t)*.95);
 g.rotate(.25-.73*up);shape(g,0,0,24,24,rim);shape(g,-.9,1,23.2,23.2,back);
 const blink=1-.96*Math.pow(Math.max(Math.sin(t*1.75),0),125);
 for(let x of [7,17])shape(g,x,-.4,2.95,5.6*blink,'#fff');g.restore();
 line(g,[[-44,151],[-30,152]],6,'#f34446');
 if(bloom>.1)for(let i=0;i<14;i++){const f=(t*.35+rand(i+25))%1;shape(g,-95+rand(i)*209,174-74*f,1.3,1.3,'rgba(255,232,133,'+Math.sin(f*Math.PI)*bloom+')')}
 if(e>=5.2&&!rest){$('#message').textContent='You found me. Thanks for being here.';spotlight.setAttribute('aria-label','Replay the hidden story');rest=1}
}
spotlight.onclick=()=>{secretStart=performance.now()/1000-(motion.matches?6:0);rest=0;$('#message').textContent='';scene(performance.now()/1000)};
let last=0,id,prevSky='';
const cardCanvases=posterList.map(p=>[p,p.querySelector('.dust')]);
function draw(ms){
 id=requestAnimationFrame(draw);
 if(ms-last<38)return;
 last=ms;const t=ms/1000;
 if(active.has(spotlight)&&!box.open&&(!motion.matches||!secret.dataset.still)){scene(t);secret.dataset.still='1'}
 if(motion.matches)return;
 if(!box.open)for(const [card,c] of cardCanvases){
  if(active.has(card))paint(c,card.dataset.slug,t,card.dataset.slug===preview?.88:0);
 }
 const soundLevel=musicPlaying?energy(source,music):0;
 if(active.has(stage)&&!box.open)paint(stage.querySelector('canvas'),songSkin,t,soundLevel);
 const key=box.open?box.dataset.slug:preview||(musicPlaying?songSkin:null);
 if(key)paint(sky,key,t,box.open&&!film.paused?energy(key,film):soundLevel);
 else if(prevSky)fit(sky);prevSky=key;
}
const reader=$('#reader');
function reset(){cancelAnimationFrame(id);if(!document.hidden&&!reader.open){last=0;id=requestAnimationFrame(draw)}}
motion.addEventListener('change',()=>{for(const c of document.querySelectorAll('.dust,#ambient'))fit(c);reset()});
new MutationObserver(reset).observe(reader,{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',reset);
window.addEventListener('resize',()=>{if(motion.matches)scene(performance.now()/1000)});
reset();
})();
