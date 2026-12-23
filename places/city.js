'use strict';
(function(){
  const {g,many,box,oval,path,rand}=globalThis.StillArt.util;
  // Left edge, facade width, waterline, columns, rows, storey height, side wall.
  // Keep the blocks and the column/row order stable. Each district has the
  // same 185 addresses, including districts created before the river scene.
  const buildings=[
    [-3,97,391,3,6,29,10], [108,114,369,4,9,23,14],
    [236,84,352,3,5,22,12], [332,78,342,4,7,18,8],
    [577,65,344,3,5,19,10], [652,99,357,4,6,23,12],
    [763,84,376,3,8,26,13], [860,109,395,5,5,26,10]
  ];
  const slots=[];
  buildings.forEach(([left,width,water,cols,rows,step],block)=>{
    const pitch=(width-8)/cols;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      slots.push({block,x:left+4+(i+.5)*pitch,y:water-(j+1)*step,dx:pitch,dy:step});
    }
  });
  const capacity=slots.length;
  const order=slots.map((_,i)=>i).sort((a,b)=>rand(a*9+16)-rand(b*9+16));
  const orderOf=[];
  order.forEach((slot,i)=>orderOf[slot]=i);
  const ink='#060e18',rim='#8798a0';
  const fill=(d,c=ink,a=1)=>path(d,'none',0,c,a);
  const use=(id,x=0,y=0)=>`<use href="#river-${id}" x="${x}" y="${y}"/>`;
  const defs=`<defs>
    <linearGradient id="river-wall" x2=".12" y2="1"><stop stop-color="#213142"/><stop offset=".48" stop-color="#142132"/><stop offset="1" stop-color="#091420"/></linearGradient>
    <linearGradient id="river-side" x2=".25" y2="1"><stop stop-color="#526376"/><stop offset=".88" stop-color="#142436"/></linearGradient>
    <linearGradient id="river-shade" x2="0" y2="1"><stop stop-color="#030810" stop-opacity=".85"/><stop offset="1" stop-color="#071220" stop-opacity="0"/></linearGradient>
    <linearGradient id="river-gold" x2=".2" y2="1"><stop stop-color="#ffac46"/><stop offset=".67" stop-color="#fff3a7"/><stop offset="1" stop-color="#ffc368"/></linearGradient>
    <radialGradient id="river-gleam"><stop stop-color="#fff2b1"/><stop offset=".3" stop-color="#ffb547" stop-opacity=".48"/><stop offset="1" stop-color="#ee8120" stop-opacity="0"/></radialGradient>
    <g id="river-sash">
      <path d="M-9 10V-11H9V10" fill="#060d17"/>
      <path d="M-7 8V-8H7V8" fill="inherit"/>
      <path d="M0 -9V9M-7 -3H7" stroke="#060d17" stroke-opacity=".78" stroke-width="1.25"/>
      <path d="M-10 10H10" stroke="#7f93a8" stroke-opacity=".41"/>
    </g>
    <g id="river-loft">
      <path d="M-11 8V-8Q0 -14 11 -8V8Z" fill="#060d17"/>
      <path d="M-9 6V-7Q0 -11 9 -7V6Z" fill="inherit"/>
      <path d="M-3 -9V7M3 -9V7M-9 -2H9" stroke="#070f1c" stroke-opacity=".85" stroke-width="1.25"/>
      <path d="M-12 8H12" stroke="#606f81"/>
    </g>
    <g id="river-balcony">
      <use href="#river-sash"/>
      <path d="M-12 3H12V11H-12ZM-8 3V11M-4 3V11M0 3V11M4 3V11M8 3V11" stroke="#040c15" stroke-width="1.15" fill="none"/>
      <path d="M-13 12H13" stroke="#020b14" stroke-width="2.6"/>
      <path d="M-12 2H12" stroke="#7b929c"/>
    </g>
    <g id="river-aerial">
      <path d="M0 0V-51M-13 -32L12 -39M-10 -23L9 -28M-10 -36V-29M9 -41V-35M-8 -25V-20M6 -30V-25M0 -17L12 0" fill="none" stroke="#081320" stroke-width="1.6"/>
    </g>
    <g id="river-tank">
      <path d="M-13 0V-24H13V0M-13 0L13 -23M-13 -23L13 0" stroke="#07111b" stroke-width="3"/>
      <path d="M-19 -22V-49L0 -60L19 -49V-22Z" fill="#0a1520"/>
      <path d="M13 -49L0 -60L19 -49V-22H13Z" fill="#293d4a"/>
      <path d="M-21 -48H21M-20 -41H20M-20 -27H20M-20 -22H20" stroke="#050e18" stroke-width="2"/>
      <path d="M2 -60L22 -49" stroke="#889299"/>
    </g>
  </defs>`;
  function roof(i,w){
    const stack=(x,h)=>box(x,-h,8,h,ink)+box(x-1,-h-2,10,3,ink);
    switch(i){
      case 0:return stack(23,36)+stack(38,28)+fill('M-3 0L14 -23H70L93 0Z')+use('aerial',58,-19);
      case 1:return box(12,-18,47,19,ink)+use('tank',77)+use('aerial',22,-15);
      case 2:return stack(15,48)+stack(27,30)+fill('M0 0L20 -19V-4L42 -19V-4L63 -19V-4L83 -19V0Z');
      case 3:return box(14,-12,w-28,13,'#0e1c2a')+box(29,-21,w-58,10,ink)+use('aerial',32,-20);
      case 4:return fill('M-4 0L31 -26L69 0Z')+stack(14,24);
      case 5:return box(57,-25,30,26,ink)+use('aerial',73,-22)+stack(20,14)+stack(34,12);
      case 6:return stack(7,21)+box(20,-19,43,20,'#0f1b28')+box(11,-9,65,10,ink)+use('aerial',42,-16);
      case 7:return g(use('tank'),39,0,-1,1)+stack(81,27);
    }
  }
  function block([x,w,water,cols,rows,step,depth],i){
    const left=i<4, h=(rows+.82)*step, side=left?w:0, edge=left?depth:-depth;
    const distant=i===3||i===4;
    let wall=box(0,0,w,h,'url(#river-wall)')+
      fill(`M${side} 0l${edge} 6v${h-10}l${-edge} 4Z`,'url(#river-side)')+
      path(`M${side} 3l${edge} 5`,rim,1)+roof(i,w)+
      box(-2,-3,w+4,6,ink)+path(`M-1 -3H${w+1}`,rim,1,'none',.85)+box(0,3,w,13,'url(#river-shade)');
    // Vertical piers, staggered cornices, flues and a few rust marks.
    if(i===1||i===3||i===6){
      wall+=many(cols-1,n=>box(1.7+(w-8)*(n+1)/cols,0,4,h,'#0d1724'));
    }else{
      wall+=many(rows-1,n=>box(-1,(1.32+n)*step,w+2,2,ink));
    }
    const pipe=left?3:w-4;
    wall+=path(`M${pipe} 0v${h*.6}l3 5v${h*.4-5}`,ink,2.4);
    wall+=many(13,n=>path(`M${Math.round(rand(89*i+n)*w)} 4v${Math.round(rand(7*n+2)*h*.8)}`,ink,1+n%4,'none',.15));
    wall+=box(-3,h-9,w+8,9,ink)+box(-3,h-10,w+8,1,'#405267');
    if(distant)wall+=g(box(0,0,w,h,'#7794a1'),0,0,1,1,0,.12);
    const reflection=box(0,h,w,h*.24,'url(#river-shade)')+
      many(9,n=>path(`M${Math.round(rand(89*i+n)*w-17)} ${h+4+3*n}h${Math.round(rand(n)*26+4)}`,ink,1+n%4,'none',.5));
    return g(wall+reflection,x,water-h);
  }
  function room(slot,n,total,base){
    const {block,x,y,dx,dy}=slot, id=base+orderOf[n]+1;
    const sx=Math.min(.94,dx/31),sy=dy/29;
    const style=['balcony','sash','loft','sash','loft','balcony','sash','loft'][block];
    const sash=use(style);
    if(id>total){
      const glass=['#1b2d40','#111e2c','#142536','#233649'][Math.floor(rand(n+134)*4)];
      return `<g transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="${glass}">${sash}</g>`;
    }
    const water=buildings[block][2];
    const glow=oval(0,0,dx*1.25,dy*1.4,'url(#river-gleam)',.83);
    const waves=many(7,k=>path(`M${Math.round(x+rand(id+k)*10-12)} ${Math.round(water+4+k*5+rand(k+id)*6)}h${Math.round(4+rand(id+k*9)*17)}`,'#ffcb71',k%3===0?1.8:1,'none',.48-k*.06));
    const lantern=g(sash,0,0,sx,sy);
    return `<g class="river-glint" pointer-events="none">${waves}</g><g transform="translate(${x} ${y})" class="pl-lit" role="button" aria-label="Window ${id}" data-window="${id}" tabindex="0">
      <g pointer-events="none" fill="url(#river-gold)">${glow}${lantern}</g>
      <rect x="${-dx/2}" y="${-dy/2}" width="${dx}" height="${dy}" fill="transparent"/></g>`;
  }
  function foreground(){
    // Two silhouettes share the end of the pier, directly in the moon's path.
    const dark='#040b12';
    function friend(x,y,s,tilt,colour,flip){
      const body=fill('M-14 3Q-11 -9 -12 -24C-10 -38 10 -36 12 -23L16 3Z',dark)+
        path('M-8 -25Q-18 -16 -22 2M8 -24Q10 -15 20 2',dark,7);
      const head=oval(0,-50,20.4,20.4,'#a8b8b8')+oval(-.1,-49.3,20,20,dark);
      const tails=fill('M-5 -32 C-22 -33 -30 -21 -52 -28 C-36 -14 -18 -27 -4 -26Z',colour)+
        fill('M-8 -31 Q-17 -27 -22 -12 Q-20 -22 -5 -27Z',colour);
      return g(body+head+g(`<g class="river-scarf">${tails}</g>`,0,0,flip,1)+path('M-11 -31Q-4 -28 11 -31',colour,5),x,y,s,s,tilt);
    }
    const railing=path('M0 422L291 442M0 440L291 454M960 414L698 440M960 435L698 454',dark,5)+
      many(5,i=>path(`M${29+65*i} ${419+4.5*i}v49M${706+60*i} ${437-6*i}v50`,dark,7));
    return railing+fill('M0 462L374 473L420 458H566L609 473L960 455V510H0Z',dark)+
      path('M388 469L419 458H567L602 472','#3f5263',1.8)+
      many(4,i=>path(`M${417-i*21} ${463+i*8}H${571+i*21}`,'#14212e',1.5))+
      friend(473,456,1,3,'#da352a',1)+friend(516,456,.87,-8,'#5da6b6',-1)+
      box(418,458,149,5,dark);
  }
  function town(total,district=0){
    const wires=path('M-8 65Q49 119 130 107M-8 89Q68 138 130 107M-5 75Q37 116 55 145M805 111Q867 211 977 134M805 115Q869 195 981 122',ink,1.3);
    const birds=many(5,i=>g(path('M-8 -2Q-4 -3 0 2Q2 -3 8 -4',ink,1.7),526+14*i,[247,239,241,230,222][i],.44+rand(i)*.45));
    return defs+wires+birds+buildings.map(block).join('')+
      slots.map((slot,n)=>room(slot,n,total,district*capacity)).join('')+foreground();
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
    for(const win of svg.querySelectorAll('[data-window]')){
      const selected=Number(win.dataset.window)===id;
      win.classList.toggle('chosen',selected);
      win.setAttribute('aria-pressed',String(selected));
      win.setAttribute('tabindex',selected?'0':'-1');
    }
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
  svg.addEventListener('keydown',e=>{
    if(e.key===' '||e.key==='Enter')pick(e);
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      show(current+(e.key==='ArrowRight'?1:-1));
      svg.querySelector('.chosen')?.focus({preventScroll:true});
    }
  });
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
    if(!total){tally.hidden=true;thanks.textContent='The first window is waiting.';return}
    draw(Math.floor((total-1)/capacity));show(total);
  }).catch(()=>{tally.textContent='Lights unavailable';thanks.textContent='Please reload to see the latest lights.'});
})();
