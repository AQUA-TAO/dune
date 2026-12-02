/* Original articulated pixel guardian and physically suspended balance. */
(() => {
'use strict';
function guardian(){
 return `<svg class="pixel-guardian" viewBox="0 0 160 220" role="img" aria-label="可活动的像素阿努比斯"><g class="guardian-body" stroke="#17222b" stroke-width="2" stroke-linejoin="miter">
 <path d="M47 146h24l-6 51-12 12H34v-7l15-8Z" fill="#a55f43"/><path d="M76 147h22l3 48 15 11v6H91l-10-13Z" fill="#bd7952"/><path d="M42 207h24v7H35v-7m55 0h27v7H89Z" fill="#d5ac64"/>
 <path d="M48 76L75 66 101 82l-2 45H47Z" fill="#b46d4c"/><path d="M44 120h58l6 36-23 9-44-5Z" fill="#e5c991"/><path d="M50 126l-4 29h15l8-26m9 1-1 29m12-29 8 25" fill="none" stroke="#bb945d"/><path d="M44 119h58v8H44Z" fill="#f2d17d"/><path d="M72 126h10v32H70Z" fill="#31546b"/>
 <path d="M49 79L35 91l-4 32 12 21 8-4-8-21 10-28Z" fill="#b46d4c"/><path d="M32 115h13v8H31Z" fill="#d9b46c"/>
 <g class="guardian-head"><path d="M48 73L44 44l8-21 2-22h8l8 25h17L99 5h7v30l10 8 24 9v10l-34 11-11 12Z" fill="#263745"/><path d="M59 7l4 21-7 4m43-13 2 16-6-1" stroke="#b47455" stroke-width="4" fill="none"/>
 <path d="M50 43l21-12 15 7-6 42-14 21H45Z" fill="#274d62"/><path d="M48 49l20-5m-21 13 19-5m-20 13 19-5m-20 13 18-5m-19 13 17-5m-17 13 15-5" stroke="#d9ba70" stroke-width="3"/>
 <path d="M80 37l20-1 16 10 22 7v7l-35 6-21-11Z" fill="#23323c"/><path d="M98 44h15v4H98Z" fill="#efd186"/><path class="guardian-eye" d="M105 44h4v4h-4Z" fill="#fff1ad"/><path d="M125 52h13v4h-13" stroke="#101e27"/>
 </g><path d="M51 77l17 14 22-12 10 7-28 18-30-17Z" fill="#e0b967"/><path d="M50 84l21 13 21-12" fill="none" stroke="#518b9a" stroke-width="4"/>
 <g class="guardian-arm"><path d="M94 82l15 5 8 29 19-7 5 11-29 13-12-9-8-27Z" fill="#bd7952"/><path d="M99 96l14-4 4 10-14 5Z" fill="#e2bf73"/><path d="M128 111l13-4 6 5v9l-12 3Z" fill="#ba7751"/><path d="M131 109h7v16h-7Z" fill="#dfb966"/>
 <g class="guardian-staff"><path d="M140 208V44h6v164Z" fill="#c39247"/><path d="M140 44v-9l8-9 10 8v17h-6V37l-5-3-2 10Z" fill="#e4c77e"/><path d="M138 208h11v6h-11Z" fill="#f0cf80"/></g></g>
 </g></svg>`;
}
function balance(item,grams){
 const pan=(x,left)=>`<g transform="translate(${x} 66)"><g class="pan-hanger"><path d="M0 0v9m0 0-23 53m23-53 23 53" stroke="#d3b96f" stroke-width="2" fill="none"/><path d="M-28 62h56l-8 9h-40Z" fill="#c5a15e" stroke="#24313a" stroke-width="2"/><path d="M-25 62h50" stroke="#f4dca5" stroke-width="3"/>${left?'<path d="M-11 54V39h22v15Z" fill="#b96e53" stroke="#24313a" stroke-width="2"/><path d="M-6 39v-5H6v5" fill="none" stroke="#e0b77b" stroke-width="3"/>':'<path d="M-15 55l5-16H9l8 16Z" fill="#d8a548" stroke="#24313a" stroke-width="2"/><path d="M-10 41H9l2 4h-23Z" fill="#f7db8e"/>'}<text y="93" text-anchor="middle" fill="var(--ink2)" font-size="11" stroke="none">${left?esc(String(item||'心愿').slice(0,8)):fmtG(grams||0)+'g 黄金'}</text></g></g>`;
 return `<div class="balance-stage"><div class="guardian-slot">${guardian()}</div><div class="balance-body"><svg class="balance-svg" viewBox="0 0 320 235" role="img" aria-label="欲望与黄金的天平"><path d="M102 220h116v-10h-11v-8h-94v8h-11Z" fill="#8e7958" stroke="#24313a" stroke-width="2"/><path d="M153 65h14v137h-14Z" fill="#c49c56" stroke="#24313a" stroke-width="2"/><path d="M155 76h4v123h-4Z" fill="#eed091"/><path d="M144 61l16-20 16 20-16 15Z" fill="#d7b76b" stroke="#24313a" stroke-width="3"/>
 <g id="beamGroup" class="beam-group"><path d="M45 61h230v9H45Z" fill="#bd9859" stroke="#24313a" stroke-width="2"/><path d="M48 62h224v3H48Z" fill="#f6d895"/>${pan(58,true)}${pan(262,false)}</g><path d="M155 61h10v10h-10Z" fill="#fff0b9" stroke="#745a38" stroke-width="2"/></svg></div></div>`;
}
let cleanup=()=>{};
window.DuneJudgeMotion={guardian,balance,stop(){cleanup();cleanup=()=>{};},start(stage,verdict='wait',idle=false){
 this.stop();if(!stage)return;let raf=0,last=0,start=performance.now(),cue=false,done=false;const beam=stage.querySelector('#beamGroup'),head=stage.querySelector('.guardian-head'),arm=stage.querySelector('.guardian-arm'),body=stage.querySelector('.guardian-body');
 const goal=verdict==='buy'?-9:verdict==='swap'?11:0;const low=document.body.classList.contains('dune-low-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const apply=(angle)=>{if(beam)beam.setAttribute('transform',`rotate(${angle} 160 66)`);stage.querySelectorAll('.pan-hanger').forEach(p=>p.setAttribute('transform',`rotate(${-angle})`));};
 function tick(now){if(!stage.isConnected)return;raf=requestAnimationFrame(tick);if(document.hidden){start+=now-last;last=now;return;}if(now-last<40)return;last=now;const t=(now-start)/1000;
  if(body)body.setAttribute('transform',`translate(0 ${idle?Math.sin(t*1.7)*.7:0})`);
  if(head)head.setAttribute('transform',`rotate(${idle?Math.sin(t)*.7:-Math.sin(Math.min(1,t)*Math.PI)*3} 77 76)`);
  if(arm)arm.setAttribute('transform',`rotate(${idle?Math.sin(t*1.5)*.8:-Math.sin(Math.min(1,t/1.15)*Math.PI)*16} 99 87)`);
  if(!idle){const u=Math.max(0,t-1.1),ease=1-Math.exp(-u*2);apply(goal*ease+Math.sin(u*8)*Math.exp(-u*1.3)*7);if(t>=1.1&&!cue){cue=true;DuneSFX.creak();}if(t>4.4&&!done){done=true;DuneSFX.gavel();}if(t>5){apply(goal);cancelAnimationFrame(raf);}}
 }
 if(low){apply(idle?0:goal);return;}raf=requestAnimationFrame(tick);cleanup=()=>cancelAnimationFrame(raf);
}};
})();
