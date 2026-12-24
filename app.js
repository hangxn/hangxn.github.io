const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* Hero title letters */
document.querySelectorAll('.split').forEach((el) => {
  el.innerHTML = [...el.textContent].map((c, i) =>
    `<span class="ch" style="--i:${i}">${c}</span>`).join('');
});
requestAnimationFrame(() => document.body.classList.add('ready'));

/* Reveals */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .14 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* Counters */
document.querySelectorAll('.count').forEach((el) => {
  new IntersectionObserver((es, obs) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    const target = +el.dataset.count; let n = 0;
    const iv = setInterval(() => { el.textContent = ++n; if (n >= target) clearInterval(iv); }, 170);
  }), { threshold: .6 }).observe(el);
});

/* Statement word scrub */
const statement = document.getElementById('statementText');
if (statement) statement.innerHTML = statement.textContent.trim().split(/\s+/)
  .map((w) => `<span class="w">${w}</span>`).join(' ');
const words = statement ? [...statement.querySelectorAll('.w')] : [];

/* Smooth parallax engine */
const heroArt = document.getElementById('heroArt');
const contactArt = document.getElementById('contactArt');
const phone = document.getElementById('phone');
const progressBar = document.getElementById('progressBar');
let px = 0, py = 0, tpx = 0, tpy = 0, tiltX = 0, tiltY = 0, tTiltX = 0, tTiltY = 0;

addEventListener('pointermove', (e) => {
  tpx = (e.clientX / innerWidth - .5) * 22;
  tpy = (e.clientY / innerHeight - .5) * 14;
  tTiltY = (e.clientX / innerWidth - .5) * 13;
  tTiltX = (e.clientY / innerHeight - .5) * -9;
}, { passive: true });

function tick() {
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.width = (max > 0 ? y / max * 100 : 0) + '%';

  if (!reduced) {
    px = lerp(px, tpx, .045); py = lerp(py, tpy, .045);
    tiltX = lerp(tiltX, tTiltX, .055); tiltY = lerp(tiltY, tTiltY, .055);

    if (heroArt) {
      const hp = clamp01(y / innerHeight);
      heroArt.style.transform =
        `translate(${px}px, ${py + hp * 90}px) scale(${1.06 + hp * .1})`;
    }
    if (words.length) {
      const r = statement.getBoundingClientRect();
      const ap = clamp01((innerHeight * .86 - r.top) / (r.height + innerHeight * .32));
      const lit = Math.floor(ap * words.length);
      words.forEach((w, i) => { w.style.opacity = i < lit ? 1 : .13; });
    }
    if (phone) {
      const r = phone.getBoundingClientRect();
      const pp = clamp01((innerHeight - r.top) / (innerHeight + r.height));
      phone.style.transform =
        `rotateX(${tiltX}deg) rotateY(${tiltY + (pp - .5) * -14}deg) translateY(${(pp - .5) * -34}px)`;
    }
    if (contactArt) {
      const r = contactArt.parentElement.getBoundingClientRect();
      const cp = clamp01((innerHeight - r.top) / (innerHeight + r.height));
      contactArt.style.transform = `translateY(${(cp - .5) * -70}px) scale(1.04)`;
    }
  }
  requestAnimationFrame(tick);
}
tick();

/* Copy email */
const toast = document.getElementById('toast');
document.getElementById('copyEmail')?.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('bisnis.farhanhgood@gmail.com'); toast.textContent = 'Email tersalin ✓'; }
  catch { toast.textContent = 'bisnis.farhanhgood@gmail.com'; }
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2400);
});

document.getElementById('year').textContent = new Date().getFullYear();

/* ===== v4 features ===== */
const ACCENTS={blue:['#2f8bff','#6db4ff'],violet:['#8b5cf6','#c4b5fd'],pink:['#ec4899','#f9a8d4'],
  green:['#22c55e','#86efac'],orange:['#f97316','#fdba74']};
