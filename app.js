/* HANGXN® v9 — NOIR SIGNAL cinematic engine (vanilla, no robot) */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const $ = (s) => document.querySelector(s);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* PRELOADER counter -> curtain */
document.body.classList.add('loading');
(function preload() {
  const count = $('#preCount'), bar = $('#preBar'), pre = $('#preloader');
  if (reduced) { pre.remove(); document.body.classList.remove('loading'); document.body.classList.add('loaded'); return; }
  let n = 0; const t0 = performance.now();
  (function tick(now) {
    const p = clamp01((now - t0) / 1350);
    n = Math.round((1 - Math.pow(1 - p, 3)) * 100);
    count.textContent = n; bar.style.width = n + '%';
    if (p < 1) requestAnimationFrame(tick);
    else setTimeout(() => {
      pre.classList.add('done');
      document.body.classList.remove('loading');
      document.body.classList.add('loaded');
      setTimeout(() => pre.remove(), 1000);
    }, 140);
  })(t0);
})();

/* INVERT */
const invertBtn = $('#invertBtn');
function setInvert(on, save = true) {
  document.body.classList.toggle('inverted', on);
  invertBtn.setAttribute('aria-pressed', String(on));
  document.querySelector('meta[name="theme-color"]').content = on ? '#ffffff' : '#000000';
  if (save) try { localStorage.setItem('hangxn-invert', on ? '1' : '0'); } catch (e) {}
}
try { if (localStorage.getItem('hangxn-invert') === '1') setInvert(true, false); } catch (e) {}
invertBtn.addEventListener('click', () => {
  const on = !document.body.classList.contains('inverted');
  setInvert(on);
  toast(on ? 'Mode putih. Dunia kebalik.' : 'Mode hitam. NOIR SIGNAL.');
});

/* Marquees (velocity-reactive in main loop) */
const words = 'HANGXN® × GEBUKARA × LINTARA × INDXGAMS × TRENDARA × BOGOR, INDONESIA × ';
$('#marqueeTrack').innerHTML = `<span>${words.repeat(3)}</span><span>${words.repeat(3)}</span>`;
const foot = 'CODE — BUILD — SHIP — REPEAT — NOIR SIGNAL — MONOCHROME BY DESIGN — ';
$('#marqueeFoot').innerHTML = `<span>${foot.repeat(3)}</span><span>${foot.repeat(3)}</span>`;

/* Role rotator with scramble */
const roles = ['Software Developer', 'Web Game Builder', 'Captain Housekeeping', 'Teknisi Servis HP', 'Android + AI Tools'];
let ri = 0;
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#×/\\';
function scramble(el, text) {
  if (reduced) { el.textContent = text; return; }
  let frame = 0; const total = 18;
  (function step() {
    frame++;
    el.textContent = text.split('').map((c, i) =>
      c === ' ' || i < (frame / total) * text.length ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
    ).join('');
    if (frame < total) requestAnimationFrame(step); else el.textContent = text;
  })();
}
setInterval(() => { ri = (ri + 1) % roles.length; scramble($('#roleRotator'), roles[ri]); }, 2800);

/* Statement word scrub setup */
const statement = $('#statement');
statement.innerHTML = statement.textContent.trim().split(/\s+/)
  .map((w) => `<span class="w">${w}</span>`).join(' ');
const wordsEls = statement.querySelectorAll('.w');

/* Reveal + counters + heading scramble */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('.count').forEach((c) => {
    const end = +c.dataset.count; let n = 0;
    const t = setInterval(() => { c.textContent = ++n; if (n >= end) clearInterval(t); }, 150);
  });
  io.unobserve(e.target);
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
const ioScr = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { scramble(e.target, e.target.textContent.trim()); ioScr.unobserve(e.target); }
}), { threshold: 0.4 });
document.querySelectorAll('[data-scramble]').forEach((el) => ioScr.observe(el));

/* Live GitHub line */
fetch('https://api.github.com/users/hangxn').then((r) => r.json()).then((u) => {
  if (u && u.public_repos != null)
    $('#liveLine').textContent = `GITHUB LIVE → @hangxn · ${u.public_repos} repo publik · ${u.followers} followers · Bogor, Indonesia`;
}).catch(() => { $('#liveLine').textContent = 'GITHUB → @hangxn · github.com/hangxn'; });

