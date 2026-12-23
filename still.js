"use strict";
(() => {
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const player = $('#player'), video = $('#player video'), reader = $('#reader');
const films = $$('.film');
const titles = films.map(f => f.querySelector('h3').textContent);
const initialTitle = document.title;
let index = -1;
let origin = location.hash.startsWith('#watch/') ? '#films' : location.hash;
const status = s => { $('#status').textContent=s; };
// Payment takes place on Tribute. Keep the link usable without JavaScript.
$('.tip-link').addEventListener('click',()=>video.pause());
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const rect=d.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close();
  });
});
for(const button of $$('[data-copy]')) {
  const label=button.querySelector('span'),initial=label.textContent;
  let timer;
  button.onclick=async()=>{
    const url=new URL(player.open ? $('#filmExplore').href : './',location.href);
    try{
      await navigator.clipboard.writeText(url.href);
      label.textContent='Copied!';
      status('Link copied');
      clearTimeout(timer);
      timer=setTimeout(()=>{label.textContent=initial},1800);
    }catch{window.prompt('Copy this link',url.href)}
  };
}

// Original background loop. Never mix it over a film.
const audio = new Audio();
audio.preload='none';
audio.loop=true;
audio.volume=.68;
let ambience=false;
function refreshAudio(){
  const wanted=ambience && $('#track').paused && !document.hidden && !player.open && !reader.open;
  if(!wanted) audio.pause();
  else {
    if(!audio.getAttribute('src'))audio.src='art/rain.mp3';
    audio.play().catch(e=>{
      if(e.name!=='AbortError'){
        ambience=false;
        refreshAudio();
        status('Background sound is unavailable.');
      }
    });
  }
  $('#audio').setAttribute('aria-pressed',String(ambience));
  $('#audio use').setAttribute('href',ambience?'#volume':'#mute');
  $('#audio').title=ambience?'Mute rain':'Listen to rain';
}
refreshAudio();
$('#audio').onclick=()=>{ambience=!ambience;if(ambience)$('#track').pause();refreshAudio()};
$('#track').addEventListener('play',()=>{ambience=false;refreshAudio()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&player.open) video.pause();
  refreshAudio();
});

function openFilm(n,auto){
  if(n<0)return;
  index=n;
  $('#track').pause();
  $('#filmThanks').hidden=true;
  const slugNow=films[n].dataset.slug;
  $('#toTrack').hidden=!document.querySelector('[data-version="'+slugNow+'"]');
  player.dataset.slug=slugNow;
  player.dispatchEvent(new Event('scenechange'));
  const {slug,summary}=films[n].dataset;
  const path='films/'+slug+'.mp4';
  $('#filmName').textContent=titles[n];
  $('#filmExplore').href='films/'+slug+'/';
  document.title=titles[n]+' — Still Here';
  $('#summary').textContent=summary;
  $('#next').setAttribute('aria-label','Next film, '+titles[(n+1)%films.length]);
  $('#playbackError').hidden=true;
  $('#direct').href=path;
  if(!player.open)player.showModal();
  refreshAudio();
  video.poster='films/'+slug+'.webp';
  video.src=path;
  if(auto)video.play().catch(()=>{ /* The browser may require its own Play control. */ });
}
function goFilm(n){
  const next=films[n].hash;
  if(!player.open){
    origin=location.hash;
    history.pushState({film:true,origin},'',next);
  } else history.replaceState(history.state,'',next);
  openFilm(n,true);
}
films.forEach((f,n)=>f.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();goFilm(n);
}));
$('#openScene').addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
   const n=films.findIndex(f=>f.hash===e.currentTarget.hash);
   if(n>=0){e.preventDefault();goFilm(n)}
 });
