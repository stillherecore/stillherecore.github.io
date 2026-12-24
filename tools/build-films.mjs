// Run node tools/build-films.mjs after changing the home shelf or collection.
// Each permalink works on GitHub Pages even without JavaScript.
import { buildWalls } from './wallpapers.mjs';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
globalThis.window = {};
await import('../collection.js');
const { characters, art } = window.stillCollection;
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
const wallSection = buildWalls({films, home, root, support, external, icon});
// The two parts share one shelf card. Only the original has a bonus collection.
const sequelLink=home.match(/<a class="film-sequel" [^>]+>/)[0];
const sequel={
  id:'rage-part-ii', title:sequelLink.match(/data-title="([^"]+)"/)[1], duration:'1:25',
  summary:sequelLink.match(/data-summary="([^"]+)"/)[1],
  poster:{src:'films/rage-part-ii.webp',alt:'The Quiet One poses with his boss for a team photo.'}
};
for(const extension of ['webp','mp4'])assert(existsSync('films/'+sequel.id+'.'+extension));
films.push(sequel);
function page(film, i) {
  const {id,title,summary,duration,hero,poster,mix} = film;
  const first=id==='always-so-calm', second=film===sequel;
  const [accent,tint] = second?['Part II','255,120,115']:palettes[id];
  const next = films[(i+1)%films.length];
  const url = root+'films/'+id+'/';
  const audioType = mix ? 'Film mix' : 'Film audio';
  const htmlTitle = title+' — Still Here';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0b0b0c">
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
  <meta property="og:image:type" content="${second?'image/webp':'image/jpeg'}">
  <meta property="og:image:width" content="${second?720:1086}">
  <meta property="og:image:height" content="${second?1280:1448}">
  <meta property="og:image:alt" content="${esc(poster.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" href="../../fonts/BebasNeue_400Regular.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="../film.css?v=3">
  <link rel="stylesheet" href="../../wallpapers/walls.css?v=2">
  <script defer src="../../wallpapers/walls.js?v=1"></script>
  <link rel="stylesheet" href="../after.css?v=1">
  <script defer src="../after.js?v=2"></script>
  <script defer src="../film.js?v=3"></script>
  <link rel="stylesheet" href="/analytics.css?v=1">
  <script defer src="/analytics.js?v=1"></script>
</head>
<body style="--tint:${tint}">
  <header>
    <a class="brand" href="../../" aria-label="Still Here home"><img src="../../art/mark.svg" alt="" width="43" height="38">Still Here</a>
    <a class="all" href="../../#films">All films</a>
    <a class="donate" href="../../#city" aria-label="Support Still Here in the City of lights">${icon('heart')} Support</a>
  </header>
  <main>
    <section class="feature" aria-labelledby="title">
      <div class="opening">
        <span class="label">Short film &nbsp;/&nbsp; ${duration}</span>
        <h1 id="title">${title.slice(0,-accent.length)}<span>${accent}</span></h1>
      </div>
      <div class="theatre" data-film="${id}">
        <video playsinline controls width="720" height="1280" preload="none" poster="../${id}.webp" src="../${id}.mp4" aria-labelledby="title" aria-describedby="intro">
          <a href="../${id}.mp4">Open film</a>
        </video>
        <button id="play" hidden aria-label="Watch ${title}, ${duration}">
          <img width="720" height="1280" fetchpriority="high" src="../${id}.webp" alt="">
          <span>${icon('play')} Watch film <small>${duration}</small></span>
        </button>
        <div class="film-end" role="group" aria-label="After the film" hidden>
          <div class="continuation"></div>
          <div class="after-film"><button type="button" class="replay">${icon('replay')} Replay</button></div>
        </div>
        <a id="open-video" hidden href="../${id}.mp4">Open the video file ${icon('arrow')}</a>
      </div>
      <p class="lead" id="intro">${summary}</p>
      <div class="share" hidden>
        <button id="send">${icon('shareIcon')} Send this to someone</button>
        <button id="copy" aria-label="Copy film link" title="Copy film link">${icon('link')}</button>
        <button type="button" class="reaction" aria-label="Like this film" aria-pressed="false" title="Like this film">${icon('heart')}</button>
        <span id="notice" role="status"></span>
      </div>
      <nav aria-label="Explore this film">
        ${second?'<a href="../always-so-calm/">Watch Part I</a>':`${first?`<a class="part-two" href="../rage-part-ii/" data-intro="${sequel.summary}">Watch Part II</a>`:''}<a href="#wallpaper">Wallpaper</a><a href="#character">Character</a><a href="#sound">Sound</a><a href="#poster">Poster</a>`}
      </nav>
    </section>${second?'':`${wallSection(film)}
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
    </section>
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
    </div>`}
    <aside>
      <div><h2>Support Still Here</h2><p>Your support helps me make the next film.</p></div>
      <div class="support">
        <a class="donate" data-support href="${support}" ${external}>${icon('heart')} Support on Tribute</a>
        <small>In EUR · Fees may apply</small>
      </div>
    </aside>
    <a class="next" href="../${next.id}/">
      <img src="../${next.id}.webp" width="720" height="1280" loading="lazy" alt="">
      <div><span class="label">Next film · ${next.duration}</span><h2>${next.title}</h2></div>
      ${icon('arrow')}
    </a>
  </main>
  <footer>
    <a href="../../#films">All films</a>
    <a href="https://www.youtube.com/@stillherecore" ${external}>YouTube</a>
    <a href="https://www.instagram.com/stillhere.again/" ${external}>Instagram</a>
    <a class="sh-privacy-link" href="/privacy/">Privacy</a>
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
