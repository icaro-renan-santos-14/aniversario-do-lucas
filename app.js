const byId=id=>document.getElementById(id);
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const prologue=byId('inicio');
const screen=prologue.querySelector('.screen');
const foz=byId('foz');
const arena=byId('gus');
const readLine=byId('readline');
const acts=[...document.querySelectorAll('[data-act]')];
const chapterMark=document.querySelector('.recipient');
const dossier=byId('arquivo');
const album=byId('album');
const media=byId('media');
const clamp=value=>Math.max(0,Math.min(1,value));
const range=(value,start,end)=>clamp((value-start)/(end-start));
let raf=0;
let soundOn=false;
let audio;
function chime(notes){
  if(!soundOn||!audio)return;
  audio.resume().catch(()=>{});
  notes.forEach((frequency,i)=>{
    const osc=audio.createOscillator(),vol=audio.createGain(),at=audio.currentTime+i*.10;
    osc.type='sine';osc.frequency.value=frequency;
    vol.gain.setValueAtTime(.001,at);vol.gain.exponentialRampToValueAtTime(.055,at+.018);
    vol.gain.exponentialRampToValueAtTime(.001,at+.22);osc.connect(vol).connect(audio.destination);
    osc.start(at);osc.stop(at+.24);
  });
}
byId('sound').onclick=()=>{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  audio??=new Context();soundOn=!soundOn;
  byId('sound').setAttribute('aria-pressed',String(soundOn));byId('sound').setAttribute('aria-label',soundOn?'Desativar som':'Ativar som');
  byId('soundtext').textContent=soundOn?'Som ligado':'Som desligado';chime([392,523]);
};

