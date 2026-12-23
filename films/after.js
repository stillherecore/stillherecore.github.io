'use strict';
// The same ending follows a film in the gallery and on its shareable page.
function StillAfter(video, container, root) {
  const end=container.querySelector('.film-end');
  const content=end.querySelector('.continuation');
  const heart=container.querySelector('.reaction');
  const dialog=container.tagName==='DIALOG';
  const actions={
    'price-of-your-dream':['places/art/bench.jpg','There’s room for one more.','Sit with me',dialog?'#bench':root+'bench/'],
    'survive-alone':['places/art/shelter.jpg','You don’t have to go through this alone.','Send this card',root+'for-you/shelter/'],
    'keep-going':['places/art/one-more-stop.jpg','Someone needs a seat.','Play One More Stop',root+'stories/one-more-stop/'],
    'always-so-calm':['films/always-so-calm.webp','RAGE · Part II','Find it on YouTube Shorts','https://www.youtube.com/@stillherecore/shorts']
  };
  let id, timer;
  const liked=new Set();
  function select(slug){
    id=slug;
    try{if(sessionStorage.getItem('still-here.like.'+id))liked.add(id)}catch{}
    heart.setAttribute('aria-pressed',String(liked.has(id)));
  }
  heart.onclick=()=>{
    if(liked.has(id))liked.delete(id);else liked.add(id);
    heart.setAttribute('aria-pressed',String(liked.has(id)));
    try{
      const key='still-here.like.'+id;
      if(liked.has(id))sessionStorage.setItem(key,'1');else sessionStorage.removeItem(key);
    }catch{}
  };
  function reset(){
    clearTimeout(timer);
    end.hidden=true;
    video.controls=true;
    content.replaceChildren();
  }
  function show(){
    if(!video.ended || (dialog&&!container.open))return;
    if(id==='making-a-living'){
      // Reuse the playable scene. Unmounting it also stops its clock and inputs.
      const story=document.createElement('iframe');
      story.title='Your turn. Hold the slab to help.';
      story.src=root+'stories/the-weight/?in-film';
      content.replaceChildren(story);
    }else{
      const [art,line,action,url]=actions[id];
      const link=document.createElement('a'),img=document.createElement('img');
      const message=document.createElement('strong'),label=document.createElement('span');
      link.href=url;
      if(url.startsWith('https://')){link.target='_blank';link.rel='noopener noreferrer'}
      img.src=root+art;img.alt='';
      message.textContent=line;label.textContent=action;
      link.append(img,message,label);
      content.replaceChildren(link);
    }
    end.hidden=false;
    if(document.activeElement===video)content.firstElementChild.focus({preventScroll:true});
  }
  for(const event of ['play','seeking','emptied'])video.addEventListener(event,reset);
  video.addEventListener('ended',()=>{
    clearTimeout(timer);
    if(!actions[id]&&id!=='making-a-living')return;
    video.controls=false;
    timer=setTimeout(show,2000);
  });
  end.querySelector('.replay').onclick=()=>{
    reset();
    video.currentTime=0;
    video.focus({preventScroll:true});
    video.play().catch(()=>{});
  };
  return {select,reset};
}
