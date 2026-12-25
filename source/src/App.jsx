import { useEffect, useRef, useState } from 'react';
import {
  motion, AnimatePresence, useScroll, useSpring, useTransform,
  useMotionValue, useInView, animate,
} from 'framer-motion';

const EASE = [0.22, 0.61, 0.21, 1];
const ROLES = ['Software Developer', 'Web Game Builder', 'Captain Housekeeping', 'Teknisi Servis HP', 'Android + AI Tools'];
const PROJECTS = [
  { no: '01', kind: 'Game web', title: 'GEBUKARA', shade: 'bg-[#101010]', img: '/assets/noir-ring.webp',
    desc: 'Metroidvania “24 Jam Menuju Hidup”: tujuh dunia bab, 38 monster, bos terakhir MARA. Main langsung di browser HP, tanpa install.',
    tags: ['Metroidvania', 'Canvas', '7 dunia'], cta: 'Main sekarang',
    href: 'https://hangxn.github.io/gebukara-pixel-open-world/?v=74', repo: 'https://github.com/hangxn/gebukara-pixel-open-world' },
  { no: '02', kind: 'Aplikasi PWA', title: 'LINTARA', shade: 'bg-[#1b1b1b]', img: '/assets/hero-chrome.webp',
    desc: 'Satu aplikasi untuk Facebook, Instagram, Threads, dan X: feed gabungan, composer multi-platform, bisa di-install dan jalan offline.',
    tags: ['PWA', 'Feed gabungan', 'Offline'], cta: 'Buka aplikasi',
    href: 'https://hangxn.github.io/lintara/', repo: 'https://github.com/hangxn/lintara' },
  { no: '03', kind: 'Website', title: 'INDXGAMS', shade: 'bg-[#101010]', img: '/assets/silk.webp', flip: true, preview: true,
    desc: 'Website download game Android Material 3 murni, cuma ~35 KB gzipped. Tema dinamis, pencarian cepat, komentar per game.',
    tags: ['Material 3', '35 KB', 'GitHub Pages'], cta: 'Kunjungi',
    href: 'https://hangxn.github.io/indxgams/', repo: 'https://github.com/hangxn/indxgams' },
  { no: '04', kind: 'Dashboard data', title: 'TRENDARA', shade: 'bg-[#1b1b1b]', img: '/assets/hero-chrome.webp', flip: true,
    desc: 'Analisis forex & saham: skor sinyal, rencana entry/SL/TP berbasis ATR, kalkulator risiko, dan panel AI.',
    tags: ['Forex', 'Saham', 'Panel AI'], cta: 'Buka dashboard',
    href: 'https://hangxn.github.io/trendara-forex-saham/', repo: 'https://github.com/hangxn/trendara-forex-saham' },
];
const JOBS = [
  { years: '2023 — 2025', title: 'Captain Housekeeping', place: "D'Sawah Resto & Resort",
    desc: 'Memimpin tim housekeeping menjaga kebersihan, kerapihan, dan kenyamanan area resort. Membagi tugas harian, memastikan standar operasional berjalan, dan mengawasi inventaris serta kebutuhan operasional.' },
  { years: '2022 — 2023', title: 'Finishing Produk', place: 'Next Conveksi Sablon',
    desc: 'Menyelesaikan proses finishing produk sablon sesuai standar kualitas perusahaan dan mengecek hasil akhir sebelum distribusi ke pelanggan.' },
  { years: '2020 — 2022', title: 'Teknisi Servis Handphone', place: 'Mimik Cell',
    desc: 'Perbaikan hardware dan software handphone, serta layanan konsultasi dan solusi teknis kepada pelanggan.' },
];
const SKILLS = ['Kepemimpinan tim', 'Kerja tim', 'Kemampuan analitis', 'Adaptif', 'Inventaris & operasional',
  'Servis hardware & software HP', 'Microsoft Office', 'Canva', 'JavaScript', 'React', 'Tailwind CSS', 'Framer Motion', 'AI tools', 'Figma'];