function drawPetals(container){
  const spots=[[3,34],[7,75],[18,55],[23,84],[30,21],[38,62],[47,18],[55,70],[62,9],[71,28],[76,77],[83,41],[90,15],[95,64]];
  spots.forEach(([x,y],i)=>{
    const leaf=document.createElement('i');leaf.classList.toggle('white',i%3===1);
    leaf.style.setProperty('--x',x+'%');leaf.style.setProperty('--y',y+'%');leaf.style.setProperty('--tilt',(i*49-30)+'deg');
    leaf.style.setProperty('--time',(5+i%6)+'s');leaf.style.setProperty('--delay',(-i*1.7)+'s');container.append(leaf);
  });
}
document.querySelectorAll('.petals').forEach(drawPetals);
let cutPlayed=false;
function heroProgress(p){
  const style=screen.style;
  const text=1-range(p,.05,.40);
  const actor=range(p,.15,.24)*(1-range(p,.68,.85));
  const slide=range(p,.64,.96);
  const walk=range(p,.19,.53);
  const walkFrames=[0,1,2,1];
  const pose=p<.53?walkFrames[Math.floor(walk*15)%4]:p<.61?3:p<.67?4:5;
  style.setProperty('--copy',text.toFixed(3));
  style.setProperty('--copy-y',(-45*(1-text)).toFixed(1)+'px');
  style.setProperty('--hint',(1-range(p,0,.14)).toFixed(3));
  style.setProperty('--walker',actor.toFixed(3));style.setProperty('--stepx',(-24+walk*94+range(p,.59,.70)*12).toFixed(1)+'%');
  style.setProperty('--pose',(pose*20)+'%');style.setProperty('--width',range(p,.60,.65).toFixed(3));style.setProperty('--cut',(range(p,.59,.62)*(1-range(p,.70,.80))).toFixed(3));
  style.setProperty('--upx',(-22*slide)+'%');style.setProperty('--upy',(-104*slide)+'%');
  style.setProperty('--dnx',(22*slide)+'%');style.setProperty('--dny',(104*slide)+'%');
  if(p>.64&&!cutPlayed){cutPlayed=true;chime([247,131]);}else if(p<.44)cutPlayed=false;
}
let lastHero=-1;
function redraw(){
  raf=0;
  const viewport=window.innerHeight;
  const scrollY=window.scrollY;
  const r=prologue.getBoundingClientRect();
  const p=reduce.matches?0:clamp(-r.top/Math.max(1,r.height-screen.clientHeight));
  if(Math.abs(lastHero-p)>.0001){heroProgress(p);lastHero=p;}
  readLine.style.transform='scaleX('+clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-viewport))+')';
  let active=0;
  for(let i=1;i<acts.length;i++){if(acts[i].getBoundingClientRect().top>=viewport*.46)break;active=i;}
  const label=active>0?String(active+1).padStart(2,'0')+' / 06   ·   '+acts[active].dataset.act.toUpperCase():'PARA LUCAS AVANCE';
  if(chapterMark.textContent!==label)chapterMark.textContent=label;
  if(reduce.matches)return;
  const d=dossier.getBoundingClientRect();
  if(d.top<viewport&&d.bottom>0){const phase=clamp((viewport-d.top)/(viewport+d.height));dossier.style.setProperty('--lens',(1.065-phase*.055).toFixed(3));}
  const f=foz.getBoundingClientRect();
  if(f.top<viewport&&f.bottom>0){const v=clamp((viewport-f.top)/(viewport+f.height));foz.style.setProperty('--flow',((v-.5)*6).toFixed(2)+'%');foz.style.setProperty('--gray',(1-range(v,.12,.52)).toFixed(3));}
  const a=arena.getBoundingClientRect();
  if(a.top<viewport&&a.bottom>0){const v=clamp((viewport-a.top)/(viewport+a.height));arena.style.setProperty('--card-angle',(7-v*8).toFixed(2)+'deg');}
}
function schedule(){if(!raf)raf=requestAnimationFrame(redraw);}
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('pageshow',schedule);reduce.addEventListener('change',schedule);
const appear=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('enter');appear.unobserve(entry.target);}
},{threshold:.12});
document.querySelectorAll('.section').forEach(section=>appear.observe(section));
document.querySelectorAll('a[href^="#"]').forEach(link=>{
  link.addEventListener('click',event=>{
    const target=document.querySelector(link.hash);if(!target)return;
    event.preventDefault();target.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
    if(link.classList.contains('skip')){target.tabIndex=-1;target.focus({preventScroll:true});}
  });
});
redraw();
const collections={
  sala:{name:'Entre as carteiras',items:[
    ['sala-turma','A turma toda no CEEP.'],['sala-carteira','O papo em volta de um celular.'],['sala-amigos','Uma rodinha no meio da sala.'],['foto-da-foto','Até a foto na tela virava outra foto.'],['foto-antiga','Do fundo da galeria da turma.']
  ]},
  cinema:{name:'O trio no cinema',items:[['cinema','Miguel de preto, Ícaro de branco e o Lucas na frente.'],['cinema-arte','A mesma pose, só que em desenho.']]},
  videos:{name:'Achados da câmera',items:[['entre-carteiras','A resenha no meio das carteiras.','video'],['bandeiras','Um rolê no meio das bandeiras.','video']]},
  foz:{name:'Nosso rolê em Foz',items:[['cataratas-abraco','Nós três no mirante das Cataratas.'],['cataratas-galera','O dia em que a galera foi pra Foz do Iguaçu.'],['cataratas-trio','O trio e o mesmo cenário.'],['cataratas-turma','Todo mundo junto nas Cataratas.']]}
};
let collection,index=0;
function showItem(){
  const group=collections[collection],item=group.items[index],video=item[2]==='video';
  media.querySelector('video')?.pause();media.replaceChildren();
  const el=document.createElement(video?'video':'img');
  if(video){el.controls=true;el.playsInline=true;el.preload='metadata';el.poster='midia/'+item[0]+'.webp';el.setAttribute('aria-label',item[1]);}
  else el.alt=item[1];
  el.src='midia/'+item[0]+(video?'.mp4':'.webp');media.append(el);
  byId('album-title').textContent=group.name;byId('album-count').textContent=(video?'VÍDEO ':'FOTO ')+(index+1)+' / '+group.items.length;
  byId('legend').textContent=item[1];
}
function moveItem(delta){const len=collections[collection].items.length;index=(index+delta+len)%len;showItem();}
function openAlbum(key,item=0){
  collection=key;index=item;
  album.className='dialog-'+collection;showItem();album.showModal();
  document.body.classList.add('modal-open');byId('close').focus({preventScroll:true});
}
document.querySelectorAll('[data-album]').forEach(button=>{
  button.onclick=()=>openAlbum(button.dataset.album,Number(button.dataset.item||0));
});
const clues=Object.entries(collections).flatMap(([key,group])=>group.items.map((_,item)=>({key,item})));
let discovery;
const roll=byId('roll');
roll.onclick=()=>{
  if(roll.getAttribute('aria-busy')==='true')return;
  const result=1+Math.floor(Math.random()*20);
  roll.setAttribute('aria-busy','true');
  byId('find').hidden=true;byId('die-number').textContent='·';
  byId('roll-status').textContent='Rolando…';chime([196,247]);
  setTimeout(()=>{
    discovery=clues[Math.floor((result-1)*clues.length/20)];
    const group=collections[discovery.key], [file,caption,type]=group.items[discovery.item];
    byId('find-thumb').src='midia/'+file+'.webp';byId('find-label').textContent=caption;
    byId('find').setAttribute('aria-label',(type==='video'?'Assistir ao vídeo. ':'Abrir foto. ')+caption);
    byId('die-number').textContent=result;
    byId('roll-status').textContent=(result===20?'20 natural!':('Caiu '+result+'.'))+' '+(type==='video'?'Gravação encontrada.':'Fotografia encontrada.');
    byId('find').hidden=false;roll.removeAttribute('aria-busy');
    chime(result===20?[523,659,784]:[330]);
  },reduce.matches?0:640);
};
byId('find').onclick=()=>{if(discovery)openAlbum(discovery.key,discovery.item);};
byId('prev').onclick=()=>moveItem(-1);byId('next').onclick=()=>moveItem(1);byId('close').onclick=()=>album.close();
album.addEventListener('click',e=>{if(e.target!==album)return;const b=album.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)album.close();});
album.addEventListener('keydown',e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')moveItem(1);if(e.key==='ArrowLeft')moveItem(-1);});
album.addEventListener('close',()=>{media.querySelector('video')?.pause();media.replaceChildren();document.body.classList.remove('modal-open');});
let swipeX,swipeY;
media.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.target.tagName==='IMG'){swipeX=e.clientX;swipeY=e.clientY;}});
media.addEventListener('pointerup',e=>{if(swipeX==null)return;const dx=e.clientX-swipeX,dy=e.clientY-swipeY;swipeX=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))moveItem(dx<0?1:-1);});
media.addEventListener('pointercancel',()=>{swipeX=null;});

const targets=[...byId('targets').querySelectorAll('button')];
targets.forEach(button=>{
  button.onclick=()=>{
    button.disabled=true;button.classList.add('popped');const hits=targets.filter(b=>b.disabled).length;
    chime(hits===3?[523,659,784]:[370+hits*70]);
    byId('score').textContent=hits===3?'Três de três. Fechou o trio!':hits+' de 3 balões estourados.';
    byId('replay').hidden=hits!==3;
  };
});
byId('replay').onclick=()=>{targets.forEach(b=>{b.disabled=false;b.classList.remove('popped');});byId('score').textContent='Estoure os três balões do trio.';byId('replay').hidden=true;targets[0].focus({preventScroll:true});};
