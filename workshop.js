'use strict';
(()=>{
  const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
  const section=$('#about'),cuts=$('#cuts'),bones=$('#bones'),play=$('#compare-play');
  const [revised,early]=$$('#cuts video'), rig=$('#bones canvas'), c=rig.getContext('2d');
  const ridge=window.stillRidge;
  let running=false,mode='cuts',time=0,last=0,frame=0,token=0;
  function paintRig(){
    const t=9.18+time, pose=ridge.pose(t),scaled=3.12;
    const x=rig.width*.48-694*scaled, y=rig.height*.82-330*scaled;
    c.fillStyle='#111318';c.fillRect(0,0,720,960);
    c.fillStyle='#222731';
    for(let i=0;i<960;i+=40){c.fillRect(0,i,720,1);c.fillRect(i,0,1,960)}
    c.save();c.translate(x,y);c.scale(scaled,scaled);ridge.actor(c,t,pose,true);c.restore();
    c.save();c.beginPath();c.rect(7.2*Number($('#bones input').value),0,720,960);c.clip();
    c.translate(x,y);c.scale(scaled,scaled);
    if(ridge.plate.naturalWidth)c.drawImage(ridge.plate,0,0,1152,471);
    ridge.actor(c,t,pose);c.restore();
  }
  for(const slider of $$('.comparison input')){
    const update=()=>{
      slider.parentElement.style.setProperty('--split',slider.value+'%');
      if(mode==='bones')paintRig();
    };
    slider.oninput=update;update();
  }
  ridge.plate.addEventListener('load',()=>{if(mode==='bones')paintRig()});
  function label(){
    play.querySelector('use').setAttribute('href',running?'#pause':'#play');
    play.querySelector('span').textContent=running?'Pause':mode==='cuts'?'Play both':'Play pose';
  }
  function stop(){
    token++;running=false;cancelAnimationFrame(frame);
    revised.pause();early.pause();label();
  }
  function tick(now){
    if(!running)return;
    if(mode==='bones'){
      if(now-last>32){
        time+=Math.min(.08,(now-last)/1000);last=now;
        paintRig();if(time>=5.2){stop();return}
      }
    }else if(!early.seeking&&!revised.seeking && Math.abs(early.currentTime-revised.currentTime)>.055){
      early.currentTime=revised.currentTime;
    }
    if(mode==='cuts')number(Math.min(92,1+Math.floor(revised.currentTime*30)));
    frame=requestAnimationFrame(tick);
  }
  for(const button of $$('[data-study]'))button.onclick=()=>{
    stop();mode=button.dataset.study;
    for(const b of $$('[data-study]'))b.setAttribute('aria-pressed',String(b===button));
    $('#frame-selector').hidden=$('#cut-note').hidden=cuts.hidden=mode!=='cuts';
    $('#pose-note').hidden=bones.hidden=mode!=='bones';
    $('#compare-status').textContent='';label();
    if(mode==='bones')paintRig();
  };
  const scrub=$('#office-frame'),counter=$('#frame-number');
  function number(n){
    scrub.value=n;
    counter.textContent=String(n).padStart(2,'0')+' / 92';
  }
  scrub.oninput=()=>{
    stop();
    const n=Number(scrub.value);
    number(n);
    for(const video of [revised,early]){
      if(video.readyState===0 && !video.seeking)video.preload='auto';
      video.currentTime=(n-.5)/30;
    }
  };
  revised.onended=()=>{
    stop();early.currentTime=91.5/30;number(92);
  };
  play.onclick=async()=>{
    if(running){stop();return}
    running=true;label();const id=++token;
    if(mode==='cuts'){
      $('#compare-status').textContent='';
      try{
        const at=revised.ended||revised.currentTime>=3.03?0:revised.currentTime;
        await Promise.all([revised,early].map(v=>{v.muted=true;v.currentTime=at;return v.play()}));
        if(id!==token)return;
        // Restart together once both decoders are ready.
        revised.currentTime=early.currentTime=at;
      }catch{
        if(id!==token)return;
        stop();$('#compare-status').textContent='Video unavailable. Drag to compare still frames.';return;
      }
    }else if(time>=5.2)time=0;
    last=performance.now();frame=requestAnimationFrame(tick);
  };
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(section);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  new MutationObserver(()=>{if($('dialog[open]'))stop()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
})();
