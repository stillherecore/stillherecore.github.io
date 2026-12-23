'use strict';
(function(){
  // Run with `node tools/build-places.cjs`. Only the marked sections on the home page are replaced.
  const fs=require('node:fs'),path=require('node:path');
  process.chdir(path.join(__dirname,'..'));
  let home=fs.readFileSync('index.html','utf8');
  const root='https://stillherecore.github.io/',tribute=home.match(/<a data-support [^>]*href="([^"]+)"/)[1];
  const cards=[
    ['shelter','You don’t have to go through this alone.','quay','Two friends share a golden umbrella in the rain.'],
    ['rest','I know you’re tired.','set-3','A friend lends a shoulder on the ride home.'],
    ['light','I’m glad you exist.','set-1','A little light grows between two hands.'],
    ['stars','I wish you could see yourself through my eyes.','set-0','A friend finds a star under the northern lights.'],
    ['hand','I’m still here.','set-2','Two hands meet among the poppies at sunset.']
  ];
  const films=[
    ['the-weight','The Weight','weight','trench','A single figure holds up a cracked beam.','Can you hold it with him?'],
    ['one-more-stop','One More Stop','train','set-3','A late train, a passenger and a bag on the last free seat.','Your stop is next. Someone needs a seat.']
  ];
  const split=(x,actions)=>`<div class="pl-row">${x}${actions||''}</div>`;
  const externalIcon='<svg aria-hidden="true" class="out" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
  const linkOut=(label)=>`<a data-support class="pl-action" href="${tribute}" target="_blank" rel="noopener noreferrer">${label}${externalIcon}</a>`;
  const scripts=(p,stories=false,city=false)=>['art',...(stories?['stories']:[]),'live',...(city?['city']:[])].map(id=>`<script defer src="${p}places/${id}.js?v=${id==='city'?2:id==='art'?2:4}"></script>`).join('\n');
  const stage=(p,scene,bg,desc,kind='')=>{
    const [w,h]=({weight:[640,800],bench:[900,600]})[scene]||[600,600];
    return `<div class="pl-stage pl-${scene}" data-scene="${scene}" data-kind="${kind}" style="aspect-ratio:${w}/${h}">
      <img src="${p}places/art/${bg}.webp" width="${w}" height="${h}" alt="" ${p?'fetchpriority="high"':'loading="lazy"'}>
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${desc}" xmlns="http://www.w3.org/2000/svg"><g class="pl-layer"></g></svg>
${scene==='bench'?'<button class="pl-hit" tabindex="-1" aria-hidden="true">Sit down</button>':''}
      <button class="pl-motion" aria-label="Pause animation" title="Pause animation">II</button>
    </div>`;
  };
  const again=`<button class="pl-action" data-again>Play again</button>`;
  const share=(label='Share story')=>`<button class="pl-quiet" data-share>${label} ↗</button>`;
  const feedback='<div role="status" class="pl-feedback"></div>';
  const bench=(p,tag)=>`<div class="pl-grid pl-meet">
    ${stage(p,'bench','quay','A friend in a red scarf waits for you on a bench by the water.')}
    <div class="pl-notes"><div class="pl-meta" data-count>By the water</div>
      <${tag}>Stay a little longer</${tag}>
      <p class="pl-lead" role="status" data-caption>There’s room for one more.</p>
      ${split('<button class="pl-action" data-sit>Sit with me</button>',p?share('Share bench'):'<a class="pl-quiet" href="bench/">Open the bench'+externalIcon+'</a>')}
      <p class="pl-fine" data-memory>I’ll save you a seat.</p>
${p?feedback:''}
    </div></div>`;
  const cardList=p=>`<div class="pl-cards">${cards.map(([id,text])=>`
    <a class="pl-tile" href="${p}for-you/${id}/"><img loading="lazy" src="${p}places/art/${id}.jpg" width="600" height="600" alt=""><span>${text}</span></a>`).join('')}
  </div>`;
  const homeBench=`<section class="wrap pl-section" id="bench" aria-label="The bench">${bench('','h2')}</section>`;
  const weightEnd=p=>`<div data-end hidden class="weight-end">
        <a class="offer-card" href="${p}for-you/shelter/" target="_top"><img loading="lazy" src="${p}places/art/shelter.jpg" width="56" height="56" alt=""><span>You don’t have to go through this alone.<strong>Send this card →</strong></span></a>
        <div class="pl-row"><button type="button" class="pl-quiet" data-again>Play again</button><a class="next-story" href="${p}stories/one-more-stop/" target="_top">One More Stop →</a></div>
      </div>`;
  const features=`<section id="interactive" aria-labelledby="interactive-title">
  <div class="wrap trial">
    ${stage('','weight','trench','A figure buckles under a slab of concrete.')}
    <div class="trial-lines">
      <div class="kicker">Your turn</div>
      <h2 id="interactive-title">The Weight</h2>
      <p data-prompt class="pl-lead" role="status">Hold the slab to help him.</p>
      <div class="pl-row" data-options>
        <button class="pl-action" data-hold>Hold to help</button>
        <button class="pl-quiet" data-auto>Help with one tap</button>
      </div>
      ${weightEnd('')}
    </div>
  </div>
</section>`;
  const letter=`<section id="for-someone" class="pl-grid" aria-labelledby="someone-title" hidden>
    ${stage('','card','quay',cards[0][3],'shelter')}
    <div>
      <div class="kicker">Send a card</div>
      <h3 id="someone-title">What do you want to say?</h3>
      <div class="phrases">${cards.map(([id,text,bg,desc],i)=>`<button type="button" data-card="${id}" data-bg="${bg}" data-alt="${desc}" aria-pressed="${!i}">${text}</button>`).join('')}</div>
      <div class="pl-row"><button class="pl-action" data-letter>Share this card</button>
      <a class="pl-quiet" href="for-you/shelter/" data-preview>Preview ${externalIcon}</a></div>
      <div role="status" class="pl-feedback"></div>
    </div>
  </section>`;
  const city=`<section class="pl-section" id="city" aria-labelledby="city-title">
  <h2 id="city-title">A city of lights</h2>
  <p class="pl-line">Each donation lights one window. I turn it on by hand after Tribute confirms the payment.</p>
  <div class="pl-town">
    <img src="places/art/river.webp" width="960" height="510" loading="lazy" decoding="async" alt="">
    <svg viewBox="0 0 960 510" aria-label="Two friends watch the windows across the river" role="group" xmlns="http://www.w3.org/2000/svg"></svg>
    <div class="pl-tally" role="status">Looking for lights…</div>
  </div>
  <div class="pl-district" hidden><button class="pl-quiet" data-prev>← Previous</button><span></span><button class="pl-quiet" data-next>Next →</button></div>
  <div class="pl-city-foot">
    <div><p data-thanks aria-live="polite">To the people who make time for these films, thank you.</p>
      <div class="pl-row" data-windows hidden><button class="pl-quiet" data-back>← Earlier light</button><button class="pl-quiet" data-later>Next light →</button></div>
    </div>
    <div>${linkOut('Light a window')}<p class="pl-fine">Tribute · EUR · Service fees may apply</p></div>
  </div>
  <p class="pl-fine support-note">All films and materials on this site are free to access. Support is entirely voluntary and is not required for access or any product or service.</p>
</section>`;
  function block(name,anchor,html){
    const start=`<!-- places:${name} -->`,end=`<!-- /places:${name} -->`,content=`${start}\n${html}\n${end}`;
    if(home.includes(start)){
      if(!home.includes(end))throw Error(name);
      home=home.slice(0,home.indexOf(start))+content+home.slice(home.indexOf(end)+end.length);
    }else if(home.includes(anchor))home=home.replace(anchor,content+'\n'+anchor);
    else throw Error(anchor);
  }
  block('head','  <link rel="canonical"',`<link rel="stylesheet" href="places/places.css?v=4">\n${scripts('',true,true)}`);
  block('visit','<section class="wrap section-block" id="library"',homeBench);
  block('letter','  <!-- begin generated wallpapers -->',letter);
  block('more','<section class="wrap section-block" id="library"',features);
  block('city','<div class="wrap hiddenStory">',city);
  block('privacy','<p>GitHub logs IP','<p>The bench stores your visit count and last meeting time in this browser. You can clear them in your browser’s site data. They stay on this device.</p>');
  fs.writeFileSync('index.html',home);
  function page(folder,title,description,poster,content,active,section='for-someone'){
    const p='../'.repeat(folder.split('/').length),url=root+folder+'/',image=root+'places/art/'+poster+'.jpg';
    const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title} · Still Here</title>
<meta name="description" content="${description}"><meta name="theme-color" content="#0b0b0c">
<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${p}art/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="${p}films/film.css?v=3"><link rel="stylesheet" href="${p}places/places.css?v=4">
${active?scripts(p,folder!=='bench'):''}
</head>
<body class="pl-page" style="--tint:255,193,89">
<header><a class="brand" href="${p}"><img width="52" height="48" src="${p}art/mark.svg" alt=""> Still Here</a>
<a class="all" href="${section==='for-someone'&&active?'../':p+'#'+section}">${section==='interactive'?'All stories':section==='for-someone'&&active?'All cards':'Home'}${externalIcon}</a></header>
<main>${content}
${active?'<noscript>Please enable JavaScript to play this scene.</noscript>':''}</main>
<footer><a href="${p}#films">Films</a><a href="${p}#music">Music</a><a href="${p}#city">Night city</a></footer>
</body></html>\n`;
    fs.mkdirSync(folder,{recursive:true});
    fs.writeFileSync(folder+'/index.html',html);
  }
  page('bench','Stay a little longer','There’s room for one more on the bench by the water.','bench',bench('../','h1'),true,'bench');
  page('for-you','For someone','Five small animated cards to send to someone you care about.','hand',`<div class="pl-meta">Animated cards</div><h1>For someone</h1>${cardList('../')}`,false);
  for(const [i,[kind,text,bg,desc]] of cards.entries()){
    const content=`<article class="pl-grid pl-letter">
    ${stage('../../','card',bg,desc,kind)}
    <div class="pl-notes"><div class="pl-meta">For you</div><h1>${text}</h1>
    ${split('<button class="pl-action" data-share>Share this card'+externalIcon+'</button>',`<a class="pl-quiet" href="../${cards[(i+1)%cards.length][0]}/">Next card →</a>`)}
    ${feedback}<p class="pl-fine">Send a link to this animation. No account needed.</p>
    </div></article>`;
    page('for-you/'+kind,text,desc,kind,content,true);
  }
  for(const [id,title,scene,bg,desc,tease] of films){
    const heavy=scene==='weight';
    const buttons=heavy?`<button class="pl-action" data-hold>Hold to help</button><button class="pl-quiet" data-auto>Help with one tap</button>`:
      `<button class="pl-action" data-start>Move your bag</button><button class="pl-action" data-pick="stay" hidden>Stay one stop</button><button class="pl-quiet" data-pick="leave" hidden>Step off</button>`;
    const content=`<article class="pl-play pl-grid">
      <div class="pl-heading"><div class="pl-meta">Interactive story</div><h1>${title}</h1></div>
      ${stage('../../',scene,bg,desc)}
      <div class="pl-controls">
        <p data-prompt class="pl-lead" role="status">${heavy?'Hold the slab to help him.':tease}</p>
        <div class="pl-row" data-options>${buttons}</div>
        ${heavy?weightEnd('../../'):`<div class="pl-row" data-end hidden>${again}${share()}</div>${feedback}`}
      </div>
    </article>`;
    page('stories/'+id,title,tease,id,content,true,'interactive');
  }
})();
