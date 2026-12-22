'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const library = $('#library'), grid = $('#library-items'), reader = $('#reader');
  const shelves = window.stillCollection;
  const tabs = Array.from(document.querySelectorAll('#shelves a'));
  const picture = $('#reader-art'), stage = $('.reader-stage'), next = $('#reader-next');
  const track = $('#track'), music = $('#reader-music'), share = $('#reader-share');
  const notice = $('#reader-notice'), originalTitle = document.title;
  const homeShelf = tabs[0].hash.slice(1);
  const slugs = {stories:'read', characters:'meet', art:'art'};
  let shelf, current, page, lastFocus, noticeTimer, startTouch, musicWasPlaying;

  const href = (kind, item) => '#' + slugs[kind] + '/' + item.id;
  const frame = (item, i) => 'library/' + item.id + '/' + (i + 1) + '.webp';
  function element(tag, classes, text) {
    const node = document.createElement(tag);
    node.className = classes;
    if (text) node.textContent = text;
    return node;
  }
  function showShelf(kind) {
    if (shelf === kind) return;
    shelf = kind;
    library.dataset.shelf = kind;
    tabs.forEach(a => a.setAttribute('aria-current', String(a.hash === '#' + kind)));
    const cards = shelves[kind].map(item => {
      const card = element('a','library-card');
      card.href = href(kind, item);
      const art = element('span','library-frame');
      const img = element('img','');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = item.thumb || item.src;
      art.append(img);
      const text = element('span','library-title');
      text.append(element('strong','',item.title));
      if (item.pages) {
        text.append(element('span','synopsis',item.blurb));
        text.append(element('span','open-book','Read story  ·  ' + item.pages.length + ' frames'));
      } else {
        text.append(element('span','synopsis',item.subtitle));
        if (kind === 'characters') text.append(element('span','profile-note',item.bio));
      }
      card.append(art,text);
      return card;
    });
    grid.replaceChildren(...cards);
  }

  function decodeHash() {
    const [prefix, id, n] = location.hash.slice(1).split('/');
    if (!id) return;
    const kind = Object.keys(slugs).find(k => slugs[k] === prefix);
    if (!kind || !shelves[kind]) return;
    const item = shelves[kind].find(entry => entry.id === id);
    if (!item) return;
    const i = item.pages ? Math.max(0, Math.min(item.pages.length - 1, (parseInt(n,10) || 1) - 1)) : 0;
    return {kind, item, i};
  }

  function updateMusic() {
    const playing = !track.paused && !track.ended;
    music.setAttribute('aria-pressed',String(playing));
    music.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    music.querySelector('span').textContent = playing ? 'Pause' : 'Music';
  }

  function render(item, i) {
    current = item;
    page = i;
    const story = Boolean(item.pages);
    const list = story ? item.pages : shelves[shelf];
    const index = story ? page : list.indexOf(item);
    const last = index === list.length - 1;
    const title = story ? item.title : shelf === 'characters' ? 'Characters' : 'Artwork';
    $('#reader-title').textContent = title;
    document.title = item.title + ' — Still Here';
    share.setAttribute('aria-label',story ? 'Share this story' : 'Share ' + item.title);
    reader.dataset.kind = shelf;
    const src = story ? frame(item, page) : item.src;
    const error = $('#reader-error');
    error.hidden = true;
    notice.textContent = '';
    picture.alt = story ? item.pages[page][1] : item.alt;
    picture.src = src;
    $('#reader-position').textContent = (story ? 'Frame ' : '') + (index + 1) + ' / ' + list.length;
    $('#reader-progress').replaceChildren(...list.map((_, n) => element('i',n <= index ? 'lit' : '')));
    const text = $('#reader-text');
    text.replaceChildren();
    if (story) text.textContent = item.pages[page][0];
    else text.append(element('strong','',item.title), document.createTextNode(item.bio));
    $('#reader-extra').hidden = story;
    const related = $('#reader-related'), save = $('#reader-save');
    if (!story) {
      related.href = item.related;
      related.textContent = item.related.startsWith('#read/') ? 'Read story' : 'Watch film';
      save.href = item.src;
      save.download = 'Still Here - ' + item.id + '.' + item.src.split('.').pop();
    }
    $('#reader-prev').disabled = index === 0;
    next.querySelector('span').textContent = last ? 'Done' : 'Next';
    updateMusic();
    if (!reader.open) {
      musicWasPlaying = !track.paused;
      reader.showModal();
      next.focus({preventScroll:true});
    }
    reader.scrollTop = 0;
    if (story && !last) new Image().src = frame(item,page+1);
  }
  picture.addEventListener('error', () => { $('#reader-error').hidden = false; });
  picture.addEventListener('load', () => { $('#reader-error').hidden = true; });
  $('#reader-retry').onclick = () => { picture.src = picture.src; };

  function route() {
    const target = decodeHash();
    if (target) {
      showShelf(target.kind);
      render(target.item,target.i);
      return;
    }
    if (reader.open) reader.close();
    let key = location.hash.slice(1);
    // Retired links should still take readers to a live shelf.
    if ((key === 'stories' && !shelves.stories) || /^(read|meet|art)\//.test(key)) {
      key = key.startsWith('art/') ? 'art' : 'library';
      history.replaceState(null,'','#' + key);
    }
    if (Object.hasOwn(shelves,key) || key === 'library') {
      showShelf(key === 'library' ? homeShelf : key);
      library.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function move(delta) {
    if (!reader.open) return;
    const pages = current.pages;
    const entries = shelves[shelf];
    const dest = (pages ? page : entries.indexOf(current)) + delta;
    if (dest < 0) return;
    if (dest >= (pages || entries).length) { reader.close(); return; }
    const item = pages ? current : entries[dest];
    const address = href(shelf,item) + (pages && dest ? '/' + (dest + 1) : '');
    history.replaceState(history.state,'',address);
    render(item,pages ? dest : 0);
  }
  function localClick(e) {
    return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey;
  }
  grid.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || !localClick(e)) return;
    e.preventDefault();
    lastFocus = a;
    history.pushState({fromLibrary:true},'',a.hash);
    route();
  });
  tabs.forEach(a => a.addEventListener('click', e => {
    if (!localClick(e)) return;
    e.preventDefault();
    history.replaceState(null,'',a.hash);
    showShelf(a.hash.slice(1));
  }));
  $('#reader-related').addEventListener('click',e => {
    if (!localClick(e)) return;
    e.preventDefault();
    const hash = e.currentTarget.hash;
    if (hash.startsWith('#read/')) {
      history.pushState({fromLibrary:true},'',hash);
      route();
      return;
    }
    const film = Array.from(document.querySelectorAll('.film')).find(a => a.hash === hash);
    if (film) {
      history.replaceState(null,'','#' + shelf);
      reader.close();
      film.click();
    }
  });
  reader.addEventListener('close', () => {
    if (reader.open) return;
    if (!musicWasPlaying) track.pause();
    if (!$('#player').open) document.title = originalTitle;
    const dest = decodeHash();
    if (!dest) return;
    if (history.state?.fromLibrary) history.back();
    else {
      history.replaceState(null,'','#' + shelf);
      library.scrollIntoView({behavior:'instant'});
    }
    if (lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
  });
  $('#reader-prev').onclick = () => move(-1);
  next.onclick = () => move(1);
  reader.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      move(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  stage.addEventListener('touchstart', e => {
    startTouch = e.touches.length === 1 ? e.touches[0] : null;
  },{passive:true});
  stage.addEventListener('touchend', e => {
    if (!startTouch || !e.changedTouches.length) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - startTouch.clientX, dy = touch.clientY - startTouch.clientY;
    startTouch = null;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
  },{passive:true});
  for (const event of ['playing','pause','ended','error']) track.addEventListener(event,updateMusic);
  music.onclick = () => $('#listen').click();
  function say(message) {
    notice.textContent = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.textContent = ''; },2000);
  }
  track.addEventListener('error',() => { if(reader.open) say('Audio unavailable'); });
  share.onclick = async () => {
    const url = new URL(location.pathname + href(shelf,current),location.origin).href;
    if (navigator.share) {
      try { await navigator.share({title:document.title,url}); return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); say('Link copied'); }
    catch { window.prompt('Copy the link',url); }
  };
  window.addEventListener('hashchange',route);
  if (!decodeHash() && !Object.hasOwn(shelves,location.hash.slice(1))) showShelf(homeShelf);
  route();
})();
