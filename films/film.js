'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const video = $('video'), audio = $('audio'), play = $('#play');
  const theatre = $('.theatre');
  const ending=StillAfter(video,$('.feature'),'../../',playSequel);
  ending.select(theatre.dataset.film);
  const stop = () => { video.pause(); audio?.pause(); };
  const exposeControls = () => {
    play.hidden = true;
    video.controls = true;
  };
  const mediaError = () => {
    exposeControls();
    $('#open-video').hidden = false;
  };
  video.addEventListener('error', mediaError);
  video.addEventListener('play', () => { audio?.pause(); exposeControls(); });
  audio?.addEventListener('play', () => video.pause());
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  for (const link of document.querySelectorAll('[data-support]')) link.addEventListener('click', stop);

  // The markup starts with native controls, including when scripting is disabled.
  if (video.error) mediaError();
  else if (video.paused && !video.currentTime) {
    video.controls = false;
    play.hidden = false;
    play.onclick = () => {
      exposeControls();
      video.focus({preventScroll:true});
      video.play().catch(() => { if (video.error) mediaError(); });
    };
  }

  let url = $('link[rel="canonical"]').href;
  const partTwo = $('.part-two');
  function playSequel(){
    stop();
    ending.reset();
    ending.select('rage-part-ii');
    theatre.dataset.film='rage-part-ii';
    url=partTwo.href;
    history.replaceState(null,'',url);
    $('link[rel="canonical"]').href=url;
    document.title='RAGE · Part II — Still Here';
    $('#title').innerHTML='RAGE · <span>Part II</span>';
    $('.opening .label').textContent='Short film / 1:25';
    $('#intro').textContent=partTwo.dataset.intro;
    // Keep the first film's soundtrack, artwork and downloads on its own page.
    for(const node of document.querySelectorAll('.wall-set,.portrait,.extras,.next'))node.hidden=true;
    const back=document.createElement('a');
    back.href='../always-so-calm/';back.textContent='Watch Part I';
    $('.feature nav').replaceChildren(back);
    $('#notice').textContent='';
    $('#open-video').hidden=true;
    $('#open-video').href='../rage-part-ii.mp4';
    video.poster='../rage-part-ii.webp';
    video.src='../rage-part-ii.mp4';
    video.querySelector('a').href=video.src;
    exposeControls();
    video.focus({preventScroll:true});
    video.play().catch(()=>{if(video.error)mediaError()});
    theatre.scrollIntoView({block:'nearest'});
  }
  if(partTwo)for(const link of [partTwo,$('.next')])link.onclick=event=>{
    if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    playSequel();
  };
  const notice = $('#notice');
  let timer;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      notice.textContent = 'Film link copied';
      clearTimeout(timer);
      timer = setTimeout(() => { notice.textContent = ''; }, 2200);
    } catch {
      window.prompt('Copy this film link',url);
    }
  }
  $('#copy').onclick = copy;
  $('#send').onclick = async () => {
    if (navigator.share) {
      try {
        await navigator.share({title:document.title,url});
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    await copy();
  };
  $('.share').hidden = false;
})();
