/* Theme dioramas: original, resolution-independent pixel geometry. No image assets. */
(() => {
'use strict';
const themes = {
 starry:{name:'星河发射台',model:'rocket',collect:'star',fall:'star',sky:['#111c3b','#352951'],ground:['#575081','#373352','#252641'],light:'#e8d5aa'},
 dawn:{name:'流沙丘陵',model:'dune',collect:'sand',fall:'sand',sky:['#ebbc86','#f8dfad'],ground:['#d2a768','#a17649','#805a39'],light:'#fce1ac'},
 oasis:{name:'绿洲仙人掌',model:'cactus',collect:'drop',fall:'drop',sky:['#102f35','#33645a'],ground:['#a6aa73','#657c58','#415c4c'],light:'#9cd9ae'},
 ember:{name:'余烬火山口',model:'volcano',collect:'flame',fall:'flame',sky:['#201b30','#65413b'],ground:['#66536a','#44394f','#2d2a3b'],light:'#ffb265'},
 greatwall:{name:'山间烽火台',model:'beacon',collect:'brick',fall:'leaf',sky:['#374756','#b68a70'],ground:['#9a967d','#6a7269','#485354'],light:'#e6bd79'},
 pyramid:{name:'吉萨金字塔',model:'pyramid',collect:'pyramid',fall:'pyramid',sky:['#283d58','#d9ac71'],ground:['#cba264','#997347','#715539'],light:'#f9d68a'},
 louvre:{name:'塞纳河铁塔',model:'eiffel',collect:'rooster',fall:'iris',sky:['#c2c6d8','#f1d3b2'],ground:['#c3b69b','#9b8e78','#776e65'],light:'#fff0c1'},
 petersburg:{name:'圣彼得堡冬宫',model:'palace',collect:'snow',fall:'snow',sky:['#132b45','#477480'],ground:['#b8d7d5','#729b9f','#486d7b'],light:'#f0dc9d'}
};
const palette={gold:['#eed69a','#b8934f','#806638'],stone:['#c9bba0','#918775','#625e56'],blue:['#acdce8','#538fa9','#325972'],green:['#8bcb8e','#4b966c','#2d6252'],red:['#da8a6d','#a3564c','#6c3c3d'],white:['#f3ead3','#c4c0b6','#878e9c']};
function polygon(c,p,color){c.fillStyle=color;c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.fill();}
function project(x,y,z){return [(x-y)*.866,(x+y)*.38-z];}
function cube(c,x,y,z,w,d,h,col){
 const p=(a,b,v)=>project(a,b,v);const a=p(x,y,z),b=p(x+w,y,z),e=p(x,y+d,z),f=p(x+w,y+d,z),A=p(x,y,z+h),B=p(x+w,y,z+h),E=p(x,y+d,z+h),F=p(x+w,y+d,z+h);
 polygon(c,[e,f,F,E],col[1]);polygon(c,[b,f,F,B],col[2]);polygon(c,[A,B,F,E],col[0]);
 c.strokeStyle='rgba(14,20,35,.18)';c.lineWidth=.65;c.beginPath();c.moveTo(...E);c.lineTo(...F);c.lineTo(...B);c.moveTo(...F);c.lineTo(...f);c.stroke();
}
function line(c,p,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.stroke();}
function model(c,id,level=1,time=0){
 const th=themes[id]||themes.starry,k=th.model,h=60+level*70;
 // All models share a fixed isometric ground plane and upper-left key light.
 polygon(c,[[-105,8],[-16,-35],[107,10],[17,59]],'rgba(6,15,26,.2)');
 cube(c,k==='palace'?-82:-52,-42,-10,k==='palace'?164:104,84,9,th.ground);
 for(let i=0;i<4;i++)cube(c,-50+i*26,40,-10,25,2,7,th.ground);
 if(k==='rocket'){
  cube(c,-29,-22,0,58,44,5,palette.stone);
  cube(c,-13,-12,5,26,24,h,palette.white);
  cube(c,-13,-12,h-12,26,24,9,palette.red);
  cube(c,-11,-10,h+5,22,20,9,palette.white);cube(c,-7,-7,h+14,14,14,9,palette.red);cube(c,-3,-3,h+23,6,6,10,palette.gold);
  cube(c,-23,-6,5,10,12,32,palette.red);cube(c,13,-6,5,10,12,32,palette.red);
  const q=project(13,2,h*.67);c.fillStyle='#263c58';c.fillRect(q[0]-5,q[1]-8,11,13);c.fillStyle='#85d7e2';c.fillRect(q[0]-3,q[1]-6,6,7);
  cube(c,-37,13,4,12,9,9,palette.blue);cube(c,30,13,4,9,9,5,palette.gold);
 }else if(k==='cactus'){
  polygon(c,[[-70,24],[-20,6],[53,29],[8,49]],'#407f7e');polygon(c,[[-58,24],[-18,12],[39,29],[7,40]],'#62b8aa');
  cube(c,-12,-12,0,24,24,h,palette.green);cube(c,-10,-10,h,20,20,7,palette.green);
  cube(c,-39,-8,h*.34,27,16,15,palette.green);cube(c,-39,-8,h*.34,15,16,h*.35,palette.green);
  cube(c,12,-8,h*.56,28,16,14,palette.green);cube(c,25,-8,h*.56,15,16,h*.31,palette.green);
  for(let i=0;i<6;i++){const p=project(12,7,15+i*h/7);line(c,[[p[0]-2,p[1]],[p[0]+2,p[1]-1]],'#c5ddb0',1);}
  cube(c,-5,-6,h+7,11,11,5,palette.red);cube(c,32,20,0,10,10,12,palette.green);
 }else if(k==='pyramid'){
  const top=project(0,0,h+20),l=project(-57,49,0),r=project(57,49,0),back=project(57,-49,0);
  polygon(c,[top,l,r],'#dbb66b');polygon(c,[top,r,back],'#96723e');
  for(let i=1;i<11;i++){const f=i/11;const a=top.map((v,j)=>v+(l[j]-v)*f),b=top.map((v,j)=>v+(r[j]-v)*f),d=top.map((v,j)=>v+(back[j]-v)*f);line(c,[a,b,d],'rgba(81,56,25,.38)',1);for(let j=1;j<i;j++){const x=a[0]+(b[0]-a[0])*j/i,y=a[1];line(c,[[x,y],[x-2,y+6]],'rgba(81,56,25,.2)',1);}}
  polygon(c,[top,[top[0]-11,top[1]+22],[top[0]+9,top[1]+23]],'#ffe8a0');cube(c,-28,42,0,13,8,9,palette.gold);
 }else if(k==='dune'){
  const z=(x,y)=>Math.pow(Math.max(0,1-(x/67)**2-(y/49)**2),1.45)*h*.76*(1+.16*Math.sin(x*.06-y*.025));
  const tiles=[];for(let x=-60;x<60;x+=10)for(let y=-45;y<45;y+=9){const X=x+10,Y=y+9;tiles.push({depth:x+y,x,y,X,Y});}
  tiles.sort((a,b)=>a.depth-b.depth).forEach(({x,y,X,Y})=>{const height=z((x+X)/2,(y+Y)/2),shade=z(x+2,y)-z(x-2,y);const col=shade>1.5?'#f0ce8c':shade<-.8?'#be9054':height>h*.35?'#e3b870':'#d3a360';polygon(c,[project(x,y,z(x,y)),project(X,y,z(X,y)),project(X,Y,z(X,Y)),project(x,Y,z(x,Y))],col);});
  for(let y=-23;y<38;y+=8){const points=[];for(let x=-42;x<44;x+=5)points.push(project(x,y,z(x,y)+.5));line(c,points,'rgba(255,227,171,.3)',.65);}
  cube(c,-40,28,0,8,8,5,palette.stone);
 }else if(k==='volcano'){
  const H=h*.72,N=12,point=(i,r,z)=>project(Math.cos(i/N*Math.PI*2)*r,Math.sin(i/N*Math.PI*2)*r*.74,z);
  const faces=Array.from({length:N},(_,i)=>({i,d:Math.cos((i+.5)/N*Math.PI*2)+Math.sin((i+.5)/N*Math.PI*2)})).sort((a,b)=>a.d-b.d);
  for(const {i,d} of faces)polygon(c,[point(i,65,0),point(i+1,65,0),point(i+1,26,H),point(i,26,H)],d>0?'#4b4356':'#6b6275');
  polygon(c,Array.from({length:N},(_,i)=>point(i,20,H-5)),'#f3a05e');polygon(c,Array.from({length:N},(_,i)=>point(i,13,H-4)),'#ffda83');
  for(let i=0;i<N;i++)polygon(c,[point(i,26,H),point(i+1,26,H),point(i+1,20,H-5),point(i,20,H-5)],i<6?'#9c7571':'#78606a');
  for(const i of [1,3,5])line(c,[point(i,24,H-1),point(i+.2,35,H*.77),point(i-.2,43,H*.52),point(i+.2,54,H*.25)],'#d67c59',2.5);
 }else if(k==='beacon'){
  const rows=5+Math.round(level*5),bh=h/rows;
  for(let i=0;i<rows;i++){
   cube(c,-27,-24,i*bh,54,48,bh,['#b5af98',i%2?'#7c8175':'#899082','#555d59']);
   for(let j=1;j<5;j++){const p=project(-27+j*11+(i%2)*3,24,i*bh);line(c,[[p[0],p[1]],[p[0],p[1]-bh]],'#626b62',.8);}
  }
  cube(c,-32,-29,h,64,58,6,palette.stone);
  for(let i=0;i<4;i++){cube(c,-32+i*18,23,h+6,10,8,13,palette.stone);cube(c,24,-29+i*18,h+6,8,10,13,palette.stone);}
  const p=project(-5,24,10);c.fillStyle='#283a3b';c.fillRect(p[0]-6,p[1]-25,12,26);c.fillStyle='#aa8b64';c.fillRect(p[0]-3,p[1]-21,3,21);
  cube(c,-4,-4,h+7,10,10,8,palette.red);
 }else if(k==='eiffel'){
  const H=h+27;
  // Four coherent legs recede onto the same diamond footprint.
  for(const side of [-1,1]){
   line(c,[[side*40,18],[side*19,-H*.41],[side*9,-H*.69],[0,-H]],'#746f78',6);
   line(c,[[side*24,30],[side*12,-H*.4],[side*5,-H*.68],[0,-H]],'#a18b78',5);
   for(let i=0;i<7;i++){const a=i/7,b=(i+1)/7,y=18-a*H*.67,Y=18-b*H*.67,x=40-a*31,X=40-b*31;line(c,[[side*x,y],[side*X*.58,Y],[side*X,Y],[side*x*.58,y]],'#b9a286',1.3);}
  }
  cube(c,-28,-20,H*.4,56,40,5,palette.stone);cube(c,-15,-12,H*.69,30,24,4,palette.gold);
  line(c,[[0,-H],[0,-H-17]],'#6f6776',2);c.fillStyle='#f2bb66';c.fillRect(-2,-H-19,4,4);
 }else if(k==='palace'){
  const H=h*.46;
  cube(c,-76,-26,0,152,52,H,['#c8dfcc','#76aca2','#487d7c']);cube(c,-80,-29,H,160,58,5,palette.white);
  for(let i=0;i<13;i++){cube(c,-72+i*12,26,5,3,3,H-6,palette.white);const p=project(-65+i*12,27,H*.64);c.fillStyle='#24485c';c.fillRect(p[0]-3,p[1]-9,5,13);c.fillStyle='#d4ba7e';c.fillRect(p[0]-3,p[1]-9,5,2);}
  cube(c,-21,-30,H+5,42,60,9,palette.white);cube(c,-14,-12,H+14,28,24,14,palette.blue);
  cube(c,-10,-9,H+28,20,18,6,palette.gold);cube(c,-6,-5,H+34,12,10,7,palette.gold);cube(c,-1,-1,H+41,2,2,14,palette.gold);
  for(let i=0;i<9;i++)cube(c,-56+i*14,27,H+5,3,3,7,palette.gold);
  cube(c,-24,28,0,48,9,4,palette.stone);cube(c,-19,37,-1,38,8,3,palette.stone);
 }
}
function particle(c,x,y,s,kind,alpha=1,rotation=0){
 c.save();c.translate(Math.round(x),Math.round(y));c.rotate(rotation);c.globalAlpha=alpha;
 const rect=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a*s,b*s,w*s,h*s);};
 if(kind==='star'){rect(-.3,-1.5,.6,3,'#f8da98');rect(-1.5,-.3,3,.6,'#f8da98');rect(-.5,-.5,1,1,'#fff5d8');}
 else if(kind==='sand'){rect(-.6,-.4,1.2,.8,'#dbae6a');rect(-.6,-.4,.5,.3,'#ffe1a7');}
 else if(kind==='drop'){polygon(c,[[0,-1.8*s],[s,0],[.6*s,s],[-.6*s,s],[-s,0]],'#7dd5db');rect(-.5,-.2,.3,.6,'#d9fbef');}
 else if(kind==='flame'){polygon(c,[[-s,s],[-1.3*s,0],[0,-2*s],[.5*s,-.6*s],[s,-s],[1.2*s,s]],'#f9784d');rect(-.4,-.5,.8,1.5,'#ffd884');}
 else if(kind==='brick'){cube(c,-s,-s*.6,0,s*2,s*1.2,s*.8,palette.stone);}
 else if(kind==='pyramid'){polygon(c,[[0,-1.6*s],[-1.4*s,s],[0,.6*s]],'#f1cf83');polygon(c,[[0,-1.6*s],[0,.6*s],[1.3*s,.2*s]],'#b58a45');}
 else if(kind==='snow'){for(let i=0;i<6;i++){c.rotate(Math.PI/3);line(c,[[0,0],[0,-2*s]],'#c4ecf6',s*.35);line(c,[[-s*.65,-s*1.2],[0,-s*.7],[s*.65,-s*1.2]],'#eefaff',s*.25);}}
 else if(kind==='leaf'){polygon(c,[[0,s*2],[-s*.2,0],[-s*1.4,.5*s],[-s,-.4*s],[-s*1.4,-s],[0,-.6*s],[.5*s,-2*s],[.9*s,-.5*s],[1.6*s,-.6*s],[s,.4*s]],'#d28a57');line(c,[[0,s*2],[.5*s,-s]],'#f1c383',.6);}
 else if(kind==='iris'){rect(-.15,0,.3,2,'#77a378');polygon(c,[[0,0],[-s*1.7,-s],[-s,-1.8*s],[0,-.7*s],[s,-1.8*s],[s*1.7,-s]],'#a18ed4');rect(-.25,-1.7,.5,1.4,'#e7c36f');}
 else if(kind==='rooster'){rect(-1,-.3,2,1.4,'#f5dfb0');rect(.6,-1.4,.9,1.7,'#e7d1a7');rect(.6,-1.9,.9,.5,'#cf6859');rect(1.5,-1,.5,.3,'#ebbe5b');rect(-1.6,-1,.6,1.5,'#659bad');rect(-.6,1.1,.2,.7,'#b78d48');rect(.5,1.1,.2,.7,'#b78d48');}
 c.restore();
}
function levelFor(n){return Math.max(0,Math.min(1,Math.log1p(Math.max(0,n))/Math.log1p(500000)));}
function tower(cv,netWorth){
 if(!cv)return; if(DuneFX._towerScene)DuneFX._towerScene.stop();
 const pending=DuneFX._pendingTowerNudge||0;DuneFX._pendingTowerNudge=0;
 const ctx=cv.getContext('2d');let raf=0,last=0,elapsed=0,collapse=-1,parts=[],display=Math.max(0,Math.min(1,levelFor(netWorth)-pending*.08)),target=levelFor(netWorth),stopped=false,visible=true;
 const theme=()=>themes[STORE.settings.theme]||themes.starry;
 const reduced=()=>document.body.classList.contains('dune-low-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const controller={stop(){stopped=true;cancelAnimationFrame(raf);resizeObserver?.disconnect();intersectionObserver?.disconnect();document.removeEventListener?.('visibilitychange',resume);cv.removeEventListener('click',burst);cv.removeEventListener('keydown',key);},update(n){netWorth=n;target=levelFor(n);cv.setAttribute('aria-label',theme().name+'，累计结余 '+fmt(n)+' 元，点击崩塌并重筑');schedule();},nudge(dir){if(!reduced()){display=Math.max(0,Math.min(1,display-dir*.07));}},collapse:burst};
 function burst(e){if(e)e.stopPropagation();if(collapse>=0)return;if(reduced())return;collapse=0;parts=Array.from({length:55},(_,i)=>({x:(i%11-5)*7,y:-12-Math.floor(i/11)*22,vx:(Math.random()-.5)*140,vy:-50-Math.random()*140,rot:Math.random()*6}));DuneSFX.wake();DuneSFX.sand(16);DuneSFX.gavel();}
 function key(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();burst(e);}}
 cv.setAttribute('role','button');cv.tabIndex=0;cv.setAttribute('aria-label',theme().name+'，累计结余 '+fmt(netWorth)+' 元，点击崩塌并重筑');cv.title='点击崩塌 · 自动重筑';
 cv.addEventListener('click',burst);cv.addEventListener('keydown',key);DuneFX._towerScene=controller;DuneFX._towerCv=cv;
 function schedule(){if(!stopped&&!raf)raf=requestAnimationFrame(draw);}
 function resume(){if(!document.hidden&&visible)schedule();}
 const resizeObserver=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>schedule()):null;resizeObserver?.observe(cv);
 const intersectionObserver=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)schedule();else{cancelAnimationFrame(raf);raf=0;}}):null;intersectionObserver?.observe(cv);document.addEventListener?.('visibilitychange',resume);
 function draw(t){
  raf=0;if(stopped||!cv.isConnected)return;if(document.hidden||!visible){last=t;return;}if(t-last<33){schedule();return;}
  const dt=Math.min(.05,(t-last)/1000||.033);last=t;elapsed+=dt;const W=cv.clientWidth,H=cv.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(W<1||H<1)return;if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=false;
  const th=theme(),s=Math.min(W/310,H/235);ctx.save();ctx.translate(W*.5,H*.82);ctx.scale(s,s);
  ctx.fillStyle='rgba(4,12,24,.18)';ctx.beginPath();ctx.ellipse(7,24,110,28,0,0,Math.PI*2);ctx.fill();
  display=reduced()?target:display+(target-display)*Math.min(1,dt*5);
  if(collapse>=0){collapse+=dt;if(collapse>2.1){collapse=-1;parts=[];}}
  let scale=1;if(collapse>=0)scale=collapse<.25?Math.max(0,1-collapse/.25):collapse<1?0:Math.min(1,(collapse-1)/.9);
  ctx.save();ctx.scale(1,scale);model(ctx,STORE.settings.theme,display,elapsed);ctx.restore();
  if(!reduced()){
   for(let i=0;i<13;i++){const p=(elapsed*.18+i*.117)%1,x=Math.sin(i*17.2)*96+Math.sin(elapsed+i)*8,y=-190+p*230;particle(ctx,x,y,1.7+(i%3)*.6,th.collect,Math.sin(p*Math.PI)*.8,Math.sin(elapsed+i)*.15);}
   for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;particle(ctx,p.x,p.y,2.1,th.collect,Math.max(0,1-collapse/1.6),p.rot+collapse);}
  }
  ctx.restore();if(!reduced())schedule();
 }
 schedule();return controller;
}
function background(id){
 const th=themes[id]||themes.starry;let detail='';const poly=(p,col)=>`<path d="${p}" fill="${col}"/>`;
 for(let i=0;i<95;i++){const x=(i*237.71)%1600,y=(i*97.3)%550;if(['starry','petersburg','pyramid'].includes(id))detail+=`<rect x="${x|0}" y="${y|0}" width="${i%4?2:4}" height="2" fill="#e8e3c8" opacity="${.2+i%5*.1}"/>`;}
 detail+=`<circle cx="1250" cy="170" r="${id==='dawn'?57:36}" fill="${th.light}" opacity=".85"/>`;
 const mountains=['#29364b','#344459','#4e5c69'];
 for(let i=0;i<3;i++){let d='M0 900V'+(570+i*70);for(let x=0;x<=1680;x+=40)d+=`L${x} ${Math.round(570+i*70+Math.sin(x*.007+i)*55+Math.sin(x*.013)*22)}`;d+='V900Z';detail+=poly(d,id==='dawn'||id==='pyramid'?['#bb986c','#cfa773','#e4ba80'][i]:id==='oasis'?['#31544d','#345f50','#477355'][i]:id==='ember'?['#483342','#513747','#6a4545'][i]:mountains[i]);}
 if(id==='starry'){detail+=`<path d="M150-50Q480 300 1020 430" fill="none" stroke="#b598d0" stroke-width="92" opacity=".08"/>`;}
 if(id==='greatwall')for(let i=0;i<11;i++){const x=75+i*142,y=620+Math.sin(i*.8)*52;detail+=`<path d="M${x} ${y+100}v-96h65v96M${x-3} ${y+4}v-17h15v10h14v-10h15v10h15v-10h15v17Z" fill="#888678"/><path d="M${x+65} ${y+25}l85 20v24l-85-20Z" fill="#777b70"/><path d="M${x+24} ${y+37}h14v28h-14Z" fill="#3c4850"/>`;}
 if(id==='pyramid')detail+=poly('M860 760L1100 410 1370 760Z','#d1ad70')+poly('M1100 410L1125 760H1370Z','#9c7e55')+poly('M380 740L535 535 720 740Z','#b99565');
 if(id==='ember')detail+=poly('M880 820L1100 510 1170 510 1420 820Z','#332b3a')+poly('M1095 510L1125 555 1175 510Z','#ffba65')+`<path d="M1145 535l-27 95 35 30-10 69" fill="none" stroke="#ec855b" stroke-width="13"/>`;
 if(id==='oasis'){detail+=`<path d="M440 800Q760 660 1290 825L1470 900H200Z" fill="#4b8b88"/>`;for(let i=0;i<9;i++){const x=210+i*155,y=680+i%3*25;detail+=`<path d="M${x} ${y+130}q30-70 3-130m3 9q-65-36-85 12 55-10 82 0m0-4q45-50 90-5-57-2-88 13m0-17q-30-65-62-52" stroke="#264d44" stroke-width="12" fill="none"/>`;}}
 if(id==='louvre'){for(let i=0;i<10;i++){const x=i*180;detail+=`<path d="M${x} 810V650h160v160Z" fill="#999299"/><path d="M${x-6} 652l28-35h120l25 35Z" fill="#6a7185"/>`;for(let j=0;j<6;j++)detail+=`<path d="M${x+15+j*24} 680v58h10v-58Z" fill="#d9c39c"/>`;}detail+=`<path d="M1130 790l70-245 70 245m-122-63h104m-91-70h77m-60-65h43" fill="none" stroke="#706c80" stroke-width="9"/>`;}
 if(id==='petersburg'){detail+=`<path d="M300 800V620h1150v180Z" fill="#609392"/><path d="M280 620h1190v14H280Z" fill="#d8e3d1"/>`;for(let i=0;i<36;i++){const x=315+i*32;detail+=`<path d="M${x} 640v145h6V640Z" fill="#c2d9ca"/><path d="M${x+12} 655h12v32h-12Zm0 55h12v32h-12Z" fill="#2d5364"/>`;}detail+=`<path d="M815 620v-60h120v60M836 560v-20h78v20" fill="#e4cf9d"/>`;}
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${th.sky[0]}"/><stop offset="1" stop-color="${th.sky[1]}"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h1600v900H0z"/>${detail}</svg>`;
}
window.DuneWorld={themes,model,particle,levelFor,background,tower};
window.towerBalance=()=>STORE.ledger.filter(t=>!t.deleted&&!['gold-sell','coin-sell'].includes(t.src)).reduce((sum,t)=>sum+(t.type==='income'?1:-1)*(Number(t.amount)||0),0);
DuneFX.tower=tower;DuneFX.towerCollapse=function(){this._towerScene?.collapse();};DuneFX.towerNudge=function(dir){if(this._towerScene)this._towerScene.nudge(dir);else this._pendingTowerNudge=dir;};
})();
