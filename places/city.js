'use strict';
(function(){
  const {g,many,box,oval,path,star,rand,scarf,line}=globalThis.StillArt.util;
  // The slot order must stay stable after launch. A new district reuses the skyline.
  const buildings=[
    [-14,3,6],[91,4,9],[228,3,5],[333,4,7],[470,3,5],[575,4,6],[712,3,8],[817,5,5]
  ];
  const slots=[];
  buildings.forEach(([left,columns,rows])=>{
    for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
      slots.push([left+(left<0?28+29*i:left===817?15+27*i:21+32*i),365-27*j]);
    }
  });
  const capacity=slots.length;
  const order=slots.map((_,i)=>i).sort((a,b)=>rand(a*9+16)-rand(b*9+16));
  const orderOf=slots.map((_,i)=>order.indexOf(i));
  function town(total,district=0){
    const base=capacity*district;
    let art=`<defs>
      <linearGradient id="twilight" x2="0" y2="1"><stop stop-color="#081125"/><stop offset=".38" stop-color="#243f64"/><stop offset=".61" stop-color="#766887"/><stop offset=".75" stop-color="#dc9275"/><stop offset="1" stop-color="#223655"/></linearGradient>
      <radialGradient id="haze"><stop stop-color="#d5faff" stop-opacity=".85"/><stop offset=".32" stop-color="#93d4ff" stop-opacity=".28"/><stop offset="1" stop-color="#a2c2ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="lamp"><stop stop-color="#fffab4"/><stop offset=".26" stop-color="#ffd66f" stop-opacity=".72"/><stop offset="1" stop-color="#fca23f" stop-opacity="0"/></radialGradient>
      <linearGradient id="facade" x2=".28" y2="1"><stop stop-color="#1b304a"/><stop offset="1" stop-color="#0d1a2c"/></linearGradient>
      <linearGradient id="river" x2="0" y2="1"><stop stop-color="#2a3c56"/><stop offset=".6" stop-color="#172a45"/><stop offset="1" stop-color="#0e1728"/></linearGradient>
    </defs>`+box(0,0,960,510,'url(#twilight)');
    art+=many(167,i=>oval(rand(i*71)*960,rand(i+182)*242,.45+rand(i),.45+rand(i),'#ffe9cb',rand(i)+.08));
    art+=`<g class="pl-stars">${many(13,i=>star(58+rand(i*4)*836,18+rand(i+64)*127,1.3+rand(i+91)*4))}</g>`;
    art+=oval(647,105,182,182,'url(#haze)')+oval(647,105,37,37,'#fff6d8');
    art+=many(11,i=>oval(634+rand(i*11)*33,88+rand(i+26)*36,1+rand(23*i)*7,2+rand(i*3)*6,'#ebd4ab',.36));
    art+=many(12,i=>path(`M${rand(i)*1000-140} ${118+rand(i+1)*169}q71 -7 95 -4t115 8q-109 2 -210 -4Z`,'none',0,'#e1dded',.09));
    for(let tier=0;tier<2;tier++){
      art+=many(30,i=>{
        const top=117+tier*81+rand(i+21*tier)*138+Math.max(0,110-Math.abs(i*35-647)*.64);
        const c=tier?'#1f3353':'#344365';
        return g(box(0,0,38,331,c)+box(6,-6,26,8,c)+path('M15 0v-22',c,2),i*35-17,top,1,1,0,tier?.74:.52);
      });
    }
    for(const [i,[x,cols,rows]] of buildings.entries()){
      const y=365-(rows-1)*27-22,w=cols*32+4;
      art+=box(x,y,w,395-y,'url(#facade)')+box(x+w-9,y,9,395-y,'#09162a')+
        box(x-1,y-6,w+2,7,'#0e1c32')+box(x-1,y-6,w+2,1.5,'#7990a0');
      if(i%3===0)art+=g(path('M8 3V-17H31V3M10 0L28 -17M10 -17L29 0','#101a30',3)+box(0,-46,40,30,'#101a30',3)+path('M-3 -45L20 -58L43 -45Z','none',0,'#0d192e'),x+24,y-6);
      if(i%3===1)art+=g(box(-19,-18,42,18,'#0e1c32')+path('M0 0V-63M-15 -43L17 -51M-9 -33L12 -39M0 -43l14 23','#09172a',2),x+w*.61,y-6);
      art+=box(x+8,y-14,13,9,'#12203a');
    }
    art+=box(0,388,960,122,'url(#river)')+box(0,388,960,5,'#091323');
    art+=many(139,i=>oval(960*rand(i),397+rand(i+211)*117,2+rand(i+80)*23,.4+rand(i*3),'#82adc4',.09+rand(i)*.27));
    for(const [slot,[x,y]] of slots.entries()){
      const id=base+orderOf[slot]+1,lit=id<=total;
      const frame=box(-10,-10,20,20,'#354965',1)+box(-10,-11,20,20,'#07101f',1)+
        box(-8,-9,16,16,lit?'#ffe386':'#0b172a')+box(-.85,-10,1.7,18,lit?'#b87837':'#1c2b43');
      if(!lit)art+=g(frame,x,y);
      else {
        const flare=oval(0,0,38,37,'url(#lamp)',.74);
        const streak=many(6,i=>oval(x+rand(id+i)*11,397+i*9+rand(i+id)*4,4+rand(id+i*9)*13,1.1,'#ffcb71',.35-i*.042));
        art+=`<g transform="translate(${x} ${y})" class="pl-lit" role="button" aria-label="Window ${id}" data-window="${id}" tabindex="0"><g pointer-events="none">${flare}${frame}</g><rect x="-15" y="-13" width="30" height="26" fill="transparent"/></g>`+streak;
      }
    }
    // The pair by the river is part of the foreground, separate from the numbered windows.
    art+=path('M0 488Q125 449 288 475T630 498Q769 467 960 474V510H0Z','none',0,'#060d1b');
    art+=path('M0 69Q182 166 410 -10M0 70Q200 149 480 -10M761 -12Q842 54 960 64','#050d1c',2.4);
    art+=many(6,i=>path('M0 0q5 -2 8 4q2 -7 9 -7','#0c182b',2.4).replace('M0 0',`M${423+i*22} ${i<3?127-i*9:99+(i-3)*6}`));
    function figure(x,y,s,c,flip){
      return g(line('M-10 -58L-12 -4h-9M9 -54L15 -4h5',14,'#5d6e83')+
        line('M0 -53V-107',30,'#5d6e83')+line('M-7 -94L-30 -57M7 -96L38 -57',11,'#5d6e83')+
        scarf(0,-106,4,c)+oval(0,-143,43,43,'#a5acc1')+oval(0,-142,42,42,'#050c17'),x,y,s*flip,s);
    }
    return art+figure(181,473,.43,'#e05351',1)+figure(212,473,.38,'#76cbe3',-1);
  }
  if(typeof document==='undefined'){module.exports={town,capacity};return}
  const $=s=>document.querySelector(s),svg=$('.pl-town svg'),tally=$('.pl-tally'),thanks=$('[data-thanks]');
  let total=0,notes={},current=0,district=0;
  function show(id){
    if(!Number.isSafeInteger(id)||id<1||id>total)return;
    const target=Math.floor((id-1)/capacity);
    if(target!==district)draw(target);
    current=id;
    const note=notes[id],name=typeof note?.name==='string'?note.name.slice(0,60):'';
    const msg=typeof note?.message==='string'?note.message.slice(0,200):'';
    thanks.textContent=`Window ${id} · Thank you${name?', '+name:''} for keeping the lights on.`+(msg?` “${msg}”`:'');
    for(const win of svg.querySelectorAll('[data-window]'))win.classList.toggle('chosen',Number(win.dataset.window)===id);
    $('[data-back]').disabled=id===1;$('[data-later]').disabled=id===total;
  }
  function draw(d){
    district=d;
    svg.innerHTML=town(total,d);
    $('.pl-district').hidden=total<=capacity;
    $('.pl-district span').textContent=`District ${d+1} of ${Math.ceil(total/capacity)}`;
    $('[data-prev]').disabled=d===0;
    $('[data-next]').disabled=(d+1)*capacity>=total;
    $('[data-windows]').hidden=total<2;
  }
  function pick(e){
    const win=e.target.closest('[data-window]');
    if(!win)return;
    e.preventDefault();show(Number(win.dataset.window));
  }
  svg.addEventListener('click',pick);
  svg.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')pick(e)});
  $('[data-prev]').onclick=()=>show(district*capacity);
  $('[data-next]').onclick=()=>show((district+1)*capacity+1);
  $('[data-back]').onclick=()=>show(current-1);
  $('[data-later]').onclick=()=>show(current+1);
  draw(0);
  fetch('city/lights.json',{cache:'no-store'}).then(r=>{
    if(!r.ok)throw Error('Missing city data');
    return r.json();
  }).then(data=>{
    if(!Number.isSafeInteger(data.count)||data.count<0)throw Error('Invalid count');
    total=data.count;notes=data.notes||{};
    tally.textContent=total===0?'0 windows lit':`${total} ${total===1?'window':'windows'} lit`;
    if(!total){thanks.textContent='The first window is waiting.';return}
    draw(Math.floor((total-1)/capacity));show(total);
  }).catch(()=>{tally.textContent='Lights unavailable';thanks.textContent='Please reload to see the latest lights.'});
})();