let accentRGB='90,170,255';
function setAccent(name){
  const a=ACCENTS[name]||ACCENTS.blue;
  document.documentElement.style.setProperty('--blue',a[0]);
  document.documentElement.style.setProperty('--blue-2',a[1]);
  const n=parseInt(a[0].slice(1),16);
  accentRGB=`${n>>16&255},${n>>8&255},${n&255}`;
  document.querySelectorAll('.accent-picker button').forEach(b=>b.classList.toggle('active',b.dataset.accent===name));
  try{localStorage.setItem('hangxn-accent',name)}catch(e){}
}
document.querySelectorAll('.accent-picker button').forEach(b=>
  b.addEventListener('click',()=>setAccent(b.dataset.accent)));
try{setAccent(localStorage.getItem('hangxn-accent')||'blue')}catch(e){setAccent('blue')}

/* Particle starfield */
const bg=document.getElementById('bgCanvas'),bctx=bg.getContext('2d');
let stars=[];
function sizeBg(){bg.width=innerWidth;bg.height=innerHeight;
  const n=Math.min(130,innerWidth/9);
  stars=Array.from({length:n},()=>({x:Math.random()*bg.width,y:Math.random()*bg.height,
    r:Math.random()*1.7+.4,s:Math.random()*.32+.07,tw:Math.random()*6.28}));}
sizeBg();addEventListener('resize',sizeBg);
(function drawStars(t){
  bctx.clearRect(0,0,bg.width,bg.height);
  for(const st of stars){
    st.y-=st.s;if(st.y<-4){st.y=bg.height+4;st.x=Math.random()*bg.width}
    const a=.32+.5*Math.abs(Math.sin(t/900+st.tw));
    bctx.beginPath();bctx.arc(st.x,st.y,st.r,0,6.29);
    bctx.fillStyle=`rgba(${accentRGB},${a})`;bctx.fill();
  }
  if(!reduced)requestAnimationFrame(drawStars);
})(0);

/* Water ripple on press + gentle trail */
const rc=document.getElementById('rippleCanvas'),rctx=rc.getContext('2d');
function sizeRc(){rc.width=innerWidth;rc.height=innerHeight}
sizeRc();addEventListener('resize',sizeRc);
const ripples=[],drops=[];
function spawnRipple(x,y,big){
  ripples.push({x,y,r:6,max:big?190:84,a:big?.75:.4,w:big?3:2,delay:0});
  if(big){ripples.push({x,y,r:2,max:130,a:.5,w:2,delay:7});
          ripples.push({x,y,r:2,max:76,a:.55,w:1.6,delay:14});
    for(let i=0;i<16;i++){const ang=Math.random()*6.29,sp=1.4+Math.random()*3.4;
      drops.push({x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-2.2,r:1.4+Math.random()*2.6,life:1});}}
}
addEventListener('pointerdown',e=>spawnRipple(e.clientX,e.clientY,true),{passive:true});
let lastTrail=0;
addEventListener('pointermove',e=>{
  const now=performance.now();
  if(now-lastTrail>130){lastTrail=now;spawnRipple(e.clientX,e.clientY,false)}
  const g=document.getElementById('cursorGlow');
  if(g){g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'}
},{passive:true});
(function drawRipples(){
  rctx.clearRect(0,0,rc.width,rc.height);
  for(let i=ripples.length-1;i>=0;i--){const rp=ripples[i];
    if(rp.delay>0){rp.delay--;continue}
    rp.r+=(rp.max-rp.r)*.055+1.1;
    const p=rp.r/rp.max,alpha=rp.a*(1-p);
    if(p>=.995){ripples.splice(i,1);continue}
    rctx.beginPath();rctx.ellipse(rp.x,rp.y,rp.r,rp.r*.42,0,0,6.29);
    rctx.strokeStyle=`rgba(${accentRGB},${alpha})`;rctx.lineWidth=rp.w*(1-p)+.4;rctx.stroke();
    rctx.beginPath();rctx.ellipse(rp.x,rp.y,rp.r*.72,rp.r*.3,0,0,6.29);
    rctx.strokeStyle=`rgba(255,255,255,${alpha*.5})`;rctx.lineWidth=1;rctx.stroke();
  }
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];
    d.x+=d.vx;d.y+=d.vy;d.vy+=.16;d.life-=.022;
    if(d.life<=0){drops.splice(i,1);continue}
    rctx.beginPath();rctx.arc(d.x,d.y,d.r*d.life,0,6.29);
    rctx.fillStyle=`rgba(${accentRGB},${d.life*.85})`;rctx.fill();
  }
  requestAnimationFrame(drawRipples);
})();

