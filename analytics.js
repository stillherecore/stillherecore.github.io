/* Optional aggregate website statistics, using Cloudflare's documented manual beacon. */
(() => {
  'use strict';
  const ENABLED = true; // Owner approved the public site token; visitor opt-in is still required.
  const SITE_TOKEN = '7fc9918729714fb9b8d5f6d899038049'; // Public Web Analytics site token, never an API token or credential.
  if (!ENABLED || !SITE_TOKEN || location.hostname !== 'stillherecore.github.io' || (window.top && window.top !== window)) return;

  const KEY = 'stillhere.aggregate.v1';
  const TTL = 180 * 24 * 60 * 60 * 1000;
  const readChoice = () => {
    try {
      const state=JSON.parse(localStorage.getItem(KEY));
      return state?.until>Date.now()&&['allow','deny'].includes(state.choice)?state.choice:'';
    } catch (_) { return ''; }
  };
  let choice=readChoice(), loaded=false;
  const start = () => {
    if (loaded || choice!=='allow') return;
    loaded=true;
    const tag=document.createElement('script');
    tag.type='module';
    tag.src='https://static.cloudflareinsights.com/beacon.min.js';
    tag.setAttribute('data-cf-beacon',JSON.stringify({token:SITE_TOKEN}));
    document.head.appendChild(tag);
  };
  const remember = next => {
    choice=next;
    try { localStorage.setItem(KEY,JSON.stringify({choice,until:Date.now()+TTL})); } catch (_) {}
    if (next==='allow') start();
    else if (loaded) location.reload(); // Do not load the provider on the next page.
  };
  window.addEventListener('storage',event=>{
    if (event.key===KEY&&readChoice()!=='allow'&&loaded){choice='deny';location.reload();}
  });

  // Small non-modal notice; refusal is as easy as acceptance.
  const element=(tag,text,className)=>{
    const e=document.createElement(tag);if(text)e.textContent=text;if(className)e.className=className;return e;
  };
  const banner=element('section','','sh-analytics');banner.setAttribute('aria-label','Optional website statistics');banner.hidden=true;
  const message=element('p','May we use optional Cloudflare Web Analytics to understand page visits and performance? It uses no tracking cookies. All films and downloads work without statistics.');
  const policy=element('a','Privacy details');policy.href='/privacy/';message.append(' ',policy);
  const actions=element('div','','sh-analytics-actions');
  const allow=element('button','Allow statistics');allow.type='button';
  const deny=element('button','No thanks');deny.type='button';
  const settings=element('button','Statistics settings','sh-analytics-settings');settings.type='button';
  const decide=next=>{banner.hidden=true;remember(next);};
  allow.addEventListener('click',()=>decide('allow'));
  deny.addEventListener('click',()=>decide('deny'));
  settings.addEventListener('click',()=>{banner.hidden=false;allow.focus();});
  actions.append(allow,deny);banner.append(message,actions);document.body.appendChild(banner);
  (document.querySelector('footer .bottom')||document.querySelector('footer')||document.body).appendChild(settings);
  if(choice==='allow')start();else if(!choice)banner.hidden=false;
})();
