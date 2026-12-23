const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* Split hero title into letters */
document.querySelectorAll('.split').forEach((el) => {
  el.innerHTML = [...el.textContent].map((c, i) =>
    `<span class="ch" style="--i:${i}">${c}</span>`).join('');
});

/* Preloader counter + curtain */
(() => {
  const pre = document.getElementById('preloader');
  const count = document.getElementById('preCount');
  const bar = document.getElementById('preBar');
  if (reduced) { document.body.classList.add('loaded'); return; }
  let n = 0;
  const iv = setInterval(() => {
    n = Math.min(100, n + Math.ceil(Math.random() * 14));
    count.textContent = n; bar.style.width = n + '%';
    if (n >= 100) {
      clearInterval(iv);
      setTimeout(() => { pre.classList.add('done'); document.body.classList.add('loaded'); }, 180);
      setTimeout(() => pre.remove(), 1300);
    }
  }, 55);
})();

/* Custom cursor */
if (matchMedia('(pointer:fine)').matches && !reduced) {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  (function cur() {
    rx = lerp(rx, mx, .16); ry = lerp(ry, my, .16);
    dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(cur);
  })();
  document.querySelectorAll('a,button,.chips li,.job').forEach((el) => {
    el.addEventListener('pointerenter', () => ring.classList.add('grow'));
    el.addEventListener('pointerleave', () => ring.classList.remove('grow'));
  });
}

/* Magnetic buttons */
if (matchMedia('(pointer:fine)').matches && !reduced) {
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .28}px,${(e.clientY - r.top - r.height / 2) * .28}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* Scroll reveals */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .14 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* Heading scramble */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ<>/\\#*+';
document.querySelectorAll('.scramble').forEach((el) => {
  const final = el.textContent;
  new IntersectionObserver((es, obs) => es.forEach((e) => {
    if (!e.isIntersecting || reduced) return;
    obs.disconnect();
    let frame = 0;
    const iv = setInterval(() => {
      frame++;
      el.textContent = [...final].map((c, i) =>
        c === ' ' || i < frame * 1.4 ? c : GLYPHS[Math.random() * GLYPHS.length | 0]).join('');
      if (frame * 1.4 >= final.length) { el.textContent = final; clearInterval(iv); }
    }, 34);
  }), { threshold: .5 }).observe(el);
});

/* Counters */
document.querySelectorAll('.count').forEach((el) => {
  new IntersectionObserver((es, obs) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    const target = +el.dataset.count; let n = 0;
    const iv = setInterval(() => { el.textContent = ++n; if (n >= target) clearInterval(iv); }, 160);
  }), { threshold: .6 }).observe(el);
});

/* About word scrub */
const about = document.getElementById('aboutScrub');
if (about) about.innerHTML = about.textContent.trim().split(/\s+/)
  .map((w) => `<span class="w">${w}</span>`).join(' ');
const aboutWords = about ? [...about.querySelectorAll('.w')] : [];

/* Main scroll engine: smoothed scrub like GSAP ScrollTrigger */
const heroWrap = document.getElementById('heroWrap');
const orb = document.getElementById('orb');
const heroIntro = document.getElementById('heroIntro');
const shapes = [...document.querySelectorAll('.shape')];
const projectWrap = document.getElementById('projectWrap');
const phone = document.getElementById('phone');
const timelineLine = document.getElementById('timelineLine');
const progressBar = document.getElementById('progressBar');
const marquee = document.getElementById('marqueeTrack');
let heroP = 0, projP = 0, mx2 = 0, lastY = scrollY, vel = 0, tiltX = 0, tiltY = 0, tTiltX = 0, tTiltY = 0;

addEventListener('pointermove', (e) => {
  tTiltY = (e.clientX / innerWidth - .5) * 16;
  tTiltX = (e.clientY / innerHeight - .5) * -12;
}, { passive: true });

function sectionProgress(el) {
  const r = el.getBoundingClientRect();
  return clamp01(-r.top / Math.max(1, r.height - innerHeight));
}

function tick() {
  const y = scrollY;
  vel = lerp(vel, y - lastY, .12); lastY = y;

  /* progress bar */
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.width = (max > 0 ? y / max * 100 : 0) + '%';

  /* velocity marquee */
  if (marquee && !reduced) {
    mx2 -= 1.1 + Math.min(14, Math.abs(vel) * .55);
    const half = marquee.scrollWidth / 2;
    if (-mx2 >= half) mx2 += half;
    marquee.style.transform = `translateX(${mx2}px) skewX(${Math.max(-8, Math.min(8, vel * -.25))}deg)`;
  }

  if (!reduced) {
    /* hero scrub */
    heroP = lerp(heroP, sectionProgress(heroWrap), .085);
    const p = heroP;
    orb.style.transform =
      `translateY(${Math.sin(p * Math.PI) * -46 + p * 150}px) rotate(${p * 130}deg) scale(${1 + Math.sin(p * Math.PI) * .16 - p * .22})`;
    shapes.forEach((s, i) => {
      s.style.strokeDashoffset = 1600 * (1 - clamp01(p * 1.7));
      s.style.transform = `translateX(${(i ? 1 : -1) * p * 130}px)`;
      s.style.opacity = 1 - clamp01((p - .62) * 2.6);
    });
    heroIntro.style.opacity = clamp01((p - .3) * 2.6);
    heroIntro.style.transform = `translateY(${(1 - clamp01((p - .3) * 2.6)) * 46}px)`;

    /* about words */
    if (aboutWords.length) {
      const r = about.getBoundingClientRect();
      const ap = clamp01((innerHeight * .88 - r.top) / (r.height + innerHeight * .35));
      const lit = Math.floor(ap * aboutWords.length);
      aboutWords.forEach((w, i) => { w.style.opacity = i < lit ? 1 : .14; });
    }

    /* timeline draw */
    if (timelineLine) {
      const r = timelineLine.parentElement.getBoundingClientRect();
      timelineLine.style.transform =
        `scaleY(${clamp01((innerHeight * .8 - r.top) / r.height)})`;
    }

    /* project scrub + phone tilt */
    projP = lerp(projP, sectionProgress(projectWrap), .085);
    tiltX = lerp(tiltX, tTiltX, .06); tiltY = lerp(tiltY, tTiltY, .06);
    if (phone) phone.style.transform =
      `rotateX(${tiltX}deg) rotateY(${tiltY + (projP - .5) * -22}deg) translateY(${(projP - .5) * -56}px) scale(${.92 + Math.sin(projP * Math.PI) * .1})`;
  }
  requestAnimationFrame(tick);
}
tick();

/* Copy email + toast */
const toast = document.getElementById('toast');
document.getElementById('copyEmail')?.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('bisnis.farhanhgood@gmail.com'); toast.textContent = 'Email tersalin ✓'; }
  catch { toast.textContent = 'bisnis.farhanhgood@gmail.com'; }
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2400);
});

document.getElementById('year').textContent = new Date().getFullYear();
