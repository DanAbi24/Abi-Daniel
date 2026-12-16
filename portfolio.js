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
let spinning=!reduced.matches, phase=0;
function setSpinning(value){
 spinning=value;
 motion.textContent=value?'Pause rotation':'Resume rotation';
}
setSpinning(spinning);
let hoverPreview=false;
function selectProject(index, trigger, hover=false){
 if(viewer.open)return;
 hoverPreview=hover;
 viewer.classList.toggle('hover-preview',hover);

 const [repo,title,,category,description]=projects[index];
 document.querySelector('#preview').src=repo+'.jpg';
 document.querySelector('#preview').alt=title+' homepage';
 document.querySelector('#project-title').textContent=title;
 document.querySelector('#category').textContent=category.toUpperCase();
 document.querySelector('#description').textContent=description;
 document.querySelector('#demo').href='https://danabi24.github.io/'+repo+'/';
 document.querySelector('#source').href='https://github.com/DanAbi24/'+repo;
 if(!hover){
  viewer.showModal();
  return;
 }
 const anchor=trigger.getBoundingClientRect();
 viewer.show();
 const box=viewer.getBoundingClientRect();
 const left=Math.max(8,Math.min(innerWidth-box.width-8,anchor.left+(anchor.width-box.width)/2));
 viewer.style.left=(left+scrollX)+'px';
 viewer.style.top=(anchor.top+scrollY+Math.min(0,(anchor.height-box.height)*.22))+'px';

}
const cards=projects.map(([repo,title],index)=>{
 const card=document.createElement('button');
 card.className='orbit-card';
 card.innerHTML='<img src="'+repo+'.jpg" alt=""><strong>'+title+'</strong>';
 const shortcut=document.createElement('button');
 shortcut.textContent=title;
 for(const button of [card,shortcut]){
  button.setAttribute('aria-haspopup','dialog');
  button.addEventListener('click',()=>selectProject(index,button));
  button.addEventListener('pointermove',event=>{
   if(event.pointerType==='mouse')selectProject(index,button,true);
  });
 }
 orbit.append(card);
 document.querySelector('.project-index').append(shortcut);
 return card;
});
let width=orbit.clientWidth;
new ResizeObserver(()=>{width=orbit.clientWidth;positionCards()}).observe(orbit);
function positionCards(){
 cards.forEach((card,index)=>{
  const theta=phase+index*Math.PI/2;
  const depth=(1+Math.cos(theta))/2;
  const x=Math.sin(theta)*width*.31, y=(depth-.5)*width*.09;
  card.style.transform='translate(-50%, -50%) translate('+x+'px,'+y+'px) scale('+(0.46+depth*.54)+')';
  card.style.zIndex=String(Math.round(depth*100));
  card.style.filter='brightness('+(0.5+depth*.5)+')';
 });
}
motion.onclick=()=>setSpinning(!spinning);
document.querySelector('#close').onclick=()=>viewer.close();
viewer.addEventListener('pointerleave',()=>{if(hoverPreview && viewer.open)viewer.close()});
viewer.addEventListener('close',()=>{
 hoverPreview=false;
 viewer.style.removeProperty('left');
 viewer.style.removeProperty('top');
 viewer.classList.remove('hover-preview');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && viewer.open)viewer.close()});
viewer.onclick=e=>{
 if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}
};
const canvas=document.querySelector('#art'),ctx=canvas.getContext('2d');
const strands=Array.from({length:36},(_,strand)=>Array.from({length:193},(_,i)=>{
 const t=i*Math.PI/96,p=strand*Math.PI/18+t*3,r=1.48+.57*Math.cos(3*t)+.32*Math.cos(p);
 return [r*Math.cos(2*t),r*Math.sin(2*t),.74*Math.sin(3*t)+.32*Math.sin(p)];
}));
let pointerX=0,pointerY=0,pan=0,tilt=0,elapsed=0,last=0;
window.addEventListener('pointermove',e=>{pointerX=e.clientX/innerWidth-.5;pointerY=e.clientY/innerHeight-.5});
function draw(){
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 const angle=elapsed*.12+pan, pitch=.52+tilt*.65;
 const size=Math.min(w*(w<h?.36:.255),h*.39);
 const ox=w*(w<h?.84:.75)+pan*w*.09,oy=h*.45+tilt*h*.10;
 strands.forEach((points,i)=>{
  ctx.beginPath();
  points.forEach(([x,y,z],j)=>{
   const u=x*Math.cos(angle)-z*Math.sin(angle),depth=x*Math.sin(angle)+z*Math.cos(angle);
   const v=y*Math.cos(pitch)-depth*Math.sin(pitch);
   if(j)ctx.lineTo(ox+u*size,oy+v*size);else ctx.moveTo(ox+u*size,oy+v*size);
  });
  ctx.strokeStyle='hsla('+(158+i*.95)+',72%,'+(31+i*.4)+'%,.35)';ctx.lineWidth=1.2;ctx.stroke();
 });
}
function resize(){canvas.width=innerWidth;canvas.height=innerHeight;draw()}
window.addEventListener('resize',resize);resize();positionCards();
reduced.addEventListener('change',()=>{setSpinning(!reduced.matches);draw()});
function animate(now){
 requestAnimationFrame(animate);
 if(now-last<32)return;
 const dt=Math.min((now-last)/1000,.06);last=now;
 if(spinning && !viewer.open){phase+=dt*.22;positionCards()}
 if(!reduced.matches){elapsed+=dt;pan+=(pointerX-pan)*.13;tilt+=(pointerY-tilt)*.13;draw()}
}
requestAnimationFrame(animate);