function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div className={className}
      initial={{ opacity: 0, y: 38 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-6% 0px' }}
      transition={{ duration: 1.05, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

function Line({ children, delay = 0 }) {
  return (
    <motion.span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]"
      initial="hidden" whileInView="show" viewport={{ once: true, margin: '-6% 0px' }}>
      <motion.span className="block"
        variants={{ hidden: { y: '112%' }, show: { y: 0, transition: { duration: 1.15, delay, ease: EASE } } }}>
        {children}
      </motion.span>
    </motion.span>
  );
}

function Counter({ to, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, { duration: 1.5, ease: EASE, onUpdate: (v) => setVal(Math.round(v)) });
    return () => controls.stop();
  }, [inView, to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

function ParallaxImg({ src, alt = '', className = '', amount = 42, flip = false }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [-amount, amount]);
  const smoothY = useSpring(y, { stiffness: 90, damping: 24, mass: 0.4 });
  return (
    <div ref={ref} className="h-full w-full overflow-hidden">
      <motion.img src={src} alt={alt} loading="lazy"
        style={{ y: smoothY, scaleX: flip ? -1 : 1 }}
        className={`h-[118%] w-full object-cover ${className}`} />
    </div>
  );
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }} className="inline">{children} </motion.span>;
}

function Statement() {
  const ref = useRef(null);
  const text = 'Individu adaptif dengan pengalaman di berbagai bidang, dari teknisi servis handphone hingga kepemimpinan tim di industri perhotelan. Sekarang membangun produk digital sendiri: bersih, ringan, dan benar-benar dipakai.';
  const words = text.split(' ');
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.86', 'end 0.45'] });
  return (
    <p ref={ref} className="font-serif text-[clamp(29px,4.4vw,54px)] font-medium leading-[1.38] max-w-[1040px]">
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
      ))}
    </p>
  );
}

function ProjectCard({ p, i, total, onPreview }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, i === total - 1 ? 1 : 0.94]);
  const brightness = useTransform(scrollYProgress, [0, 1], [1, i === total - 1 ? 1 : 0.72]);
  const filter = useTransform(brightness, (b) => `brightness(${b})`);
  return (
    <motion.article ref={ref} style={{ scale, filter, top: 92 + i * 14 }}
      className={`sticky ${p.shade} border border-[#2b2b2b] rounded-[32px] overflow-hidden grid md:grid-cols-[1.05fr_.95fr] min-h-0 md:min-h-[min(72vh,640px)] shadow-[0_-18px_60px_rgba(0,0,0,.5)] origin-top`}>
      <div className="relative p-[clamp(34px,4.6vw,64px)] flex flex-col justify-center overflow-hidden">
        <span aria-hidden="true" className="absolute -right-2 -top-8 font-serif font-bold text-[190px] leading-none text-white/[0.045] select-none">{p.no}</span>
        <p className="font-mono text-xs tracking-[3px] uppercase opacity-55">{p.no} — {p.kind}</p>
        <h3 className="font-serif font-bold text-[clamp(44px,6vw,84px)] leading-[1.02] my-4">{p.title}</h3>
        <p className="leading-[1.78] text-[16.5px] opacity-80 max-w-[470px]">{p.desc}</p>
        <ul className="flex flex-wrap gap-[9px] my-7">
          {p.tags.map((t) => (
            <li key={t} className="font-mono text-[11px] tracking-[1.5px] uppercase border border-white/40 rounded-full px-[14px] py-[7px]">{t}</li>
          ))}
        </ul>
        <div className="flex gap-6 items-center flex-wrap">
          <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            className="bg-white text-black border border-white rounded-full px-[26px] py-[14px] text-sm font-bold"
            href={p.href} target="_blank" rel="noopener">{p.cta}</motion.a>
          {p.preview && (
            <button type="button" onClick={onPreview}
              className="text-sm font-bold underline underline-offset-[5px] decoration-1 hover:opacity-55 transition-opacity">
              Preview live di sini
            </button>
          )}
          <a className="text-sm font-bold underline underline-offset-[5px] decoration-1 hover:opacity-55 transition-opacity"
            href={p.repo} target="_blank" rel="noopener">Lihat repo ↗</a>
        </div>
      </div>
      <figure className="relative min-h-[230px] md:min-h-[320px] order-first md:order-none overflow-hidden group">
        <ParallaxImg src={p.img} flip={p.flip} amount={34} className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.05]" />
      </figure>
    </motion.article>
  );
}

