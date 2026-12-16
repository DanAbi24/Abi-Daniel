const projects = [
 ['Haven-Rentals','Haven Rentals','Showcases','Property listings','A six-apartment showcase with a full-screen video introduction and a room carousel that supports touch and keyboard navigation.'],
 ['Anime-Wars','Anime Battle Arena','Interactive','Battle simulator','Pick fighters from ten anime series, build rival teams and run a match powered by a custom battle engine.'],
 ['Apex-motors','Apex Motors','Showcases','Automotive','A responsive luxury dealership concept with a filterable vehicle collection and individual specifications.'],
 ['Otakuverse','OtakuVerse','Interactive','Anime discovery','A React-powered anime showcase with character tabs, series filters and power rankings.']
];
const orbit=document.querySelector('#orbit');
const viewer=document.querySelector('#viewer');
const motion=document.querySelector('#motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let playing=!reduced.matches;
let active=null;
let offset=0;
function updateControl(){
 motion.textContent=playing?'Pause rotation':'Resume rotation';
}
updateControl();
motion.onclick=()=>{playing=!playing;updateControl()};
function release(){
 active?.classList.remove('active');
 active=null;
}
function openProject([repo,title,,category,description]){
 release();
 document.querySelector('#preview').src=repo+'.jpg';
 document.querySelector('#preview').alt=title+' homepage';
 document.querySelector('#project-title').textContent=title;
 document.querySelector('#category').textContent=category;
 document.querySelector('#description').textContent=description;
 document.querySelector('#demo').href='https://danabi24.github.io/'+repo+'/';
 document.querySelector('#source').href='https://github.com/DanAbi24/'+repo;
 viewer.showModal();
}
document.querySelector('#close').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
const cards=projects.map(project=>{
 const [repo,title,,category,description]=project;
 const card=document.createElement('div');
 card.className='project';
 card.innerHTML=`<div class="surface"><button class="cover" aria-label="Explore ${title}"><img src="${repo}.jpg" alt=""><span class="caption"><small>${category}</small><strong>${title}</strong></span></button><div class="info"><strong>${title}</strong><p>${description}</p><div class="links"><a class="pill" href="https://danabi24.github.io/${repo}/">View live project</a><a href="https://github.com/DanAbi24/${repo}">Source code</a></div></div></div>`;
 card.addEventListener('mouseenter',()=>{
  if(!matchMedia('(hover: hover)').matches || viewer.open)return;
  release();
  active=card;
  card.classList.add('active');
  const bounds=card.getBoundingClientRect(), frame=orbit.getBoundingClientRect();
  const shift=Math.max(frame.left+12-bounds.left,Math.min(0,frame.right-12-bounds.right));
  card.firstElementChild.style.translate=shift+'px';
 });
 card.addEventListener('mouseleave',()=>{if(active===card)release();card.firstElementChild.style.translate=''});
 card.querySelector('button').onclick=()=>openProject(project);
 orbit.append(card);
 return card;
});
let stride;
function layout(){
 stride=cards[0].getBoundingClientRect().width+22;
 offset=0;
}
new ResizeObserver(layout).observe(orbit);
layout();
function roll(dt){
 offset+=dt*41;
 if(offset>=stride){
  offset-=stride;
  orbit.append(orbit.firstElementChild);
 }
 for(const card of cards)card.style.transform='translateX('+-offset+'px)';
}
const canvas=document.querySelector('#art');
const ctx=canvas.getContext('2d');
let w,h,elapsed=0,last=0;
function draw(){
 ctx.clearRect(0,0,w,h);
 const mobile=w<660;
 const progress=reduced.matches?0:Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-h));
 const sweep=Math.sin(progress*Math.PI);
 const size=(mobile?w*.35:Math.min(w*.173,h*.275))*(1+.24*sweep);
 const x0=w*((mobile?.52:.755)-(mobile?.34:.62)*sweep*sweep);
 const startY=mobile?508:86+Math.max(510,Math.min(720,h*.67))*.48;
 const y0=startY+(h*.68-startY)*progress+h*.16*Math.sin(progress*Math.PI*3);
 ctx.globalAlpha=1-.55*sweep;
 ctx.globalCompositeOperation='lighter';
 // Layer fine illuminated filaments around a twisting three-dimensional loop.
 for(let j=0;j<105;j++){
  const a=j/105*Math.PI*2;
  ctx.beginPath();
  for(let i=0;i<=240;i++){
   const t=i*Math.PI/120;
   const twist=a+3*t+elapsed*.28+progress*5;
   const radius=1+.38*Math.cos(twist)+.14*Math.cos(3*t+elapsed*.2);
   const x=radius*Math.cos(t),y=radius*Math.sin(t);
   const z=.46*Math.sin(twist)+.46*Math.sin(3*t+elapsed*.2);
   const u=x*.89-y*.45,v=y*.89+x*.45;
   ctx.lineTo(x0+size*u,y0+size*(v*.71+z*.68));
  }
  ctx.strokeStyle='hsla('+(186+60*Math.sin(a+elapsed*.14))+',88%,58%,.19)';
  ctx.lineWidth=1.15;ctx.stroke();
 }
 ctx.globalCompositeOperation='source-over';
 ctx.globalAlpha=1;
}
function resize(){
 w=innerWidth;h=innerHeight;
 const scale=Math.min(2,devicePixelRatio);
 canvas.width=w*scale;canvas.height=h*scale;
 ctx.setTransform(scale,0,0,scale,0,0);draw();
}
resize();
window.addEventListener('resize',resize);
reduced.onchange=()=>{playing=!reduced.matches;updateControl()};
function animate(now){
 requestAnimationFrame(animate);
 if(now-last<30)return;
 const dt=Math.min(.06,(now-last)/1000);
 last=now;
 if(playing && !active && !viewer.open && !orbit.querySelector(':focus-visible'))roll(dt);
 if(!reduced.matches){elapsed+=dt;draw()}
}
requestAnimationFrame(animate);
