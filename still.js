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
  $('#audioLabel').textContent=ambience?'Sound on':'Sound off';
}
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

// Autoplay only a silent inline background. The poster also covers a failed or deferred load.
const shot=$('#shelter'),motion=$('#motion'),preference=matchMedia('(prefers-reduced-motion: reduce)');
let paused=preference.matches,shown=true;
shot.defaultMuted=shot.muted=true;
function updateMotion(){
  const moving=!shot.paused&&!shot.ended;
  const label=moving?'Pause animation':'Play animation';
  motion.setAttribute('aria-label',label);
  motion.title=label;
  motion.querySelector('use').setAttribute('href',moving?'#pause':'#play');
}
function syncMotion(){
  if(paused||!shown||document.hidden||player.open||reader.open) shot.pause();
  else if(shot.paused) shot.play().catch(e=>{
    if(e.name!=='AbortError')updateMotion();
  });
  updateMotion();
}
shot.addEventListener('play',updateMotion);
shot.addEventListener('pause',updateMotion);
shot.addEventListener('error',()=>{motion.hidden=true});
motion.addEventListener('click',()=>{
  paused=!shot.paused;
  syncMotion();
});
preference.addEventListener('change',()=>{paused=preference.matches;syncMotion()});
document.addEventListener('visibilitychange',syncMotion);
window.addEventListener('pageshow',syncMotion);
new IntersectionObserver(es=>{shown=es[0].isIntersecting;syncMotion()}).observe(shot);
const modalObserver = new MutationObserver(()=>{syncMotion();refreshAudio()});
for(const modal of [player, reader]) modalObserver.observe(modal,{attributes:true,attributeFilter:['open']});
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