$('#watch').addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();goFilm(0);
});
$('#next').onclick=()=>goFilm((index+1)%films.length);
video.addEventListener('error',()=>{
  if(video.getAttribute('src'))$('#playbackError').hidden=false;
});
video.addEventListener('ended',()=>{ status('Film finished. Next film: '+titles[(index+1)%films.length]); });
player.addEventListener('close',()=>{
  video.pause();
  $('#filmThanks').hidden=true;
  video.removeAttribute('src');
  video.removeAttribute('poster');
  video.load();
  document.title=initialTitle;
  refreshAudio();
  if(location.hash.startsWith('#watch/')){
    if(history.state?.film)history.back();
    else {
      history.replaceState(null,'',origin || location.pathname);
      if(origin==='#films')$('#films').scrollIntoView();
    }
  }
});
function fromLocation(){
  const n=films.findIndex(f=>f.hash===location.hash);
  if(n<0) {
    if(player.open)player.close();
    origin=location.hash;
    return;
  }
  if(!player.open||index!==n)openFilm(n,false);
}
window.addEventListener('hashchange',fromLocation);
fromLocation();

// When the menu is closed, let ordinary links and Escape keep their native behavior.
const menu = $('.menu');
document.addEventListener('click', event => {
  if (!menu.contains(event.target) || event.target.closest('a')) menu.open=false;
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target)) menu.open=false;
});
menu.addEventListener('keydown', event => {
  if (event.key==='Escape' && menu.open) {
    menu.open=false;
    menu.querySelector('summary').focus();
  }
});

// Move by the real poster spacing so the next tap still works after a swipe.
const shelf = $('.shelf'), controls = $('.shelf-controls');
const [previous, next] = controls.querySelectorAll('button');
function updateShelf(){
  const limit=shelf.scrollWidth-shelf.clientWidth;
  controls.hidden=limit<=1;
  previous.disabled=shelf.scrollLeft<=1;
  next.disabled=shelf.scrollLeft>=limit-1;
}
function stepShelf(direction){
  if(films.length<2)return;
  const step=films[1].getBoundingClientRect().left-films[0].getBoundingClientRect().left;
  shelf.scrollBy({left:step*direction,behavior:preference.matches?'auto':'smooth'});
}
previous.onclick=()=>stepShelf(-1);
next.onclick=()=>stepShelf(1);
shelf.addEventListener('scroll',updateShelf,{passive:true});
new ResizeObserver(updateShelf).observe(shelf);
updateShelf();

// The red moon is a still with light rain. Only request the umbrella loop on demand.
const shot=$('#shelter'), rain=$('#rain'), panorama=$('.scene picture');
const motion=$('#motion'), swap=$('#swap'), preference=matchMedia('(prefers-reduced-motion: reduce)');
let paused=preference.matches,shown=false,umbrella=false;
let request=0,last=0;
$('.media-tools').hidden=false;
const ctx=rain.getContext('2d');
const streaks=Array.from({length:92},()=>[Math.random(),Math.random(),Math.random()]);
function rainfall(now){
  request=requestAnimationFrame(rainfall);
  if(now-last<40)return;
  const seconds=Math.min((now-last)/1000,.08);
  last=now;
  const w=rain.width,h=rain.height;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle='#e2dce0';
  for(const drop of streaks){
    const depth=drop[2],speed=seconds*(.62+depth*.7);
    drop[1]=(drop[1]+speed)%1;
    const x=drop[0]*(w+.32*h)-drop[1]*.32*h,y=drop[1]*h;
    const length=h*(.016+depth*.039);
    ctx.globalAlpha=.05+depth*.12;
    ctx.lineWidth=.5+depth*.65;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-length*.32,y+length);ctx.stroke();
  }
}
new ResizeObserver(([entry])=>{
  const {width,height}=entry.contentRect;
  if(!width)return;
  rain.width=Math.min(1600,Math.round(width));
  rain.height=Math.round(height*rain.width/width);
}).observe($('.scene'));
function label(button,text){
  button.title=text;
  button.setAttribute('aria-label',text);
}
function syncMotion(){
  const run=!paused && shown && !document.hidden && !player.open && !reader.open && !$('#privacy').open;
  cancelAnimationFrame(request);
  if(run && !umbrella)request=requestAnimationFrame(rainfall);
  if(!run || !umbrella)shot.pause();
  else if(shot.paused)shot.play().catch(error=>{
    if(error.name==='AbortError'||!umbrella)return;
    paused=true;
    syncMotion();
  });
  label(motion,paused?'Play animation':'Pause animation');
  motion.querySelector('use').setAttribute('href',paused?'#play':'#pause');
}
swap.onclick=()=>{
  umbrella=!umbrella;
  panorama.hidden=rain.hidden=umbrella;
  shot.hidden=!umbrella;
  if(umbrella && !shot.hasAttribute('poster'))shot.poster='art/shelter.webp';
  label(swap,umbrella?'Show red moon scene':'Show umbrella scene');
  syncMotion();
};
motion.onclick=()=>{paused=!paused;syncMotion()};
preference.addEventListener('change',()=>{paused=preference.matches;syncMotion()});
document.addEventListener('visibilitychange',syncMotion);
window.addEventListener('pageshow',syncMotion);
new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;syncMotion()}).observe($('.scene'));
const modalObserver=new MutationObserver(()=>{syncMotion();refreshAudio()});
for(const modal of $$('dialog'))modalObserver.observe(modal,{attributes:true,attributeFilter:['open']});
syncMotion();

