const $=s=>document.querySelector(s),clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,curve=x=>clamp(x)**2*(3-2*clamp(x));
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.querySelectorAll('.roll').forEach(el=>{
 const label=el.textContent;el.setAttribute('aria-label',label);
 const span=document.createElement('span');span.ariaHidden='true';
 [...label].forEach((char,i)=>{const b=document.createElement('b');b.textContent=char;b.style.setProperty('--delay',i*16+'ms');span.append(b)});
 el.replaceChildren(span)
});
const line=$('.line').cloneNode(true);line.ariaHidden='true';$('.marquee').append(line);
const stage=$('.stage'),title=$('h1'),sub=$('h1 span'),nav=$('nav'),down=$('.down');
const outline=$('#letters'),ink=$('#ink');
// Clean contours in the coordinate space of the studio wordmark.
const shapes=[
 [[2,214],[109,3],[184,3],[291,214],[222,214],[199,164],[122,164],[135,130],[184,130],[144,46],[65,214]],
 [[311,214],[311,3],[387,3],[475.5,150],[564,3],[639,3],[639,214],[580,214],[580,71],[497,202],[454,202],[371,71],[371,214]],
 [[681,214],[745,214],[745,148],[821,148],[881,148,918,119,918,75.5],[918,32,881,3,821,3],[681,3],[681,38],[803,38],[835,38,853,53,853,75.5],[853,98,835,113,803,113],[681,113]],
 [[943,3],[1007,3],[1007,177],[1145,177],[1145,214],[943,214]],
 [[1448,3],[1651,3],[1651,40],[1448,40]],
 [[1448,96],[1639,96],[1639,132],[1512,132],[1512,214],[1448,214]],
 ...[1150,1656].map(x=>[[0,3],[69,3],[139,94],[209,3],[278,3],[171,136],[171,214],[107,214],[107,136]].map(([a,b])=>[a+x,b]))
];
// Subdivide before bending so the long edges follow the spring.
const contours=shapes.map(shape=>{
 let [x,y]=shape[0],points=[];
 for(const segment of [...shape.slice(1),shape[0]]){
  const [u,w]=segment.slice(-2),c=segment.length===6;
  const steps=c?40:Math.max(1,Math.ceil(Math.abs(u-x)/6));
  for(let i=0;i<steps;i++){
   const t=i/steps,s=1-t;
   const a=c?s*s*s*x+3*s*s*t*segment[0]+3*s*t*t*segment[2]+t*t*t*u:mix(x,u,t);
   const b=c?s*s*s*y+3*s*s*t*segment[1]+3*s*t*t*segment[3]+t*t*t*w:mix(y,w,t);
   points.push([a,b-3,(b-3)/211*Math.sin(Math.PI*a/1939)**2.4]);
  }
  x=u;y=w;
 }
 return points;
});
function drawLogo(value){
 if(Math.abs(value-lastDraw)<.0002)return;
 lastDraw=value;
 const depth=stretch*value*1939/hh;
 outline.setAttribute('d',contours.map(points=>'M'+points.map(([x,y,k])=>x.toFixed(2)+' '+(y+k*depth).toFixed(2)).join('L')+'Z').join(''));
 ink.setAttribute('y2',211+depth);
}
let raf=0,prev=0;
const landing=$(".landing");
let H,hh,stretch,baseline,lastDraw=-1,pull=0,v=0,lift=0,lv=0,released=false,hold=0;
function measure(){
 H=stage.clientHeight;hh=title.clientWidth;
 baseline=hh*211/1939;stretch=Math.min(.32*H,.57*hh);
 lastDraw=-1;wake()
}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;
 const p=reduced?0:clamp(scrollY/H),dt=Math.min(.04,(now-prev)/1000||.016);prev=now;
 if(p<.76){released=false;hold=0}
 if(!released&&p>=.835){
  if(!hold)hold=now;
  if(p>=.98||pull>.96||now-hold>235)released=true
 }else hold=0;
 const target=released?0:curve(p/.81);
 for(let i=0;i<6;i++){
  const t=dt/6;
  v+=((target-pull)*(released?180:245)-v*(released?19:27))*t;pull+=v*t;
  lv+=((Number(released)-lift)*104-18*lv)*t;lift+=lv*t
 }
 drawLogo(Math.max(0,pull));
 const fade=1-curve(p/.19);
 sub.style.opacity=nav.style.opacity=down.style.opacity=fade;
 nav.style.visibility=down.style.visibility=fade===0?"hidden":"visible";
 nav.style.transform='translateY('+(-70*(1-fade))+'%)';
 // Constrain the lowest point of the lettering to the moving edge of the story.
 const rest=H*.49-title.offsetHeight*.5;
 const natural=rest-H*Math.min(.32,.13+.14*hh/H)*curve(p/.82);
 const room=landing.offsetTop-scrollY-baseline-stretch*Math.max(0,pull)-8;
 const top=Math.min(natural,room)-H*.68*lift;
 title.style.transform='translate3d(0,calc(-50% + '+(top-rest)+'px),0)';
 if(Math.abs(pull-target)+Math.abs(v)+Math.abs(lift-Number(released))+Math.abs(lv)>.001)wake()
}
measure();
new ResizeObserver(measure).observe(stage);
addEventListener('scroll',wake,{passive:true});
document.querySelectorAll('[data-open]').forEach(btn=>btn.onclick=()=>document.getElementById(btn.dataset.open).showModal());
const inquiry=$('#contact form');
const project=inquiry.querySelector('textarea');
function fitProject(){
 project.style.height='auto';
 project.style.height=project.scrollHeight+2+'px';
}
project.addEventListener('input',fitProject);
inquiry.addEventListener('reset',()=>requestAnimationFrame(fitProject));
addEventListener('resize',fitProject);
document.fonts.ready.then(fitProject);
fitProject();
// Use the public deployment URL, never a Google credential.
const endpoint = 'https://script.google.com/macros/s/AKfycbx1hpAiIAN2GneY4vjs-e3w762z_2vsFenA-tDmEwyav_5geEkZ9Ow8ZT8ZViP3E-le/exec';
const button=inquiry.querySelector('button');
button.disabled=false;
let attempt;
inquiry.onsubmit=async e=>{
 e.preventDefault();
 const status=inquiry.querySelector('[role=status]');
 if(button.disabled)return;
 const fields=Object.fromEntries(new FormData(inquiry));
 if(fields._honey)return;
 if(!fields.name.trim()||!fields.project.trim()){
  status.textContent='Please enter your name and project details.';return;
 }
 const snapshot=JSON.stringify(fields);
 if(attempt?.snapshot!==snapshot)attempt={snapshot,id:crypto.randomUUID()};
 const draft=()=>{
  const body=['Name: '+fields.name,'Email: '+fields.email,'Brand or website: '+(fields.brand||'Not provided'),'','Project description:',fields.project].join('\r\n');
  const link=document.createElement('a');
  link.href='mailto:anthony@amplyfyconsulting.com?subject=AMPLYFY%20project%20inquiry&body='+encodeURIComponent(body);
  link.textContent='Open your draft';
  status.replaceChildren(link,' and send it from your email app.');
  return link;
 };
 if(!endpoint){draft().click();return}
 button.disabled=true;
 status.textContent='Sending…';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
 try{
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',signal:controller.signal,body:new URLSearchParams({...fields,id:attempt.id})});
  if(!res.ok||(await res.json()).status!=='saved')throw Error();
  status.textContent='Thanks for reaching out. We’ll be in touch.';
  if(snapshot===JSON.stringify(Object.fromEntries(new FormData(inquiry))))inquiry.reset();
  attempt=null;
 }catch{
  draft();
  status.prepend('We couldn’t confirm receipt. Try again or ');
 }finally{clearTimeout(timer);button.disabled=false}
};
// Stop only the momentum of a gesture that began on the hero.
// Anchor navigation, keyboard shortcuts and a new swipe remain native.
if(!reduced){
 let previous=scrollY, catching=false, expiry=0, bypass=!!location.hash;
 function clearCatch(){catching=false;clearTimeout(expiry)}
 function navigate(){clearCatch();bypass=true}
 function resume(){clearCatch();bypass=false;previous=scrollY}
 document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))navigate()},true);
 addEventListener('keydown',e=>{if(['End','Home','Tab'].includes(e.key))navigate()});
 addEventListener('touchstart',resume,{passive:true});
 addEventListener('pointerdown',resume,{passive:true});
 addEventListener('wheel',e=>{if(e.deltaY<0)clearCatch();bypass=false},{passive:true});
 addEventListener('scroll',()=>{
  const y=scrollY, edge=landing.offsetTop;
  if(!bypass && !document.activeElement.matches('input,textarea') &&
     (catching || previous<edge-1) && y>=edge){
   catching=true;
   clearTimeout(expiry);
   expiry=setTimeout(clearCatch,155);
   if(y>edge)window.scrollTo({top:edge,behavior:'instant'});
   previous=edge;
  }else{
   if(y<previous)clearCatch();
   previous=y;
  }
 },{passive:true});
 addEventListener('scrollend',()=>{bypass=false});
 addEventListener('pageshow',()=>{previous=scrollY});
}