/* Toast / copy / share */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200);
}
async function copyEmail() {
  try { await navigator.clipboard.writeText('bisnis.farhanhgood@gmail.com'); toast('Email tersalin: bisnis.farhanhgood@gmail.com'); }
  catch (e) { toast('bisnis.farhanhgood@gmail.com'); }
}
async function share() {
  const data = { title: 'HANGXN® — NOIR SIGNAL', text: 'Portofolio sinematik hitam-putih hangxn: GEBUKARA, LINTARA, indxgams, TRENDARA.', url: 'https://hangxn.github.io/' };
  try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(data.url); toast('Link portofolio tersalin.'); } }
  catch (e) {}
}
$('#copyEmail').addEventListener('click', copyEmail);
$('#shareBtn').addEventListener('click', share);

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

/* Custom cursor + magnetic + tilt (desktop) */
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
if (fine && !reduced) {
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.querySelectorAll('a,button,.chips li').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      $('#cursorRing').classList.add('grow');
      $('#cursorLabel').textContent = el.closest('.hcard') ? 'OPEN' : '';
    });
    el.addEventListener('pointerleave', () => $('#cursorRing').classList.remove('grow'));
  });
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.28}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
  document.querySelectorAll('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${px * 7}deg) rotateX(${-py * 7}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
  /* Hero mouse parallax */
  $('#hero').addEventListener('pointermove', (e) => {
    const px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5;
    $('#heroArt').style.translate = `${px * -26}px ${py * -18}px`;
    document.querySelector('.hero-title').style.translate = `${px * 14}px ${py * 10}px`;
  }, { passive: true });
}

/* MAIN SCROLL ENGINE: parallax, statement scrub, horizontal gallery,
   timeline fill, velocity marquee, footer giant, progress, cursor lerp */
const heroBg = document.querySelector('.hero-bg');
const hwrap = $('#project'), htrack = $('#htrack'), hBar = $('#hProgressBar');
const tl = $('#timeline'), tlFill = $('#tlFill');
const tracks = document.querySelectorAll('.marquee-track');
let lastY = scrollY, vel = 0, mPos = [0, 0];
function loop() {
  const y = scrollY, vh = innerHeight;
  vel += ((y - lastY) - vel) * 0.12; lastY = y;
  const doc = document.documentElement;
  $('#progressBar').style.width = (y / (doc.scrollHeight - vh) * 100) + '%';
  if (!reduced) {
    /* hero parallax scrub */
    if (y < vh * 1.2) {
      heroBg.style.transform = `translateY(${y * 0.32}px) scale(${1 + y / vh * 0.14})`;
      document.querySelector('.hero-content').style.opacity = String(1 - clamp01(y / (vh * 0.85)) * 0.9);
    }
    /* statement word scrub */
    const sr = statement.getBoundingClientRect();
    const sp = clamp01((vh * 0.88 - sr.top) / (sr.height + vh * 0.35));
    const on = Math.floor(sp * wordsEls.length);
    wordsEls.forEach((w, i) => w.classList.toggle('on', i < on));
    /* horizontal gallery */
    const hr = hwrap.getBoundingClientRect();
    const hp = clamp01(-hr.top / (hwrap.offsetHeight - vh));
    const maxX = Math.max(0, htrack.scrollWidth - innerWidth);
    htrack.style.transform = `translateX(${-hp * maxX}px)`;
    hBar.style.width = (hp * 100) + '%';
    /* timeline fill */
    const tr = tl.getBoundingClientRect();
    tlFill.style.height = (clamp01((vh * 0.75 - tr.top) / tr.height) * 100) + '%';
    /* velocity marquee */
    tracks.forEach((t, i) => {
      const dir = i === 0 ? -1 : 1;
      mPos[i] += dir * (1.1 + Math.min(Math.abs(vel) * 0.55, 14));
      const half = t.scrollWidth / 2;
      if (mPos[i] <= -half) mPos[i] += half;
      if (mPos[i] > 0) mPos[i] -= half;
      t.style.transform = `translateX(${mPos[i]}px) skewX(${Math.max(-9, Math.min(9, vel * -0.35))}deg)`;
    });
    /* footer giant drift */
    const fg = $('#footerGiant'), fr = fg.getBoundingClientRect();
    if (fr.top < vh) fg.style.transform = `translateX(${(clamp01((vh - fr.top) / vh) - 0.5) * -70}px)`;
    /* cursor lerp */
    if (fine) {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      $('#cursorDot').style.translate = `${mx}px ${my}px`;
      $('#cursorRing').style.translate = `${rx}px ${ry}px`;
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
