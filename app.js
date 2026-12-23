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
