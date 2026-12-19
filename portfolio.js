const projects = [
 ['Orbit','Orbit','Interactive','3D solar system','Fly from the Sun to eight planets, rotate each world and explore its moons. I built the lighting and atmospheric effects with WebGL.'],
 ['Sole-Society','Sole Society','Interactive','E-commerce','Filter a 12-style footwear catalogue, spin the Shift 01 sneaker in 3D and try a demo checkout. The wishlist and bag persist between visits.'],
 ['Flow','Flow','Interactive','Project management','A React and TypeScript workspace with custom Kanban stages. Drag a task to Done and see the progress charts and activity log update.'],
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
 document.querySelector('#preview').alt=title+' project preview';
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
const workSection=document.querySelector('#work');
const experience=document.querySelector('#experience');
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t){
 const x=Math.max(0,Math.min(1,t));
 return x*x*(3-2*x);
}
const heroSpace=document.querySelector(".hero-art-space");
let heroY,heroSize;
let stops,visualScroll=scrollY;
function measureSections(){
 const slot=heroSpace.getBoundingClientRect();
 heroY=slot.top+scrollY+slot.height/2;
 heroSize=Math.min(w*.298,slot.height*.31);
 const end=Math.max(1,document.documentElement.scrollHeight-h);
 const work=Math.min(end*.46,workSection.getBoundingClientRect().top+scrollY);
 const career=Math.min(end*.8,experience.getBoundingClientRect().top+scrollY-h*.18);
 stops=[0,work,career,end];
}
const samples=Array.from({length:121},(_,i)=>{
 const t=i*Math.PI/60;
 return {t,x:Math.cos(t),y:Math.sin(t),double:Math.sin(2*t)};
});
function draw(){
 ctx.clearRect(0,0,w,h);
 const mobile=w<=660;
 const [,work,career,end]=stops;
 const scroll=reduced.matches?0:Math.min(end,Math.max(0,visualScroll));
 const stage=scroll<work?0:scroll<career?1:2;
 const progress=(scroll-stops[stage])/Math.max(1,stops[stage+1]-stops[stage]);
 const centers=[mobile?.5:.755,.78,.15,.8];
 const heights=[mobile?heroY:86+Math.max(510,Math.min(720,h*.67))*.48,h*.17,h*.48,h*.74];
 const size=mobile?w*.35:Math.min(w*.173,h*.275);
 ctx.globalCompositeOperation='lighter';
 const count=mobile?48:72;
 for(let j=0;j<count;j++){
  const a=j/count*Math.PI*2;
  // Stagger the strands, keeping both ends of each transition fully woven.
  const local=(progress-.16*(.5+.5*Math.sin(a*2)))/.84;
  const unwind=ease(local*2);
  const rewind=ease(local*2-1);
  const loose=unwind-rewind;
  const shape=stage+(local>=.5?1:0);
  const scale=mobile && shape===0 ? heroSize : size*[1,.76,.87,.73][shape];
  ctx.globalAlpha=mix([1,.64,.39,.7][shape],.46,loose);
  ctx.beginPath();
  for(let i=0;i<samples.length;i++){
   const {t,x:cosT,y:sinT,double}=samples[i];
   const twist=a+(3+shape)*t+elapsed*.28;
   const radius=1+.38*Math.cos(twist)+.14*Math.cos((3+shape)*t+elapsed*.2);
   const x=radius*cosT,y=radius*sinT;
   const z=.46*Math.sin(twist)+.46*Math.sin((3+shape)*t+elapsed*.2);
   const u=shape===1?sinT*1.28+.23*Math.cos(twist):x*.89-y*.45;
   const v=shape===1?.53*double+.23*Math.sin(twist):(y*.89+x*.45)*.71+z*.68;
   const strandX=w*(i/100-.1);
   const strandY=loose===0?0:h*(.5+.23*Math.sin(t+elapsed*.3+stage)+.19*Math.cos(a+t*.63)+.08*Math.sin(3*t+a+elapsed*.4));
   ctx.lineTo(mix(w*centers[shape]+scale*u,strandX,loose),
              mix(heights[shape]+scale*v,strandY,loose));
  }
  ctx.strokeStyle='hsla('+(186+60*Math.sin(a+elapsed*.14))+',88%,58%,'+(20/count)+')';
  ctx.lineWidth=1.15;ctx.stroke();
 }
 ctx.globalCompositeOperation='source-over';
 ctx.globalAlpha=1;
}
function resize(){
 w=innerWidth;h=innerHeight;
 measureSections();
 const scale=Math.min(1.5,devicePixelRatio,Math.sqrt(2400000/(w*h)));
 canvas.width=w*scale;canvas.height=h*scale;
 ctx.setTransform(scale,0,0,scale,0,0);draw();
}
resize();
window.addEventListener('resize',resize);
const sectionObserver=new ResizeObserver(()=>{
 measureSections();
 if(reduced.matches)draw();
});
sectionObserver.observe(document.body);
sectionObserver.observe(heroSpace);
let galleryVisible=true;
new IntersectionObserver(([entry])=>{
 galleryVisible=entry.isIntersecting;
}).observe(orbit);
reduced.onchange=()=>{playing=!reduced.matches;updateControl()};
function animate(now){
 requestAnimationFrame(animate);

 const dt=Math.min(.06,(now-last)/1000);
 last=now;
 if(galleryVisible && playing && !active && !viewer.open && !orbit.querySelector(':focus-visible'))roll(dt);
 if(!reduced.matches){
  elapsed+=dt;
  visualScroll+=(scrollY-visualScroll)*(1-Math.exp(-dt*13));
  draw();
 }
}
requestAnimationFrame(animate);
