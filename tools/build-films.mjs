// Run node tools/build-films.mjs after changing the home shelf or collection.
// Each permalink works on GitHub Pages even without JavaScript.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
globalThis.window = {};
await import('../collection.js');
const { characters, stories, art } = window.stillCollection;
const home = readFileSync('index.html', 'utf8');
const root = home.match(/<link rel="canonical" href="([^"]+)"/)[1];
const support = home.match(/<a data-support [^>]*href="([^"]+)"/)[1];
const palettes = {
  'price-of-your-dream': ['Price of Your Dream', '255,207,102'],
  'making-a-living':    ['Making a Living', '255,174,90'],
  'keep-going':         ['to Keep Going', '255,119,82'],
  'survive-alone':      ['to Survive Alone', '119,206,255'],
  'always-so-calm':     ['So Calm.”', '255,120,115']
};
const icons = Object.fromEntries([...home.matchAll(/<symbol id="([^"]+)"[^>]*>(.*?)<\/symbol>/g)].map(([,id,svg]) => [id,svg]));
function icon(name) {
  assert(icons[name], name);
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${icons[name]}</svg>`;
}
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const films = [...home.matchAll(/<a class="film" (.*?)<\/a>/gs)].map(([,card]) => {
  const id = card.match(/data-slug="([a-z0-9-]+)"/)[1];
  const duration = card.match(/class="time">([\d:]+)</)[1];
  const title = card.match(/<h3>(.*?)<\/h3>/)[1];
  const summary = card.match(/data-summary="([^"]+)"/)[1];
  const hero = characters.find(c => c.related === '#watch/'+id);
  const poster = art.find(a => a.id === id);
  const mix = home.includes('data-version="'+id+'"');
  assert.equal(title,esc(hero.subtitle));
  assert(palettes[id] && title.endsWith(palettes[id][0]), id);
  for (const asset of [hero.src, poster.src, poster.thumb, 'films/'+id+'.mp4', 'films/'+id+'.webp', 'music/'+id+'.m4a']) {
    assert(existsSync(asset),asset);
  }
  return { id, title, duration, summary, hero, poster, mix };
});
assert.equal(films.length, Object.keys(palettes).length);
const external = 'target="_blank" rel="noopener noreferrer"';
function storyLink(id) {
  if (!id) return '';
  const book = stories.find(b => b.id === id);
  return `
    <a class="book" href="../../${id}/">
      <img src="../../${book.src}" alt="" loading="lazy" width="1200" height="800">
      <div>
        <span class="label">Graphic novel · ${book.pages.length} frames</span>
        <h2>${esc(book.title)}</h2>
        <p>${esc(book.blurb)}</p>
        <strong class="action">Read the story ${icon('arrow')}</strong>
      </div>
    </a>`;
}
function page(film, i) {
  const {id,title,summary,duration,hero,poster,mix} = film;
  const [accent,tint] = palettes[id];
  const next = films[(i+1)%films.length];
  const url = root+'films/'+id+'/';
  const audioType = mix ? 'Film mix' : 'Film audio';
  const htmlTitle = title+' — Still Here';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#060e18">
  <meta name="referrer" content="no-referrer">
  <title>${htmlTitle}</title>
  <meta name="description" content="${summary} Watch the animated short by Still Here.">
  <link rel="canonical" href="${url}">
  <link rel="icon" type="image/svg+xml" href="../../art/mark.svg">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="Still Here">
  <meta property="og:type" content="video.other">
  <meta property="og:title" content="${htmlTitle}">
  <meta property="og:description" content="${summary}">
  <meta property="og:image" content="${root}${poster.src}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1086">
  <meta property="og:image:height" content="1448">
  <meta property="og:image:alt" content="${esc(poster.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" href="../../fonts/BebasNeue_400Regular.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="../film.css?v=1">
  <script defer src="../film.js?v=1"></script>
</head>
<body style="--tint:${tint}">
  <header>
    <a class="brand" href="../../" aria-label="Still Here home"><img src="../../art/mark.svg" alt="" width="43" height="38">Still Here</a>
    <a class="all" href="../../#films">All films</a>
    <a class="donate" href="${support}" data-support ${external} aria-label="Support Still Here on Tribute in euros">${icon('heart')} Support</a>
  </header>
  <main>
    <section class="feature" aria-labelledby="title">
      <div class="opening">
        <span class="label">Short film &nbsp;/&nbsp; ${duration}</span>
        <h1 id="title">${title.slice(0,-accent.length)}<span>${accent}</span></h1>
      </div>
      <div class="theatre">
        <video playsinline controls width="720" height="1280" preload="none" poster="../${id}.webp" src="../${id}.mp4" aria-labelledby="title" aria-describedby="intro">
          <a href="../${id}.mp4">Open film</a>
        </video>
        <button id="play" hidden aria-label="Watch ${title}, ${duration}">
          <img width="600" height="800" fetchpriority="high" src="../../${poster.thumb}" alt="">
          <span>${icon('play')} Watch film <small>${duration}</small></span>
        </button>
        <a id="open-video" hidden href="../${id}.mp4">Open the video file ${icon('arrow')}</a>
      </div>
      <p class="lead" id="intro">${summary}</p>
      <div class="share" hidden>
        <button id="send">${icon('shareIcon')} Send this to someone</button>
        <button id="copy" aria-label="Copy film link" title="Copy film link">${icon('link')}</button>
        <span id="notice" role="status"></span>
      </div>
      <nav aria-label="Explore this film">
        <a href="#character">Character</a><a href="#sound">Sound</a><a href="#poster">Poster</a>
      </nav>
    </section>
    <section class="portrait" id="character" aria-labelledby="name">
      <a href="../../#meet/${hero.id}" class="picture" aria-label="View portrait of ${esc(hero.title)}">
        <img src="../../${hero.src}" loading="lazy" alt="${esc(hero.alt)}">
      </a>
      <div>
        <span class="label">Character</span>
        <h2 id="name">${esc(hero.title)}</h2>
        <p>${esc(hero.bio)}</p>
        <a class="action" href="../../#meet/${hero.id}">View portrait ${icon('arrow')}</a>
      </div>
    </section>${storyLink(hero.story)}
    <div class="extras">
      <section id="sound" aria-labelledby="sound-title">
        <span class="label">Sound</span>
        <h2 id="sound-title">${mix ? 'Fragile Minor Key' : 'Film audio'}</h2>
        <p>${mix ? 'Film mix' : 'Original audio'} with sound effects · ${duration}</p>
        <audio controls preload="none" src="../../music/${id}.m4a" aria-label="${audioType} for ${title}"></audio>
        <div class="files">
          <a href="../../music/${id}.m4a" download="Still Here - ${id} - ${audioType}.m4a" class="action">${icon('downloadIcon')} ${audioType} · M4A</a>${mix ? `
          <a href="../../music/fragile-minor-key.mp3" download="Still Here - Fragile Minor Key.mp3" class="action">${icon('downloadIcon')} Full track · MP3</a>` : ''}
        </div>
        <a href="../../#music${mix ? '/fragile-minor-key/'+id : ''}" class="action muted">Music library ${icon('arrow')}</a>
      </section>
      <section id="poster" aria-labelledby="poster-title">
        <a class="picture" href="../../#art/${id}" aria-label="Open ${title} poster">
          <img src="../../${poster.thumb}" alt="${esc(poster.alt)}" width="600" height="800" loading="lazy">
        </a>
        <div>
          <span class="label">Film poster</span>
          <h2 id="poster-title">${esc(poster.title)}</h2>
          <p>1086 × 1448</p>
          <a href="../../${poster.src}" download="Still Here - ${id} - Poster.jpg" class="action">${icon('downloadIcon')} Save JPG</a>
        </div>
      </section>
    </div>
    <aside>
      <div><h2>Support Still Here</h2><p>Your support helps me make the next film.</p></div>
      <div class="support">
        <a class="donate" data-support href="${support}" ${external}>${icon('heart')} Support on Tribute</a>
        <small>In EUR · Fees may apply</small>
      </div>
    </aside>
    <a class="next" href="../${next.id}/">
      <img src="../../${next.poster.thumb}" width="105" height="140" loading="lazy" alt="">
      <div><span class="label">Next film · ${next.duration}</span><h2>${next.title}</h2></div>
      ${icon('arrow')}
    </a>
  </main>
  <footer>
    <a href="../../#films">All films</a>
    <a href="https://www.youtube.com/@stillherecore" ${external}>YouTube</a>
    <a href="https://www.instagram.com/stillhere.again/" ${external}>Instagram</a>
  </footer>
</body>
</html>
`;
}
for(const [i, film] of films.entries()){
  const dir = 'films/'+film.id;
  mkdirSync(dir, {recursive:true});
  writeFileSync(dir+'/index.html',page(film, i));
}
