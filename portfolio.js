const projects = [
 ['Haven-Rentals','Haven Rentals','Showcases','Property listings','A six-apartment showcase with a full-screen video introduction and a room carousel that supports touch and keyboard navigation.'],
 ['Anime-Wars','Anime Battle Arena','Interactive','Battle simulator','Pick fighters from ten anime series, build rival teams and run a match powered by a custom battle engine.'],
 ['Apex-motors','Apex Motors','Showcases','Automotive','A responsive luxury dealership concept with a filterable vehicle collection and individual specifications.'],
 ['Otakuverse','OtakuVerse','Interactive','Anime discovery','A React-powered anime showcase with character tabs, series filters and power rankings.']
];
const grid = document.querySelector('#grid');
function render(filter) {
 grid.innerHTML = projects.filter(p => filter === 'All projects' || p[2] === filter).map(([repo,title,category,tag,description]) => {
  const demo = 'https://danabi24.github.io/' + repo + '/';
  return '<div class="card"><a class="photo" href="'+demo+'"><img loading="lazy" src="'+repo+'.jpg" alt="'+title+' homepage preview"></a><small class="tag">'+tag.toUpperCase()+'</small><h3>'+title+'</h3><p>'+description+'</p><div class="links"><a href="'+demo+'">Live project</a><a href="https://github.com/DanAbi24/'+repo+'">Source code</a></div></div>';
 }).join('');
}
render('All projects');
document.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
 document.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
 render(button.textContent);
}));
// A woven torus knot. Pointer position changes the viewing angle.
const canvas = document.querySelector('#art'), ctx = canvas.getContext('2d');
let angle = 0, tilt = 0, frame;
function draw(){
 ctx.clearRect(0,0,600,540);
 for(let strand=0; strand<44; strand++){
  ctx.beginPath();
  for(let i=0;i<=380;i++){
   const t=i*Math.PI/190, phase=strand*Math.PI/22;
   const tube=.32*Math.cos(phase+t*3), radius=1.48+.57*Math.cos(3*t)+tube;
   const x=radius*Math.cos(2*t), y=radius*Math.sin(2*t), z=.74*Math.sin(3*t)+.32*Math.sin(phase+t*3);
   const u=x*Math.cos(angle)-z*Math.sin(angle), depth=x*Math.sin(angle)+z*Math.cos(angle);
   const v=y*Math.cos(.62+tilt)-depth*Math.sin(.62+tilt);
   if(i===0)ctx.moveTo(300+u*113,270+v*113);else ctx.lineTo(300+u*113,270+v*113);
  }
  ctx.strokeStyle='hsla('+(77+strand*.87)+',90%,'+(48+strand*.63)+'%,.67)';ctx.lineWidth=1.35;ctx.stroke();
 }
}
draw();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.querySelector('.hero').addEventListener('pointermove',event=>{
  angle=(event.clientX/innerWidth-.5)*.9;tilt=(event.clientY/innerHeight-.4)*.3;
  cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);
 });
}