/* Character tap */
const heroChar=document.getElementById('heroChar'),bubble=document.getElementById('charBubble');
const charLines=['Halo! Aku Hangi, teman hangxn. Ketuk aku!',
  'Coba tekan di mana saja, ada riak airnya!',
  'Ganti warna aksen di kiri bawah, yuk!',
  'Ada GEBUKARA, LINTARA, indxgams di bawah!',
  'Mau kerja sama? WhatsApp hangxn aja!',
  'Jangan lupa download CV-nya ya!'];
let charIdx=0;
function pokeChar(){
  heroChar.classList.remove('jump');void heroChar.offsetWidth;heroChar.classList.add('jump');
  charIdx=(charIdx+1)%charLines.length;
  bubble.style.opacity=0;
  setTimeout(()=>{bubble.textContent=charLines[charIdx];bubble.style.opacity=1},220);
  const r=heroChar.getBoundingClientRect();
  spawnRipple(r.left+r.width/2,r.top+r.height*.82,true);
}
heroChar?.addEventListener('click',pokeChar);
heroChar?.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pokeChar()}});

/* Role rotator typing */
const roles=['Captain Housekeeping','Teknisi Servis Handphone','Finishing Produk','Pembuat GEBUKARA','Pemimpin Tim'];
const rot=document.getElementById('roleRotator');
if(rot&&!reduced){let ri=0,ci=roles[0].length,del=true;
  (function type(){
    const word=roles[ri];
    rot.textContent=word.slice(0,ci);
    let wait=del?42:78;
    if(del){ci--;if(ci===0){del=false;ri=(ri+1)%roles.length;wait=340}}
    else{ci++;if(ci===roles[ri].length){del=true;wait=2100}}
    setTimeout(type,wait);
  })();
}

/* Marquee */
const mt=document.getElementById('marqueeTrack');
if(mt){const items=['HANGXN','ADAPTIF','TEKNIS','MEMIMPIN TIM','INDXGAMS','BOGOR'];
  const half=items.map((t,i)=>`<span class="${i%2?'':'fill'}">${t} ✦</span>`).join('');
  mt.innerHTML=half+half;}

/* Job spotlight */
document.querySelectorAll('.job').forEach(j=>j.addEventListener('pointermove',e=>{
  const r=j.getBoundingClientRect();
  j.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');
  j.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');
}));

/* Section dots */
const dotMap={};
document.querySelectorAll('.dots a').forEach(a=>dotMap[a.dataset.dot]=a);
const secIO=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){Object.values(dotMap).forEach(a=>a.classList.remove('active'));
    dotMap[e.target.id]?.classList.add('active')}
}),{rootMargin:'-42% 0px -52% 0px'});
['atas','tentang','kerja','project','kontak'].forEach(id=>{
  const el=document.getElementById(id);if(el)secIO.observe(el)});

/* Back to top character */
const toTop=document.getElementById('toTop');
if(toTop){addEventListener('scroll',()=>toTop.classList.toggle('show',scrollY>700),{passive:true});toTop.addEventListener('click',()=>scrollTo({top:0,behavior:reduced?'auto':'smooth'}));}

/* Bogor clock */
const clock=document.getElementById('clock');
function tickClock(){if(clock)clock.textContent=new Date().toLocaleTimeString('id-ID',
  {hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})}
tickClock();setInterval(tickClock,20000);