export default function App() {
  const [role, setRole] = useState(0);
  const [toast, setToast] = useState('');
  const [live, setLive] = useState(false);
  const [gh, setGh] = useState('Memuat data GitHub…');
  const [clock, setClock] = useState('--:--');
  const [navHidden, setNavHidden] = useState(false);
  const toastTimer = useRef(null);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.3 });

  const heroRef = useRef(null);
  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const watermarkX = useTransform(heroP, [0, 1], ['-50%', '-58%']);
  const heroTextY = useTransform(heroP, [0, 1], [0, 90]);
  const heroOpacity = useTransform(heroP, [0, 0.9], [1, 0.25]);

  const spotX = useMotionValue(900); const spotY = useMotionValue(320);
  const spotXS = useSpring(spotX, { stiffness: 55, damping: 18 });
  const spotYS = useSpring(spotY, { stiffness: 55, damping: 18 });

  const footerRef = useRef(null);
  const { scrollYProgress: footP } = useScroll({ target: footerRef, offset: ['start end', 'end end'] });
  const footerX = useTransform(footP, [0, 1], [28, -28]);

  useEffect(() => {
    const t = setInterval(() => setRole((r) => (r + 1) % ROLES.length), 3200);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    fetch('https://api.github.com/users/hangxn').then((r) => r.json()).then((u) => {
      if (u && u.public_repos != null) setGh(`GitHub — @hangxn · ${u.public_repos} repo publik · ${u.followers} followers`);
    }).catch(() => setGh('GitHub — @hangxn · github.com/hangxn'));
    const tick = () => setClock(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace('.', ':'));
    tick(); const t = setInterval(tick, 30000);
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setNavHidden(y > 520 && y > lastY + 4);
      if (y < lastY - 4 || y <= 520) setNavHidden(false);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearInterval(t); window.removeEventListener('scroll', onScroll); };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText('bisnis.farhanhgood@gmail.com'); showToast('Email tersalin.'); }
    catch { showToast('bisnis.farhanhgood@gmail.com'); }
  };
  const share = async () => {
    const data = { title: 'HANGXN® — Muhamad Farhanudin', text: 'Portofolio hangxn: GEBUKARA, LINTARA, indxgams, TRENDARA.', url: 'https://hangxn.github.io/' };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); showToast('Link portofolio tersalin.'); }
    } catch { /* dibatalkan pengguna */ }
  };

  const btnSolid = 'bg-white text-black border border-white rounded-full px-[26px] py-[14px] text-sm font-bold inline-block';
  const btnGhost = 'border border-white/60 text-white rounded-full px-[26px] py-[14px] text-sm font-bold inline-block hover:bg-white hover:text-black transition-colors duration-500';
  const label = 'font-mono text-xs tracking-[3px] uppercase opacity-55 mb-[30px]';
  const wrap = 'max-w-[1280px] mx-auto';
  const sectionPad = 'px-[clamp(22px,5vw,72px)] py-[clamp(90px,12vw,160px)]';

  return (
    <div className="bg-[#050505] text-white font-sans overflow-x-hidden">
      <motion.div style={{ scaleX: progress }} className="fixed top-0 left-0 right-0 h-[2px] bg-white origin-left z-[120]" />
      <div aria-hidden="true" className="fixed left-[18px] top-1/2 -translate-y-1/2 rotate-180 [writing-mode:vertical-rl] font-mono text-[10.5px] tracking-[4px] text-[#5f5f5f] z-[60] pointer-events-none max-[1100px]:hidden">
        HANGXN® — BOGOR, INDONESIA — EST. 2026
      </div>

      <motion.header
        animate={{ y: navHidden ? -96 : 0, opacity: navHidden ? 0 : 1 }}
        transition={{ duration: 0.55, ease: EASE }}
        className="fixed top-[14px] left-[clamp(14px,5vw,72px)] right-[clamp(14px,5vw,72px)] z-[100] flex items-center gap-[22px] px-[18px] py-[10px] rounded-full border border-[#2b2b2b] bg-black/70 backdrop-blur-2xl shadow-[0_18px_44px_rgba(0,0,0,.5)]">
        <a href="#atas" className="flex items-center gap-[10px] font-extrabold tracking-[2px] text-[15px]">
          <img src="/assets/logo.svg" alt="" width="34" height="34" className="rounded-full" />
          <span>HANGXN<sup>®</sup></span>
        </a>
        <nav className="hidden md:flex gap-[26px] ml-auto text-[13px] font-semibold" aria-label="Navigasi utama">
          {[['Tentang', '#tentang'], ['Project', '#project'], ['Pengalaman', '#kerja'], ['Kontak', '#kontak']].map(([t, h]) => (
            <a key={h} href={h} className="opacity-60 hover:opacity-100 transition-opacity duration-300">{t}</a>
          ))}
        </nav>
        <motion.a whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
          className="ml-auto md:ml-0 whitespace-nowrap text-[13px] font-bold border-[1.5px] border-white rounded-full px-[18px] py-[9px] hover:bg-white hover:text-black transition-colors duration-500"
          href="https://wa.me/62895803227792" target="_blank" rel="noopener">Hubungi saya</motion.a>
      </motion.header>

      <main id="atas">
        {/* HERO */}
        <section ref={heroRef} className="relative max-w-[1400px] mx-auto px-[clamp(22px,5vw,72px)] pt-[150px] max-md:pt-[118px] pb-[34px]"
          onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); spotX.set(e.clientX - r.left); spotY.set(e.clientY - r.top); }}>
          <motion.div aria-hidden="true" style={{ x: watermarkX }}
            className="absolute top-[96px] left-1/2 z-0 font-serif font-bold text-[clamp(120px,22vw,330px)] leading-none whitespace-nowrap outline-text select-none pointer-events-none">
            HANGXN
          </motion.div>
          <motion.div aria-hidden="true" style={{ left: spotXS, top: spotYS }}
            className="absolute z-0 w-[640px] h-[640px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,rgba(255,255,255,.13),transparent_62%)]" />
          <div className="relative z-[1] grid md:grid-cols-[1.15fr_.85fr] gap-[clamp(30px,5vw,80px)] items-center">
            <motion.div style={{ y: heroTextY, opacity: heroOpacity }}>
              <Reveal><p className="font-mono text-xs tracking-[3px] uppercase text-[#a3a3a3] mb-7">Muhamad Farhanudin — Bogor, Indonesia</p></Reveal>
              <h1 className="font-serif font-medium text-[clamp(52px,7.6vw,116px)] leading-[1.04]">
                <Line>Hangxn,</Line>
                <Line delay={0.16}><em className="silver-text">developer</em> &amp;</Line>
                <Line delay={0.32}>pembuat produk.</Line>
              </h1>
              <Reveal delay={0.35}>
                <p className="mt-[30px] text-[17px] text-[#a3a3a3]">Saat ini fokus sebagai{' '}
                  <span className="relative inline-block sm:min-w-[190px] align-bottom">
                    <AnimatePresence mode="wait">
                      <motion.span key={role} className="inline-block text-white font-extrabold"
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.45, ease: EASE }}>
                        {ROLES[role]}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </p>
              </Reveal>
              <Reveal delay={0.45}>
                <p className="max-w-[540px] text-[#a3a3a3] text-[17px] leading-[1.75] mt-4">
                  Adaptif, teknis, dan terbiasa memimpin tim. Dari servis handphone dan memimpin tim housekeeping resort,
                  sampai membangun game, aplikasi, dan tools AI sendiri — bersih, ringan, elegan.
                </p>
              </Reveal>
              <Reveal delay={0.55}>
                <div className="flex gap-3 flex-wrap mt-9">
                  <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={btnSolid} href="#project">Lihat project</motion.a>
                  <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={btnGhost} href="/assets/cv-hangxn.pdf" download>Download CV</motion.a>
                  <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={btnGhost} href="https://github.com/hangxn" target="_blank" rel="noopener">GitHub ↗</motion.a>
                </div>
              </Reveal>
              <Reveal delay={0.65}>
                <div className="grid grid-cols-2 md:grid-cols-4 mt-[58px] border-t border-[#2a2a2a]">
                  {[['04', 'project live'], ['05+', 'tahun pengalaman'], ['324', 'AI skills'], ['35KB', 'indxgams gzipped']].map(([n, l]) => (
                    <div key={l} className="pt-5 pr-[14px] pb-1">
                      <strong className="block font-serif font-bold text-[clamp(28px,3.4vw,42px)]">{n}</strong>
                      <span className="font-mono text-[10.5px] tracking-[2px] uppercase text-[#a3a3a3]">{l}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </motion.div>
            <div className="relative">
            <motion.figure className="relative m-0"
              initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0 0 0 0)' }}
              transition={{ duration: 1.35, delay: 0.2, ease: EASE }}>
              <div className="rounded-t-full rounded-b-[26px] overflow-hidden aspect-[4/3.4] md:aspect-[4/5.1] bg-black border border-[#333] shadow-[0_40px_90px_rgba(0,0,0,.7)]">
                <ParallaxImg src="/assets/noir-ring.webp" alt="Cincin chrome hitam-putih" amount={46} className="object-[68%_center]" />
              </div>
              <figcaption className="flex justify-between font-mono text-[11px] tracking-[2.5px] text-[#a3a3a3] px-[6px] pt-4">
                <span>EST. BOGOR</span><span>REACT · TAILWIND · MOTION</span>
              </figcaption>
            </motion.figure>
              <div aria-hidden="true" className="absolute -left-10 top-24 z-10 hidden md:block">
                <svg viewBox="0 0 200 200" className="w-[118px] h-[118px] animate-spin-slow">
                  <defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
                  <text className="fill-white font-mono" fontSize="16.5" letterSpacing="5.2">
                    <textPath href="#circ">CODE · BUILD · SHIP · HANGXN® · </textPath>
                  </text>
                </svg>
              </div>
            </div>
          </div>
          <Reveal delay={0.8}>
            <div className="relative z-[1] flex items-center gap-[18px] mt-16 font-mono text-[11px] tracking-[2.5px] uppercase text-[#a3a3a3]">
              <span>Scroll perlahan</span>
              <i aria-hidden="true" className="flex-1 h-px bg-[#2a2a2a] relative overflow-hidden block">
                <span className="absolute inset-0 bg-white animate-line-grow block" />
              </i>
              <span>Portofolio — 2026</span>
            </div>
          </Reveal>
        </section>

        {/* MARQUEE */}
        <div aria-hidden="true" className="border-y border-[#2a2a2a] overflow-hidden py-5 bg-[#050505]">
          <div className="flex w-max animate-marquee">
            {[0, 1].map((k) => (
              <span key={k} className="whitespace-nowrap font-serif text-[clamp(22px,3vw,34px)] pr-[18px]">
                {'GEBUKARA — LINTARA — INDXGAMS — TRENDARA — Bogor, Indonesia — '.repeat(2)}
              </span>
            ))}
          </div>
        </div>

        {/* STATEMENT */}
        <section id="tentang" className={`bg-[#080808] ${sectionPad}`}>
          <div className={wrap}>
            <Reveal><p className={label}>01 — Tentang saya</p></Reveal>
            <Statement />
            <div className="grid md:grid-cols-[.9fr_1.1fr] gap-[clamp(30px,5vw,76px)] mt-[76px] items-center">
              <motion.figure className="m-0"
                initial={{ clipPath: 'inset(100% 0 0 0)' }} whileInView={{ clipPath: 'inset(0 0 0 0)' }}
                viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 1.3, ease: EASE }}>
                <div className="rounded-[26px] overflow-hidden aspect-[4/3] bg-[#161616]">
                  <ParallaxImg src="/assets/silk.webp" alt="Kain sutra putih mengalir di latar hitam" amount={38} />
                </div>
              </motion.figure>
              <div>
                <Reveal><p className="font-mono text-[13px] tracking-[1px] text-[#a3a3a3]">{gh}</p></Reveal>
                <Reveal delay={0.1}>
                  <div className="grid grid-cols-2 mt-[34px] border-t border-[#2a2a2a]">
                    {[[3, '', 'bidang kerja'], [5, '+', 'tahun pengalaman'], [2, '', 'sertifikat'], [4, '', 'project web live']].map(([n, s, l]) => (
                      <div key={l} className="pt-[26px] pr-4 pb-2">
                        <strong className="font-serif font-bold text-[clamp(42px,5vw,66px)] block leading-none">
                          <Counter to={n} suffix={s} />
                        </strong>
                        <span className="font-mono text-[10.5px] tracking-[2px] uppercase text-[#a3a3a3]">{l}</span>
                      </div>
                    ))}
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* PROJECTS */}
        <section id="project" className={sectionPad}>
          <div className={wrap}>
            <div className="mb-16">
              <Reveal><p className={label}>02 — Project pilihan</p></Reveal>
              <h2 className="font-serif font-medium text-[clamp(46px,7vw,96px)] leading-[1.06]">
                <Line>Empat karya,</Line>
                <Line delay={0.14}><em className="silver-text">semuanya live.</em></Line>
              </h2>
            </div>
            <div className="flex flex-col gap-[34px]">
              {PROJECTS.map((p, i) => (
                <ProjectCard key={p.title} p={p} i={i} total={PROJECTS.length}
                  onPreview={() => setLive((v) => !v)} />
              ))}
            </div>
            <AnimatePresence>
              {live && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.8, ease: EASE }} className="overflow-hidden">
                  <div className="border border-[#2a2a2a] rounded-[26px] overflow-hidden mt-10">
                    <iframe title="Preview live indxgams" loading="lazy" src="https://hangxn.github.io/indxgams/"
                      className="w-full h-[560px] md:h-[640px] border-0 block bg-white" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="kerja" className={`bg-[#080808] ${sectionPad}`}>
          <div className={wrap}>
            <div className="mb-16">
              <Reveal><p className={label}>03 — Pengalaman</p></Reveal>
              <h2 className="font-serif font-medium text-[clamp(46px,7vw,96px)] leading-[1.06]">
                <Line>Perjalanan</Line>
                <Line delay={0.14}><em className="silver-text">kerja saya.</em></Line>
              </h2>
              <Reveal delay={0.2}><p className="font-mono text-[#a3a3a3] mt-[22px] text-[13px] tracking-[1.5px]">2020 — 2025 · Bogor, Indonesia</p></Reveal>
            </div>
            <div className="border-t border-[#2a2a2a]">
              {JOBS.map((j, i) => (
                <Reveal key={j.title} delay={i * 0.08}>
                  <article className="group grid md:grid-cols-[190px_1fr] gap-2 md:gap-[30px] px-4 md:px-[22px] py-[30px] md:py-10 border-b border-[#2a2a2a] rounded-[18px] transition-all duration-500 hover:bg-white hover:text-black hover:pl-6 md:hover:pl-[38px]">
                    <span className="font-mono text-[13px] tracking-[2px] text-[#a3a3a3] group-hover:text-[#555] pt-3 transition-colors duration-500">{j.years}</span>
                    <div>
                      <h3 className="font-serif font-bold text-[clamp(28px,3.8vw,44px)] leading-[1.12]">{j.title}</h3>
                      <p className="font-mono text-[13px] tracking-[1px] text-[#a3a3a3] group-hover:text-[#555] mt-[10px] mb-[14px] transition-colors duration-500">{j.place}</p>
                      <p className="text-[#a3a3a3] group-hover:text-[#555] leading-[1.75] max-w-[680px] transition-colors duration-500">{j.desc}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
            <div className="grid md:grid-cols-[1.2fr_.8fr] gap-14 mt-20">
              <Reveal>
                <p className={label}>Keahlian</p>
                <ul className="flex flex-wrap gap-[10px]">
                  {SKILLS.map((s, i) => (
                    <motion.li key={s}
                      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.045, ease: EASE }}
                      whileHover={{ y: -3 }}
                      className="border border-white/40 rounded-full px-[19px] py-[11px] font-semibold text-[14.5px] hover:bg-white hover:text-black transition-colors duration-500 cursor-default">
                      {s}
                    </motion.li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.12}>
                <p className={label}>Pendidikan &amp; sertifikat</p>
                <ul>
                  {[['SMA Negeri 1 Cipanas — IPS', '2017 — 2019'], ['K3 Keselamatan Kerja', ''], ['Microsoft Office', '']].map(([t, y]) => (
                    <li key={t} className="py-[15px] px-[2px] border-b border-[#2a2a2a] text-[16.5px] font-semibold flex justify-between gap-4">
                      {t}{y && <span className="font-mono text-[12.5px] text-[#a3a3a3] font-normal">{y}</span>}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="kontak" className={`relative overflow-hidden bg-black ${sectionPad}`}>
          <div className="absolute inset-0" aria-hidden="true">
            <ParallaxImg src="/assets/silk.webp" amount={30} className="object-[center_78%]" />
          </div>
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.92),rgba(0,0,0,.55)_55%,rgba(0,0,0,.78))]" />
          <div className={`relative z-[2] ${wrap}`}>
            <Reveal><p className={label}>04 — Kontak</p></Reveal>
            <h2 className="font-serif font-medium text-[clamp(46px,7vw,96px)] leading-[1.06]">
              <Line>Mari bekerja</Line>
              <Line delay={0.14}><em className="silver-text">bersama.</em></Line>
            </h2>
            <Reveal delay={0.15}>
              <p className="text-[#d6d6d6] mt-6 text-[17px] [text-shadow:0_2px_18px_rgba(0,0,0,.9)]">
                Terbuka untuk peluang kerja dan kolaborasi project.
              </p>
            </Reveal>
            <Reveal delay={0.25}>
              <a href="mailto:bisnis.farhanhgood@gmail.com"
                className="inline-block font-serif italic font-bold text-[clamp(22px,4.4vw,48px)] mt-[34px] border-b-[1.5px] border-white/65 pb-[6px] break-all hover:opacity-65 transition-opacity duration-500">
                bisnis.farhanhgood@gmail.com
              </a>
            </Reveal>
            <Reveal delay={0.35}>
              <div className="flex gap-3 flex-wrap mt-11">
                <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={btnSolid} href="https://wa.me/62895803227792" target="_blank" rel="noopener">WhatsApp ↗</motion.a>
                <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} type="button" onClick={copyEmail} className={btnGhost}>Salin email</motion.button>
                <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={btnGhost} href="https://github.com/hangxn" target="_blank" rel="noopener">GitHub — @hangxn ↗</motion.a>
                <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={btnGhost} href="/assets/cv-hangxn.pdf" download>Download CV (PDF)</motion.a>
                <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} type="button" onClick={share} className={btnGhost}>Bagikan portofolio</motion.button>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer ref={footerRef} className="bg-[#050505] overflow-hidden border-t border-[#2a2a2a]">
        <motion.div aria-hidden="true" style={{ x: footerX }}
          className="font-serif font-medium text-[clamp(84px,18vw,258px)] leading-none text-center whitespace-nowrap outline-footer pt-[54px] pb-12">
          Hangxn<em>®</em>
        </motion.div>
        <div className="flex justify-between items-center gap-[18px] flex-wrap px-[clamp(22px,5vw,72px)] pt-[26px] pb-[38px] font-mono text-xs tracking-[1px] text-[#a3a3a3] max-w-[1280px] mx-auto">
          <span>© {new Date().getFullYear()} Muhamad Farhanudin · Bogor {clock} WIB</span>
          <span className="flex items-center gap-[9px] text-white font-bold">
            <img src="/assets/logo.svg" alt="" width="24" height="24" className="rounded-full" />
            Hitam, putih, elegan.
          </span>
          <a href="#atas" className="hover:underline underline-offset-4">Kembali ke atas ↑</a>
        </div>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div role="status" aria-live="polite"
            initial={{ opacity: 0, y: 60, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 60, x: '-50%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="fixed left-1/2 bottom-7 z-[160] bg-white text-black text-[13.5px] font-semibold rounded-full px-6 py-[14px] max-w-[90vw] text-center shadow-[0_18px_44px_rgba(0,0,0,.5)]">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
