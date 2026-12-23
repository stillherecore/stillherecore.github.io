'use strict';
(function(){
  const A=globalThis.StillArt;
  const {clamp,smooth,ease,lerp,rand,many,g,oval,box,path,line,glow,star,head,scarf,umbrella,walk,seated,dust,rain,sky,ink,rim,red,blue,gold}=A.util;
  const {sin,cos,PI}=Math;
  const shake=(t,intensity)=>intensity*(sin(41*t)+.47*sin(103*t));
  function seatPair(t,r=1.35){
    const sway=sin(t*1.6)*2,rest=.95;
    return g(seated(-72,0,t,1,red,{turn:.42,angle:17+sway,lean:10})+
      seated(72,0,t+.65,-1,blue,{turn:.25,angle:27-sway,lean:38,sleep:rest})+
      line('M-65 -53Q-33 -10 -3 -20',13),300,418,r);
  }
  function card(t,{kind='shelter'}={}){
    const breathe=sin(2*t),pop=sin(t*1.8);
    if(kind==='shelter')return g(A.bench(t,{chapter:3,elapsed:6,hour:21}),-150,0);
    if(kind==='rest')return rain(t,600,310)+seatPair(t)+dust(t,600,480,8);
    if(kind==='light'){
      const y=347+breathe*6;
      return glow(300,y,171+pop*26,.76)+oval(300,501,203,21,ink,.5)+
        [1,-1].map((s,i)=>g(
          line('M0 -3L14 -50L-4 -91L6 -145',19)+line('M-5 -90L-24 -55L-21 -5L-9 -4',15)+
          line('M9 -142L36 -110L65 -122',14)+scarf(7,-143,t+i,i?blue:red)+
          head(8,-195+sin(t+i)*2,t+i,.83,15)+line('M2 -140L30 -99L76 -119',13),300-107*s,500,1.26*s,1.26)).join('')+
        glow(300,y-24,85,.9)+star(300,y-31,27+pop*4)+dust(t,600,510,32);
    }
    if(kind==='stars'){
      return sky(t,600,530)+oval(306,474,214,21,ink,.6)+
        seated(216,434,t,1,red,{scale:1.28,turn:.89,lean:-5,angle:-46+breathe*2,far:[85,-118+breathe*6]})+
        seated(387,441,t+.7,-1,blue,{scale:1.18,turn:.16,lean:11,angle:-29+pop*4})+
        glow(415,124,80,.52)+star(415,124,13+breathe*3)+dust(t,600,565,14);
    }
    const reach=pop*4;
    return glow(320,312,200,.55)+oval(300,498,204,21,ink,.48)+
      [1,-1].map((s,i)=>g(
        line('M0 -4L13 -5M0 -5L-6 -86L-9 -154',19)+line('M-6 -86L-36 -16L-25 -9',16)+
        line(`M-11 -144Q-36 -115 -42 ${-85+sin(t)*5}`,13)+scarf(-7,-146,t+i,i?blue:red)+
        head(-7,-198+sin(t*1.9+i)*2,t+i,.9,-8+sin(t)*3)+line(`M-6 -141Q11 -84 76 ${-104+reach}`,14),300-s*95,492,s*1.25,1.25)).join('')+
      glow(300,362+reach,54,.85)+dust(t,600,582,44);
  }
  // Passenger sits as the bag is moved. Neither ending forces a second choice.
  function train(t,{time=0,choice='',after=0}={}){
    const k=ease(time,.05,1.1),come=ease(time,.78,3.8),doze=ease(time,4,7.3);
    const stay=choice==='stay'?ease(after,1.2,4):0,leave=choice==='leave'?ease(after,.1,3):0;
    const wake=choice==='leave'?ease(after,.1,.8)*(1-ease(after,1,3)):ease(after,.1,1.4);
    const lean=doze*(1-ease(after,0,1.2)),sway=sin(t*1.7);
    let s=rain(t,600,320)+g(many(3,i=>box(0,0,30,219,'#8edcf3').replace('x="0"',`x="${720-((t*160+i*33)%900)}"`)),0,91,1,1,0,.065);
    const x=230-26*k;
    const lx=lerp(300,x-65,k),ly=lerp(421,457,k)-74*sin(k*PI);
    if(choice==='leave'&&leave>.3){
      s+=g(walk(0,538,(leave-.3)*571,t,null,1.25),x-(leave-.3)*550,0,-1,1);
    }else{
      s+=seated(x,423-34*ease(leave,0,.3),t,1,leave>.12?null:red,{scale:1.24,turn:.84-.72*stay,angle:6+27*stay+sway*1.7,lean:9+30*stay,sleep:stay,hand:[50*(1-k)+8,-10-52*sin(k*PI)]});
    }
    const bag=path('M-16 -32v-14q15 -12 32 0v14','#e6af70',5)+box(-39,-38,78,59,'#111923',8)+box(-35,-35,70,30,'#986344',7)+box(-8,-14,16,14,gold,2);
    s+=g(bag,lx-525*leave,ly+53*leave,1,1,4*sin(PI*k));
    if(come<.97) {
      s+=g(walk(0,537,320*come,t+.7,blue,1.22,ease(come,.72,1)),725-350*come,0,-1,1);
    }else{
      const sit=ease(come,.97,1);
      s+=seated(375,415+8*sit,t+.7,-1,blue,{scale:1.22,turn:.85-.6*lean,angle:10+lean*19+3*sway,lean:10+26*lean,sleep:doze*(1-wake)});
    }
    if(choice==='leave'&&leave>.08)s+=g(scarf(0,0,t,red),lerp(x,373,ease(leave,.08,.32)),345,1.4,1.4,6);
    if(choice==='stay')s+=g(line('M356 368Q320 411 287 398',15),0,0,1,1,0,stay);
    if(time>=7.6&&after<1)s+=g(glow(300,57,62,.42)+box(230,27,140,38,'#09141a',5)+'<text x="300" y="52" font-family="monospace" font-size="18" fill="#ffcc72" text-anchor="middle">YOUR STOP</text>',0,0,1,1,0,1-after);
    return s;
  }
  function stone(x,y,w,h,variant,impact){
    const a=variant%2?-.11:.14;
    return g(path(`M5 8L${w*.27} 2L${w*.32} 6L${w*.36} 0H${w-12}L${w} 11V${h-8}L${w-6} ${h}H6L0 ${h-11}Z`,'#0e1b25',3,'url(#rock)')+
      path(`M9 10L${w*.27} 4L${w*.32} 8L${w*.36} 3H${w-12}`,'#adbdc2',2,'none',.68)+
      path(`M${w*.36} 0l-14 17 20 9-5 ${h-26}M${w*.36-11} 17l-15 4 -12 11M${w*.82} ${h}l-20 -19 3 -12`,'#0e1c28',3)+
      path(`M7 ${h}H${w-7}`,impact>.1?'#ffc278':'#8c7864',3)+
      many(9,i=>oval(15+rand(i+variant)*(.91*w),rand(i+23)*.75*h+5,rand(i+13)*7+1,1.65,'#091a25',.52)),x,y,1,1,a);
  }
  function brace(x,ground,top,t,c,mirror=1,raise=1,look=0,direction=0){
    const reach=Math.min(244,ground-top),strain=clamp((246-reach)/87),hip=-103+57*strain;
    const neck=-reach+120, jitter=sin(t*3)*1.5;
    const dx=14+strain*14;
    return g(oval(-5,0,92,9,ink,.54)+
      line(`M0 ${hip}L${-15-45*strain} ${hip*.47}L-49 -7h14`,18)+
      line(`M0 ${hip}L${29+38*strain} ${hip*.71}L48 -6h17`,18)+
      line(`M0 ${hip}L${dx} ${neck}`,26)+
      line(`M${dx} ${neck} L${dx+62} ${neck-36} L${dx+51} ${-reach*raise+6}h18`,15)+
      scarf(dx,neck,t,c)+head(dx+7,neck-48+jitter-5*look,t,lerp(.74,direction,look),
        lerp(31*strain-17,-14*direction,look)+sin(t*2)*2,0,44,rim,look)+
      line(`M${dx-4} ${neck+3}L${dx-63} ${neck-32}L${dx-53} ${-reach*raise+7}h-18`,15),x,ground,mirror,1);
  }
  function weight(t,opt={}){
    const {time=0,pressure=0,look=0,contact}=opt;
    const p=time, zoom=ease(p,11,16.3), lift=ease(p,0,2.4),friends=ease(p,6.1,10.8);
    const land=[0,2.85,4.7,6.38];
    const hit=land.slice(1).reduce((a,d)=>a+(p>=d?Math.exp(-(p-d)*8):0),0);
    const load=land.slice(1).reduce((a,d)=>a+ease(p,d,d+.17),0);
    const y=429+46*pressure-34*lift+load*21-65*friends+hit*21+shake(t,(1-friends)*2);
    // Expose the moving stack in scene coordinates for a stable pointer target.
    opt.base=y;
    opt.height=72*(1+Math.floor(load));
    const floor=639;
    let world=glow(320,y,329,.25+friends*.38);
    // Each group supports a separate beam revealed as the camera moves back.
    function pair(i){
      const offset=sin(t*1.7+i)*2;
      return g(brace(-72,0,-218+offset,t+i,blue)+brace(72,0,-218+offset,t+i,red,-1)+stone(-194,-295+offset,388,77,i,0),0,0,1,1,0,.87);
    }
    function group(x,bottom,scale,i){
      return g(`<use href="#pair-${i%3}"/>`,x,bottom,scale);
    }
    if(zoom>0){
      world+='<defs>'+many(3,i=>`<g id="pair-${i}">${pair(i)}</g>`)+'</defs>';
      world+=many(2,row=>many(9,i=>group(-480+i*198,110+row*185,.46+row*.07,i+row)));
      world+=many(6,i=>group((i<3?-1:1)*(380+(i%3)*340)+320,650,.73,i));
      world+=many(5,i=>group(-630+473*i,1065,1.08,i));
    }
    const direction=Math.max(-1,Math.min(1,((contact?.x??320)-345)/195));
    world+=brace(320,floor,y,t,red,1,1,look,direction);
    for(const [when,side,color] of [[6.05,-1,blue],[7.95,1,'#ffb03d']]){
      if(p<when)continue;
      const run=ease(p,when,when+1.92),r=ease(run,.86,1);
      const x=320+side*(530-370*run);
      if(run<.86)world+=g(walk(0,floor,370*run,t,color,.81,ease(run,.7,.86)),x,0,-side,1);
      else world+=brace(x,floor,y,t+.6,color,-side,.6+.4*r);
    }
    for(let i=0;i<4;i++){
      const drop=i===0?1:clamp(1+(p-land[i])/.63);
      if(drop<=0)continue;
      const w=567-i*27;
      world+=stone(320-w/2,y-(i+1)*72-(1-drop*drop)*522,w,72,i,hit);
    }
    if(hit>.01)world+=many(21,i=>oval(64+rand(i*2)*510,y+rand(i+24)*80*(1-hit),1+rand(i+3)*5,3,gold,hit));
    if(contact&&look>0){
      const x=contact.x, cy=contact.y??y-34;
      world+=glow(x,y-20,110,.48*look)+glow(x,cy,81,look)+
        oval(x,cy,9,9,'#fff6b8',look)+glow(330,y+56,115,.1*look);
    }
    const s=1-.647*zoom;
    return g(world,320*(1-s)+shake(t,hit*7),435*(1-s)+shake(t+.75,hit*12),s)+dust(t,640,760,26);
  }
  Object.assign(A,{weight,train,card});
})();
