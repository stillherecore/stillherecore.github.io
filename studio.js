'use strict';
(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const player=$('#player'),film=$('#player video'),audio=$('#track'),song=$('#music');
const current=$('#elapsed'),length=$('#length'),seek=$('#seek'),play=$('#listen'),end=$('#songThanks');
const clipEnd=$('#filmThanks'),versions=all('[data-version]'),playlist=versions.map(b=>b.dataset.version);
const names=Object.fromEntries(all('.film').map(f=>[f.dataset.slug,f.querySelector('h3').textContent]));
const full='fragile-minor-key',route='#music/'+full,master='music/'+full+'.mp3';
const edit={
 'always-so-calm':{length:57,drop:28.6,cuts:[[0,-.056],[10,1.944],[44,-18.056]]},
 'making-a-living':{length:37.61,drop:14.3,cuts:[[0,16.177],[19.95,-14.076],[22.6,51.07]]},
 'price-of-your-dream':{length:53,drop:27.5,cuts:[[0,113.391]]}
};
const headers={'Content-Type':'application/json','X-Still-Here':'1'};
const apiBase='https://stillherecore.fairsycamore32.chatgpt.site/api/';
const post=(path,payload)=>fetch(apiBase+path,{method:'POST',headers,mode:'cors',credentials:'omit',body:JSON.stringify(payload),keepalive:true});
function log(event,item){post('event',{event,item}).catch(()=>{})}
log('visit','home');
$('#discover').addEventListener('click',()=>log('secret','rain'));
$('.privacy').onclick=()=>$('#privacy').showModal();
for(const link of all('a[data-support]'))link.addEventListener('click',()=>{
  audio.pause();film.pause();
  log('tribute',link.dataset.support||(link.closest('#about')?'about':link.closest('#player')?'player':'home'));
});
let toastId;
function say(msg){
 const tip=$('#status');tip.textContent=msg;tip.classList.add('toast');
 clearTimeout(toastId);toastId=setTimeout(()=>tip.classList.remove('toast'),2100);
}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let active=playlist[0],source=full,started=false,watched=false,lastClip=0;
let envelopes={},position=0;
const icon=(button,id)=>button.querySelector('use').setAttribute('href','#'+id);
const total=()=>Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:source===full?187.2:edit[source].length;
const wave=$('.wave canvas'),ctx=wave.getContext('2d');
function renderWave(){
 const w=wave.clientWidth,h=wave.clientHeight;if(!w||!h)return;
 const scale=Math.min(2,window.devicePixelRatio||1);
 if(wave.width!==Math.round(w*scale)||wave.height!==Math.round(h*scale)){wave.width=Math.round(w*scale);wave.height=Math.round(h*scale)}
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
 const v=envelopes[source]||[],n=Math.max(36,Math.floor(w/6)),step=w/n,f=position/total();
 ctx.lineCap='round';ctx.lineWidth=step*.58;
 for(let i=0;i<n;i++){
   const j=Math.floor(i*v.length/n),k=Math.max(j+1,Math.floor((i+1)*v.length/n));
   let value=0;for(let x=j;x<k;x++)value+=(v[x]||0)**2;
   const ht=Math.max(2,Math.sqrt(value/(k-j))*.00465*h);
   const cx=(i+.5)*step;
   ctx.strokeStyle=cx<=w*f?'#ffc159':'#46617c';
   ctx.beginPath();ctx.moveTo(cx,h/2-ht);ctx.lineTo(cx,h/2+ht);ctx.stroke();
 }
 const x=Math.min(w-6,Math.max(6,f*w));
 ctx.strokeStyle='#fff9';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,1);ctx.lineTo(x,h-1);ctx.stroke();
 ctx.fillStyle='#fffbec';ctx.beginPath();ctx.arc(x,h/2,5,0,2*Math.PI);ctx.fill();
}
new ResizeObserver(renderWave).observe(wave);
fetch('music/envelopes.json').then(r=>r.json()).then(data=>{envelopes=data;renderWave();window.stillScene.envelopes=data}).catch(()=>{});
function syncTime(at=audio.currentTime){
 position=Number.isFinite(at)?at:0;
 const t=total();
 seek.max=t;seek.value=position;current.textContent=clock(position);length.textContent=clock(Math.round(t));
 seek.setAttribute('aria-valuetext',clock(position)+' of '+clock(Math.round(t)));renderWave();
}
function syncPlayer(){
 const playing=!audio.paused&&!audio.ended,clean=source===full;
 $('#mix').setAttribute('aria-pressed',String(!clean));$('#clean').setAttribute('aria-pressed',String(clean));
 play.setAttribute('aria-label',playing?'Pause music':'Play music');icon(play,playing?'pause':'play');
 $('#modeCaption').textContent=clean?'Full track · No film sound effects':names[active]+' · Film mix';
 $('.artwork img').src='art/'+active+'.webp';$('.artwork').dataset.slug=active;
 $('#openScene').href='#watch/'+active;
 versions.forEach((v,i)=>{
   const selected=v.dataset.version===source;
   v.setAttribute('aria-current',String(selected));icon(v,selected&&playing?'pause':'play');
   v.setAttribute('aria-label',(selected&&playing?'Pause':'Play')+' film mix for '+names[playlist[i]]);
 });
 window.stillScene.selectSong(active,source,playing);
}
function resume(){
 end.hidden=true;$('#songError').hidden=true;
 if(audio.ended)audio.currentTime=0;
 audio.play().catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')$('#songError').hidden=false;syncPlayer()});
}
function change(id,at,autoplay){
 if(source!==id){
   audio.pause();source=id;started=false;
   audio.src=id===full?master:'music/'+id+'.m4a';
   audio.load();
 }
 $('#songError a').href=audio.src;$('#songError').hidden=true;end.hidden=true;
 const dest=Math.max(0,Math.min(total()-.05,at));
 audio.currentTime=dest;syncTime(dest);syncPlayer();
 if(autoplay)resume();
}
function toMusic(id,seconds){
 const pair=edit[id].cuts.filter(([start])=>seconds>=start).at(-1);
 return Math.max(0,seconds+pair[1]);
}
function toMovie(id,seconds){
 const {cuts}=edit[id];let best=null;
 cuts.forEach(([,offset],i)=>{
   const local=seconds-offset;
   if(local>=cuts[i][0]&&local<(cuts[i+1]?.[0]??edit[id].length)){
     if(best===null||Math.abs(lastClip-local)<Math.abs(lastClip-best))best=local;
   }
 });
 return best??0;
}
function toggle(){if(audio.paused)resume();else audio.pause()}
play.onclick=toggle;
$('#mix').onclick=()=>{
 if(source!==full)return;
 change(active,toMovie(active,position),!audio.paused);
};
$('#clean').onclick=()=>{
 if(source===full)return;
 lastClip=position;change(full,toMusic(active,position),!audio.paused)
};
function pick(i){active=playlist[(i+playlist.length)%playlist.length];change(active,0,true)}
versions.forEach((v,i)=>v.onclick=()=>v.dataset.version===source?toggle():pick(i));
$('#before').onclick=()=>pick(playlist.indexOf(active)-1);
$('#after').onclick=()=>pick(playlist.indexOf(active)+1);
$('#loop').onclick=()=>{audio.loop=!audio.loop;$('#loop').setAttribute('aria-pressed',String(audio.loop))};
$('#drop').onclick=()=>{change(source,source===full?30.45:edit[source].drop,true)};
seek.addEventListener('input',()=>{
 end.hidden=true;
 const time=Number(seek.value);
 if(audio.readyState===0)audio.load();
 audio.currentTime=time;syncTime(time);
});
audio.addEventListener('loadedmetadata',()=>syncTime());
audio.addEventListener('timeupdate',()=>{if(audio.readyState>0)syncTime()});
audio.addEventListener('pause',syncPlayer);
audio.addEventListener('playing',()=>{
 if(!started){started=true;log('music_start',source)}
 syncPlayer();
});
audio.addEventListener('error',()=>{$('#songError').hidden=false;syncPlayer()});
audio.addEventListener('ended',()=>{
 log('music_finish',source);started=false;end.hidden=false;syncPlayer();
 if(song.contains(document.activeElement))end.querySelector('h3').focus({preventScroll:true});
});
end.querySelector('.replay').onclick=()=>change(source,0,true);
$('#backToSong').onclick=()=>{change(source,0,false);play.focus({preventScroll:true})};
function setShare(){
 const hash=route+(source!==full?'/'+active:'');
 const url=new URL(location.pathname+hash,location.origin).href;
 if(!navigator.clipboard?.writeText){window.prompt('Copy the link',url);return}
 navigator.clipboard.writeText(url).then(()=>say('Track link copied')).catch(()=>window.prompt('Copy the link',url));
}
$('#songLink').onclick=setShare;