/* Live GitHub data */
(async()=>{
  const line=document.getElementById('liveLine');if(!line)return;
  try{
    const [u,g]=await Promise.all([
      fetch('https://api.github.com/users/hangxn').then(r=>r.json()),
      fetch('https://raw.githubusercontent.com/hangxn/indxgams/main/games.json').then(r=>r.json()).catch(()=>null)]);
    const games=Array.isArray(g)?g.length:null;
    line.innerHTML=`Live dari GitHub: <b>${u.public_repos} repo publik</b> · <b>${u.followers} pengikut</b>`+
      (games!==null?` · <b>${games} game</b> di katalog indxgams`:'')+
      ` · <a href="https://github.com/hangxn" target="_blank" rel="noopener" style="color:var(--blue-2)">@hangxn ↗</a>`;
  }catch(e){line.textContent='GitHub: @hangxn · Project live: GEBUKARA, LINTARA, indxgams'}
})();

/* ===== v5: roaming Hangi + useful features ===== */
const hangi=document.getElementById('hangi'),hangiImg=document.getElementById('hangiImg'),
  hangiBubble=document.getElementById('hangiBubble'),hangiMenu=document.getElementById('hangiMenu');
let hx=innerWidth-170,hy=innerHeight*.32,tx=hx,ty=hy,menuOpen=false,gameOn=false,score=0,lastSay=0;
const sayLines=['Aku jalan-jalan dulu ya!','Ketuk aku buat menu berguna!',
  'Tekan layar, ada riak airnya!','Sudah lihat GEBUKARA, LINTARA, indxgams?',
  'CV hangxn bisa didownload loh.','Main tangkap bintang, yuk!','Scroll terus, aku temani!'];
function say(text,hold=3400){
  hangiBubble.textContent=text;hangiBubble.classList.remove('hide');lastSay=performance.now();
  clearTimeout(say._t);say._t=setTimeout(()=>{if(!menuOpen)hangiBubble.classList.add('hide')},hold);
}
function pickTarget(){
  const m=14,w=hangi.offsetWidth,h=hangi.offsetHeight;
  const zones=[
    [m+Math.random()*(innerWidth-w-m*2), innerHeight-h-m-Math.random()*70],
    [m, 104+Math.random()*(innerHeight-h-210)],
    [innerWidth-w-m, 104+Math.random()*(innerHeight-h-210)],
    [m+Math.random()*(innerWidth-w-m*2), 104+Math.random()*70]];
  [tx,ty]=zones[Math.floor(Math.random()*zones.length)];
}
pickTarget();
let wanderT=setInterval(()=>{if(!menuOpen&&!reduced)pickTarget()},3000);
setInterval(()=>{if(!menuOpen&&performance.now()-lastSay>9000)
  say(sayLines[Math.floor(Math.random()*sayLines.length)])},7000);
(function roam(){
  if(!menuOpen){
    hx+=(tx-hx)*.032;hy+=(ty-hy)*.032;
    const flip=(tx-hx)<-6?-1:1;
    hangi.style.transform=`translate(${hx}px,${hy}px)`;
    hangiImg.style.scale=`${flip} 1`;
  }
  requestAnimationFrame(roam);
})();
addEventListener('resize',()=>{hx=Math.min(hx,innerWidth-130);hy=Math.min(hy,innerHeight-160);pickTarget()});

function toggleMenu(force){
  menuOpen=force!==undefined?force:!menuOpen;
  hangiMenu.hidden=!menuOpen;
  if(menuOpen){hangiBubble.classList.add('hide');
    hangiImg.classList.remove('jump');void hangiImg.offsetWidth;hangiImg.classList.add('jump');
    spawnRipple(hx+hangi.offsetWidth/2,hy+hangi.offsetHeight,true);}
}
hangiImg.addEventListener('click',e=>{e.stopPropagation();toggleMenu()});
document.addEventListener('click',e=>{if(menuOpen&&!hangi.contains(e.target))toggleMenu(false)});
hangiImg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleMenu()}});

