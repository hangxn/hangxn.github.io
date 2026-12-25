/* HANGXN® v8 — monochrome portfolio */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);

/* INVERT: flip black <-> white, persisted */
const invertBtn = $('#invertBtn');
function setInvert(on, save = true) {
  document.body.classList.toggle('inverted', on);
  invertBtn.setAttribute('aria-pressed', String(on));
  document.querySelector('meta[name="theme-color"]').content = on ? '#ffffff' : '#000000';
  if (save) try { localStorage.setItem('hangxn-invert', on ? '1' : '0'); } catch (e) {}
}
try { if (localStorage.getItem('hangxn-invert') === '1') setInvert(true, false); } catch (e) {}
function toggleInvert() {
  const on = !document.body.classList.contains('inverted');
  setInvert(on);
  toast(on ? 'Mode putih. Hitam jadi putih, putih jadi hitam.' : 'Mode hitam. Klasik.');
  say(on ? 'Wah, dunia kebalik! Keren kan?' : 'Balik ke hitam. Rumahku.');
}
invertBtn.addEventListener('click', toggleInvert);

/* Marquees */
const words = 'HANGXN® × GEBUKARA × LINTARA × INDXGAMS × TRENDARA × BOGOR, INDONESIA × CODE — BUILD — SHIP × ';
$('#marqueeTrack').innerHTML = `<span>${words.repeat(2)}</span><span>${words.repeat(2)}</span>`;
const foot = 'CODE — BUILD — SHIP — REPEAT — MONOCHROME BY DESIGN — NO COLOR WAS HARMED — ';
$('#marqueeFoot').innerHTML = `<span>${foot.repeat(2)}</span><span>${foot.repeat(2)}</span>`;

/* Role rotator */
const roles = ['Software Developer', 'Web Game Builder', 'Captain Housekeeping', 'Teknisi Servis HP', 'Android + AI Tools'];
let ri = 0;
setInterval(() => { ri = (ri + 1) % roles.length; $('#roleRotator').textContent = roles[ri]; }, 2600);

/* Scroll progress + reveal + counters */
addEventListener('scroll', () => {
  const h = document.documentElement;
  $('#progressBar').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
}, { passive: true });
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('.count').forEach((c) => {
    const end = +c.dataset.count; let n = 0;
    const t = setInterval(() => { c.textContent = ++n; if (n >= end) clearInterval(t); }, 160);
  });
  io.unobserve(e.target);
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* Live GitHub line */
fetch('https://api.github.com/users/hangxn').then((r) => r.json()).then((u) => {
  if (u && u.public_repos != null)
    $('#liveLine').textContent = `GITHUB LIVE → @hangxn · ${u.public_repos} repo publik · ${u.followers} followers · Bogor, Indonesia`;
}).catch(() => { $('#liveLine').textContent = 'GITHUB → @hangxn · github.com/hangxn'; });

/* Toast */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200);
}

/* Copy email + share */
async function copyEmail() {
  try { await navigator.clipboard.writeText('bisnis.farhanhgood@gmail.com'); toast('Email tersalin: bisnis.farhanhgood@gmail.com'); }
  catch (e) { toast('bisnis.farhanhgood@gmail.com'); }
}
async function share() {
  const data = { title: 'HANGXN® — Monochrome Portfolio', text: 'Portofolio hitam-putih hangxn: GEBUKARA, LINTARA, indxgams, TRENDARA.', url: 'https://hangxn.github.io/' };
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
  $('#liveToggle').textContent = open ? '✕ Tutup preview live' : '▶ Coba indxgams live di sini';
});

/* Clock + year */
function clock() {
  $('#clock').textContent = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace('.', ':');
}
clock(); setInterval(clock, 30000);
$('#year').textContent = new Date().getFullYear();

/* HANGI — small, roaming, monochrome */
const hangi = $('#hangi'), bubble = $('#hangiBubble'), menu = $('#hangiMenu');
let hx = innerWidth - 110, hy = innerHeight - 130, tx = hx, ty = hy, menuOpen = false, bubbleT;
function say(msg, ms = 3600) {
  bubble.textContent = msg; bubble.classList.add('show');
  clearTimeout(bubbleT); bubbleT = setTimeout(() => bubble.classList.remove('show'), ms);
}
function newTarget() {
  const s = hangi.offsetWidth;
  tx = 14 + Math.random() * Math.max(60, innerWidth - s - 28);
  ty = 96 + Math.random() * Math.max(60, innerHeight - s - 150);
}
function roam() {
  if (!menuOpen && !reduced) {
    hx += (tx - hx) * 0.016; hy += (ty - hy) * 0.016;
    if (Math.hypot(tx - hx, ty - hy) < 8) newTarget();
  }
  hangi.style.transform = `translate(${hx}px,${hy}px)`;
  requestAnimationFrame(roam);
}
hangi.style.transform = `translate(${hx}px,${hy}px)`;
roam(); setInterval(() => { if (!menuOpen) newTarget(); }, 3400);
setTimeout(() => say('Halo! Aku Hangi, sekarang hitam-putih. Ketuk aku buat menu!'), 1400);
const lines = ['Sudah coba tombol INVERT di atas?', 'GEBUKARA bisa dimainkan langsung, lho.', 'Hitam-putih itu bukan kurang warna. Itu pilihan.', 'Download CV-nya ada di menu aku.', '4 project live, semuanya dari Bogor.'];
setInterval(() => { if (!menuOpen && Math.random() < 0.55) say(lines[Math.floor(Math.random() * lines.length)]); }, 16000);

function toggleMenu(force) {
  menuOpen = force != null ? force : !menuOpen;
  menu.hidden = !menuOpen;
  if (menuOpen) bubble.classList.remove('show');
}
$('#hangiImg').addEventListener('click', () => toggleMenu());
$('#hangiImg').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMenu(); } });
document.addEventListener('click', (e) => { if (menuOpen && !hangi.contains(e.target)) toggleMenu(false); });
$('#menuCopy').addEventListener('click', () => { toggleMenu(false); copyEmail(); });
$('#menuShare').addEventListener('click', () => { toggleMenu(false); share(); });
$('#menuTop').addEventListener('click', () => { toggleMenu(false); scrollTo({ top: 0, behavior: 'smooth' }); });
$('#menuInvert').addEventListener('click', () => { toggleMenu(false); toggleInvert(); });
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggleMenu(false)));

/* Catch-the-star mini game */
let score = 0, gameOn = false;
$('#menuGame').addEventListener('click', () => {
  toggleMenu(false);
  if (gameOn) return;
  gameOn = true; score = 0;
  $('#hangiScore').hidden = false; $('#scoreVal').textContent = '0';
  say('Tangkap bintangnya! 20 detik, sebanyak-banyaknya.', 3000);
  const end = Date.now() + 20000;
  (function spawn() {
    if (Date.now() > end) {
      gameOn = false; $('#hangiScore').hidden = true;
      say(`Selesai! Skor kamu ${score} bintang. ${score >= 10 ? 'Hebat!' : 'Coba lagi yuk.'}`, 4200);
      return;
    }
    const star = document.createElement('div');
    star.className = 'star'; star.textContent = '★';
    star.style.left = (20 + Math.random() * (innerWidth - 80)) + 'px';
    star.style.top = (100 + Math.random() * (innerHeight - 200)) + 'px';
    document.body.appendChild(star);
    const kill = setTimeout(() => { star.remove(); spawn(); }, 1500);
    star.addEventListener('click', () => {
      clearTimeout(kill); star.remove();
      $('#scoreVal').textContent = ++score; spawn();
    });
  })();
});