// Draw an original animation study from articulated running poses.
const sketch=$('#runner'),g=sketch.getContext('2d');
function line(color,width,...points){
  g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';
  g.beginPath();g.moveTo(...points[0]);points.slice(1).forEach(p=>g.lineTo(...p));g.stroke();
}
function run(x,y,phase,opacity){
  g.save();g.translate(x,y);g.globalAlpha=opacity;g.rotate(.15);
  const alpha=phase/4*Math.PI;
  const point=([x,y],r,t)=>[x+r*Math.sin(t),y+r*Math.cos(t)];
  const hip=[-8,20],shoulder=[7,-55];
  for(let leg of [-1,1]){
    let a=alpha+(leg===1?Math.PI:0);
    const knee=point(hip,64,.28+.95*Math.cos(a));
    const ankle=point(knee,68,Math.cos(a+.48)-.85-.53*Math.sin(a));
    const arm=point(shoulder,55,-.35-1.11*Math.cos(a));
    const elbow=point(arm,47,1.13-1.11*Math.cos(a));
    const color=leg===1?'#e1e0e0':'#939196';
    line(color,14,hip,knee,ankle,[ankle[0]+16,ankle[1]]);
    line(color,12,shoulder,arm,elbow);
  }
  line('#f4f2ee',19,hip,shoulder);
  g.fillStyle='#080809';g.strokeStyle='#eee';g.lineWidth=3.5;g.beginPath();g.arc(16,-110,53,0,Math.PI*2);g.fill();g.stroke();
  line('#fff',7,[33,-113],[34,-98]);line('#fff',7,[54,-113],[55,-98]);
  g.fillStyle='#f2372a';g.beginPath();g.moveTo(20,-68);
  g.bezierCurveTo(-40,-104,-80,-29,-159,-75+phase*6);
  g.lineTo(-128,-49+phase*5);g.lineTo(-143,-51+phase*6);
  g.bezierCurveTo(-82,-10,-10,-81,20,-53);g.fill();
  line('#fa352b',15,[-13,-67],[28,-59]);g.restore();
}
for(let n=0;n<6;n++)line('#ffffff10',1.8,[75,96+n*62],[883,96+n*62]);
for(let n=0;n<10;n++)line('#ffffff0e',1,[105+n*82,60],[105+n*82,450]);
line('#ffffff33',1.5,[60,411],[900,411]);
run(180,261,1,.16);run(354,262,2,.32);run(536,254,3,.54);run(740,237,4,1);
})();