async function sharePortfolio(){
  const data={title:'hangxn — Muhamad Farhanudin',text:'Portofolio hangxn: adaptif, teknis, memimpin tim.',
    url:'https://hangxn.github.io/'};
  try{if(navigator.share)await navigator.share(data);
    else{await navigator.clipboard.writeText(data.url);say('Link portofolio tersalin!');}}
  catch(e){}
}
document.getElementById('menuShare')?.addEventListener('click',()=>{toggleMenu(false);sharePortfolio()});
document.getElementById('shareBtn')?.addEventListener('click',sharePortfolio);
document.getElementById('menuCopy')?.addEventListener('click',async()=>{
  toggleMenu(false);
  try{await navigator.clipboard.writeText('bisnis.farhanhgood@gmail.com');say('Email tersalin ✓')}
  catch(e){say('bisnis.farhanhgood@gmail.com')}});
document.getElementById('menuTop')?.addEventListener('click',()=>{
  toggleMenu(false);scrollTo({top:0,behavior:reduced?'auto':'smooth'});say('Meluncur ke atas!')});
hangiMenu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));

/* Section greetings */
const secLines={tentang:'Ini tentang hangxn!',kerja:'Pengalaman kerjanya lengkap!',
  project:'Tiga project live: GEBUKARA, LINTARA, indxgams!',kontak:'Mau hubungi? Di sini tempatnya!'};
const greetIO=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting&&secLines[e.target.id]&&scrollY>200)say(secLines[e.target.id],2600);
}),{rootMargin:'-45% 0px -50% 0px'});
Object.keys(secLines).forEach(id=>{const el=document.getElementById(id);if(el)greetIO.observe(el)});

/* Catch-the-star mini game */
const scoreBox=document.getElementById('hangiScore'),scoreVal=document.getElementById('scoreVal');
function spawnStar(){
  if(!gameOn)return;
  const st=document.createElement('div');st.className='star';st.textContent='⭐';
  st.style.left=(30+Math.random()*(innerWidth-90))+'px';
  st.style.top=(110+Math.random()*(innerHeight-260))+'px';
  document.body.appendChild(st);
  const kill=setTimeout(()=>{st.remove();spawnStar()},2600);
  st.addEventListener('pointerdown',e=>{
    e.stopPropagation();clearTimeout(kill);st.remove();
    score++;scoreVal.textContent=score;
    spawnRipple(e.clientX,e.clientY,true);
    if(score%5===0)say(`Hebat! Skor ${score} ⭐`,2200);
    spawnStar();
  });
}
document.getElementById('menuGame')?.addEventListener('click',()=>{
  toggleMenu(false);
  if(!gameOn){gameOn=true;score=0;scoreVal.textContent=0;scoreBox.hidden=false;
    say('Tangkap bintangnya! Ketuk menu lagi buat berhenti.',3600);spawnStar();}
  else{gameOn=false;scoreBox.hidden=true;
    document.querySelectorAll('.star').forEach(s=>s.remove());
    say(`Permainan selesai. Skor akhir ${score} ⭐`,3600);}
});

/* Live indxgams preview */
const liveToggle=document.getElementById('liveToggle'),liveFrame=document.getElementById('liveFrame');
liveToggle?.addEventListener('click',()=>{
  const open=liveFrame.hidden;
  liveFrame.hidden=!open;
  if(open&&!liveFrame.querySelector('iframe').src)
    liveFrame.querySelector('iframe').src='https://hangxn.github.io/indxgams/';
  liveToggle.textContent=open?'✕ Tutup preview live':'▶ Coba indxgams live di sini';
  if(open)say('Itu indxgams asli, bisa dicoba langsung!',3200);
});

/* Time greeting */
(()=>{const h=new Date().getHours();
  const g=h<11?'Selamat pagi!':h<15?'Selamat siang!':h<19?'Selamat sore!':'Selamat malam!';
  setTimeout(()=>say(`${g} Aku Hangi, aku jalan-jalan sendiri. Ketuk aku buat menu!`,4600),700);})();
