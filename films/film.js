'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const video = $('video'), audio = $('audio'), play = $('#play');
  const theatre = $('.theatre');
  StillAfter(video,$('.feature'),'../../').select(theatre.dataset.film);
  const stop = () => { video.pause(); audio.pause(); };
  const exposeControls = () => {
    play.hidden = true;
    video.controls = true;
  };
  const mediaError = () => {
    exposeControls();
    $('#open-video').hidden = false;
  };
  video.addEventListener('error', mediaError);
  video.addEventListener('play', () => { audio.pause(); exposeControls(); });
  audio.addEventListener('play', () => video.pause());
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

  const url = $('link[rel="canonical"]').href;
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
