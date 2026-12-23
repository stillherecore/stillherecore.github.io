'use strict';
// World coordinates are in the 1152 × 471 layout of the opening shot.
// The same articulated figure is used by the pose viewer in the workshop.
window.stillRidge = (()=>{
  const {sin,cos,PI,max,min,hypot,sqrt}=Math;
  const mix=(a,b,u)=>a+(b-a)*u;
  const smooth=(x,a,b)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
  const drift=i=>Math.abs(sin(i*173+3)*7531)%1;
  const plate=new Image();
  plate.src='art/ridge.webp';
  const hero=document.querySelector('.hero');
  let dx=0,dy=0,mx=0,my=0,clock=0;
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const rect=hero.getBoundingClientRect();
    dx=2*(e.clientX-rect.left)/rect.width-1;
    dy=2*(e.clientY-rect.top)/rect.height-1;
  });
  hero.addEventListener('pointerleave',()=>{dx=dy=0});
  function oval(c,x,y,w,h,fill,rot=0){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,rot,0,2*PI);c.fill();
  }
  function line(c,points,width,color){
    c.lineWidth=width;c.strokeStyle=color;c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.stroke();
  }
  function ribbon(c,x,y,t,long){
    const len=long?287:207;
    const points=[],bottom=[],crease=[];
    const gust=sin(1.7*t)+.47*sin(3.2*t);
    for(let i=0;i<=42;i++){
      const u=i/42, value=u*11-4*t+(long?0:1.55);
      const a=x+len*u, b=y+(long?-34:31)*u+(5+u*7)*sin(value)*min(u*5,1)+gust*u*9+4*sin(2*t-u*6)*u;
      const fray=u<.78?1:1-.92*smooth(u,.78,1)*(.78+.46*sin(i*19));
      const d=(7+2.6*sin(value-.5)+u*3)*fray*(1-smooth(u,.94,1));
      points.push([a,b-d]);bottom.unshift([a,b+d]);crease.push([a,b+d*.35+sin(value)*d*.43]);
    }
    const grad=c.createLinearGradient(x,y,x+len,y);
    for(const [u,col] of [[0,'#47010b'],[.22,'#cd1216'],[.47,'#80020b'],[.72,'#e01617'],[.9,'#870106'],[1,'#380305']])grad.addColorStop(u,col);
    c.fillStyle=grad;c.beginPath();
    for(const p of [...points,...bottom])c.lineTo(...p);
    c.closePath();c.fill();
    line(c,points,1,'#ff8368');line(c,crease,1.8,'#50010c99');line(c,bottom,1.3,'#50010c');
    for(let n=0;n<3;n++){
      const [a,b]=crease[36-n];
      c.fillStyle=n===2?'#710613':'#ad0910';c.beginPath();c.moveTo(a,b-2);
      c.quadraticCurveTo(a+26,b+9+4*n,a+43+n*8,b+9*sin(t*4+n));
      c.quadraticCurveTo(a+32,b+7*n+12,a+5,b+3);c.closePath();c.fill();
    }
  }
  // Two equal bones join each planted foot to the pelvis. The knee bends
  // toward the edge. Step length comes from the distance along the ledge.
  function joint([x,y],[a,b],length,sign){
    const dx=a-x,dy=b-y,d=max(1,hypot(dx,dy));
    const k=sign*sqrt(max(0,length*length-d*d*.25))/d;
    return [(x+a)*.5-dy*k,(y+b)*.5+dx*k];
  }
  function pose(t){
    const phase=t%32, stand=phase<18?phase:36-phase;
    const walk=smooth(stand,5.5,9),sit=smooth(stand,9.5,11.4);
    const turning=phase>18 && phase<31;
    const face=turning?smooth(phase,24.5,26.8)-smooth(phase,30.1,31):0;
    const dist=walk*132, speed=sin(PI*walk),bob=sin(2.44*t);
    const px=831-dist-16*sit,py=237+3*speed*cos(dist*PI/27)+94*sit;
    const lean=sin(PI*sit), hip=[px,py];
    const neck=[px+3-10*speed-10*sit-18*lean,py-55+1.6*bob+11*lean];
    const head=[neck[0]-5-7*sit-8*lean,neck[1]-39+1.2*bob];
    const glance=smooth(phase,2,2.8)-smooth(phase,4.2,5.2)+smooth(stand,13,14)-smooth(stand,15.2,16.3);
    const legs=[],arms=[];
    for(const side of [-1,1]){
      const u=(dist/108+(side===1?.5:0))%1;
      const stride=u<.5?-27+u*108:27-(u-.5)*108;
      const footX=px+mix(21*side,stride,speed);
      const footY=328-23*speed*max(0,-sin(u*2*PI));
      const foot=[mix(footX,px-49+8*side+6*sin(2.5*t+side),sit),mix(footY,py+47+2*side,sit)];
      const moving=max(speed,min(1,sit*12));
      const knee=joint(hip,foot,47,1);
      const bend=1-2*face;
      knee[0]=mix((px+foot[0])*.5,knee[0],moving*bend);
      knee[1]=mix((py+foot[1])*.5,knee[1],moving*bend);
      legs.push([hip,knee,foot,[foot[0]-13+face*26,foot[1]+1]]);
      const shoulder=[neck[0]+side*8,neck[1]+6];
      const hand=[mix(px+side*(27+29*speed*sin(dist*PI/54)),px+side*35+9,sit),mix(py+16,py-2,sit)];
      const elbow=joint(shoulder,hand,34,side===1?-1:1);
      elbow[0]=mix((shoulder[0]+hand[0])*.5+3*side,elbow[0],max(speed,sit));
      arms.push([shoulder,elbow,hand]);
    }
    return {hip,neck,head,legs,arms,look:(face*2-1)*(1-glance),angle:mix(-.36,.1,glance)+.4*face+.08*sin(t*1.5),sit};
  }
  function actor(c,t,p,rig=false){
    c.save();c.lineCap='round';c.lineJoin='round';
    const {hip,neck,head,legs,arms,look,angle}=p;
    const ink='#090709',light='#ffb08d';
    if(rig){
      for(const path of [legs[0],legs[1],arms[0],arms[1],[hip,neck,head],[arms[0][0],arms[1][0]]]){
        line(c,path,1.5,'#c7c7c6');
        for(const [x,y] of path){oval(c,x,y,3.8,3.8,'#f76051');oval(c,x,y,1.7,1.7,ink)}
      }
      c.translate(...head);c.rotate(angle);
      c.lineWidth=1.5;c.strokeStyle='#e3e3da';c.beginPath();c.arc(0,0,35,0,PI*2);c.stroke();
      line(c,[[look*16,-31],[look*16,31]],1,'#919195');line(c,[[-34,10],[34,10]],1,'#919195');
      c.restore();return;
    }
    function limb(path,w){
      line(c,path,w+.95,'#f78a6d');line(c,path,w,ink);
    }
    for(const path of legs)limb(path,10.8);
    for(const path of arms){limb(path,8);oval(c,...path[2],7.2,8,ink)}
    line(c,[hip,neck],17,ink);line(c,[neck,head],12,ink);
    const [x,y]=neck;
    ribbon(c,x+3,y+1,t,false);ribbon(c,x+4,y-5,t,true);
    c.save();c.translate(...head);c.rotate(angle);
    const fill=c.createRadialGradient(-13,-12,2,-4,-1,40);
    fill.addColorStop(0,'#19151a');fill.addColorStop(.83,'#050305');fill.addColorStop(1,'#300609');
    oval(c,-.65,-.65,35.8,35.8,light);oval(c,0,0,35.6,35.6,fill);
    const blink=1-.97*Math.pow(max(0,cos(t*2.15+.81)),115);
    c.shadowColor='#fff5ec99';c.shadowBlur=6;
    for(const s of [-1,1])oval(c,look*17+s*8.6,10,2.6+s*look*-.55,7.3*blink,'#fffcf6');
    c.restore();
    for(let i=0;i<3;i++){
      const a=y+i*5-6;
      line(c,[[x-17,a+5],[x-8,a+4],[x+10,a-3],[x+19,a-4]],7,i===0?'#700006':'#970409');
      line(c,[[x-16,a+3],[x-10,a+2],[x+10,a-5],[x+18,a-6]],1.3,i===0?'#ff6655':'#e42820');
    }
    c.restore();
  }
  function debris(c,t){
    for(let i=0;i<22;i++){
      const u=(t*.24+drift(i+7))%1;
      const x=570+drift(i)*39+u*(13+34*drift(i+21)),y=300+27*drift(i)+149*u*u;
      c.save();c.translate(x,y);c.rotate(u*9+i);c.globalAlpha=.72*sin(u*PI);
      const r=1+drift(i+82)*4;
      c.fillStyle='#160f11';c.beginPath();c.moveTo(-r,0);c.lineTo(r*.5,-r);c.lineTo(r,r*1.6);c.fill();
      line(c,[[-r,0],[r*.5,-r]],.75,'#ad5845');c.restore();
    }
    for(let i=0;i<35;i++){
      const u=(t*.08+drift(i+42))%1;
      const x=380+u*830,y=490-drift(i)*290-u*106+7*sin(6*u+i);
      line(c,[[x,y],[x+drift(i)*9,y-2]],.7+drift(i*17),'rgba(255,97,51,'+(.78*sin(u*PI))+')');
    }
  }
  function frame(c,w,h,top,dt,mobile){
    if(!plate.naturalWidth)return;
    clock+=dt;mx+=(dx-mx)*dt*3;my+=(dy-my)*dt*3;
    const k=max(w/1152,(h-top)/471)*1.028;
    const left=(w-k*1152)*(mobile?.79:.42+.28*smooth(w/k,780,984)),up=top+(h-top-k*471)*.5;
    c.save();c.translate(left,up);c.scale(k,k);
    c.translate(mx*7,my*4);
    c.drawImage(plate,0,0,1152,471);
    debris(c,clock);
    // Move the outcrop separately so the feet stay planted under parallax.
    c.translate(-mx*9,-my*5);
    c.save();c.clip(new Path2D('M664 337L702 333L720 324L900 330L1152 366V471H658L659 407L653 372Z'));
    c.drawImage(plate,0,0,1152,471);c.restore();
    const p=pose(clock);
    oval(c,p.hip[0]+8,333,53,4,'#080508a0');
    actor(c,clock,p);c.restore();
  }
  return {frame,actor,pose,plate};
})();
