'use strict';
(function(){
  // Parametric stick figures. All points are local to the hip unless noted.
  const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const ease=(t,a,b)=>smooth((t-a)/(b-a)), lerp=(a,b,k)=>a+(b-a)*k;
  const {sin,cos,PI}=Math,rand=i=>Math.abs(sin(i*147.77+13.2)*6321)%1;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const ink='#050c16',rim='#ffd89a',blue='#6ddff2',red='#ff474c',gold='#ffd47c';
  const g=(str,x=0,y=0,s=1,sy=s,r=0,a=1)=>a<=0?'':`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s} ${sy})" opacity="${a}">${str}</g>`;
  const oval=(x,y,w,h,c,a=1)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" opacity="${a}"/>`;
  const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const path=(d,c,w=0,fill='none',a=1)=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
  const line=(d,w=13,edge=rim)=>path(d,edge,w+2.6)+path(d,ink,w);
  const glow=(x,y,r,a=.55)=>oval(x,y,r,r,'url(#shine)',a);
  const star=(x,y,w,a=1)=>g(path('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10Z','none',0,'#fffada'),x,y,w/10,w/10,0,a);
  const defs=`<defs>
    <radialGradient id="shine"><stop stop-color="#fff5a8"/><stop offset=".35" stop-color="#ffc147" stop-opacity=".55"/><stop offset="1" stop-color="#ffac39" stop-opacity="0"/></radialGradient>
    <radialGradient id="face" cx=".35" cy=".28" r=".75"><stop stop-color="#162033"/><stop offset=".76" stop-color="#030810"/><stop offset="1" stop-color="#080f1c"/></radialGradient>
    <linearGradient id="golden" x2=".22" y2="1"><stop stop-color="#fff4b1"/><stop offset=".47" stop-color="#ffc442"/><stop offset="1" stop-color="#f18314"/></linearGradient>
    <linearGradient id="rock" x2=".22" y2="1"><stop stop-color="#637583"/><stop offset=".32" stop-color="#384450"/><stop offset="1" stop-color="#14202d"/></linearGradient>
    <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#7e4c2b"/><stop offset=".24" stop-color="#493125"/><stop offset="1" stop-color="#201e24"/></linearGradient>
    </defs>`;
  const blink=t=>1-.97*Math.pow(Math.max(0,cos(t*1.77)),125);
  function head(x,y,t,turn=0,angle=0,closed=0,r=50,edge=rim,lookUp=0){
    const open=blink(t)*(1-closed);
    const eyes=[-1,1].map(side=>{
      const dx=16*side+20*turn, dy=3+Math.abs(turn)*2-19*lookUp;
      return open<.1?path(`M${dx-7} ${dy}q7 6 14 0`,'#fffae9',3.3):oval(dx,dy,6.6-side*turn*1.25,Math.max(1.6,13*open),'#fffcf0');
    }).join('');
    return g(oval(0,0,51.7,51.7,edge)+oval(.9,1,50.4,50.4,'url(#face)')+path('M-42 -15 Q-34 -40 -8 -44','#fff7cc',2.2,'none',.65)+eyes,x,y,r/50,r/50,angle);
  }
  function scarf(x,y,t,c){
    if(!c)return '';
    const w=sin(t*3)*6;
    return g(path(`M-5 0Q-30 20 -53 ${8+w}T-82 ${16-w}L-76 ${3-w} Q-67 -6 -45 ${w}T-9 -6Z`,'#141521',2,c)+path('M-15 -1 Q-4 5 15 0',c,13)+path('M-16 -5 Q-11 -1 12 -3','#fff0d6',2,'none',.48),x,y);
  }
  function cup(x,y,t){
    return g(path('M-12 -20H12L9 4H-9Z','#ffde96',1.5,'#bc5825')+box(-14,-24,28,5,'#fff4d7',2)+path('M-11 -11H11','#ffc966',6)+many(2,i=>path(`M${-6+i*10} -29q${sin(t*3+i)*8} -10 1 -17t-1 -13`,'#f3ffff',2.6,'none',.55+.28*cos(t*2+i))),x,y);
  }
  function umbrella(open,t){
    if(open<.002)return '';
    const w=smooth(open),j=sin(t*1.8)*1.25;
    const top=path('M-190 0 Q-155 -116 0 -118 Q155 -116 190 0 Q145 -33 97 0 Q51 -31 0 0 Q-51 -31 -97 0 Q-145 -33 -190 0Z','#ffe79f',3,'url(#golden)')+
      path('M-97 0Q-77 -103 0 -118Q77 -103 97 0M0 -118V-1M0 -118v-9','#b56618',2)+oval(0,-129,4,6,rim);
    return g(glow(0,-92,230,.38*w)+path('M0 -190V8q0 21 -20 11','#ffcf7e',6)+g(top,0,-169,w,.55+.45*w),0,0,1,1,j,w);
  }
  // Standing and seated figures share the same scale. The walk locks the planted foot
  // in world space for half a stride, then bends the knee in the swing phase.
  function walk(x,ground,dist,t,c,scale=1,stop=0){
    const stride=106, phase=dist/stride;
    const leg=offset=>{
      const u=(phase+offset)%1;
      const dx=(u<.5?26.5-stride*u:-26.5+stride*(u-.5))*(1-stop);
      const dy=94-(u<.5?0:21*sin((u-.5)*PI*2))*(1-stop);
      const bend=Math.sqrt(Math.max(0,50*50-(dx*dx+dy*dy)/4));
      return line(`M0 0L${dx/2+bend} ${dy/2-dx*bend/dy}L${dx} ${dy}l11 1`,15);
    };
    const swing=sin(phase*PI*2)*28*(1-stop);
    return g(leg(0)+leg(.5)+line(`M2 -58l${-swing} 53`,12)+line('M0 0L6 -65',24)+scarf(6,-60,t,c)+line(`M5 -57l${swing*.45} 31l${swing*.55+8} 22`,12)+head(12,-110,t,.92,9),x,ground-100*scale,scale,scale);
  }
  function seated(x,y,t,flip,c,opts={}){
    const {turn=.74,lean=0,angle=6,sleep=0,hand=[24,-14],far=[42,-14],arm=true,hideLegs=false,scale=1,prop='',look=0}=opts;
    const sy=-62+sin(t*2)*1.65+Math.abs(lean)*.24;
    const shoulder=lean*.65;
    const armTo=(x0,h,bend)=>line(`M${x0} ${sy+7} Q${(x0+h[0])*.5+bend} ${(sy+h[1])/2+18} ${h[0]} ${h[1]}`,13);
    const legs=line('M2 -3Q37 -9 40 1L52 64l13 2',15)+line('M-2 -3L-11 5L-16 65l14 2',16);
    return g((hideLegs?'':legs)+armTo(shoulder+9,far,12)+line(`M0 -6L${shoulder} ${sy}`,26)+
      scarf(shoulder,sy,t,c)+head(lean,sy-49+sleep*4,t,turn,angle+look,sleep)+prop+
      (arm?armTo(shoulder-8,hand,-15):''),x,y,flip*scale,scale);
  }
  function dust(t,w,h,n=24){
    return many(n,i=>{
      const a=(rand(i+9)+t*(.03+.04*rand(i+4)))%1;
      const x=rand(i+42)*w+13*sin(i+t), y=h*(.92-a*.64), r=rand(i+55)*2+1;
      return g(glow(0,0,5*r)+oval(0,0,r,r,'#ffe49a'),x,y,1,1,0,sin(a*PI)*.88);
    });
  }
  function rain(t,w,h,shelter=0){
    return many(4,j=>path(many(20,n=>{
      const i=n+20*j;
      const y=(rand(i+50)*h+t*(380+j*62))%(h+36)-28;
      const x=rand(i+33)*w+(h*.5-y)*.103;
      return shelter>0 && y>h*.35&&Math.abs(x-w*.5)<shelter?'':`M${x|0} ${y|0}l-2 ${10+j*3}`;
    }),'#d0edff',1.25+j*.2,'none',.13+j*.055));
  }
  function sky(t,w,h){
    const u=(t%5.6)/1.6;
    return many(14,i=>star(w*rand(i+56),h*rand(i+36)*.38,1.5+rand(i+7)*4,.65+.34*sin(i+2*t)))+
      (u<1?g(path('M0 0l82 -40','#ffe7ad',2)+star(0,0,8),w*(.94-u*.74),h*(.06+.29*u),1,1,0,sin(PI*u)):'');
  }
  function benchWood(){
    return oval(450,504,264,24,'#030915',.54)+many(2,i=>g(line('M0 0l6 153h15M5 87l-22 66h-10',10,'#b6946a'),268+364*i,346,i?-1:1,1))+
      many(3,i=>g(box(229,0,442,22,'url(#wood)',4)+path('M232 2h435','#efa959',2,'none',.76)+oval(270,11,3,3,'#c68f5d')+oval(630,11,3,3,'#c68f5d'),0,332+i*26))+
      path('M228 400H672L688 421H212Z','#b9773d',2,'#432d26')+box(210,419,480,14,'url(#wood)',3)+path('M215 420h470','#ffcc77',2.5);
  }
  function bench(t,{chapter=1,elapsed=-1,hour=20,touch=0}={}){
    const e=elapsed, p=ease(e,1.85,2.52), q=ease(e,2.5,4.35);
    const entering=e>=0&&e<2.53;
    const a=chapter===3||chapter===6||chapter===10, night=hour<6||hour>=20;
    const wet=a||chapter===1, open=a?ease(e,2.3,3.8):0;
    const coffee=chapter===2, stars=chapter===5||chapter===9;
    const seat=404-42*ease(e,0,.8), rest=chapter===7?ease(e,3.3,5.3):0;
    let out=box(0,0,900,600,night?'#081639':hour<12?'#ffb25a':'#ffe6c0').replace('/>',` opacity="${night?.24:.07}"/>`);
    if(stars||night)out+=sky(t,900,600);
    out+=benchWood();
    if(chapter===10)out+=box(302,510,296,43,'#23180f',7)+box(304,512,292,39,'#fdd487',6)+'<text x="450" y="540" text-anchor="middle" fill="#28190c" font-size="23" font-family="sans-serif" font-weight="bold">I saved you a seat.</text>';
    let hand=[33,-13],far=[50,-13],prop='',other=[31,-14],otherProp='';
    let look=stars?-37*q:touch*-15;
    if(coffee){
      hand=[22,-21];prop=cup(23,-22,t);
      const pass=ease(e,2.45,3.35), receive=ease(e,3.3,4.4);
      far=[55+32*pass-36*receive,-33-13*pass+22*receive];
      other=[24+64*pass-54*receive,-13-33*pass+21*receive];
      if(receive===0)prop+=cup(...far,t+.5);else otherProp=cup(...other,t+.5);
    }
    if(a){hand=[33+55*open,-13-29*open];}
    if(stars){far=[50+31*q,-13-99*q];}
    if(chapter===4){
      prop=g(box(-42,-30,84,59,'#ffedc8',3)+path('M-31 -5Q0 -37 31 -5H-31M0 -6v24M-16 7v14M16 7v14','#784229',2)+oval(-16,4,7,7,ink)+oval(16,4,7,7,ink),45,-25,q,q,-8);
      hand=[21,-10];
    }
    if(chapter===8)far=[50+31*q,-12-63*q];
    if(a)out+=g(umbrella(open,t),450,373,1.12,1);
    const sleepy=chapter===7||chapter===4;
    out+=seated(seat,414,t,1,red,{angle:e<0?14+sin(t)*3:9-14*ease(e,0,1),lean:8+17*rest,hand,far,prop,look,turn:e<0?.84-.5*ease(sin(t),.1,1):.75-.65*touch,sleep:e<0&&sleepy?.95:0});
    if(entering){
      const x=lerp(994,541,clamp(e/2.06)),stop=ease(e,1.7,2.1);
      const up=1-p;
      const knees=lerp(68,96,up);
      const walkPhase=(994-x)/106;
      const step=i=>{
        const u=(walkPhase+i*.5)%1, stride=(u<.5?26.5-106*u:-26.5+106*(u-.5))*(1-stop);
        const dx=stride+lerp(i?43:-9,i?9:-9,up),dy=knees-(u<.5?0:sin((u-.5)*2*PI)*25)*(1-stop);
        return line(`M0 -3L${lerp(i?43:-9,dx*.5+12+(96-dy)*.8,up)} ${lerp(0,dy*.48,up)}L${dx} ${dy}l12 1`,15);
      };
      out+=g(step(0)+step(1)+seated(0,0,t+1,1,blue,{hand:[22*sin(walkPhase*PI*2)*up+14,-10],angle:12,lean:10,hideLegs:true}),x,414-28*up,-1,1);
    }else if(e>=0){
      out+=seated(541,414,t+1,-1,blue,{angle:chapter===3?24-26*q:6+10*rest,hand:other,lean:10+43*rest,prop:otherProp,look, sleep:rest});
    }
    if(chapter===8&&e>2.65){
      const flight=ease(e,3.55,5.8);
      out+=g(path('M-28 -18L45 0L-25 16L-10 0Z','#ffedb2',1,'#ffda82')+path('M-10 0H44L-15 18Z','#ac6627',1,'#c98936'),426+548*flight,371-q*56-236*flight-48*sin(PI*flight),q,q,-23+19*flight);
    }
    if(chapter===9&&e>2.35)out+=glow(450,385,110,q)+star(450,385,17*q);
    if(wet)out+=rain(t,900,600,open*170);else out+=dust(t,900,555);
    if(touch>0)out+=g(path('M0 10C-36 -14 -7 -23 0 -12C8 -23 35 -14 0 10Z','none',0,'#ff7479'),seat+52,242-28*(1-touch),1,1,0,touch);
    return out;
  }
  globalThis.StillArt={defs,bench,util:{clamp,smooth,ease,lerp,rand,many,g,oval,box,path,line,glow,star,head,scarf,umbrella,walk,seated,dust,rain,sky,ink,rim,red,blue,gold}};
})();
