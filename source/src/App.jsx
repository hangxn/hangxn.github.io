import { useEffect, useRef, useState } from 'react';
import {
  motion, AnimatePresence, useScroll, useSpring, useTransform,
  useInView, animate,
} from 'framer-motion';

const EASE = [0.22, 0.61, 0.21, 1];
const ROLES = ['Software Developer', 'Web Game Builder', 'Captain Housekeeping', 'Teknisi Servis HP', 'Android + AI Tools'];
const WORLDS = [
  { no: '01', kind: 'Game web', title: 'GEBUKARA', img: '/assets/world-mountains.webp',
    desc: 'Metroidvania “24 Jam Menuju Hidup”: tujuh dunia bab, 38 monster, bos terakhir MARA. Main langsung di browser HP, tanpa install.',
    tags: ['Metroidvania', 'Canvas', '7 dunia'], cta: 'Main sekarang',
    href: 'https://hangxn.github.io/gebukara-pixel-open-world/?v=74', repo: 'https://github.com/hangxn/gebukara-pixel-open-world' },
  { no: '02', kind: 'Aplikasi PWA', title: 'LINTARA', img: '/assets/world-terrain.webp',
    desc: 'Satu aplikasi untuk Facebook, Instagram, Threads, dan X: feed gabungan, composer multi-platform, bisa di-install dan jalan offline.',
    tags: ['PWA', 'Feed gabungan', 'Offline'], cta: 'Buka aplikasi',
    href: 'https://hangxn.github.io/lintara/', repo: 'https://github.com/hangxn/lintara' },
  { no: '03', kind: 'Website', title: 'INDXGAMS', img: '/assets/world-plain.webp', flip: true, preview: true,
    desc: 'Website download game Android Material 3 murni, cuma ~35 KB gzipped. Tema dinamis, pencarian cepat, komentar per game.',
    tags: ['Material 3', '35 KB', 'GitHub Pages'], cta: 'Kunjungi',
    href: 'https://hangxn.github.io/indxgams/', repo: 'https://github.com/hangxn/indxgams' },
  { no: '04', kind: 'Dashboard data', title: 'TRENDARA', img: '/assets/world-particle.webp', flip: true,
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

/* Dunia project: satu layar penuh, menimpa dunia sebelumnya saat scroll */
function World({ p, onPreview }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.18, 1.02, 1.1]);
  const imgY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);
  const titleX = useTransform(scrollYProgress, [0, 0.5], ['6%', '0%']);
  return (
    <article ref={ref} className="sticky top-0 h-[100svh] overflow-hidden bg-black">
      <motion.img src={p.img} alt="" loading="lazy"
        style={{ scale: imgScale, y: imgY, scaleX: p.flip ? -1 : 1 }}
        className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.55),transparent_34%,transparent_46%,rgba(0,0,0,.88))]" />
      <div className="relative z-[2] h-full max-w-[1280px] mx-auto px-[clamp(22px,5vw,72px)] flex flex-col justify-end pb-[clamp(34px,6vh,64px)]">
        <p className="font-mono text-xs tracking-[3px] uppercase text-white/70">Dunia {p.no} — {p.kind}</p>
        <motion.h3 style={{ x: titleX }}
          className="font-serif font-bold text-[clamp(52px,11vw,150px)] leading-[0.98] my-3 [text-shadow:0_10px_50px_rgba(0,0,0,.8)]">
          {p.title}
        </motion.h3>
        <div className="grid md:grid-cols-[1fr_auto] gap-6 items-end">
          <div>
            <p className="leading-[1.75] text-[16.5px] text-white/85 max-w-[560px] [text-shadow:0_2px_18px_rgba(0,0,0,.9)]">{p.desc}</p>
            <ul className="flex flex-wrap gap-[9px] mt-5">
              {p.tags.map((t) => (
                <li key={t} className="font-mono text-[11px] tracking-[1.5px] uppercase border border-white/50 rounded-full px-[14px] py-[7px] bg-black/40 backdrop-blur-md">{t}</li>
              ))}
            </ul>
          </div>
          <div className="flex gap-3 items-center flex-wrap">
            <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              className="bg-white text-black rounded-full px-[26px] py-[14px] text-sm font-bold"
              href={p.href} target="_blank" rel="noopener">{p.cta}</motion.a>
            {p.preview && (
              <button type="button" onClick={onPreview}
                className="border border-white/60 rounded-full px-[22px] py-[14px] text-sm font-bold bg-black/40 backdrop-blur-md hover:bg-white hover:text-black transition-colors duration-500">
                Preview live
              </button>
            )}
            <a className="text-sm font-bold underline underline-offset-[5px] hover:opacity-60 transition-opacity"
              href={p.repo} target="_blank" rel="noopener">Repo ↗</a>
          </div>
        </div>
      </div>
    </article>
  );
}

