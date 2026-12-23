"use strict";
(() => {
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const player = $('#player'), video = $('#player video'), reader = $('#reader');
const films = $$('.film, .film-sequel');
const titles = films.map(f => f.dataset.title || f.querySelector('h3').textContent);
const initialTitle = document.title;
let index = -1;
let origin = location.hash.startsWith('#watch/') ? '#films' : location.hash;
const status = s => { $('#status').textContent=s; };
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
    if(player.open && navigator.share){
      try{await navigator.share({title:titles[index],url:url.href});return}
      catch(e){if(e.name==='AbortError')return}
    }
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

const ending=StillAfter(video,player,'./',()=>goFilm(films.indexOf($('.film-sequel'))));
// A section link replaces the current screening. Closing the dialog must not
// undo that navigation or leave a stale video on the browser's Back stack.
for(const a of [$('.city-link'),$('#filmThanks')])a.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
  event.preventDefault();
  history.replaceState(null,'',link.hash);
  player.close();
  window.dispatchEvent(new Event('hashchange'));
  const section=$(link.hash);
  section.scrollIntoView({block:'start',behavior:'instant'});
  section.setAttribute('tabindex','-1');
  section.focus({preventScroll:true});
});
function openFilm(n,auto){
  if(n<0)return;
  index=n;
  $('#track').pause();
  ending.reset();
  const slugNow=films[n].dataset.slug;
  $('#toTrack').hidden=!document.querySelector('[data-version="'+slugNow+'"]');
  player.dataset.slug=slugNow;
  ending.select(slugNow);
  player.dispatchEvent(new Event('scenechange'));
  const {slug,summary}=films[n].dataset;
  const path='films/'+slug+'.mp4';
  $('#filmName').textContent=titles[n];
  $('#filmExplore').href='films/'+slug+'/';
  document.title=titles[n]+' — Still Here';
  $('#summary').textContent=summary;
  $('#next').firstChild.textContent=slug==='always-so-calm'?'Part II ':'Next film ';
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
$('#next').onclick=()=>goFilm((index+1)%films.length);
video.addEventListener('error',()=>{
  if(video.getAttribute('src'))$('#playbackError').hidden=false;
});
player.addEventListener('close',()=>{
  video.pause();
  ending.reset();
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

// Pause the opening shot offscreen. The umbrella loop only loads on request.
const shot=$('#shelter'), rain=$('#rain'), panorama=$('.scene picture');
const motion=$('#motion'), swap=$('#swap'), preference=matchMedia('(prefers-reduced-motion: reduce)');
let paused=preference.matches,shown=false,umbrella=false;
let request=0,last=0,topOffset=0;
$('.media-tools').hidden=false;
const ctx=rain.getContext('2d');
const streaks=Array.from({length:92},()=>[Math.random(),Math.random(),Math.random()]);
function rainfall(now){
  request=requestAnimationFrame(rainfall);
  if(now-last<40)return;
  const seconds=Math.min((now-last)/1000,.08);
  last=now;
  const w=rain.width,h=rain.height;
  ctx.globalAlpha=1;
  ctx.clearRect(0,0,w,h);
  window.stillRidge.frame(ctx,w,h,topOffset,seconds,innerWidth<=760);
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
  if(!width||!height)return;
  rain.width=Math.min(1920,Math.round(width*Math.min(devicePixelRatio,2)));
  rain.height=Math.round(height*rain.width/width);
  topOffset=panorama.offsetTop*rain.width/width;
  redrawRidge();
}).observe($('.scene'));
// A still frame also shows the invitation with reduced motion or a paused scene.
function redrawRidge(){
  if(!umbrella&&rain.width&&rain.height){
    ctx.globalAlpha=1;
    window.stillRidge.frame(ctx,rain.width,rain.height,topOffset,0,innerWidth<=760);
  }
}
$('.hero').addEventListener('ridgechange',redrawRidge);
function label(button,text){
  button.title=text;
  button.setAttribute('aria-label',text);
}
function syncMotion(){
  const run=!paused && shown && !document.hidden && !player.open && !reader.open && !$('#privacy').open;
  cancelAnimationFrame(request);
  if(run && !umbrella){last=performance.now();request=requestAnimationFrame(rainfall)}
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
  $('.hero').classList.toggle('umbrella',umbrella);
  if(!umbrella){
    topOffset=panorama.offsetTop*rain.width/panorama.offsetWidth;
    redrawRidge();
  }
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

})();