function deepLink(){
 if(!location.hash.startsWith(route))return;
 const [,,mix]=location.hash.split('/');
 if(playlist.includes(mix)){active=mix;change(mix,0,false)}
 else if(source!==full)change(full,0,false);
 song.scrollIntoView({behavior:'instant'});
}
window.addEventListener('hashchange',deepLink);
player.addEventListener('scenechange',()=>{watched=false;clipEnd.hidden=true});
film.addEventListener('playing',()=>{
 if(!watched){watched=true;log('film_start',player.dataset.slug)}
 clipEnd.hidden=true;
});
film.addEventListener('ended',()=>{
 watched=false;log('film_finish',player.dataset.slug);
 clipEnd.hidden=false;clipEnd.querySelector('h3').focus({preventScroll:true});
});
clipEnd.querySelector('.replay').onclick=()=>{clipEnd.hidden=true;film.currentTime=0;film.play().catch(()=>{})};
$('#toTrack').onclick=e=>{
 e.preventDefault();active=player.dataset.slug;
 const stamp=film.ended?0:film.currentTime;film.pause();
 history.replaceState(null,'',route);player.close();
 song.scrollIntoView({behavior:'instant'});change(full,toMusic(active,stamp),true);
};
syncPlayer();syncTime(0);deepLink();

