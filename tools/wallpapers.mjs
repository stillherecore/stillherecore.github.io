import { existsSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

// Both editions use one drawing. The caption is baked into the quote JPG.
const editions = {
  'price-of-your-dream': ['First Light', 'A gardener holds a seedling beneath a tree made of gold light.', 'You see the tree. I remember the dirt.'],
  'making-a-living': ['His Empire', 'Two workers lift a mountain of coins with a crowned figure at the top.', 'We held it up. He called it his.'],
  'keep-going': ['One More Step', 'A figure carries a fractured slab uphill with fire streaming behind him.', 'I got back up because you did.'],
  'survive-alone': ['The Last Inch', 'A climber in a red scarf catches a falling stranger over a blue mountain gorge.', 'I let go. You didn’t.'],
  'always-so-calm': ['Last Train Home', 'A horned shadow stares out of the window behind a tired subway passenger.', 'You heard “of course.” I swallowed the rest.']
};

export function buildWalls({films, home, root, support, external, icon}) {
  for (const {id} of films) {
    assert(editions[id],id);
    for(const suffix of ['', '-quote']) {
      const file = id + suffix;
      assert(existsSync('wallpapers/'+file+'.jpg') && existsSync('wallpapers/preview/'+file+'.webp'), file);
    }
  }
  const toggle = `<div class="wall-switch" role="group" aria-label="Wallpaper style" hidden>
      <button type="button" data-style="quote" aria-pressed="true">With quote</button>
      <button type="button" data-style="clean" aria-pressed="false">No text</button>
    </div>`;
  const instructions = 'Tap a wallpaper for the full-size image. Press and hold it to save to Photos.';
  function tile({id, title}, base, solo=false) {
    const [name, alt, quote] = editions[id];
    const path = base + 'wallpapers/';
    const file = path+id;
    const desc = alt+' '+quote;
    return `<article class="wall-item" data-id="${id}" data-title="${name}" data-alt="${alt}" data-quote="${quote}">
      <a class="wall-open" href="${file}-quote.jpg" ${external} aria-label="Open ${name} with quote at full size">
        <img src="${path}preview/${id}-quote.webp" alt="${desc}" width="450" height="1000" loading="lazy" decoding="async">
        <svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7"/></svg>
      </a>
      <div class="wall-details">${solo ? `
        <span class="label">Phone wallpaper</span>
        <h2>${name}</h2>
        <p>1440 × 3200 · JPG</p>
        ${toggle}` : `
        <a class="wall-name" href="${base}films/${id}/" aria-label="Watch ${title}">${name}</a>`}
        <div class="wall-actions">
          <a class="wall-save" href="${file}-quote.jpg" download="Still-Here-${id}-quote.jpg" aria-label="Download ${name} with quote">${icon('downloadIcon')}Save JPG</a>
          <button type="button" class="wall-share" hidden aria-label="Share ${name} with quote as an image" title="Share image">${icon('shareIcon')}</button>
        </div>
        <noscript><a class="wall-plain" href="${file}.jpg" download="Still-Here-${id}.jpg">Save without text</a></noscript>
        <span class="wall-notice" role="status"></span>${solo ? `
        <p class="wall-note">${instructions}</p>
        <a class="action" href="${path}">All wallpapers ${icon('arrow')}</a>` : ''}
      </div>
    </article>`;
  }
  function gallery(base, standalone) {
    return `<div id="wallpapers" class="wall-set wall-grid">
    <div class="wall-top">
      <div>${standalone ? '' : '<h3><a href="wallpapers/">Phone wallpapers '+icon('arrow')+'</a></h3>'}
        <p>1440 × 3200 · JPG</p>
      </div>
      ${toggle}
    </div>
    <div class="wall-tiles">
      ${films.map(f=>tile(f,base)).join('\n      ')}
    </div>
    <p class="wall-note">${instructions}</p>
  </div>`;
  }
  const marker = /<!-- begin generated wallpapers -->[\s\S]*?<!-- end generated wallpapers -->/;
  assert(marker.test(home));
  writeFileSync('index.html', home.replace(marker, () =>
    '<!-- begin generated wallpapers -->\n  '+gallery('',false)+'\n  <!-- end generated wallpapers -->'));
  const desc = 'Five phone wallpapers from the animated films of Still Here. Save each one with or without a quote.';
  writeFileSync('wallpapers/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0b0b0c">
  <meta name="referrer" content="no-referrer">
  <title>Phone Wallpapers — Still Here</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${root}wallpapers/">
  <link rel="icon" type="image/svg+xml" href="../art/mark.svg">
  <meta property="og:url" content="${root}wallpapers/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Phone Wallpapers — Still Here">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="${root}wallpapers/preview.jpg">
  <meta property="og:image:alt" content="Five Still Here phone wallpapers">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" href="../fonts/BebasNeue_400Regular.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="../films/film.css?v=3">
  <link rel="stylesheet" href="walls.css?v=2">
  <script defer src="walls.js?v=1"></script>
  <link rel="stylesheet" href="/analytics.css?v=1">
  <script defer src="/analytics.js?v=1"></script>
</head>
<body class="walls-page" style="--tint:255,193,89">
  <header>
    <a class="brand" href="../" aria-label="Still Here home"><img src="../art/mark.svg" alt="" width="43" height="38">Still Here</a>
    <a class="all" href="../#films">All films</a>
    <a class="donate" href="${support}" data-support ${external} aria-label="Support Still Here on Tribute in euros">${icon('heart')} Support</a>
  </header>
  <main>
    <h1>Phone wallpapers</h1>
    ${gallery('../',true)}
  </main>
  <footer>
    <a href="../#music">Music</a>
    <a href="https://www.youtube.com/@stillherecore" ${external}>YouTube</a>
    <a href="https://www.instagram.com/stillhere.again/" ${external}>Instagram</a>
    <a class="sh-privacy-link" href="/privacy/">Privacy</a>
  </footer>
</body>
</html>
`);
  return film => `\n    <section class="wall-set wall-solo" id="wallpaper" aria-label="Phone wallpaper">
      ${tile(film,'../../',true)}
    </section>`;
}
