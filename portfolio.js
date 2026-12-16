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
let activeCard=null;
function releaseCard(){
 if(!activeCard)return;
 activeCard.classList.remove('expanded');
 activeCard.querySelector('.card-info').hidden=true;
 activeCard=null;
 positionCards();
}
function expandCard(card){
 if(viewer.open || activeCard===card)return;
 releaseCard();
 activeCard=card;
 card.classList.add('expanded');
 card.querySelector('.card-info').hidden=false;
 card.style.zIndex='200';
 card.style.filter='none';
}
function openProject(index){
 releaseCard();
 const [repo,title,,category,description]=projects[index];
 document.querySelector('#preview').src=repo+'.jpg';
 document.querySelector('#preview').alt=title+' homepage';
 document.querySelector('#project-title').textContent=title;
 document.querySelector('#category').textContent=category.toUpperCase();
 document.querySelector('#description').textContent=description;
 document.querySelector('#demo').href='https://danabi24.github.io/'+repo+'/';
 document.querySelector('#source').href='https://github.com/DanAbi24/'+repo;
 viewer.showModal();
}
const cards=projects.map(([repo,title,,category,description],index)=>{
 const card=document.createElement('div');
 card.className='orbit-card';
 card.innerHTML='<div class="card-surface"><button class="card-trigger" aria-label="Explore '+title+'"><img src="'+repo+'.jpg" alt=""><strong>'+title+'</strong></button><div class="card-info" hidden><small>'+category+'</small><p>'+description+'</p><div class="links"><a class="pill" href="https://danabi24.github.io/'+repo+'/">View live project</a><a href="https://github.com/DanAbi24/'+repo+'">Source code</a></div></div></div>';
 card.addEventListener('mouseenter',()=>{
  if(matchMedia('(any-hover: hover)').matches)expandCard(card);
 });
 card.addEventListener('mouseleave',()=>{if(activeCard===card)releaseCard()});
 card.querySelector('button').onclick=e=>{if(!activeCard || e.detail===0 || !matchMedia('(hover: hover)').matches)openProject(index)};
 const shortcut=document.createElement('button');
 shortcut.textContent=title;
 shortcut.onclick=()=>openProject(index);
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
  card.style.setProperty('--zoom',String(1.08/(0.46+depth*.54)));
  card.style.setProperty('--origin',x<0?'left top':'right top');
  card.style.zIndex=String(Math.round(depth*100));
  card.style.filter='brightness('+(0.5+depth*.5)+')';
 });
}
motion.onclick=()=>setSpinning(!spinning);
document.querySelector('#close').onclick=()=>viewer.close();
viewer.onclick=e=>{
 if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}
};
const canvas=document.querySelector('#art'),ctx=canvas.getContext('2d');
let elapsed=0,last=0;
function draw(){
 const w=canvas.width,h=canvas.height;
 ctx.fillStyle='#ffffff';
 ctx.fillRect(0,0,w,h);
 // Parallel wave ribbons extend beyond each edge of the viewport.
 for(let band=-1;band<6;band++){
  for(let line=0;line<13;line++){
   ctx.beginPath();
   for(let i=0;i<=96;i++){
    const x=i/96, bend=x*6.6+band*.86+elapsed*.18;
    const y=(band*.24+.10*Math.sin(bend)+.055*Math.cos(2*bend+elapsed*.12)+line*.0045*(1.1+.75*Math.sin(bend*1.6)))*h;
    if(i===0)ctx.moveTo(0,y);else ctx.lineTo(x*w,y);
   }
   ctx.strokeStyle='rgba(12,144,94,'+(.095+.10*line/12)+')';
   ctx.lineWidth=1;ctx.stroke();
  }
 }
}
function resize(){canvas.width=innerWidth;canvas.height=innerHeight;draw()}
window.addEventListener('resize',resize);resize();positionCards();
reduced.addEventListener('change',()=>{setSpinning(!reduced.matches);draw()});
function animate(now){
 requestAnimationFrame(animate);
 if(now-last<32)return;
 const dt=Math.min((now-last)/1000,.06);last=now;
 if(spinning && !viewer.open && !activeCard){phase+=dt*.22;positionCards()}
 if(!reduced.matches){elapsed+=dt;draw()}
}
requestAnimationFrame(animate);
