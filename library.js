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
  const slugs = {characters:'meet', art:'art'};
  let shelf, current, lastFocus, noticeTimer, startTouch, musicWasPlaying;
  const walls = $('#wallpapers');
  const panels={wallpapers:walls, music:$('#music'), 'for-someone':$('#for-someone')};
  const front=$('#front');
  const hasShelf = key => Object.prototype.hasOwnProperty.call(panels,key) || Object.prototype.hasOwnProperty.call(shelves,key);
  const href = (kind, item) => '#' + slugs[kind] + '/' + item.id;
  function element(tag, classes, text) {
    const node = document.createElement(tag);
    node.className = classes;
    if (text) node.textContent = text;
    return node;
  }
  function showShelf(kind) {
    library.hidden=false;front.hidden=true;
    if (shelf === kind) return;
    shelf = kind;
    for(const [name,node] of Object.entries(panels))node.hidden=name!==kind;
    grid.hidden = Object.prototype.hasOwnProperty.call(panels,kind);
    library.dataset.shelf = kind;
    tabs.forEach(a => a.setAttribute('aria-current', String(a.hash === '#' + kind)));
    if (grid.hidden) return;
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
      text.append(element('strong','',item.title),element('span','synopsis',item.subtitle));
      if (kind === 'characters') text.append(element('span','profile-note',item.bio));
      card.append(art,text);
      return card;
    });
    grid.replaceChildren(...cards);
  }

  function decodeHash() {
    const [prefix, id] = location.hash.slice(1).split('/');
    if (!id) return;
    const kind = Object.keys(slugs).find(k => slugs[k] === prefix);
    if (!kind || !shelves[kind]) return;
    const item = shelves[kind].find(entry => entry.id === id);
    if (!item) return;
    return {kind, item};
  }

  function updateMusic() {
    const playing = !track.paused && !track.ended;
    music.setAttribute('aria-pressed',String(playing));
    music.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    music.querySelector('span').textContent = playing ? 'Pause' : 'Music';
  }

  function render(item) {
    current = item;
    const list = shelves[shelf], index = list.indexOf(item);
    $('#reader-title').textContent = shelf === 'characters' ? 'Characters' : 'Artwork';
    document.title = item.title + ' — Still Here';
    share.setAttribute('aria-label','Share ' + item.title);
    reader.dataset.kind = shelf;
    $('#reader-error').hidden = true;
    notice.textContent = '';
    picture.alt = item.alt;
    picture.src = item.src;
    $('#reader-position').textContent = (index + 1) + ' / ' + list.length;
    $('#reader-progress').replaceChildren(...list.map((_, n) => element('i',n <= index ? 'lit' : '')));
    $('#reader-text').replaceChildren(element('strong','',item.title), document.createTextNode(item.bio));
    const related = $('#reader-related'), save = $('#reader-save');
    related.href = item.related;
    related.textContent = 'Watch film';
    save.href = item.src;
    save.download = 'Still Here - ' + item.id + '.' + item.src.split('.').pop();
    $('#reader-prev').disabled = index === 0;
    next.querySelector('span').textContent = index === list.length-1 ? 'Done' : 'Next';
    if (!reader.open) {
      musicWasPlaying = !track.paused;
      reader.showModal();
      next.focus({preventScroll:true});
    }
    updateMusic();
    reader.scrollTop = 0;
  }
  picture.addEventListener('error', () => { $('#reader-error').hidden = false; });
  picture.addEventListener('load', () => { $('#reader-error').hidden = true; });
  $('#reader-retry').onclick = () => { picture.src = picture.src; };

  function route() {
    const target = decodeHash();
    if (target) {
      showShelf(target.kind);
      render(target.item);
      return;
    }
    if (reader.open) reader.close();
    let key = location.hash.slice(1);
    // Retired links should still take readers to a live shelf.
    if (key === 'stories' || /^(read|meet|art)\//.test(key)) {
      key = key.startsWith('art/') ? 'art' : 'library';
      history.replaceState(null,'','#' + key);
    }
    if (key.startsWith('music/')||key==='fragile-minor-key')key='music';
    if (hasShelf(key) || key === 'library') {
      showShelf(key === 'library' ? homeShelf : key);
      library.scrollIntoView({block:'start',behavior:'instant'});
    }else if(!key.startsWith('watch/') && front.hidden){
      library.hidden=true;front.hidden=false;
      track.pause();
      const section=document.getElementById(key);
      if(section && front.contains(section))section.scrollIntoView({block:'start',behavior:'instant'});
      else window.scrollTo({top:0,behavior:'instant'});
    }
  }
  function move(delta) {
    if (!reader.open) return;
    const entries = shelves[shelf];
    const dest = entries.indexOf(current) + delta;
    if (dest < 0) return;
    if (dest >= entries.length) { reader.close(); return; }
    history.replaceState(history.state,'',href(shelf,entries[dest]));
    render(entries[dest]);
  }
  function localClick(e) {
    return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey;
  }
  function openEntry(hash, trigger) {
    lastFocus = trigger;
    history.pushState({fromLibrary:true},'',hash);
    route();
  }
  grid.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || !localClick(e)) return;
    e.preventDefault();
    openEntry(a.hash,a);
  });
  tabs.forEach(a => a.addEventListener('click', e => {
    if (!localClick(e)) return;
    e.preventDefault();
    history.replaceState(null,'',a.hash);
    showShelf(a.hash.slice(1));
    a.scrollIntoView({inline:'nearest',block:'nearest'});
  }));
  $('#reader-related').addEventListener('click',e => {
    if (!localClick(e)) return;
    e.preventDefault();
    const hash = e.currentTarget.hash;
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
  stage.addEventListener('touchcancel', () => { startTouch = null; });
  stage.addEventListener('touchend', e => {
    if (!startTouch || !e.changedTouches.length) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - startTouch.clientX, dy = touch.clientY - startTouch.clientY;
    startTouch = null;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      move(dx < 0 ? 1 : -1);
    }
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
    const url = new URL(location.pathname + href(shelf,current), location.origin).href;
    if (navigator.share) {
      try { await navigator.share({title:document.title,url}); return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); say('Link copied'); }
    catch { window.prompt('Copy the link',url); }
  };
  window.addEventListener('hashchange',route);
  // Keep hidden panels out of the browsing and focus order.
  route();
})();
