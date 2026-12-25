/* HANGXN® v11 — NOIR ATELIER smooth engine (vanilla) */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* Marquee */
const words = 'GEBUKARA <em>—</em> LINTARA <em>—</em> INDXGAMS <em>—</em> TRENDARA <em>—</em> Bogor, Indonesia <em>—</em> ';
$('#marqueeTrack').innerHTML = `<span>${words.repeat(2)}</span><span>${words.repeat(2)}</span>`;

/* Role rotator — gentle fade */
const roles = ['Software Developer', 'Web Game Builder', 'Captain Housekeeping', 'Teknisi Servis HP', 'Android + AI Tools'];
let ri = 0; const roleEl = $('#roleRotator');
setInterval(() => {
  roleEl.classList.add('swap');
  setTimeout(() => { ri = (ri + 1) % roles.length; roleEl.textContent = roles[ri]; roleEl.classList.remove('swap'); }, 460);
}, 3200);

/* Statement word fade setup */
const statement = $('#statement');
statement.innerHTML = statement.textContent.trim().split(/\s+/)
  .map((w) => `<span class="w">${w}</span>`).join(' ');
const wordEls = statement.querySelectorAll('.w');

/* Reveal + heading lines + counters */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('.line').forEach((l, i) => { l.style.setProperty('--d', (i * 0.14) + 's'); l.classList.add('in'); });
  e.target.querySelectorAll('.count').forEach((c) => {
    const end = +c.dataset.count, t0 = performance.now();
    (function tick(now) {
      const p = clamp01((now - t0) / 1400);
      c.textContent = Math.round((1 - Math.pow(1 - p, 3)) * end);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  });
  io.unobserve(e.target);
}), { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.rv, .rv-img, .section-head, .contact-content').forEach((el) => io.observe(el));
/* Hero lines on load */
requestAnimationFrame(() => setTimeout(() => {
  document.querySelectorAll('.hero .line').forEach((l, i) => { l.style.setProperty('--d', (i * 0.16) + 's'); l.classList.add('in'); });
  document.querySelectorAll('.hero .rv, .hero .rv-img').forEach((el) => el.classList.add('in'));
}, 60));

/* Live GitHub line */
fetch('https://api.github.com/users/hangxn').then((r) => r.json()).then((u) => {
  if (u && u.public_repos != null)
    $('#liveLine').textContent = `GitHub — @hangxn · ${u.public_repos} repo publik · ${u.followers} followers`;
}).catch(() => { $('#liveLine').textContent = 'GitHub — @hangxn · github.com/hangxn'; });

/* Toast / copy / share */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200);
}
$('#copyEmail').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('bisnis.farhanhgood@gmail.com'); toast('Email tersalin.'); }
  catch (e) { toast('bisnis.farhanhgood@gmail.com'); }
});
$('#shareBtn').addEventListener('click', async () => {
  const data = { title: 'HANGXN® — Muhamad Farhanudin', text: 'Portofolio hangxn: GEBUKARA, LINTARA, indxgams, TRENDARA.', url: 'https://hangxn.github.io/' };
  try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(data.url); toast('Link portofolio tersalin.'); } }
  catch (e) {}
});

/* Live indxgams preview */
$('#liveToggle').addEventListener('click', () => {
  const f = $('#liveFrame'); const open = f.hidden;
  if (open && !f.querySelector('iframe').src) f.querySelector('iframe').src = 'https://hangxn.github.io/indxgams/';
  f.hidden = !open;
  $('#liveToggle').textContent = open ? 'Tutup preview live' : 'Preview live di sini';
  if (open) f.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

/* Clock + year */
function clock() {
  $('#clock').textContent = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace('.', ':');
}
clock(); setInterval(clock, 30000);
$('#year').textContent = new Date().getFullYear();

/* SMOOTH SCROLL ENGINE — lerped scroll drives parallax, statement,
   stacking-card scale, footer drift, progress, nav shadow */
const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
const cards = [...document.querySelectorAll('.card')];
let smoothY = scrollY;
function loop() {
  smoothY += (scrollY - smoothY) * (reduced ? 1 : 0.085);
  const y = smoothY, vh = innerHeight, doc = document.documentElement;
  $('#progressBar').style.width = (scrollY / Math.max(1, doc.scrollHeight - vh) * 100) + '%';
  $('#nav').classList.toggle('scrolled', scrollY > 40);
  if (!reduced) {
    parallaxEls.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh; /* -1..1ish */
      const amt = parseFloat(el.dataset.parallax) * 100;
      el.style.translate = `0 ${(-p * amt).toFixed(1)}px`;
    });
    const sr = statement.getBoundingClientRect();
    const sp = clamp01((vh * 0.86 - sr.top) / (sr.height + vh * 0.32));
    const on = Math.floor(sp * wordEls.length);
    wordEls.forEach((w, i) => w.classList.toggle('on', i < on));
    cards.forEach((card, i) => {
      const next = cards[i + 1]; if (!next) return;
      const nr = next.getBoundingClientRect();
      const p = clamp01((vh - nr.top) / vh);
      const s = 1 - p * 0.055;
      card.style.transform = `scale(${s.toFixed(4)})`;
      card.style.filter = `brightness(${(1 - p * 0.22).toFixed(3)})`;
    });
    const fg = $('#footerGiant'), fr = fg.getBoundingClientRect();
    if (fr.top < vh) fg.style.transform = `translateX(${((clamp01((vh - fr.top) / vh) - 0.5) * -56).toFixed(1)}px)`;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* Hero spotlight follows pointer, lerped */
(function spot(){
  const el=document.getElementById('heroSpot'), hero=document.getElementById('hero');
  if(!el||!hero||reduced) return;
  let tx=innerWidth*.72, ty=innerHeight*.34, x=tx, y=ty;
  hero.addEventListener('pointermove',(e)=>{const r=hero.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;},{passive:true});
  (function move(){x+=(tx-x)*.06;y+=(ty-y)*.06;el.style.left=x+'px';el.style.top=y+'px';requestAnimationFrame(move);})();
})();