/* Tunnel partikel: kamera terbang masuk, kata-kata zoom melewati layar */
function TunnelWord({ word, progress, range }) {
  const opacity = useTransform(progress, [range[0], range[0] + 0.08, range[1] - 0.08, range[1]], [0, 1, 1, 0]);
  const scale = useTransform(progress, range, [0.55, 2.4]);
  const letterSpacing = useTransform(progress, range, ['0.08em', '0.3em']);
  return (
    <motion.div style={{ opacity, scale, letterSpacing }}
      className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <span className="font-serif font-bold text-[clamp(44px,10vw,140px)] [text-shadow:0_0_60px_rgba(255,255,255,.45)]">{word}</span>
    </motion.div>
  );
}

function Tunnel() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 2.7]);
  const imgOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 1, 0.25]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  return (
    <section ref={ref} className="relative h-[320vh] bg-black">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.img src="/assets/world-particle.webp" alt="Siluet partikel dalam tunnel cincin"
          style={{ scale: imgScale, opacity: imgOpacity }}
          className="absolute inset-0 h-full w-full object-cover" />
        <TunnelWord word="DEVELOPER" progress={scrollYProgress} range={[0.04, 0.36]} />
        <TunnelWord word="DESIGN" progress={scrollYProgress} range={[0.36, 0.68]} />
        <TunnelWord word="BUILD" progress={scrollYProgress} range={[0.68, 0.99]} />
        <motion.p style={{ opacity: hintOpacity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[3px] uppercase text-white/60 whitespace-nowrap">
          Terus scroll — masuk ke dalam
        </motion.p>
      </div>
    </section>
  );
}

/* Tunnel tipografi: bingkai-bingkai membesar melewati kamera */
function TypeTunnel() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const frames = [0, 1, 2, 3, 4, 5];
  return (
    <section ref={ref} className="relative h-[260vh] bg-black">
      <div className="sticky top-0 h-[100svh] overflow-hidden flex items-center justify-center">
        {frames.map((i) => (
          <TunnelFrame key={i} i={i} progress={scrollYProgress} />
        ))}
        <div className="relative z-[2] text-center px-6">
          <p className="font-mono text-[11px] tracking-[4px] uppercase text-white/55 mb-4">Mantra hangxn</p>
          <p className="font-serif font-bold text-[clamp(40px,8vw,104px)] leading-[1.05]">
            CODE · BUILD<br /><em className="silver-text">SHIP.</em>
          </p>
        </div>
      </div>
    </section>
  );
}

function TunnelFrame({ i, progress }) {
  const scale = useTransform(progress, [0, 1], [0.22 + i * 0.16, 1.5 + i * 0.55]);
  const opacity = useTransform(progress, [0, 0.15, 0.9, 1], [0.25, 0.8 - i * 0.1, 0.8 - i * 0.1, 0.15]);
  return (
    <motion.div aria-hidden="true" style={{ scale, opacity }}
      className="absolute w-[min(88vw,980px)] aspect-[16/10] border border-white/35 rounded-[6px] pointer-events-none" />
  );
}

