'use strict';
(function(){
  const A=globalThis.StillArt;
  const shared=document.createElementNS('http://www.w3.org/2000/svg','svg');
  shared.setAttribute('width',0);shared.setAttribute('height',0);shared.style.position='absolute';
  shared.setAttribute('aria-hidden','true');shared.innerHTML=A.defs;document.body.appendChild(shared);
  document.querySelectorAll('.pl-stage[data-scene]').forEach(stage=>{
  const root=stage.closest('section, article, main'), $=s=>root.querySelector(s);
  const pause=$('.pl-motion'),mode=stage.dataset.scene;
  const opt={kind:stage.dataset.kind,time:0,after:0,choice:''};
  const layer=$('.pl-layer'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t=1.6,visible=!('IntersectionObserver' in window),last=0,raf=0,stopped=reduced,advance=()=>{},stills=false;
  // Each stage owns its clock and input. Only visible scenes tick.
  let updateHit=()=>{};
  function paint(){layer.innerHTML=A[mode](t,opt);updateHit()}
  let obscured=false;
  function frame(now){
    raf=0;
    if(document.hidden||!visible||stopped||stills||obscured)return;
    if(!last||now-last>=49){
      const dt=last?Math.min(.13,(now-last)/1000):0;
      last=now;t+=dt;advance(dt);paint();
    }
    run();
  }
  function run(){
    if(!document.hidden&&visible&&!stopped&&!stills&&!raf&&!obscured)raf=requestAnimationFrame(frame);
  }
  function motion(stop){
    stopped=stop;last=0;
    const label=stopped?'Play animation':'Pause animation';
    pause.setAttribute('aria-label',label);pause.title=label;pause.textContent=stopped?'▶':'II';
    run();
  }
  const modalObserver=new MutationObserver(()=>{
    obscured=!!document.querySelector('dialog[open]');last=0;run();
  });
  document.querySelectorAll('dialog').forEach(d=>modalObserver.observe(d,{attributes:true,attributeFilter:['open']}));
  pause.onclick=()=>motion(!stopped);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;last=0;run();
  }).observe(stage);
  document.addEventListener('visibilitychange',()=>{last=0;run()});
  const send=$('[data-share]');
  if(send)send.onclick=async()=>{
    const url=document.querySelector('link[rel=canonical]').href, title=document.querySelector('h1').textContent;
    const status=$('.pl-feedback');
    status.textContent='';
    if(navigator.share){
      try{await navigator.share({title,url});return}catch(err){if(err.name==='AbortError')return}
    }
    try{await navigator.clipboard.writeText(url);status.textContent='Link copied.'}
    catch{window.prompt('Copy this link',url)}
  };
  if(mode==='card' && $('[data-letter]')){
    const link=$('[data-preview]'),status=$('.pl-feedback'),share=$('[data-letter]');
    for(const choice of root.querySelectorAll('[data-card]'))choice.onclick=()=>{
      $('[data-card][aria-pressed=true]').setAttribute('aria-pressed','false');
      choice.setAttribute('aria-pressed','true');
      opt.kind=choice.dataset.card;
      $('img').src='places/art/'+choice.dataset.bg+'.webp';
      $('svg').setAttribute('aria-label',choice.dataset.alt);
      link.href='for-you/'+opt.kind+'/';
      status.textContent='';paint();
    };
    share.onclick=async()=>{
      const url=link.href;
      if(navigator.share)try{await navigator.share({title:'Still Here',url});return}
      catch(e){if(e.name==='AbortError')return}
      try{await navigator.clipboard.writeText(url);status.textContent='Card link copied.'}
      catch{window.prompt('Copy the link',url)}
    };
  }
  if(mode==='bench'){
    const key='still-here.bench.1', count=$('[data-count]'),caption=$('[data-caption]'),sit=$('[data-sit]');
    const words=['','We can sit here without saying a thing.','I brought two this time.','Come a little closer. It’s starting to rain.',
      'I drew us the way we looked that day.','Look up. There’s the first one.','This time I remembered the umbrella.',
      'Just five more minutes.','I wonder where it’ll land.','You can keep this one.','I saved you a seat.'];
    const read=()=>{
      try{
        const d=JSON.parse(localStorage.getItem(key));
        if(Number.isSafeInteger(d?.n)&&d.n>0&&Number.isFinite(d.at)&&d.at>0&&d.at<=Date.now())return d;
      }catch{}
      return {n:0,at:0};
    };
    const due=d=>!d.at||Date.now()-d.at>=1800000||new Date(d.at).toDateString()!==new Date().toDateString();
    const chapter=n=>n<=10?n:2+(n-11)%9;
    let here=false, meeting=read();
    Object.assign(opt,{hour:new Date().getHours(),chapter:chapter(meeting.n+(due(meeting)?1:0)),elapsed:-1,touch:0});
    let reminder;
    function welcome(){
      clearTimeout(reminder);
      const current=read(),ready=current.n>0&&due(current);
      window.stillRidge?.invite(ready);
      if(!current.n){
        if(!here){caption.textContent='There’s room for one more.';count.textContent='By the water'}
        return;
      }
      if(!ready){
        const midnight=new Date();
        midnight.setHours(24,0,0,0);
        reminder=setTimeout(welcome,Math.max(1,Math.min(+midnight,current.at+1800000)-Date.now()+100));
      }
      if(here&&!ready)return;
      here=false;
      meeting=current;
      opt.chapter=chapter(meeting.n+(ready?1:0));
      opt.elapsed=-1;opt.touch=0;
      sit.textContent='Sit with me';
      caption.textContent=ready?'I saved you a seat.':'You’re back. I’m glad.';
      count.textContent=`Meeting ${meeting.n+(ready?1:0)} · By the water`;
      paint();
    }
    welcome();
    window.addEventListener('pageshow',welcome);
    window.addEventListener('storage',e=>{if(e.key===key||!e.key)welcome()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)welcome()});
    function join(){
      if(here){
        opt.touch=1;paint();
        if(stopped)setTimeout(()=>{opt.touch=0;paint()},1100);
        return;
      }
      here=true;
      meeting=read();
      if(due(meeting)){
        meeting={n:meeting.n+1,at:Date.now()};
        try{localStorage.setItem(key,JSON.stringify(meeting))}
        catch{$('[data-memory]').textContent='Your browser has disabled saving. You can still sit here.'}
      }
      opt.chapter=chapter(meeting.n);opt.elapsed=stopped?6:0;
      caption.textContent=stopped?words[opt.chapter]:'There you are.';
      count.textContent=`Meeting ${meeting.n} · By the water`;
      sit.textContent='Send a heart ♡';paint();
      welcome();
    }
    sit.onclick=join;$('.pl-hit').onclick=join;
    advance=dt=>{
      opt.hour=new Date().getHours();
      if(here&&opt.elapsed<6){
        const prev=opt.elapsed;opt.elapsed+=dt;
        if(prev<3.6&&opt.elapsed>=3.6)caption.textContent=words[opt.chapter];
      }
      opt.touch=Math.max(0,opt.touch-dt*.72);
    };
  }
  if(mode==='weight'||mode==='train'){
    const prompt=$('[data-prompt]'),opening=prompt.textContent,buttons=$('[data-options]'),end=$('[data-end]');
    const hold=$('[data-hold]'),start=$('[data-start]'),choices=[...root.querySelectorAll('[data-pick]')];
    let held=false,auto=false,started=false;
    opt.pressure=0;
    const say=msg=>{if(prompt.textContent!==msg)prompt.textContent=msg};
    function finish(msg){
      stills=true;pause.hidden=true;
      buttons.classList.remove('waiting');
      if(document.body.classList.contains('in-film'))document.body.classList.add('finished');
      buttons.hidden=true;end.hidden=false;say(msg);
    }
    $('[data-again]').onclick=()=>{
      document.body.classList.remove('finished');
      opt.pressure=0;opt.time=opt.after=0;opt.choice='';held=auto=started=stills=false;
      end.hidden=true;buttons.hidden=pause.hidden=false;
      if($('.pl-feedback'))$('.pl-feedback').textContent='';say(opening);
      if(start){start.hidden=false;choices.forEach(b=>b.hidden=true)}
      if(hold){opt.look=0;opt.contact=null;hold.style.setProperty('--held','0%')}
      paint();motion(reduced);(hold||start).focus({preventScroll:true});
    };
    if(hold){
      if(window.parent!==window&&new URLSearchParams(location.search).has('in-film')){
        document.body.classList.add('in-film');
        $('.pl-meta').textContent='Your turn';
      }
      // The SVG is redrawn on every frame. Keep capture on a persistent element
      // over just the slab, so a swipe anywhere else can still scroll the page.
      const slab=document.createElement('div');
      slab.className='pl-slab';
      stage.addEventListener('contextmenu',e=>{if(held||e.target===slab)e.preventDefault()});
      slab.setAttribute('aria-hidden','true');
      stage.append(slab);
      let pointer=null;
      opt.look=0;
      updateHit=()=>{
        slab.hidden=opt.time>=6||auto;
        if(slab.hidden)return;
        slab.style.top=(opt.base-opt.height/2)/8+'%';
        slab.style.height=opt.height/8+'%';
      };
      function press(contact={x:320}){
        if(auto||held||opt.time>=6||stills)return;
        opt.contact=contact;opt.look=.25;
        held=true;motion(false);paint();
      }
      function release(){
        pointer=null;
        if(!held)return;
        held=false;
        if(!auto&&opt.time<6)say('Hold again to keep going.');
      }
      function point(e){
        const r=stage.getBoundingClientRect();
        return {x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*800/r.height};
      }
      for(const target of [hold,slab]){
        target.onpointerdown=e=>{
          if(e.button!==0||e.isPrimary===false||held||auto||opt.time>=6)return;
          pointer=e.pointerId;
          if(e.pointerType==='touch')e.preventDefault();
          if(e.isTrusted)target.setPointerCapture?.(pointer);
          press(target===slab?point(e):undefined);
        };
        target.oncontextmenu=e=>e.preventDefault();
        target.onlostpointercapture=e=>{if(pointer===e.pointerId)release()};
      }
      slab.onpointermove=e=>{if(held&&pointer===e.pointerId)opt.contact=point(e)};
      for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{
        if(pointer===e.pointerId)release();
      });
      hold.onkeydown=e=>{
        if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press()}
      };
      hold.onclick=e=>{if(e.detail===0&&!held&&!opt.time)$('[data-auto]').click()};
      hold.onkeyup=e=>{if(e.key===' '||e.key==='Enter')release()};
      hold.onblur=()=>{if(pointer===null)release()};
      pause.onclick=()=>{release();motion(!stopped)};
      window.addEventListener('blur',release);
      document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
      $('[data-auto]').onclick=()=>{
        // A single, deliberate action also works for users who cannot hold.
        release();auto=true;opt.contact={x:320};motion(false);
      };
      advance=dt=>{
        const active=(held||auto)&&opt.time<6;
        opt.look=Math.max(0,Math.min(1,opt.look+dt*(active?4:-3.5)));
        if(!auto&&!held&&opt.time<6){
          opt.pressure=Math.min(1,opt.pressure+dt*(opt.time?1.9:.22));return;
        }
        opt.pressure=Math.max(0,opt.pressure-dt*1.1);
        opt.time+=dt;
        if(opt.time<6){
          hold.style.setProperty('--held',`${opt.time/6*100}%`);
          say(auto?'He’s trying to stand.':opt.time<2.8?'Keep holding.':'Just a little longer.');
        }else{
          if(held)release();
          if(!buttons.classList.contains('waiting'))buttons.classList.add('waiting');
          say(opt.time<7.4?'Someone saw you.':opt.time<9.5?'Someone else is coming.':opt.time<11?'Now there are three of you.':'Look around.');
          if(opt.time>=16.3)finish('How long have you been carrying yours alone?');
        }
      };
    }else{
      start.onclick=()=>{started=true;start.hidden=true;motion(false)};
      for(const b of choices)b.onclick=()=>{
        opt.choice=b.dataset.pick;buttons.hidden=true;motion(false);
        say(opt.choice==='stay'?'The doors close.':'You leave him something warm.');
      };
      advance=dt=>{
        if(!started)return;
        if(opt.time<8){
          opt.time=Math.min(8,opt.time+dt);
          say(opt.time<3.6?'There’s room now.':opt.time<7.65?'He can barely keep his eyes open.':'This is your stop.');
          if(opt.time===8)choices.forEach(b=>b.hidden=false);
        }else if(opt.choice){
          opt.after+=dt;
          if(opt.after>=4.25)finish(opt.choice==='stay'?'I stayed so he could sleep. I woke up on his shoulder.':'He never learned my name. He went home in my scarf.');
        }
      };
    }
  }
  paint();motion(stopped);
  });
})();
