// Scroll reveal
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }),
  { threshold: 0.15 }
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Hero parallax: artwork drifts slightly against scroll and pointer
const art = document.querySelector('.hero-art');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (art && !reduced) {
  let px = 0, py = 0;
  addEventListener('pointermove', (e) => {
    px = (e.clientX / innerWidth - 0.5) * 18;
    py = (e.clientY / innerHeight - 0.5) * 12;
  }, { passive: true });
  const tick = () => {
    const s = Math.min(scrollY, innerHeight) * 0.18;
    art.style.transform = `translate(${px}px, ${py + s}px) scale(1.06)`;
    requestAnimationFrame(tick);
  };
  tick();
}

document.getElementById('year').textContent = new Date().getFullYear();