// Poll results come from the shared database, never from estimated or seeded votes.
const options=all('[data-story]'),refresh=$('#refreshVotes'),note=$('#ballotStatus'),error=$('#pollError');
const remember=(k,value)=>{try{if(value===undefined)return localStorage.getItem('sh-'+k);localStorage.setItem('sh-'+k,value)}catch{}};
let voter=remember('poll-1'),choice=remember('pick-1')||'',pending=false;
if(!voter||!/^[a-f0-9]{32}$/.test(voter)){
 voter=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');choice='';
}
function renderResults(data){
 const total=options.reduce((n,el)=>n+data[el.dataset.story],0);
 if(!Number.isFinite(total))throw Error();
 for(const button of options){
  const k=button.dataset.story,selected=choice===k,percent=total?Math.round(data[k]*100/total):0;
  button.setAttribute('aria-pressed',String(selected));
  button.querySelector('.decision b').textContent=selected?'✓ Your vote':choice?'Switch':'Vote';
  button.querySelector('.decision em').textContent=percent+'% · '+data[k];
  button.querySelector('.tally span').style.width=percent+'%';
 }
 note.textContent=total+(total===1?' vote':' votes')+(choice?' · You can change your vote.':' · Tap a story to vote.');
 refresh.textContent='Refresh results';
}
async function poll(story){
 if(pending)return;
 pending=true;error.hidden=true;
 options.forEach(b=>b.disabled=true);refresh.disabled=true;
 try{
  const request=story?post('poll',{story,voter}):fetch(apiBase+'poll',{cache:'no-store',mode:'cors',credentials:'omit'});
  const result=await request;if(!result.ok)throw Error();
  const data=await result.json();
  if(story){choice=story;remember('poll-1',voter);remember('pick-1',choice)}
  renderResults(data);
 }catch(e){error.textContent=story?'Couldn’t confirm your vote. Tap the story to try again.':'Couldn’t load the votes. Try again.';
  const backup=document.createElement('a');backup.textContent='Open the original poll';
  backup.href='https://stillherecore.fairsycamore32.chatgpt.site/#vote';backup.target='_blank';backup.rel='noopener noreferrer';
  error.append(' ',backup);error.hidden=false}
 finally{pending=false;options.forEach(b=>b.disabled=false);refresh.disabled=false}
}
options.forEach(b=>b.onclick=()=>poll(b.dataset.story));
refresh.onclick=()=>poll();
if(choice)poll();
})();
