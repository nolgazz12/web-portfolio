const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let motionFrame;
let manualPosition=null;
let swipe;
function playback() {
  const button=find('#play');
  if (!button) return;
  const video=find('.film video');
  button.hidden=!video;
  if (!video) return;
  button.innerHTML=paused?'▶':'Ⅱ';
  button.setAttribute('aria-label',paused?text('영상 재생','Play video'):text('일시 정지','Pause'));
  if (paused) video.pause();
  else video.play().catch(()=>{if (video.isConnected && !paused) {paused=true;playback();}});
}
function slide(next) {
  currentSlide=(next+catalog.length)%catalog.length;
  const item=catalog[currentSlide];
  const panel=find('#spotlight');
  panel.className='spot'+currentSlide;
  panel.innerHTML=stageContent();
  find('.paging b').textContent='0'+(currentSlide+1);
  find('.focusItem').href='#series-'+currentSlide;
  find('.focusItem').textContent=`${item.name}  /  ${item.code} ↗`;
  document.querySelectorAll('[data-slide]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.slide)===currentSlide)));
  playback();
}
function selectChapter(index,manual=false) {
  if (manual) manualPosition=scrollY;
  chapter=index;
  find('#techIndex').textContent='0'+(index+1);
  document.querySelectorAll('.chapter').forEach((section,key)=>{
    const button=section.querySelector('button');
    button.setAttribute('aria-expanded',String(key===index));
    button.querySelector('span').textContent=key===index?'−':'+';
    section.querySelector('div').hidden=key!==index;
  });
}
function molecularGraphic(canvas,progress,time) {
  const context=canvas.getContext('2d');
  const scale=Math.min(2,devicePixelRatio);
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if (!width || !height) return;
  if (canvas.width!==Math.round(width*scale) || canvas.height!==Math.round(height*scale)) {
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  }
  context.setTransform(scale,0,0,scale,0,0);context.clearRect(0,0,width,height);
  context.save();context.translate(width*.5,height*.5);context.rotate(-.57+progress*.16);
  const nodes=[];
  const radius=Math.min(width*.18,height*.25);
  for(let row=0;row<42;row++) {
    const angle=row*.257+progress*4+time*.00031;
    const level=(row-20.5)*height*.031;
    const offset=Math.sin(angle)*radius;
    const depth=Math.cos(angle);
    for(const direction of [-1,1]) nodes.push({left:direction*offset,top:level,depth:direction*depth});
    context.beginPath();context.moveTo(-offset,level);context.lineTo(offset,level);
    context.strokeStyle='rgba(112,211,255,.38)';context.lineWidth=1.3;context.stroke();
  }
  for(let index=2;index<nodes.length;index++) {
    const node=nodes[index],last=nodes[index-2];
    context.beginPath();context.moveTo(last.left,last.top);context.lineTo(node.left,node.top);
    context.strokeStyle=`rgba(100,196,255,${.5+node.depth*.32})`;context.lineWidth=2.6+node.depth;context.stroke();
  }
  nodes.sort((first,second)=>first.depth-second.depth);
  for(const node of nodes) {
    const {left,top,depth}=node;
    const size=radius*(.077+.037*depth);
    const fill=context.createRadialGradient(left-size*.4,top-size*.4,.1,left,top,size);
    fill.addColorStop(0,'#fff');fill.addColorStop(.36,['#48d8ff','#51f1d5','#b6a9ff'][chapter]);fill.addColorStop(1,'#1240a0');
    context.globalAlpha=.71+depth*.28;
    context.beginPath();context.arc(left,top,size,0,Math.PI*2);context.fillStyle=fill;context.fill();
  }
  context.restore();
}
function setupMotion() {
  cancelAnimationFrame(motionFrame);
  const canvas=find('.viz canvas');
  if (!canvas) return;
  playback();selectChapter(chapter);
  manualPosition=null;
  const tech=find('#technology');
  let last=0;
  function animate(time) {
    motionFrame=requestAnimationFrame(animate);
    if (time-last<(reducedMotion.matches?150:33)) return;
    last=time;
    const box=tech.getBoundingClientRect();
    if (box.bottom<0 || box.top>innerHeight) return;
    const top=find('header').offsetHeight;
    const progress=Math.max(0,Math.min(1,(top-box.top)/Math.max(1,box.height-innerHeight+top)));
    if (manualPosition!==null && Math.abs(scrollY-manualPosition)>90) manualPosition=null;
    if (!reducedMotion.matches && manualPosition===null && innerWidth>900 && innerHeight>620) {
      const next=Math.min(2,Math.floor(progress*3));
      if (next!==chapter) selectChapter(next);
    }
    molecularGraphic(canvas,reducedMotion.matches?0:progress,reducedMotion.matches?0:time);
  }
  motionFrame=requestAnimationFrame(animate);
}
document.addEventListener('touchstart',event=>{swipe=event.target.closest('#spotlight') && event.touches.length===1?event.touches[0]:null;},{passive:true});
document.addEventListener('touchend',event=>{
  if (!swipe || !find('#spotlight')) return;
  const end=event.changedTouches[0],distance=swipe.clientX-end.clientX;
  if (Math.abs(distance)>55 && Math.abs(distance)>1.5*Math.abs(swipe.clientY-end.clientY)) slide(currentSlide+Math.sign(distance));
  swipe=null;
},{passive:true});
render();
