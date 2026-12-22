'use strict';
(() => {
  // Native download and the direct image link work independently of file sharing.
  function supportsImageShare() {
    try {
      return !!navigator.share && !!navigator.canShare?.({
        files:[new File(['test'],'image.jpg',{type:'image/jpeg'})]
      });
    } catch { return false; }
  }
  const shareFiles = supportsImageShare();
  for (const gallery of document.querySelectorAll('.wall-set')) {
    const toggle = gallery.querySelector('.wall-switch');
    const choices = [...toggle.querySelectorAll('button')];
    const tiles = [...gallery.querySelectorAll('.wall-item')].map(tile => {
      const open = tile.querySelector('.wall-open');
      const img = open.querySelector('img');
      const save = tile.querySelector('.wall-save');
      const share = tile.querySelector('.wall-share');
      const notice = tile.querySelector('.wall-notice');
      const {id, title, alt, quote} = tile.dataset;
      const base = new URL('./',open.href);
      let cached;
      if (shareFiles) {
        share.hidden = false;
        share.onclick = async () => {
          const address = save.href, fileName = save.download;
          share.disabled = true;
          notice.textContent = 'Preparing image…';
          try {
            if (cached?.name !== fileName) {
              const response = await fetch(address);
              if (!response.ok) throw new Error('Image unavailable');
              const blob = await response.blob();
              if (save.href !== address) return;
              if (blob.type !== 'image/jpeg') throw new Error('Image unavailable');
              cached = new File([blob], fileName, {type:'image/jpeg'});
            }
            if (!navigator.canShare({files:[cached]})) throw new Error('File sharing unavailable');
            notice.textContent = '';
            await navigator.share({files:[cached]});
          } catch (error) {
            if (save.href === address) {
              if (error.name === 'AbortError') notice.textContent = '';
              else if (error.name === 'NotAllowedError' && cached) notice.textContent = 'Image ready. Tap share again or use Save JPG.';
              else notice.textContent = 'Tap the wallpaper to open the full image and save it.';
            }
          } finally {
            share.disabled = false;
          }
        };
      }
      return withQuote => {
        const version = withQuote ? '-quote' : '';
        const file = id + version;
        const description = title + (withQuote ? ' with quote' : ' without text');
        // Change the visible preview and every action together.
        cached = null;
        notice.textContent = '';
        img.alt = withQuote ? alt+' '+quote : alt;
        img.src = new URL('preview/'+file+'.webp',base).href;
        open.href = save.href = new URL(file+'.jpg',base).href;
        save.download = 'Still-Here-'+file+'.jpg';
        open.setAttribute('aria-label','Open '+description+' at full size');
        save.setAttribute('aria-label','Download '+description);
        share.setAttribute('aria-label','Share '+description+' as an image');
      };
    });
    for (const button of choices) {
      button.onclick = () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        for (const b of choices) b.setAttribute('aria-pressed',String(b===button));
        for (const render of tiles) render(button.dataset.style === 'quote');
      };
    }
    toggle.hidden = false;
  }
})();