export default function App() {
  const [role, setRole] = useState(0);
  const [toast, setToast] = useState('');
  const [live, setLive] = useState(false);
  const [gh, setGh] = useState('Memuat data GitHub…');
  const [clock, setClock] = useState('--:--');
  const toastTimer = useRef(null);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.3 });

  const heroRef = useRef(null);
  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroImgScale = useTransform(heroP, [0, 1], [1, 1.35]);
  const heroTitleY = useTransform(heroP, [0, 1], [0, -120]);
  const heroTitleOpacity = useTransform(heroP, [0, 0.75], [1, 0]);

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
    return () => clearInterval(t);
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
  const btnGhost = 'border border-white/60 text-white rounded-full px-[26px] py-[14px] text-sm font-bold inline-block bg-black/35 backdrop-blur-md hover:bg-white hover:text-black transition-colors duration-500';
  const label = 'font-mono text-xs tracking-[3px] uppercase opacity-55 mb-[30px]';
  const wrap = 'max-w-[1280px] mx-auto';
  const sectionPad = 'px-[clamp(22px,5vw,72px)] py-[clamp(90px,12vw,160px)]';
  const hud = 'font-mono text-[10.5px] tracking-[2.5px] uppercase text-white/65';

  return (
    <div className="bg-black text-white font-sans overflow-x-clip">
      <motion.div style={{ scaleX: progress }} className="fixed top-0 left-0 right-0 h-[2px] bg-white origin-left z-[120]" />

      {/* HUD ala referensi */}
      <header className="fixed top-0 left-0 right-0 z-[100] flex items-center gap-5 px-[clamp(18px,4vw,48px)] py-5 [text-shadow:0_2px_14px_rgba(0,0,0,.85)]">
        <a href="#atas" className="flex items-center gap-[10px] font-extrabold tracking-[2px] text-[15px]">
          <img src="/assets/logo.svg" alt="" width="32" height="32" className="rounded-full" />
          <span>HANGXN<sup>®</sup></span>
        </a>
        <nav className="hidden md:flex gap-[26px] ml-auto text-[13px] font-semibold" aria-label="Navigasi utama">
          {[['Tentang', '#tentang'], ['Dunia', '#project'], ['Pengalaman', '#kerja'], ['Kontak', '#kontak']].map(([t, h]) => (
            <a key={h} href={h} className="opacity-70 hover:opacity-100 transition-opacity duration-300">{t}</a>
          ))}
        </nav>
        <motion.a whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
          className="ml-auto md:ml-0 whitespace-nowrap text-[13px] font-bold border-[1.5px] border-white rounded-full px-[18px] py-[9px] bg-black/35 backdrop-blur-md hover:bg-white hover:text-black transition-colors duration-500"
          href="https://wa.me/62895803227792" target="_blank" rel="noopener">Hubungi saya</motion.a>
      </header>
      <div aria-hidden="true" className={`fixed left-[18px] top-1/2 -translate-y-1/2 rotate-180 [writing-mode:vertical-rl] z-[90] pointer-events-none max-[1100px]:hidden ${hud}`}>
        Bogor, Indonesia — {clock} WIB
      </div>
      <div aria-hidden="true" className={`fixed right-[18px] top-1/2 -translate-y-1/2 [writing-mode:vertical-rl] z-[90] pointer-events-none max-[1100px]:hidden ${hud}`}>
        React · Tailwind · Framer Motion
      </div>

      <main id="atas">
        {/* HERO — dunia dataran chrome */}
        <section ref={heroRef} className="relative h-[100svh] min-h-[620px] overflow-hidden">
          <motion.img src="/assets/world-plain.webp" alt="Dataran hitam-putih dengan bola chrome melayang dan siluet manusia"
            style={{ scale: heroImgScale }}
            className="absolute inset-0 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.5),transparent_30%,transparent_52%,rgba(0,0,0,.92))]" />
          <motion.div style={{ y: heroTitleY, opacity: heroTitleOpacity }}
            className="relative z-[2] h-full max-w-[1280px] mx-auto px-[clamp(22px,5vw,72px)] flex flex-col justify-end pb-[clamp(30px,5vh,56px)]">
            <Reveal><p className="font-mono text-xs tracking-[3px] uppercase text-white/75 mb-5 [text-shadow:0_2px_14px_rgba(0,0,0,.9)]">
              Muhamad Farhanudin — Bogor, Indonesia</p></Reveal>
            <h1 className="font-serif font-bold text-[clamp(64px,14vw,208px)] leading-[0.94] [text-shadow:0_14px_60px_rgba(0,0,0,.75)]">
              <Line>HANGXN<em className="silver-text">®</em></Line>
            </h1>
            <Reveal delay={0.25}>
              <p className="mt-5 text-[17px] text-white/80 [text-shadow:0_2px_14px_rgba(0,0,0,.9)]">
                <em className="font-serif silver-text text-[21px]">developer</em> &amp; pembuat produk — saat ini{' '}
                <span className="relative inline-block align-bottom">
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
            <Reveal delay={0.4}>
              <div className="flex gap-3 flex-wrap mt-8">
                <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={btnSolid} href="#project">Masuk ke dunia project</motion.a>
                <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={btnGhost} href="/assets/cv-hangxn.pdf" download>Download CV</motion.a>
                <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={btnGhost} href="https://github.com/hangxn" target="_blank" rel="noopener">GitHub ↗</motion.a>
              </div>
            </Reveal>
            <Reveal delay={0.55}>
              <div className="grid grid-cols-2 md:grid-cols-4 mt-[52px] border-t border-white/25">
                {[['04', 'project live'], ['05+', 'tahun pengalaman'], ['324', 'AI skills'], ['35KB', 'indxgams gzipped']].map(([n, l]) => (
                  <div key={l} className="pt-5 pr-[14px] pb-1">
                    <strong className="block font-serif font-bold text-[clamp(28px,3.4vw,42px)]">{n}</strong>
                    <span className="font-mono text-[10.5px] tracking-[2px] uppercase text-white/65">{l}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </motion.div>
        </section>

        {/* TUNNEL PARTIKEL */}
        <Tunnel />

        {/* TENTANG */}
        <section id="tentang" className={`bg-black ${sectionPad}`}>
          <div className={wrap}>
            <Reveal><p className={label}>01 — Tentang saya</p></Reveal>
            <Statement />
            <Reveal delay={0.1}>
              <p className="font-mono text-[13px] tracking-[1px] text-[#a3a3a3] mt-14">{gh}</p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="grid grid-cols-2 md:grid-cols-4 mt-[34px] border-t border-[#2a2a2a]">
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
        </section>

        {/* DUNIA PROJECT */}
        <section id="project" className="bg-black">
          <div className={`${wrap} px-[clamp(22px,5vw,72px)] pt-[clamp(90px,12vw,160px)] pb-16`}>
            <Reveal><p className={label}>02 — Empat dunia</p></Reveal>
            <h2 className="font-serif font-medium text-[clamp(46px,7vw,96px)] leading-[1.06]">
              <Line>Scroll terus,</Line>
              <Line delay={0.14}><em className="silver-text">masuk tiap dunia.</em></Line>
            </h2>
          </div>
          {WORLDS.map((p) => (
            <World key={p.title} p={p} onPreview={() => setLive((v) => !v)} />
          ))}
          <AnimatePresence>
            {live && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.8, ease: EASE }} className="overflow-hidden bg-black">
                <div className={`${wrap} px-[clamp(22px,5vw,72px)] py-10`}>
                  <div className="border border-[#2a2a2a] rounded-[26px] overflow-hidden">
                    <iframe title="Preview live indxgams" loading="lazy" src="https://hangxn.github.io/indxgams/"
                      className="w-full h-[560px] md:h-[640px] border-0 block bg-white" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* PENGALAMAN */}
        <section id="kerja" className={`bg-black ${sectionPad}`}>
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

        {/* TUNNEL TIPOGRAFI */}
        <TypeTunnel />

        {/* KONTAK */}
        <section id="kontak" className="relative overflow-hidden bg-black">
          <img src="/assets/world-mountains.webp" alt="" loading="lazy"
            className="absolute inset-0 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.94),rgba(0,0,0,.55)_55%,rgba(0,0,0,.85))]" />
          <div className={`relative z-[2] ${wrap} ${sectionPad}`}>
            <Reveal><p className={label}>04 — Kontak</p></Reveal>
            <h2 className="font-serif font-medium text-[clamp(46px,7vw,96px)] leading-[1.06]">
              <Line>Mari bekerja</Line>
              <Line delay={0.14}><em className="silver-text">bersama.</em></Line>
            </h2>
            <Reveal delay={0.15}>
              <p className="text-[#e8e8e8] mt-6 text-[17px] [text-shadow:0_2px_18px_rgba(0,0,0,.9)]">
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

      <footer ref={footerRef} className="bg-black overflow-hidden border-t border-[#2a2a2a]">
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
