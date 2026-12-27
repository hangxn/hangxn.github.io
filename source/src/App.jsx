import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig, useInView, animate, useScroll, useSpring, useTransform, useDragControls } from 'framer-motion';
import farhanImg from './farhan-pixel.webp?inline';
import { newGame, legalMoves, makeMove, gameStatus, moveNotation, bestMove, sqName } from './chess.js';

const EASE = [0.22, 0.61, 0.21, 1];
const ARCH = 'var(--accent)';
const THEMES = {
  rice:    { label: 'rice-mono', bg: '#000000', font: "'JetBrains Mono',monospace",  accent: '#f2f2f2', accent2: '#9a9a9a', panel: '#0a0a0a', tint: 'rgba(0,0,0,.58)', gray: 1, blob1: 'rgba(255,255,255,.10)', blob2: 'rgba(255,255,255,.06)' },
  arch:    { label: 'arch-blue', bg: '#070b12', font: "'Fira Code',monospace",  accent: '#1793d1', accent2: '#8b5cf6', panel: '#0d1117', tint: 'rgba(5,7,13,.72)', gray: 0, blob1: 'rgba(23,147,209,.28)', blob2: 'rgba(139,92,246,.28)' },
  catppuccin: { label: 'catppuccin', bg: '#11111b', font: "'IBM Plex Mono',monospace", accent: '#cba6f7', accent2: '#89b4fa', panel: '#1e1e2e', tint: 'rgba(30,30,46,.78)', gray: 0.25, blob1: 'rgba(203,166,247,.28)', blob2: 'rgba(137,180,250,.28)' },
  gruvbox: { label: 'gruvbox', bg: '#1d2021', font: "'Space Mono',monospace",    accent: '#fabd2f', accent2: '#fb4934', panel: '#282828', tint: 'rgba(40,40,40,.80)', gray: 0.35, blob1: 'rgba(250,189,47,.24)', blob2: 'rgba(251,73,52,.24)' },
  nord:    { label: 'nord', bg: '#242933', font: "'Ubuntu Mono',monospace",       accent: '#88c0d0', accent2: '#81a1c1', panel: '#2e3440', tint: 'rgba(46,52,64,.80)', gray: 0.3, blob1: 'rgba(136,192,208,.26)', blob2: 'rgba(129,161,193,.26)' },
  tokyo:   { label: 'tokyo-night', bg: '#16161e', font: "'Share Tech Mono',monospace", accent: '#7aa2f7', accent2: '#bb9af7', panel: '#1a1b26', tint: 'rgba(26,27,38,.78)', gray: 0.2, blob1: 'rgba(122,162,247,.28)', blob2: 'rgba(187,154,247,.28)' },
  dracula: { label: 'dracula', bg: '#21222c', font: "'Courier Prime',monospace",    accent: '#bd93f9', accent2: '#ff79c6', panel: '#282a36', tint: 'rgba(40,42,54,.80)', gray: 0.25, blob1: 'rgba(189,147,249,.28)', blob2: 'rgba(255,121,198,.24)' },
  glass:   { label: 'glass', bg: '#0a0c14', font: "'Space Grotesk',sans-serif",      accent: '#ffffff', accent2: '#c9d4ff', panel: 'rgba(14,16,24,.34)', tint: 'rgba(8,10,18,.30)', gray: 0, blob1: 'rgba(140,170,255,.34)', blob2: 'rgba(255,160,220,.26)', blur: '14px' },
  matrix:  { label: 'matrix', bg: '#010803', font: "'VT323',monospace",     accent: '#00ff41', accent2: '#008f11', panel: '#031207', tint: 'rgba(0,10,2,.85)', gray: 0.9, blob1: 'rgba(0,255,65,.16)', blob2: 'rgba(0,143,17,.16)' },
};
const THEME_KEYS = Object.keys(THEMES);

// v50.3: hover cuma buat pointer presisi (mouse/trackpad), sentuh tidak nempel.
const CAN_HOVER = typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;
// v50.3: tandai komponen lagi di luar layar (workspace lain / bawah fold).
// Interval-nya skip tick selama offscreen atau tab hidden, state tetap utuh,
// jadi pas balik ke workspace-nya langsung lanjut mulus tanpa reset.
function useOffscreenRef(margin = '80px') {
  const ref = useRef(null);
  const off = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => { off.current = !e.isIntersecting; }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, off];
}
const pausedNow = (off) => off.current || document.hidden;
// v50.3: dialog beneran — fokus masuk pas buka, Tab muter di dalam,
// fokus balik ke tombol pemicu pas tutup. Esc tetap ditangani handler global.
function useDialogTrap(open, prevRef) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const prev = prevRef?.current || document.activeElement;
    const el = ref.current;
    const focusables = () => [...(el?.querySelectorAll('button:not([disabled]), input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])') || [])]
      .filter((n) => n.offsetParent !== null || n === document.activeElement);
    const first = focusables()[0];
    if (first && !el.contains(document.activeElement)) first.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key !== 'Tab') return;
      const list = focusables();
      if (!list.length) return;
      const i = list.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); list[list.length - 1].focus({ preventScroll: true }); }
      else if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); list[0].focus({ preventScroll: true }); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (prev && prev !== document.body && document.contains(prev)) prev.focus({ preventScroll: true });
    };
  }, [open]);
  return ref;
}

const PROJECTS = [
  { name: 'gebukara', kind: 'game-web', color: '#f2f2f2', img: '/assets/proj-gebukara-bw.webp',
    desc: 'Game metroidvania yang saya buat sendiri, judulnya “24 Jam Menuju Hidup”. Ada 7 dunia dan bos terakhir namanya MARA. Langsung main di browser aja.',
    tags: ['metroidvania', 'canvas'], href: 'https://hangxn.github.io/gebukara-pixel-open-world/?v=74',
    repo: 'https://github.com/hangxn/gebukara-pixel-open-world' },
  { name: 'lintara', kind: 'pwa', color: '#cfcfcf', img: '/assets/proj-lintara-bw.webp',
    desc: 'Ide awalnya simpel: capek buka empat aplikasi sosmed bergantian. Jadi saya bikin satu tempat buat semuanya. Masih versi demo, datanya lokal.',
    tags: ['pwa', 'offline'], href: 'https://hangxn.github.io/lintara/',
    repo: 'https://github.com/hangxn/lintara' },
  { name: 'indxgams', kind: 'website', color: '#e8e8e8', img: '/assets/proj-indxgams-bw.webp', preview: true,
    desc: 'Situs download game Android buatan saya. Ringan banget, warnanya bisa diganti-ganti. Katalognya saya isi sendiri satu-satu.',
    tags: ['material-3', '35kb'], href: 'https://hangxn.github.io/indxgams/',
    repo: 'https://github.com/hangxn/indxgams' },
  { name: 'trendara', kind: 'dashboard', color: '#bdbdbd', img: '/assets/proj-trendara-bw.webp',
    desc: 'Buat belajar baca chart forex dan saham. Ada skor sinyal sama kalkulator risiko. Bukan saran investasi ya, cuma alat bantu lihat data.',
    tags: ['forex', 'panel-ai'], href: 'https://hangxn.github.io/trendara-forex-saham/',
    repo: 'https://github.com/hangxn/trendara-forex-saham' },
];
const JOBS = [
  { years: 'Jul 2025—Okt 2026', title: 'Waiter', place: 'BBQ Plaza',
    desc: 'Jadi waiter. Ngantar pesanan, pastiin meja tamu beres, koordinasi sama dapur pas lagi ramai-ramainya. Capek, tapi seru.' },
  { years: '2023—2025', title: 'Captain Housekeeping', place: "D'Sawah Resto & Resort",
    desc: 'Mimpin tim housekeeping di resort. Bagi-bagi tugas tiap pagi, cek kamar, urus stok perlengkapan.' },
  { years: '2022—2023', title: 'Finishing Produk', place: 'Next Conveksi Sablon',
    desc: 'Bagian finishing sablon. Cek hasil cetakan satu-satu sebelum dikirim ke pelanggan.' },
  { years: '2020—2022', title: 'Teknisi Servis Handphone', place: 'Mimik Cell',
    desc: 'Servis HP: ganti layar, baterai, urusan software. Dari sini saya mulai kenal dunia teknis.' },
];
const SKILLS = ['javascript', 'react', 'tailwind', 'figma', 'canva', 'servis hp', 'ms office', 'mimpin tim'];

const TILE_SPAN = { S: 'tile-item', M: 'tile-item', L: 'tile-item tile-wide' };
function Tile({ title, children, className = '', delay = 0, id, active = false, style, onSwap, dragGroup, dragKey, onDrop, sizeKey, defaultSize = 'M' }) {
  const [win, setWin] = useState('normal');
  const sKey = sizeKey || dragKey || title;
  const [size, setSize] = useState(() => { try { return JSON.parse(localStorage.getItem('hangxn-tile-sizes-v42') || '{}')[sKey] || defaultSize; } catch { return defaultSize; } });
  const [tileH, setTileH] = useState(() => { try { return JSON.parse(localStorage.getItem('hangxn-tile-heights-v42') || '{}')[sKey] || null; } catch { return null; } });
  const cycleSize = () => {
    const next = size === 'S' ? 'M' : size === 'M' ? 'L' : 'S';
    setSize(next);
    const presetH = next === 'S' ? 240 : next === 'L' ? 540 : null;
    setTileH(presetH);
    try { const allH = JSON.parse(localStorage.getItem('hangxn-tile-heights-v42') || '{}'); if (presetH) allH[sKey] = presetH; else delete allH[sKey]; localStorage.setItem('hangxn-tile-heights-v42', JSON.stringify(allH)); } catch {}
    try { const all = JSON.parse(localStorage.getItem('hangxn-tile-sizes-v42') || '{}'); all[sKey] = next; localStorage.setItem('hangxn-tile-sizes-v42', JSON.stringify(all)); } catch {}
  };
  const startTileResize = (e) => {
    if (!e.isPrimary) return;
    e.preventDefault(); e.stopPropagation();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    const startY = e.clientY;
    const el = e.currentTarget.closest('section');
    const startH = tileH || el?.offsetHeight || 240;
    let lastH = startH;
    const save = (h) => { try { const all = JSON.parse(localStorage.getItem('hangxn-tile-heights-v42') || '{}'); all[sKey] = h; localStorage.setItem('hangxn-tile-heights-v42', JSON.stringify(all)); } catch {} };
    const move = (ev) => { if (ev.pointerId !== e.pointerId) return; lastH = Math.max(120, Math.min(900, startH + ev.clientY - startY)); setTileH(lastH); save(lastH); };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      save(lastH);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };
  const [focused, setFocused] = useState(() => { try { return (localStorage.getItem('hangxn-focused-tile') || 'terminal') === sKey; } catch { return sKey === 'terminal'; } });
  useEffect(() => {
    const onFocusTile = (e) => setFocused(e.detail === sKey);
    window.addEventListener('hangxn-focus-tile', onFocusTile);
    return () => window.removeEventListener('hangxn-focus-tile', onFocusTile);
  }, [sKey]);
  const focusTile = () => {
    try { localStorage.setItem('hangxn-focused-tile', sKey); } catch {}
    window.dispatchEvent(new CustomEvent('hangxn-focus-tile', { detail: sKey }));
  };
  const controls = useDragControls();
  const dragCancelled = useRef(false);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    const onSecond = (e) => { if (dragging && !e.isPrimary) { dragCancelled.current = true; try { controls.cancel(); } catch {} setDragging(false); window.dispatchEvent(new CustomEvent('hangxn-drag-target', { detail: null })); } };
    window.addEventListener('pointerdown', onSecond, true);
    return () => window.removeEventListener('pointerdown', onSecond, true);
  }, [dragging, controls]);
  const [dropTarget, setDropTarget] = useState(false);
  useEffect(() => {
    const onTarget = (e) => setDropTarget(e.detail === `${dragGroup}:${dragKey}`);
    window.addEventListener('hangxn-drag-target', onTarget);
    return () => window.removeEventListener('hangxn-drag-target', onTarget);
  }, [dragGroup, dragKey]);
  const targetAt = (x, y) => document.elementsFromPoint(x, y)
    .map((n) => n.closest?.('[data-drag-group]'))
    .find((n) => n && n.dataset.dragGroup === dragGroup && n.dataset.dragKey !== dragKey);
  const onDragStart = () => { dragCancelled.current = false; setDragging(true); focusTile(); };
  const onDragMove = (e, info) => {
    const el = targetAt(info.point.x, info.point.y);
    window.dispatchEvent(new CustomEvent('hangxn-drag-target', { detail: el ? `${dragGroup}:${el.dataset.dragKey}` : null }));
  };
  const onDragEnd = (e, info) => {
    setDragging(false);
    window.dispatchEvent(new CustomEvent('hangxn-drag-target', { detail: null }));
    if (!onDrop || dragCancelled.current) return;
    const el = targetAt(info.point.x, info.point.y);
    if (el) onDrop(dragGroup, dragKey, el.dataset.dragKey);
  };
  return (
    <motion.section id={id} layout="position" onPointerDownCapture={focusTile} onFocusCapture={focusTile} data-focused={focused || win === 'max' || undefined} style={{ ...style, ...(win === 'normal' && tileH ? { '--tile-h': tileH + 'px', minHeight: tileH + 'px' } : {}) }} data-drag-group={dragGroup} data-drag-key={dragKey} data-tile-size={size}
      drag={!!onDrop && win === 'normal'} dragListener={false} dragControls={controls}
      dragMomentum={false} dragElastic={0} dragSnapToOrigin
      onDragStart={onDragStart} onDrag={onDragMove} onDragEnd={onDragEnd}
      data-dragging={dragging || undefined} data-drop-target={dropTarget || undefined}
      whileDrag={{ zIndex: 60, boxShadow: '0 34px 80px rgba(0,0,0,.7)' }}
      initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-4% 0px' }}
      transition={{ layout: { type: 'spring', stiffness: 420, damping: 36, mass: 0.7 }, type: 'spring', stiffness: 320, damping: 30, mass: 0.7, delay: delay * 0.35 }}
      className={`${win === 'max' ? 'tile-max fixed inset-x-2 bottom-2 top-14 md:inset-x-4 md:bottom-4 z-[180] overflow-y-auto' : `relative overflow-hidden ${TILE_SPAN[size] || TILE_SPAN.M}`} tile-glass rounded-[4px] border border-white/[0.16] scroll-mt-20 min-w-0 ${className}`}>
      <div data-nodrag={onDrop ? true : undefined} className={`flex items-center gap-1.5 px-3 py-2 bg-white/[0.03] border-b border-white/[0.08] ${onDrop ? 'cursor-grab active:cursor-grabbing tile-drag-header select-none' : ''}`}
        onPointerDown={(e) => { if (onDrop) { e.stopPropagation(); if (e.isPrimary && !e.target.closest('button')) controls.start(e); } }}>
        <span className="hidden sm:block w-2.5 h-2.5 rounded-full shrink-0" style={{ background: focused ? 'var(--accent)' : '#3a4152' }} />
        <span className={`font-mono2 text-[11.5px] md:text-[12.5px] truncate min-w-0 ${focused ? 'text-white font-semibold' : 'text-white/70'}`}>{title}</span>
        <span className="ml-auto flex items-center gap-1.5 shrink-0">
          {onSwap && <button type="button" onClick={onSwap} aria-label={`Pindah posisi ${title}`} title="tukar posisi tile"
            className="font-mono2 text-[12px] text-white/45 hover:text-white bg-white/[0.06] hover:bg-white/[0.14] rounded-md px-1.5 md:px-2 py-[2px] transition-colors">⇅<span className="hidden lg:inline"> pindah</span></button>}
          <button type="button" onClick={cycleSize} aria-label={`Ukuran jendela ${title}: ${size}, klik ganti S M L`} title="ukuran jendela: S kecil · M sedang · L lebar"
            className="font-mono2 text-[11px] font-bold text-white/55 hover:text-white bg-white/[0.06] hover:bg-white/[0.14] rounded-md px-1.5 py-[2px] transition-colors">⤢{size}</button>
          <button type="button" aria-label={`Minimize ${title}`} title="minimize"
            onClick={() => setWin(win === 'min' ? 'normal' : 'min')}
            className="w-6 h-6 rounded-md bg-white/[0.06] hover:bg-white/[0.16] text-white/70 text-[13px] leading-none transition-colors">–</button>
          <button type="button" aria-label={`Maximize ${title}`} title={win === 'max' ? 'kembalikan' : 'fullscreen window'}
            onClick={() => setWin(win === 'max' ? 'normal' : 'max')}
            className="w-6 h-6 rounded-md bg-white/[0.06] hover:bg-white/[0.16] text-white/70 text-[11px] leading-none transition-colors">{win === 'max' ? '❐' : '☐'}</button>
          <span className="font-mono2 text-[11px] text-white/30 hidden lg:inline">hyprland</span>
        </span>
      </div>
      {win !== 'min' && <div className={`tile-body ${size === 'S' ? 'p-3' : 'p-4 md:p-6'}`}>{children}</div>}
      {win === 'normal' && (
        <span data-nodrag role="separator" aria-label={`Tarik untuk atur tinggi jendela ${title}`} title="tarik: atur tinggi jendela"
          onPointerDown={startTileResize}
          className="resize-handle absolute bottom-0 right-0 w-12 h-12 cursor-nwse-resize z-20" />
      )}
    </motion.section>
  );
}

function Counter({ to, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 0.8, ease: EASE, onUpdate: (v) => setVal(Math.round(v)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

function CavaClock() {
  const [rootRef, off] = useOffscreenRef();
  const st = usePlayer();
  const [bars, setBars] = useState(() => Array.from({ length: 40 }, () => 6));
  const [now, setNow] = useState('--:--');
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace('.', ':'));
    tick(); const t = setInterval(() => { if (!pausedNow(off)) tick(); }, 10000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!st.playing) { setBars(Array.from({ length: 40 }, () => 6)); return; }
    const t = setInterval(() => {
      if (pausedNow(off)) return;
      setBars(Array.from({ length: 40 }, (_, i) => 12 + Math.abs(Math.sin(Date.now() / 380 + i * 0.55)) * 78 * (0.5 + Math.random() * 0.6)));
    }, 140);
    return () => clearInterval(t);
  }, [st.playing]);
  return (
    <div ref={rootRef} className="flex flex-col items-start gap-3 md:flex-1 md:min-h-0 md:w-full">
      <div className="cava-bars flex items-end gap-[3px] h-[118px] md:h-auto md:flex-1 md:min-h-[150px] w-full overflow-hidden" aria-hidden="true">
        {bars.map((h, i) => <span key={i} className="flex-1 min-w-[3px] h-full origin-bottom rounded-t-[2px] transition-transform duration-150" style={{ transform: `scaleY(${Math.min(100, h) / 100})`, background: 'var(--accent)', opacity: 0.35 + (h / 140) }} />)}
      </div>
      <div>
        <p className="cava-clock font-mono2 font-extrabold text-[24px] md:text-[64px] leading-none tabular-nums">{now}</p>
        <p className="font-mono2 text-[12px] text-white/45 mt-1">{st.playing ? `bogor · wib · cava — ${TRACKS[st.idx].title}` : 'bogor · wib · cava diam · putar musik dulu'}</p>
      </div>
    </div>
  );
}

function Terminal({ go, showToast, setTheme, theme, setMatrix, cycleWall, openApp, setLocked, setLayout }) {
  const [lines, setLines] = useState([{ t: 'out', s: 'farhan@arch — kitty · ketik "help"' }]);
  const [input, setInput] = useState('');
  const [hist, setHist] = useState([]);
  const [hIdx, setHIdx] = useState(-1);
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [lines]);

  const print = (arr) => setLines((l) => [...l, ...arr.map((s) => ({ t: 'out', s }))]);

  const run = (raw) => {
    const cmd = raw.trim();
    setLines((l) => [...l, { t: 'in', s: cmd }]);
    if (!cmd) return;
    setHist((h) => [cmd, ...h]); setHIdx(-1);
    const [c, ...args] = cmd.toLowerCase().split(/\s+/);
    const arg = args.join(' ');
    const proj = PROJECTS.find((p) => p.name === arg);
    switch (c) {
      case 'help':
        print(['perintah: help · whoami · neofetch · ls · projects · skills · contact',
          '          cat pengalaman.log · open <project> · goto <bagian> · theme <nama>',
          'contoh  : cat pengalaman.log   ·   open gebukara']); break;
      case 'whoami':
        print(['MUHAMAD FARHANUDIN — developer & pembuat produk, Bogor, Indonesia.', 'status: open to work']); break;
      case 'neofetch': case 'fastfetch':
        print(['farhan@arch', '-----------', 'OS: Arch Linux x86_64', 'WM: Hyprland (Wayland)',
          'Shell: zsh', 'Terminal: kitty', 'Stack: react · tailwind · framer-motion',
          'Projects: 4 live', 'AI skills: 324']); break;
      case 'ls':
        print(['gebukara/  lintara/  indxgams/  trendara/  cv-hangxn.pdf  tentang.md  pengalaman.log']); break;
      case 'cat':
        if (arg === 'pengalaman.log' || arg === 'pengalaman')
          print(JOBS.flatMap((j) => [`[${j.years}] ${j.title} — ${j.place}`, `  ${j.desc}`]));
        else print([`cat: ${arg || ''}: tidak ada. coba: cat pengalaman.log`]);
        break;
      case 'projects': case 'project':
        print(PROJECTS.map((p) => `${p.name.padEnd(11)} ${p.kind} — ${p.href}`)); break;
      case 'skills': case 'skill':
        print([SKILLS.join('  ')]); break;
      case 'contact': case 'kontak':
        print(['email   : bisnis.farhanhgood@gmail.com', 'whatsapp: wa.me/62895803227792',
          'github  : github.com/hangxn']); break;
      case 'open': {
        const extra = { github: 'https://github.com/hangxn', cv: '/assets/cv-hangxn.pdf', whatsapp: 'https://wa.me/62895803227792', wa: 'https://wa.me/62895803227792' };
        if (APPS[arg]) { openApp(arg); print([`${arg} dibuka`]); break; }
        if (proj) { print([`membuka ${proj.name}…`]); window.open(proj.href, '_blank', 'noopener'); }
        else if (extra[arg]) { print([`membuka ${arg}…`]); window.open(extra[arg], '_blank', 'noopener'); }
        else print([`open: "${arg || ''}" tidak ada. coba: open gebukara · open github · open cv`]); break;
      }
      case 'goto': case 'cd': {
        const map = { tentang: '#tentang', project: '#project', kerja: '#kerja', pengalaman: '#kerja', kontak: '#kontak', home: '#atas', fun: '#fun', catur: '#fun' };
        if (map[arg]) { print([`pindah workspace → ${arg}`]); go(map[arg]); }
        else print(['goto: tujuan tidak dikenal. pilihan: tentang · project · kerja · kontak']); break;
      }
      case 'date':
        print([new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB']); break;
      case 'echo': print([args.join(' ') || '']); break;
      case 'clear': setLines([]); break;
      case 'sudo': print(['farhan is not in the sudoers file. This incident will be reported.']); break;
      case 'pacman':
        print(arg.includes('-syu') ? [':: Synchronizing package databases…', ':: Starting full system upgrade…', ' there is nothing to do — sistem sudah paling baru. btw i use arch.']
          : ['usage: pacman -Syu']); break;
      case 'btw': print(['btw, i use arch.']); break;
      case 'theme': case 'tema':
        if (!arg || arg === 'list') print([`tema sekarang: ${theme}`, 'pilihan: ' + THEME_KEYS.join(' · '), 'contoh: theme catppuccin · theme random']);
        else if (arg === 'random') { const r = THEME_KEYS[Math.floor(Math.random() * THEME_KEYS.length)]; setTheme(r); print([`tema acak → ${THEMES[r].label} 🎲`]); }
        else if (THEMES[arg]) { setTheme(arg); print([`tema diganti → ${THEMES[arg].label} ✓`]); }
        else print([`theme: "${arg}" tidak ada. ketik "theme list"`]); break;
      case 'matrix': setMatrix((v) => !v); print(['matrix rain: toggle 🟢 ketik lagi buat matikan']); break;
      case 'wallpaper': case 'wall': cycleWall(); print(['background polos ikut tema, tanpa gambar — lebih ringan']); break;
      case 'game': case 'snake': openApp('snake'); print(['snake dibuka 🐍']); break;
      case 'catur': case 'chess': print(['catur ada di workspace 4 (fun) ♞']); go('#fun'); break;
      case 'apps': print(['aplikasi: editor · calc · music · files · snake', 'contoh: open editor']); break;
      case 'lock': setLocked(true); print(['layar dikunci 🔒']); break;
      case 'layout':
        if (['tiling', 'fokus', 'lebar'].includes(arg)) { setLayout(arg); print([`layout: ${arg}`]); }
        else print(['layout: tiling · fokus · lebar', 'contoh: layout fokus']);
        break;
      case 'uptime': print([`up ${Math.floor(performance.now() / 60000)}m ${Math.floor(performance.now() / 1000) % 60}s — sesi portofolio ini`]); break;
      case 'email': print(['bisnis.farhanhgood@gmail.com']); break;
      case 'exit': print(['nggak bisa keluar, ini portofolio. ketik "contact" aja.']); break;
      default:
        print([`zsh: command not found: ${c} — ketik "help"`]);
    }
  };

  return (
    <div onClick={() => inputRef.current?.focus()} className="cursor-text flex flex-col flex-1 min-h-0">
      <div ref={boxRef} className="font-mono2 text-[12.5px] md:text-[13.5px] leading-[1.85] flex-1 min-h-[86px] md:min-h-[64px] overflow-y-auto pr-1 [scrollbar-width:thin]">
        {lines.map((l, i) => (
          <p key={i} className={l.t === 'gap' ? 'h-3' : 'whitespace-pre-wrap break-words'}>
            {l.t === 'in'
              ? <><span className="text-[var(--accent)] font-semibold">farhan@arch</span><span className="text-white/50"> ~ </span><span className="text-[var(--accent)]">❯</span> <span className="text-white">{l.s}</span></>
              : <span className="text-white/90">{l.s}</span>}
          </p>
        ))}
        <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); run(input); setInput(''); }}>
          <span className="shrink-0 flex items-center gap-1.5 bg-white/[0.08] rounded-full px-2.5 py-[3px] text-[12px]"><span className="text-[var(--accent)] font-semibold">farhan</span><span className="text-white/40">~</span><span className="text-white/50 hidden sm:inline">◷ {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })}</span></span><span className="text-[var(--accent)] shrink-0">❯</span>
          <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') { e.preventDefault(); const n = Math.min(hIdx + 1, hist.length - 1); if (hist[n]) { setHIdx(n); setInput(hist[n]); } }
              if (e.key === 'ArrowDown') { e.preventDefault(); const n = hIdx - 1; setHIdx(n); setInput(n >= 0 ? hist[n] : ''); }
            }}
            aria-label="Terminal — ketik perintah, misalnya help"
            placeholder='ketik "help"'
            autoCapitalize="none" autoCorrect="off" spellCheck="false"
            className="flex-1 min-w-0 bg-transparent outline-none text-white placeholder:text-white/30 caret-white" />
        </form>
      </div>
      <div className="hidden md:block mt-4 border-t border-white/[0.08] pt-3 font-mono2 text-[12px] leading-[1.9] text-white/60">
        <p><span className="text-[var(--accent)] font-semibold">sesi</span> hyprland · workspace 1 · tema {theme} · <span className="text-[var(--accent)] font-semibold">status</span> lagi cari kerja / project</p>
        <p className="text-white/40">ketik perintah di atas, atau klik yang di bawah.</p>
      </div>
      <div className="mt-3 border-t border-white/[0.08] pt-3">
        <p className="font-mono2 text-[10.5px] tracking-[2px] text-white/40 mb-2">PERINTAH CEPAT — KLIK AJA</p>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-1.5">
          {[['help', 'semua perintah'], ['neofetch', 'info sistem'], ['projects', '4 project live'], ['cat pengalaman.log', 'riwayat kerja'], ['theme list', 'ganti tema'], ['contact', 'email + whatsapp'], ['whoami', 'siapa saya'], ['ls', 'isi folder rumah'], ['open gebukara', 'main game saya'], ['clear', 'bersihkan layar']].map(([c, d]) => (
            <button key={c} type="button" onClick={() => run(c)}
              className="text-left font-mono2 bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 rounded-md px-2.5 py-2 transition-colors min-w-0">
              <span className="block text-[11.5px] md:text-[12px] font-semibold truncate"><span className="text-[var(--accent)]">$</span> {c}</span>
              <span className="block text-[10.5px] text-white/45 truncate">{d}</span>
            </button>
          ))}
        </div>
        <p className="font-mono2 text-[10.5px] text-white/35 mt-2.5">zsh · kitty · bogor · btw i use arch</p>
      </div>
    </div>
  );
}


function Btop() {
  const [rootRef, off] = useOffscreenRef();
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => { if (!pausedNow(off)) setTick((v) => v + 1); }, 1400); return () => clearInterval(t); }, [off]);
  const rows = [
    ['cpu', 34 + Math.round(26 * Math.abs(Math.sin(tick * 0.9)))],
    ['mem', 27 + Math.round(8 * Math.abs(Math.sin(tick * 0.4)))],
    ['gpu', 18 + Math.round(30 * Math.abs(Math.cos(tick * 0.7)))],
    ['net', 12 + Math.round(38 * Math.abs(Math.sin(tick * 1.3)))],
    ['disk', 58 + Math.round(3 * Math.abs(Math.sin(tick * 0.2)))],
    ['bat', 94 - (tick % 5)],
  ];
  return (
    <div ref={rootRef} className="font-mono2 text-[12.5px] flex flex-col flex-1 gap-2.5">
      {rows.map(([name, v]) => (
        <div key={name} className="flex items-center gap-3">
          <span className="w-9 text-white/60">{name}</span>
          <span className="flex-1 h-[10px] rounded-sm bg-white/[0.08] overflow-hidden">
            <motion.span className="block h-full rounded-sm" style={{ background: 'var(--accent)' }}
              animate={{ width: `${v}%` }} transition={{ duration: 0.8, ease: EASE }} />
          </span>
          <span className="w-11 text-right text-white/75">{v}%</span>
        </div>
      ))}
      <div className="mt-auto pt-3 border-t border-white/[0.07] space-y-1 text-white/55">
        {[['hyprland','4.2'],['kitty','1.8'],['firefox','12.6'],['cava','0.4'],['pipes.sh','0.1']].map(([n,v])=>(
          <p key={n} className="flex justify-between"><span>{n}</span><span>{v}% cpu</span></p>))}
      </div>
      <p className="text-white/40 pt-1">uptime 1h 35m · load avg 1.00 0.73 0.63 · btw i use arch</p>
    </div>
  );
}


function ClockCal() {
  const [rootRef, off] = useOffscreenRef();
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => { if (!pausedNow(off)) setNow(new Date()); }, 1000); return () => clearInterval(t); }, [off]);
  const y = now.getFullYear(), m = now.getMonth(), today = now.getDate();
  const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(first).fill(''), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div ref={rootRef} className="font-mono2 flex flex-col flex-1">
      <p className="text-[34px] md:text-[42px] font-extrabold leading-none tabular-nums">
        {now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Jakarta' }).replaceAll('.', ':')}
      </p>
      <p className="text-white/45 text-[12px] mt-1.5">{now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })} · bogor</p>
      <div className="grid grid-cols-7 gap-1 mt-auto pt-4 text-center text-[11px]">
        {['Mi','Se','Se','Ra','Ka','Ju','Sa'].map((d,i)=><span key={i} className="text-white/35">{d}</span>)}
        {cells.map((d,i)=><span key={i} className={d===today?'rounded bg-[var(--accent)] text-black font-bold py-0.5':'text-white/60 py-0.5'}>{d}</span>)}
      </div>
    </div>
  );
}
function WeatherTile() {
  return (
    <div className="font-mono2 flex flex-col flex-1">
      <p className="text-[13px] text-white/60">$ curl wttr.in/Bogor</p>
      <pre className="text-[12px] leading-[1.7] mt-3 text-white/80">{`      \\/      berawan
   _ /"".-.    27°C
     \\_(   ).  angin 9 km/j
     /(___(__)  lembap 78%`}</pre>
      <div className="mt-auto pt-4 space-y-1 text-[12px] text-white/55">
        <p className="flex justify-between"><span>besok</span><span>hujan ringan · 26°</span></p>
        <p className="flex justify-between"><span>lusa</span><span>cerah berawan · 28°</span></p>
        <p className="flex justify-between"><span>minggu</span><span>hujan · 25°</span></p>
      </div>
    </div>
  );
}

function Snake() {
  const N = 18;
  const [snake, setSnake] = useState([[9, 9], [8, 9], [7, 9]]);
  const [food, setFood] = useState([13, 9]);
  const [dir, setDir] = useState([1, 0]);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => { try { return +localStorage.getItem('hangxn-snake-best') || 0; } catch { return 0; } });
  const dirRef = useRef(dir); dirRef.current = dir;
  const reset = () => { setSnake([[9, 9], [8, 9], [7, 9]]); setDir([1, 0]); setScore(0); setFood([13, 9]); };
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setSnake((sn) => {
        const head = [(sn[0][0] + dirRef.current[0] + N) % N, (sn[0][1] + dirRef.current[1] + N) % N];
        if (sn.some(([x, y]) => x === head[0] && y === head[1])) {
          setPlaying(false);
          setBest((b) => { const nb = Math.max(b, score); try { localStorage.setItem('hangxn-snake-best', nb); } catch {} return nb; });
          return sn;
        }
        const eat = head[0] === food[0] && head[1] === food[1];
        if (eat) {
          setScore((v) => v + 10);
          setFood([Math.floor(Math.random() * N), Math.floor(Math.random() * N)]);
          return [head, ...sn];
        }
        return [head, ...sn.slice(0, -1)];
      });
    }, 130);
    return () => clearInterval(t);
  }, [playing, food, score]);
  const turn = (d) => { if (dir[0] !== -d[0] || dir[1] !== -d[1]) setDir(d); };
  return (
    <div className="md:flex md:flex-col md:flex-1 md:min-h-0 md:w-full">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono2 text-[12px] md:text-[13px]">
        <span>skor <strong>{score}</strong></span>
        <span className="text-white/50">terbaik {best}</span>
        <button type="button" onClick={() => { reset(); setPlaying(true); }}
          className="ml-auto rounded-lg px-3 py-2 font-semibold text-black shrink-0" style={{ background: 'var(--accent)' }}>
          {playing ? 'ulang' : '▶ main'}
        </button>
      </div>
      <div tabIndex={0} aria-label="Game snake, gunakan tombol panah atau tombol di bawah"
        onKeyDown={(e) => {
          const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
          if (m[e.key]) { e.preventDefault(); turn(m[e.key]); if (!playing) setPlaying(true); }
        }}
        className="snake-board mt-4 grid gap-[2px] outline-none focus:ring-2 rounded-lg p-1 w-full max-w-[250px] mx-auto" style={{ gridTemplateColumns: `repeat(${N},1fr)`, '--tw-ring-color': 'var(--accent)' }}>
        {Array.from({ length: N * N }, (_, i) => {
          const x = i % N, y = Math.floor(i / N);
          const isHead = snake[0][0] === x && snake[0][1] === y;
          const isBody = snake.some(([sx, sy]) => sx === x && sy === y);
          const isFood = food[0] === x && food[1] === y;
          return <span key={i} className="aspect-square rounded-[2px]"
            style={{ background: isFood ? '#ff5d3a' : isHead ? 'var(--accent)' : isBody ? 'var(--accent2)' : 'rgba(255,255,255,.05)' }} />;
        })}
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4 max-w-[190px] mx-auto md:hidden">
        <span /><button type="button" aria-label="Atas" onClick={() => { turn([0, -1]); setPlaying(true); }} className="rounded-lg bg-white/[0.08] py-2.5">▲</button><span />
        <button type="button" aria-label="Kiri" onClick={() => { turn([-1, 0]); setPlaying(true); }} className="rounded-lg bg-white/[0.08] py-2.5">◀</button>
        <button type="button" aria-label="Bawah" onClick={() => { turn([0, 1]); setPlaying(true); }} className="rounded-lg bg-white/[0.08] py-2.5">▼</button>
        <button type="button" aria-label="Kanan" onClick={() => { turn([1, 0]); setPlaying(true); }} className="rounded-lg bg-white/[0.08] py-2.5">▶</button>
      </div>
      <p className="font-mono2 text-[11.5px] text-white/40 mt-3 text-center hidden md:block">klik papan lalu WASD / panah</p>
    </div>
  );
}

const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
function ChessGame() {
  const [history, setHistory] = useState(() => [newGame()]);
  const [notations, setNotations] = useState([]);
  const [player, setPlayer] = useState('w');
  const [flip, setFlip] = useState(false);
  const [sel, setSel] = useState(null);
  const [promo, setPromo] = useState(null);
  const [thinking, setThinking] = useState(false);
  const [last, setLast] = useState(null);
  const [info, setInfo] = useState('');
  const workerRef = useRef(null);
  const reqRef = useRef(0);
  const state = history[history.length - 1];
  const status = gameStatus(state);
  const legal = status.over ? [] : legalMoves(state);
  const myTurn = !status.over && state.turn === player && !thinking;
  const selMoves = sel == null ? [] : legal.filter((m) => m.from === sel);

  const applyMove = (s, m) => {
    setNotations((n) => [...n, moveNotation(s, m)]);
    setHistory((h) => [...h, makeMove(s, m)]);
    setLast({ from: m.from, to: m.to });
    setSel(null); setPromo(null);
  };
  // giliran musuh: hitung di worker biar UI tidak freeze
  useEffect(() => {
    if (status.over || state.turn === player) return;
    setThinking(true);
    const id = ++reqRef.current;
    const s = state;
    let done = false;
    const finish = (res, ms) => {
      if (done || reqRef.current !== id) return;
      done = true;
      setThinking(false);
      if (res?.move) {
        setInfo(`musuh mikir ${(ms / 1000).toFixed(1)} dtk · depth ${res.depth}`);
        applyMove(s, res.move);
      }
    };
    let timer = null;
    try {
      if (!workerRef.current) workerRef.current = new Worker(new URL('./chess-worker.js', import.meta.url), { type: 'module' });
      const wk = workerRef.current;
      wk.onmessage = (e) => { if (e.data.id === id) finish(e.data.res, e.data.ms); };
      wk.onerror = () => { const t0 = Date.now(); finish(bestMove(s, { maxDepth: 3, timeMs: 900 }), Date.now() - t0); };
      wk.postMessage({ state: s, id });
      timer = setTimeout(() => { const t0 = Date.now(); finish(bestMove(s, { maxDepth: 3, timeMs: 900 }), Date.now() - t0); }, 6000);
    } catch {
      const t0 = Date.now();
      timer = setTimeout(() => finish(bestMove(s, { maxDepth: 3, timeMs: 900 }), Date.now() - t0), 30);
    }
    return () => { if (timer) clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, player]);

  const reset = (color) => {
    reqRef.current++;
    setPlayer(color); setFlip(color === 'b');
    setHistory([newGame()]); setNotations([]); setSel(null); setPromo(null);
    setLast(null); setThinking(false); setInfo('');
  };
  const undo = () => {
    if (history.length <= 1) return;
    reqRef.current++; setThinking(false); setSel(null); setPromo(null);
    let cut = history.length - 1;
    // mundur sampai giliran pemain lagi (biasanya 2 langkah)
    while (cut > 0 && history[cut].turn !== player) cut--;
    if (cut === history.length - 1 && cut > 0) cut--;
    setHistory(history.slice(0, cut + 1));
    setNotations(notations.slice(0, cut));
    setLast(null);
  };
  const tap = (i) => {
    if (!myTurn || promo) return;
    const p = state.board[i];
    if (sel != null) {
      const targets = selMoves.filter((m) => m.to === i);
      if (targets.length > 1) { setPromo(targets); return; }
      if (targets.length === 1) { applyMove(state, targets[0]); return; }
    }
    if (p && (p === p.toUpperCase() ? 'w' : 'b') === player) setSel(i === sel ? null : i);
    else setSel(null);
  };
  // bidak yang sudah dimakan
  const startCount = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const nowCount = { w: {}, b: {} };
  for (const p of state.board) if (p) { const c = p === p.toUpperCase() ? 'w' : 'b'; const t = p.toLowerCase(); nowCount[c][t] = (nowCount[c][t] || 0) + 1; }
  const capturedBy = (c) => {
    const enemy = c === 'w' ? 'b' : 'w'; const out = [];
    for (const t of ['q', 'r', 'b', 'n', 'p']) {
      const missing = Math.max(0, startCount[t] - (nowCount[enemy][t] || 0));
      for (let k = 0; k < missing; k++) out.push(t);
    }
    return out;
  };
  const capVal = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const matDiff = capturedBy('w').reduce((a, t) => a + capVal[t], 0) - capturedBy('b').reduce((a, t) => a + capVal[t], 0);
  const statusText = status.over
    ? status.reason === 'skakmat'
      ? (state.turn === player ? 'SKAKMAT. Lu kalah, musuhnya memang galak.' : 'SKAKMAT! Lu menang, gila sih.')
      : `Remis — ${status.reason}.`
    : thinking ? 'Musuh lagi mikir…'
    : myTurn ? (status.check ? 'SKAK! Giliran lu, selamatkan raja.' : 'Giliran lu. Ketuk bidak, ketuk tujuan.')
    : 'Giliran musuh.';
  const orient = flip ? 'b' : 'w';
  const squares = Array.from({ length: 64 }, (_, k) => (orient === 'w' ? k : 63 - k));
  const kingIdx = state.board.indexOf(state.turn === 'w' ? 'K' : 'k');
  const btn = 'rounded-lg px-3 py-2 font-semibold bg-white/[0.08] border border-white/15 hover:-translate-y-[1px] disabled:opacity-40';
  return (
    <div className="chess-root font-mono2" data-nodrag>
      <div className="chess-board-wrap relative w-full max-w-[372px] mx-auto mt-1">
        <div className="grid grid-cols-8 rounded-lg overflow-hidden border border-white/20" style={{ touchAction: 'pinch-zoom' }}>
          {squares.map((i) => {
            const p = state.board[i];
            const light = ((i % 8) + Math.floor(i / 8)) % 2 === 0;
            const isSel = sel === i;
            const target = selMoves.find((m) => m.to === i);
            const isLast = last && (last.from === i || last.to === i);
            const isCheckSq = status.check && i === kingIdx;
            return (
              <button key={i} type="button" onClick={() => tap(i)}
                aria-label={`${sqName(i)}${p ? ' ' + p : ''}`}
                className="relative aspect-square flex items-center justify-center select-none"
                style={{
                  background: isCheckSq ? '#c0392b' : isSel ? 'var(--accent)' : isLast
                    ? (light ? '#cfcf9a' : '#8a8a5c') : light ? '#e6e6e6' : '#5a5a5a',
                }}>
                <span className="chess-glyph text-[clamp(24px,7.4vw,36px)] leading-none pointer-events-none"
                  style={p ? {
                    color: p === p.toUpperCase() ? '#ffffff' : '#111111',
                    textShadow: p === p.toUpperCase() ? '0 1px 2px #000, 0 0 3px rgba(0,0,0,.65)' : '0 1px 1px rgba(255,255,255,.45)',
                  } : undefined}>
                  {p ? GLYPH[p.toLowerCase()] : ''}
                </span>
                {target && (
                  <span className="absolute rounded-full pointer-events-none"
                    style={target.captured
                      ? { inset: '4%', border: '3px solid rgba(20,120,60,.85)' }
                      : { width: '30%', height: '30%', background: 'rgba(20,120,60,.75)' }} />
                )}
                {(orient === 'w' ? i % 8 === 0 : i % 8 === 7) && (
                  <span className="chess-coord absolute top-[2px] left-[3px] text-[9px] pointer-events-none" style={{ color: light ? '#555' : '#ddd' }}>{8 - Math.floor(i / 8)}</span>
                )}
                {(orient === 'w' ? Math.floor(i / 8) === 7 : Math.floor(i / 8) === 0) && (
                  <span className="chess-coord absolute bottom-[2px] right-[3px] text-[9px] pointer-events-none" style={{ color: light ? '#555' : '#ddd' }}>{'abcdefgh'[i % 8]}</span>
                )}
              </button>
            );
          })}
        </div>
        {promo && (
          <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-3 rounded-lg z-10">
            <p className="text-[13px]">Promosi jadi apa?</p>
            <div className="flex gap-2">
              {promo.map((m) => (
                <button key={m.promotion} type="button" onClick={() => applyMove(state, m)}
                  className="w-14 h-14 rounded-lg bg-white text-black text-[36px] leading-none" aria-label={`Promosi ${m.promotion}`}>
                  {GLYPH[m.promotion.toLowerCase()]}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setPromo(null)} className="text-[12px] text-white/60 underline">batal</button>
          </div>
        )}
      </div>
      <div className="chess-side">
      <div className="chess-head flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
        <span className="font-bold" style={{ color: 'var(--accent)' }}>♞ catur</span>
        <span className="text-white/45">depth 4 · alpha-beta</span>
        <span className="ml-auto text-white/55">{matDiff > 0 ? `lu +${matDiff}` : matDiff < 0 ? `musuh +${-matDiff}` : 'materi imbang'}</span>
      </div>
      <p className="chess-status text-[12.5px] mt-1.5" aria-live="polite">{statusText}</p>
      <div className="chess-cap-top flex items-center gap-1 mt-2 min-h-[20px] text-[17px] leading-none" aria-label="Bidak musuh yang lu makan">
        {capturedBy(player).map((t, i) => (
          <span key={i} style={{ color: player === 'w' ? '#151515' : '#f5f5f5', textShadow: player === 'w' ? '0 0 2px rgba(255,255,255,.8)' : '0 1px 2px #000' }}>{GLYPH[t]}</span>
        ))}
        <span className="text-[11px] text-white/40 ml-1">musuh</span>
      </div>
      <div className="chess-cap-bottom flex items-center gap-1 mt-2 min-h-[20px] text-[17px] leading-none" aria-label="Bidak lu yang dimakan musuh">
        {capturedBy(player === 'w' ? 'b' : 'w').map((t, i) => (
          <span key={i} style={{ color: player === 'w' ? '#f5f5f5' : '#151515', textShadow: player === 'w' ? '0 1px 2px #000' : '0 0 2px rgba(255,255,255,.8)' }}>{GLYPH[t]}</span>
        ))}
        <span className="text-[11px] text-white/40 ml-1">lu · {player === 'w' ? 'putih' : 'hitam'}</span>
      </div>
      <div className="chess-btns flex flex-wrap gap-2 mt-3 text-[12.5px]">
        <button type="button" className={btn} onClick={() => reset('w')}>↺ baru · putih</button>
        <button type="button" className={btn} onClick={() => reset('b')}>main hitam</button>
        <button type="button" className={btn} onClick={undo} disabled={history.length <= 1}>undo</button>
        <button type="button" className={btn} onClick={() => setFlip((v) => !v)}>putar papan</button>
      </div>
      <p className="chess-notation text-[11.5px] text-white/45 mt-3 leading-[1.8]">
        {notations.length
          ? notations.slice(-8).map((n, i) => `${notations.length - Math.min(8, notations.length) + i + 1}. ${n}`).join('  ')
          : 'Rokade, en passant, promosi — semua legal. Berani?'}
        {info ? ` · ${info}` : ''}
      </p>
      </div>
    </div>
  );
}

function TypingTest() {
  const target = 'btw i use arch linux and hyprland every day';
  const [val, setVal] = useState('');
  const [start, setStart] = useState(null);
  const [wpm, setWpm] = useState(null);
  const onChange = (e) => {
    const v = e.target.value;
    if (!start && v.length === 1) setStart(Date.now());
    setVal(v);
    if (v === target && start) setWpm(Math.round((target.split(' ').length / ((Date.now() - start) / 60000))));
  };
  return (
    <div className="font-mono2">
      <p className="text-[13px] md:text-[15px] leading-[1.85] break-words">
        {target.split('').map((ch, i) => (
          <span key={i} style={{ color: val[i] == null ? 'rgba(255,255,255,.35)' : val[i] === ch ? '#7ef0b2' : '#ff5d3a' }}>{ch}</span>
        ))}
      </p>
      <input value={val} onChange={onChange} aria-label="Tes mengetik, ketik kalimat di atas"
        placeholder="ketik di sini…" autoCapitalize="none" autoCorrect="off" spellCheck="false"
        className="mt-4 w-full bg-white/[0.06] border border-white/12 rounded-lg px-4 py-3 outline-none text-[14px] placeholder:text-white/30" />
      <div className="flex items-center gap-4 mt-3 text-[13px]">
        {wpm != null && <span>kecepatan <strong style={{ color: 'var(--accent)' }}>{wpm} WPM</strong> 🎉</span>}
        <button type="button" onClick={() => { setVal(''); setStart(null); setWpm(null); }}
          className="ml-auto text-white/60 underline underline-offset-4">ulang</button>
      </div>
      <p className="text-[12px] text-white/45 leading-[1.8] mt-4">
        Tes kecil-kecilan. Rata-rata orang ngetik 40 WPM, yang tiap hari ngoding bisa 70+.
        Salah ketik warnanya jadi oranye, jadi kelihatan langsung.
      </p>
      <p className="font-mono2 text-[11.5px] text-white/35 mt-3">$ monkeytype — versi rumahan</p>
    </div>
  );
}

function MatrixRain({ on }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!on) return;
    const cv = ref.current, ctx = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = Math.floor(cv.width / 16);
    const drops = Array(cols).fill(0).map(() => Math.random() * -40);
    const chars = 'アィウェオカキクケコサシスセソ01<>/\|arch';
    const t = setInterval(() => {
      if (document.hidden) return;
      ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = '#00ff41'; ctx.font = '15px monospace';
      drops.forEach((y, i) => {
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * 16, y * 16);
        drops[i] = y * 16 > cv.height && Math.random() > 0.976 ? 0 : y + 1;
      });
    }, 50);
    return () => clearInterval(t);
  }, [on]);
  if (!on) return null;
  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 z-[5] pointer-events-none opacity-45" />;
}


function EditorApp() {
  const [text, setText] = useState(() => {
    try { return localStorage.getItem('hangxn-notes') || '# catatan.txt\n\ntulis apa aja di sini, otomatis kesimpan.\nbtw i use arch.'; } catch { return ''; }
  });
  return (
    <div className="font-mono2">
      <textarea value={text} aria-label="Editor catatan"
        onChange={(e) => { setText(e.target.value); try { localStorage.setItem('hangxn-notes', e.target.value); } catch {} }}
        className="w-full h-[240px] bg-transparent outline-none resize-none text-[13.5px] leading-[1.8] text-white/90" />
      <p className="text-[11.5px] text-white/40 border-t border-white/10 pt-2">{text.length} karakter · tersimpan otomatis · :wq</p>
    </div>
  );
}

function CalcApp() {
  const [expr, setExpr] = useState('');
  const press = (k) => {
    if (k === 'C') setExpr('');
    else if (k === '=') {
      try {
        if (/^[0-9+\-*/.() ]+$/.test(expr)) setExpr(String(Math.round(Function(`return (${expr})`)() * 1e10) / 1e10));
      } catch { setExpr('error'); }
    } else setExpr((v) => (v === 'error' ? k : v + k));
  };
  return (
    <div className="font-mono2">
      <div className="text-right text-[30px] font-bold min-h-[44px] break-all">{expr || '0'}</div>
      <div className="grid grid-cols-4 gap-2 mt-3">
        {['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '=', '⌫'].map((k) => (
          <button key={k} type="button" onClick={() => (k === '⌫' ? setExpr((v) => v.slice(0, -1)) : press(k))}
            className={`rounded-lg py-3 font-semibold hover:-translate-y-[1px] ${k === '=' ? 'text-black' : 'bg-white/[0.08]'}`}
            style={k === '=' ? { background: 'var(--accent)' } : undefined}>{k}</button>
        ))}
      </div>
    </div>
  );
}


const TRACKS = [
  { title: 'Midnight Bass', meta: '140 BPM · F minor' },
  { title: 'Bogor Nights', meta: '152 BPM · D minor' },
  { title: 'No Sleep', meta: '128 BPM · G minor' },
];
let audioEl = null, trackIdx = 0, trackPlaying = false, trackLoading = false;
const playerSubs = new Set();
const playerState = () => ({ idx: trackIdx, playing: trackPlaying, loading: trackLoading });
const emitPlayer = () => playerSubs.forEach((f) => f(playerState()));
async function loadTrack(idx) {
  trackLoading = true; emitPlayer();
  const mod = await import('./tracks-data.js');
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = 'auto';
    audioEl.addEventListener('ended', () => playTrack((trackIdx + 1) % TRACKS.length));
    audioEl.addEventListener('pause', () => { trackPlaying = false; emitPlayer(); });
    audioEl.addEventListener('play', () => { trackPlaying = true; emitPlayer(); });
  }
  trackIdx = idx;
  audioEl.src = mod.TRACK_DATA[idx];
  trackLoading = false; emitPlayer();
}
async function playTrack(idx) {
  if (!audioEl || trackIdx !== idx || !audioEl.src) await loadTrack(idx);
  trackIdx = idx;
  await audioEl.play();
  emitPlayer();
}
async function toggleTrack() {
  if (audioEl && trackPlaying) { audioEl.pause(); return; }
  await playTrack(trackIdx);
}
function usePlayer() {
  const [st, setSt] = useState(playerState);
  useEffect(() => { playerSubs.add(setSt); setSt(playerState()); return () => playerSubs.delete(setSt); }, []);
  return st;
}
function PlayerControls({ compact = false }) {
  const st = usePlayer();
  const cur = TRACKS[st.idx];
  return (
    <div className="font-mono2">
      <p className="text-[13px] font-semibold">{cur.title} — farhan</p>
      <p className="text-[12px] text-white/50 mt-0.5">{st.loading ? 'memuat…' : st.playing ? 'now playing' : 'sample pack'} · {cur.meta}</p>
      <div className="flex items-center justify-center gap-6 mt-3 text-[18px]">
        <button type="button" aria-label="Track sebelumnya" onClick={() => playTrack((st.idx + TRACKS.length - 1) % TRACKS.length)} className="text-white/70 hover:text-white">⏮</button>
        <button type="button" aria-label={st.playing ? 'Pause musik' : 'Putar musik'} onClick={toggleTrack} className="w-10 h-10 rounded-full bg-white text-black grid place-items-center text-[15px]">{st.playing ? '⏸' : '▶'}</button>
        <button type="button" aria-label="Track berikutnya" onClick={() => playTrack((st.idx + 1) % TRACKS.length)} className="text-white/70 hover:text-white">⏭</button>
      </div>
      {!compact && (
        <ul className="mt-4 space-y-1 text-left">
          {TRACKS.map((t, i) => (
            <li key={t.title}>
              <button type="button" onClick={() => playTrack(i)}
                className={`w-full flex justify-between gap-3 rounded-md px-3 py-2 text-[12.5px] hover:bg-white/[0.09] ${i === st.idx ? 'bg-white/[0.09] text-white' : 'text-white/60'}`}>
                <span>{i === st.idx && st.playing ? '▶ ' : ''}{t.title}</span><span className="text-white/40">{t.meta}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MusicApp() {
  const st = usePlayer();
  return (
    <div className="font-mono2 text-center py-2">
      <motion.div animate={st.playing ? { rotate: 360 } : { rotate: 0 }}
        transition={st.playing ? { duration: 3, repeat: Infinity, ease: 'linear' } : { duration: 0.6 }}
        className="mx-auto w-24 h-24 rounded-full border-[3px] flex items-center justify-center text-[30px]"
        style={{ borderColor: 'var(--accent)' }}>♪</motion.div>
      <p className="mt-4 font-semibold">sample-pack-hangxn</p>
      <p className="text-white/45 text-[12px] mb-4">mpd · 3 track buatan farhan</p>
      <PlayerControls />
    </div>
  );
}

function FilesApp({ openApp }) {
  const files = [
    ['📁', 'gebukara/', 'https://hangxn.github.io/gebukara-pixel-open-world/?v=74'],
    ['📁', 'lintara/', 'https://hangxn.github.io/lintara/'],
    ['📁', 'indxgams/', 'https://hangxn.github.io/indxgams/'],
    ['📁', 'trendara/', 'https://hangxn.github.io/trendara-forex-saham/'],
    ['📄', 'cv-hangxn.pdf', '/assets/cv-hangxn.pdf'],
    ['📝', 'catatan.txt', null],
    ['🐍', 'snake', null],
  ];
  return (
    <ul className="font-mono2 text-[13.5px] space-y-1">
      {files.map(([icon, name, href]) => (
        <li key={name}>
          <button type="button"
            onClick={() => (href ? window.open(href, '_blank', 'noopener') : openApp(name === 'snake' ? 'snake' : 'editor'))}
            className="w-full text-left rounded-lg px-3 py-2.5 hover:bg-white/[0.08] transition-colors">
            {icon} {name}
          </button>
        </li>
      ))}
    </ul>
  );
}

const APPS = {
  editor: { title: 'nvim — catatan.txt', icon: 'edit', w: 460 },
  calc: { title: 'kalkulator', icon: 'calculate', w: 320 },
  music: { title: 'mpd — musik', icon: 'music', w: 320 },
  files: { title: 'thunar — ~/farhan', icon: 'folder', w: 360 },
  snake: { title: '~/fun/snake', icon: 'game', w: 440 },
};
const ICON_PATHS = {
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  calculate: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14H7v-2h3v2zm0-4H7v-2h3v2zm0-4H7V7h3v2zm7 8h-3v-2h3v2zm0-4h-3v-2h3v2zm0-4h-3V7h3v2z',
  music: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z',
  folder: 'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
  game: 'M21.58 16.09l-1.09-7.66C20.21 6.46 18.52 5 16.53 5H7.47C5.48 5 3.79 6.46 3.51 8.43l-1.09 7.66C2.2 17.63 3.39 19 4.94 19c.68 0 1.32-.27 1.8-.75L9 16h6l2.25 2.25c.48.48 1.13.75 1.8.75 1.56 0 2.75-1.37 2.53-2.91zM11 11H9v2H8v-2H6v-1h2V8h1v2h2v1zm4-1c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z',
  lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z',
};
function MIcon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0 transition-[fill] duration-500" style={{ fill: 'var(--accent)' }}>
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

function Sddm({ done, bg = '#000', lockMode = false }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [shake, setShake] = useState(0);
  const [ok, setOk] = useState(false);
  const [now, setNow] = useState(new Date());
  const [session, setSession] = useState('Hyprland');
  const [powerMsg, setPowerMsg] = useState('');
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) setNow(new Date()); }, 1000); return () => clearInterval(t); }, []);
  const pwRef = useRef(null);
  // v50.3: autofocus cuma pointer presisi — di HP jangan panggil keyboard sendiri.
  useEffect(() => { if (matchMedia('(pointer: fine)').matches) pwRef.current?.focus({ preventScroll: true }); }, []);
  const check = (v) => { let h = 5381; for (const c of v) h = ((h * 33) + c.charCodeAt(0)) % 4294967296; return h === 2079934835; };
  const submit = (e) => {
    e.preventDefault();
    if (check(pw.trim())) {
      setOk(true); setErr('');
      try { sessionStorage.setItem('farhan-sddm', '1'); } catch {}
      setTimeout(() => done(false), 650);
    } else {
      setErr('sandi salah, coba lagi'); setPw(''); setShake((v) => v + 1);
    }
  };
  const guest = () => { try { sessionStorage.setItem('farhan-sddm', 'guest'); } catch {} done(true); };
  const jam = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace('.', ':');
  const tgl = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
  return (
    <motion.div exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.35, ease: EASE }}
      className="fixed inset-0 z-[400] overflow-hidden text-white font-mono2" style={{ background: bg }} role="dialog" aria-label="SDDM login Arch Linux">
      <div className="relative z-10 flex items-center justify-between px-4 md:px-6 h-9 text-[11.5px] text-white/75 bg-black/35 backdrop-blur-md border-b border-white/10">
        <label className="flex items-center gap-2">sesi
          <select value={session} onChange={(e) => setSession(e.target.value)} aria-label="Pilih sesi desktop"
            className="bg-white/10 border border-white/20 rounded px-2 py-[2px] text-white outline-none">
            <option className="text-black">Hyprland</option>
            <option className="text-black">Hyprland (uwsm)</option>
          </select>
        </label>
        <span className="hidden sm:block absolute left-1/2 -translate-x-1/2 tabular-nums">{jam} · bogor</span>
        <span className="flex items-center gap-3">
          <span aria-hidden="true">⌁</span><span aria-hidden="true">▰ 94%</span>
          <button type="button" aria-label="Sleep" title="sleep" onClick={() => setPowerMsg('sleep: nggak usah, portofolionya lagi dibuka')}
            className="hover:text-white text-white/70">☾</button>
          <button type="button" aria-label="Restart" title="restart" onClick={() => setPowerMsg('restart: sabar, ini cuma portofolio')}
            className="hover:text-white text-white/70">↻</button>
          <button type="button" aria-label="Power off" title="power off" onClick={() => setPowerMsg('power off: jangan, nanti nggak bisa lihat project')}
            className="hover:text-white text-white/70">⏻</button>
        </span>
      </div>
      <div className="relative z-10 flex flex-col items-center justify-center px-6" style={{ height: 'calc(100dvh - 36px)' }}>
        <p className="text-[54px] md:text-[72px] font-extrabold leading-none tabular-nums drop-shadow-[0_4px_24px_rgba(0,0,0,.8)]">{jam}</p>
        <p className="text-white/70 text-[12.5px] md:text-[13.5px] mt-2 capitalize">{tgl}</p>
        <motion.div key={shake} animate={shake ? { x: [0, -10, 10, -7, 7, 0] } : { x: 0 }} transition={{ duration: 0.4 }}
          className="mt-9 flex flex-col items-center w-full max-w-[320px]">
          <span className="portrait-tint-wrap sddm-avatar self-center">
            <img src={farhanImg} alt="Foto Farhan" width="480" height="640" />
            <span aria-hidden="true" className="portrait-tint" />
          </span>
          <p className="text-[22px] font-bold mt-4">Farhan</p>
          <p className="text-[11px] tracking-[2px] text-white/55 mt-0.5">MUHAMAD FARHANUDIN · farhan@arch</p>
          <form onSubmit={submit} className="w-full mt-6">
            <div className={`flex items-center gap-2 rounded-full border bg-black/55 backdrop-blur-md pl-5 pr-1.5 py-1.5 transition-colors ${err ? 'border-red-400/80' : 'border-white/35 focus-within:border-white'}`}>
              <input ref={pwRef} type="password" value={pw} autoComplete="current-password"
                onChange={(e) => { setPw(e.target.value); setErr(''); }}
                aria-label="Sandi Farhan" placeholder="sandi"
                className="flex-1 min-w-0 bg-transparent outline-none text-[15px] placeholder:text-white/45 caret-white" />
              <button type="submit" aria-label="Login"
                className="shrink-0 w-9 h-9 rounded-full bg-white text-black font-bold hover:scale-105 transition-transform">→</button>
            </div>
            <p aria-live="polite" className={`text-center text-[12px] mt-3 h-4 ${ok ? 'text-white' : 'text-red-300'}`}>
              {ok ? `selamat datang, Farhan — masuk ${session}…` : err}
            </p>
          </form>
          <button type="button" onClick={guest}
            className="mt-2 text-[12.5px] text-white/65 underline underline-offset-4 hover:text-white">
            {lockMode ? 'buka sebagai tamu' : 'masuk sebagai tamu'}
          </button>
          <p aria-live="polite" className="text-[11.5px] text-white/50 mt-3 h-4 text-center">{powerMsg}</p>
        </motion.div>
        <p className="absolute bottom-5 left-0 right-0 text-center text-[11px] text-white/45">▲ arch linux · sddm · {session.toLowerCase()}</p>
      </div>
    </motion.div>
  );
}

function Pipes() {
  const [wrapRef, off] = useOffscreenRef();
  const ref = useRef(null);
  const [seed, setSeed] = useState(0);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width = cv.offsetWidth * 2 || 560;
    const H = cv.height = 300;
    ctx.fillStyle = 'rgba(0,0,0,.92)'; ctx.fillRect(0, 0, W, H);
    const accent = getComputedStyle(cv).getPropertyValue('--accent').trim() || '#e8e8e8';
    const accent2 = getComputedStyle(cv).getPropertyValue('--accent2').trim() || '#9a9a9a';
    const cols = [accent, accent2, '#d9d9d9', '#8a8a8a', '#f5f5f5', '#5c5c5c'];
    const cell = 28;
    const pipes = Array.from({ length: 5 }, (_, i) => ({
      x: Math.floor(Math.random() * (W / cell)) * cell, y: Math.floor(Math.random() * (H / cell)) * cell,
      d: i % 4, c: cols[i % cols.length],
    }));
    const dirs = [[cell,0],[0,cell],[-cell,0],[0,-cell]];
    const step = () => {
      if (pausedNow(off)) return;
      for (const p of pipes) {
        if (Math.random() < 0.28) p.d = (p.d + (Math.random() < 0.5 ? 1 : 3)) % 4;
        const nx = p.x + dirs[p.d][0], ny = p.y + dirs[p.d][1];
        ctx.strokeStyle = p.c; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x + cell/2, p.y + cell/2); ctx.lineTo(nx + cell/2, ny + cell/2); ctx.stroke();
        p.x = (nx + W) % W; p.y = (ny + H) % H;
        if (Math.random() < 0.012) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0,0,W,H); }
      }
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { const was = off.current; off.current = false; for (let i=0;i<90;i++) step(); off.current = was; return; }
    const t = setInterval(step, 70);
    return () => clearInterval(t);
  }, [seed]);
  return (
    <div ref={wrapRef} className="flex flex-col flex-1 min-h-0">
      <canvas ref={ref} aria-hidden="true" className="w-full flex-1 min-h-[190px] md:min-h-[168px] rounded-[8px] border border-white/10 block" />
      <div className="flex items-center gap-3 mt-3 font-mono2 text-[12px] text-white/50">
        <span>pipes.sh — screensaver legendaris</span>
        <button type="button" onClick={() => setSeed((v) => v + 1)} className="ml-auto rounded-md px-3 py-1.5 bg-white/[0.08] border border-white/15 text-white/80 hover:-translate-y-[1px]">↻ ulang</button>
      </div>
    </div>
  );
}

function JournalLog() {
  const pool = [
    'hyprland: workspace 1 aktif', 'kitty: sesi baru dibuka', 'pacman: database sinkron',
    'systemd: target graphical tercapai', 'dunst: notifikasi masuk', 'waybar: modul cpu diperbarui',
    'farhan: kopi diseduh, lanjut ngoding', 'git: commit baru di portofolio',
    'cava: visualizer jalan', 'pipewire: audio siap', 'network: wifi tersambung (bogor)',
  ];
  const [rootRef, off] = useOffscreenRef();
  const [lines, setLines] = useState(() => pool.slice(0, 8).map((m, i) => ({ m, t: i })));
  useEffect(() => {
    let i = 8;
    const t = setInterval(() => {
      if (pausedNow(off)) return;
      setLines((l) => [...l.slice(-7), { m: pool[i % pool.length], t: Date.now() + i }]);
      i++;
    }, 2600);
    return () => clearInterval(t);
  }, []);
  const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Jakarta' }).replace(/\./g, ':');
  return (
    <div ref={rootRef} className="font-mono2 text-[11.5px] md:text-[12.5px] leading-[1.9]">
      {lines.map((l) => (
        <p key={l.t} className="whitespace-nowrap overflow-hidden text-ellipsis">
          <span className="text-white/35">{now}</span> <span className="text-[var(--accent)]">arch</span> <span className="text-white/75">{l.m}</span>
        </p>
      ))}
      <p className="text-white/40 mt-2">journalctl -f · log hidup, bukan pajangan</p>
    </div>
  );
}

const FORTUNES = [
  'btw, i use arch.',
  'sudo make me a sandwich.',
  'It works on my machine.',
  'rm -rf keraguan, install keberanian.',
  'Tidak ada tempat seperti 127.0.0.1.',
  'Commit dulu, menyesal belakangan.',
  'Hidup itu seperti vim: susah keluar.',
  'Kopi dulu, baru deploy.',
];
function Cowsay() {
  const [i, setI] = useState(0);
  const msg = FORTUNES[i % FORTUNES.length];
  return (
    <div className="font-mono2">
      <pre aria-live="polite" className="text-[11px] md:text-[12px] leading-[1.45] text-white/85 whitespace-pre-wrap break-words">{` ${'_'.repeat(Math.min(msg.length + 2, 34))}
< ${msg} >
 ${'-'.repeat(Math.min(msg.length + 2, 34))}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||`}</pre>
      <button type="button" onClick={() => setI((v) => v + 1)}
        className="mt-3 rounded-lg px-4 py-2 text-[12.5px] font-semibold text-black hover:-translate-y-[2px]" style={{ background: 'var(--accent)' }}>
        $ fortune | cowsay
      </button>
    </div>
  );
}

function CalClock() {
  const [rootRef, off] = useOffscreenRef();
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => { if (!pausedNow(off)) setNow(new Date()); }, 1000); return () => clearInterval(t); }, [off]);
  const jakarta = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
  const y = jakarta.getFullYear(), m = jakarta.getMonth(), today = jakarta.getDate();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const monthName = jakarta.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const time = jakarta.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':');
  return (
    <div ref={rootRef} className="font-mono2">
      <p className="text-[26px] md:text-[32px] font-extrabold tabular-nums leading-none">{time} <span className="text-[13px] text-white/45 font-semibold">WIB · bogor</span></p>
      <p className="text-[12.5px] text-white/55 mt-3 capitalize">$ cal — {monthName}</p>
      <div className="grid grid-cols-7 gap-1 mt-2 text-center text-[11.5px] max-w-[280px]">
        {['Mg','Sn','Sl','Rb','Km','Jm','Sb'].map((d) => <span key={d} className="text-white/40 font-bold py-1">{d}</span>)}
        {cells.map((d, i) => (
          <span key={i} className={`py-1 rounded ${d === today ? 'text-black font-extrabold' : 'text-white/70'}`}
            style={d === today ? { background: 'var(--accent)' } : undefined}>{d || ''}</span>
        ))}
      </div>
    </div>
  );
}

function AlbumFoto() {
  const caps = ['bareng tim — foto 1', 'bareng tim — foto 2', 'bareng tim — foto 3'];
  const [rootRef, off] = useOffscreenRef('200px');
  const [srcs, setSrcs] = useState([]);
  const photos = caps.map((cap, n) => [srcs[n] || '', cap]);
  // v50.3: album-data (393KB gzip) baru diimpor pas tile-nya mendekati
  // viewport. Kotak fotonya sudah tetap ukurannya, jadi tidak ada CLS.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    let on = true;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import('./album-data.js').then((m) => { if (on) setSrcs(m.ALBUM_DATA); }).catch(() => {});
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => { on = false; io.disconnect(); };
  }, [rootRef]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => { if (!pausedNow(off)) setI((v) => (v + 1) % photos.length); }, 3200);
    return () => clearInterval(t);
  }, [paused, off]);
  return (
    <div ref={rootRef} className="flex flex-col flex-1"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)} onTouchEnd={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative overflow-hidden rounded-[6px] border border-white/12 h-[260px] md:h-auto md:flex-1 md:min-h-[248px] bg-black/40 isolate">
        {photos.map(([src, cap], n) => (
          src ? <img key={cap} src={src} alt={cap} loading={n === 0 ? 'eager' : 'lazy'} decoding="async" 
            className="absolute inset-0 h-full w-full object-cover grayscale transition-opacity duration-700"
            style={{ opacity: n === i ? 1 : 0 }} /> : null
        ))}
        <span aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: 'var(--accent)', mixBlendMode: 'color', opacity: 0.12 }} />
        {!paused && <span key={i} aria-hidden="true" className="album-progress absolute left-0 bottom-0 h-[3px]" style={{ background: 'var(--accent)' }} />}
      </div>
      <div className="flex items-center gap-2 mt-3">
        {photos.map(([src, cap], n) => (
          <button key={cap} type="button" aria-label={`Lihat ${cap}`} onClick={() => setI(n)}
            className="h-2 rounded-full transition-[width,background-color] duration-300" style={{ width: n === i ? 26 : 8, background: n === i ? 'var(--accent)' : 'rgba(255,255,255,.28)' }} />
        ))}
        <span className="ml-auto font-mono2 text-[11px] text-white/45">{paused ? 'jeda — lepas buat lanjut' : 'geser otomatis · sentuh buat jeda'}</span>
      </div>
      <p className="text-[12.5px] text-white/55 leading-[1.7] mt-3">
        Kenangan kerja bareng tim. Kerja lapangan ngajarin saya satu hal: hasil bagus
        hampir selalu kerja bareng-bareng, bukan sendirian.
      </p>
    </div>
  );
}

export default function App() {
  const [toast, setToast] = useState('');
  const [live, setLive] = useState(false);
  const [gh, setGh] = useState('memuat…');
  const [clock, setClock] = useState('--:--');
  const [ws, setWs] = useState(1);
  const [theme, setThemeState] = useState(() => {
    try { const q = new URLSearchParams(location.search).get('theme'); if (THEMES[q]) return q; const t = localStorage.getItem('hangxn-theme-v50'); return THEMES[t] ? t : 'rice'; } catch { return 'rice'; }
  });
  const [customAccent, setCustomAccent] = useState(null);
  const setTheme = (t) => {
    // v49 anti-kedip: matikan transisi sesaat, ganti tema dalam satu paint,
    // lepas lagi setelah 2 frame. Font semua tema sudah di-preload di bawah.
    const root = document.documentElement;
    root.classList.add('theme-switching');
    setThemeState(t);
    setCustomAccent(null);
    try { localStorage.setItem('hangxn-theme-v50', t); } catch { /* abaikan */ }
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
  };
  // v49: preload font SEMUA tema pas idle, biar ganti tema pertama kali
  // tidak download font di tengah jalan (itu yang bikin teks dobel/kedip).
  useEffect(() => {
    const load = () => {
      try {
        for (const k of THEME_KEYS) {
          const fam = THEMES[k].font.split(',')[0];
          for (const w of [400, 600, 700]) document.fonts.load(`${w} 16px ${fam}`);
        }
      } catch { /* abaikan */ }
    };
    if ('requestIdleCallback' in window) { const id = requestIdleCallback(load, { timeout: 2500 }); return () => cancelIdleCallback(id); }
    const id = setTimeout(load, 600); return () => clearTimeout(id);
  }, []);
  const th = THEMES[theme];
  // v50.3: status bar browser ikut background tema (satu paint bareng tema).
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', th.bg);
  }, [th.bg]);
  const [overview, setOverview] = useState(false);
  const [notif, setNotif] = useState(false);
  const [dnd, setDndState] = useState(() => { try { return localStorage.getItem('hangxn-dnd') === '1'; } catch { return false; } });
  const setDnd = (v) => { setDndState(v); try { localStorage.setItem('hangxn-dnd', v ? '1' : '0'); } catch {} if (v) setToast(''); };
  const [notifList, setNotifList] = useState([]);
  const [palette, setPalette] = useState(false);
  const [matrix, setMatrix] = useState(false);
  const [booted, setBooted] = useState(() => { try { const q = new URLSearchParams(location.search); if (q.has('sddm')) return false; return q.has('noboot') || !!sessionStorage.getItem('farhan-sddm'); } catch { return false; } });
  const [locked, setLocked] = useState(false);
  const [orders, setOrders] = useState(() => {
    const def = { hero: ['terminal', 'fastfetch', 'halo', 'btop', 'pipes', 'tentang', 'whoami'], project: PROJECTS.map((p) => p.name), kerja: ['pengalaman', 'keahlian', 'journal', 'tools', 'target', 'album'], fun: ['snake', 'chess', 'cava', 'typing', 'rice', 'cowsay', 'weather'], kontak: ['kontak', 'status', 'sertifikat', 'pendidikan', 'link', 'faq'] };
    try {
      const saved = JSON.parse(localStorage.getItem('hangxn-orders') || '{}');
      const merged = { ...def };
      for (const group of Object.keys(def)) {
        const kept = (saved[group] || []).filter((k) => def[group].includes(k));
        def[group].forEach((k, i) => { if (!kept.includes(k)) kept.splice(Math.min(i, kept.length), 0, k); });
        merged[group] = kept;
      }
      return merged;
    } catch { return def; }
  });
  const swapIn = (group, key) => setOrders((all) => {
    const o = [...all[group]]; const i = o.indexOf(key); const j = (i + 1) % o.length;
    [o[i], o[j]] = [o[j], o[i]];
    const next = { ...all, [group]: o };
    try { localStorage.setItem('hangxn-orders', JSON.stringify(next)); } catch {}
    return next;
  });
  const dropSwap = (group, a, b) => setOrders((all) => {
    const o = [...all[group]]; const i = o.indexOf(a), j = o.indexOf(b);
    if (i < 0 || j < 0) return all;
    [o[i], o[j]] = [o[j], o[i]];
    const next = { ...all, [group]: o };
    try { localStorage.setItem('hangxn-orders', JSON.stringify(next)); } catch {}
    return next;
  });
  const heroOrder = orders.hero;
  const TILE_LABELS = { terminal: 'kitty', fastfetch: 'fastfetch', halo: 'halo.txt', btop: 'btop', pipes: 'pipes.sh', tentang: 'tentang.md', whoami: 'whoami', pengalaman: 'pengalaman.log', keahlian: 'keahlian', journal: 'journalctl', tools: 'tools', target: 'target.txt', album: 'album-foto', snake: 'snake', chess: 'catur', cava: 'cava', typing: 'typing', rice: 'rice-control', cowsay: 'cowsay', weather: 'wttr', kontak: 'mutt', status: 'status.txt', sertifikat: 'sertifikat', pendidikan: 'pendidikan', link: 'link.txt', faq: 'faq.txt' };
  const deskCls = (group, key) => (orders[group].indexOf(key) >= 4 ? 'desk-hidden' : '');
  const promote = (group, key) => setOrders((all) => {
    const o = [...all[group]]; const i = o.indexOf(key); if (i < 4) return all;
    [o[3], o[i]] = [o[i], o[3]];
    const next = { ...all, [group]: o };
    try { localStorage.setItem('hangxn-orders', JSON.stringify(next)); } catch {}
    return next;
  });
  const hiddenBar = (group) => {
    const hidden = orders[group].slice(4);
    if (!hidden.length) return null;
    return (
      <div className="hidden-bar hidden md:flex items-center gap-1.5 mt-2 mb-1 font-mono2 text-[11px] text-white/45">
        <span>jendela lain:</span>
        {hidden.map((k) => (
          <button key={k} type="button" onClick={() => promote(group, k)} title={`tampilkan ${TILE_LABELS[k] || k}`}
            className="rounded-md px-2 py-[3px] bg-white/[0.06] border border-white/10 text-white/70 hover:text-white hover:bg-white/[0.14] transition-colors">
            {TILE_LABELS[k] || k}
          </button>
        ))}
        <span className="text-white/30">· klik buat tampilkan · drag header buat tukar posisi</span>
      </div>
    );
  };
  const swapHero = (key) => swapIn('hero', key);
  const [pageZoom, setPageZoom] = useState(() => { try { return +localStorage.getItem('hangxn-zoom-v43') || 1; } catch { return 1; } });
  const setZoom = (z) => { setPageZoom(z); try { localStorage.setItem('hangxn-zoom-v43', z); } catch {} };
  const [layout, setLayoutState] = useState(() => { try { return localStorage.getItem('hangxn-layout') || 'tiling'; } catch { return 'tiling'; } });
  const setLayout = (v) => { setLayoutState(v); try { localStorage.setItem('hangxn-layout', v); } catch {} };
  const LAYOUTS = { tiling: 1240, fokus: 860, lebar: 1560 };
  const [wins, setWins] = useState([]);
  const zRef = useRef(130);
  const openApp = (id) => setWins((w) => {
    const ex = w.find((x) => x.id === id);
    if (ex) return w.map((x) => (x.id === id ? { ...x, min: false, z: ++zRef.current } : x));
    return [...w, { id, z: ++zRef.current, min: false, x: 40 + w.length * 34, y: 70 + w.length * 30, w: APPS[id].w, h: null }];
  });
  const closeApp = (id) => setWins((w) => w.filter((x) => x.id !== id));
  const minApp = (id) => setWins((w) => w.map((x) => (x.id === id ? { ...x, min: true } : x)));
  const focusApp = (id) => setWins((w) => w.map((x) => (x.id === id ? { ...x, z: ++zRef.current } : x)));
  const startResize = (e, id) => {
    e.preventDefault(); e.stopPropagation();
    const startX = e.clientX, startY = e.clientY;
    const win = wins.find((x) => x.id === id);
    const startW = win?.w || APPS[id].w;
    const el = e.currentTarget.closest('section');
    const startH = win?.h || el?.offsetHeight || 320;
    const move = (ev) => setWins((w) => w.map((x) => (x.id === id
      ? { ...x, w: Math.max(240, Math.min(window.innerWidth - 16, startW + ev.clientX - startX)), h: Math.max(180, Math.min(window.innerHeight - 90, startH + ev.clientY - startY)) }
      : x)));
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  const [query, setQuery] = useState('');
  const cycleWall = () => showToast('background polos ikut tema — tanpa gambar, lebih ringan');
  const cycleTheme = () => {
    const next = THEME_KEYS[(THEME_KEYS.indexOf(theme) + 1) % THEME_KEYS.length];
    setTheme(next); showToast(`tema → ${THEMES[next].label}`);
  };
  const toastTimer = useRef(null);

  useEffect(() => {
    fetch('https://api.github.com/users/hangxn').then((r) => r.json()).then((u) => {
      if (u && u.public_repos != null) setGh(`${u.public_repos} repo · ${u.followers} followers`);
    }).catch(() => setGh('github.com/hangxn'));
    const tick = () => setClock(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace('.', ':'));
    tick(); const t = setInterval(() => { if (!document.hidden) tick(); }, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((v) => { if (!v) palettePrevRef.current = document.activeElement; return !v; }); return; }
      if (e.key === 'Escape') { setPalette(false); setNotif(false); setOverview(false); return; }
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const idx = ['1', '2', '3', '4', '5'].indexOf(e.key);
      if (idx >= 0) { setWs(idx + 1); go(workspaces[idx][1]); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (msg) => {
    if (dnd) return;
    setNotifList((l) => [{ msg, at: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) }, ...l].slice(0, 12));
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText('bisnis.farhanhgood@gmail.com'); showToast('email tersalin ke clipboard'); }
    catch { showToast('bisnis.farhanhgood@gmail.com'); }
  };
  const share = async () => {
    const data = { title: 'Farhan — portofolio', text: 'Portofolio Farhan dari Bogor: GEBUKARA, LINTARA, indxgams, TRENDARA.', url: 'https://hangxn.github.io/' };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); showToast('link tersalin ke clipboard'); }
    } catch { /* dibatalkan */ }
  };
  const mainRef = useRef(null);
  const screenRef = useRef(null);
  const trackRef = useRef(null);
  const wallRef = useRef(null);
  const goWs = (i) => setWs(((i % 5) + 5) % 5 + 1);
  const go = (id) => {
    const map = { '#atas': 0, '#tentang': 0, '#project': 1, '#kerja': 2, '#fun': 3, '#kontak': 4 };
    if (id in map) goWs(map[id]);
    else document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };
  const pageDrag = useRef(null);
  const activePointers = useRef(new Set());
  const multiTouch = useRef(false);
  const suppressClick = useRef(0);
  const cancelPageDragForPinch = () => {
    const d = pageDrag.current; pageDrag.current = null;
    if (d?.raf) cancelAnimationFrame(d.raf);
    const tr = trackRef.current;
    if (tr) { tr.style.transition = ''; tr.style.transform = `translate3d(${-(ws - 1) * 100}%,0,0)`; }
    const wl = wallRef.current;
    if (wl) { wl.style.transition = ''; wl.style.transform = `translate3d(${-(ws - 1) * 22}px,0,0) scale(1.09)`; }
  };
  const trackPointerDown = (e) => {
    if (e.pointerType === 'mouse') return;
    activePointers.current.add(e.pointerId);
    if (activePointers.current.size > 1) { multiTouch.current = true; cancelPageDragForPinch(); }
  };
  const trackPointerEnd = (e) => {
    activePointers.current.delete(e.pointerId);
    if (activePointers.current.size === 0) multiTouch.current = false;
  };
  useEffect(() => {
    const end = (e) => trackPointerEnd(e);
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
    return () => { window.removeEventListener('pointerup', end, true); window.removeEventListener('pointercancel', end, true); };
  }, []);
  const onPageDown = (e) => {
    if (multiTouch.current || !e.isPrimary) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('input, textarea, select, button, a, [data-nodrag]')) return;
    pageDrag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, horiz: null, dx: 0, raf: 0,
      samples: [{ x: e.clientX, t: performance.now() }] };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
  };
  const onPageMove = (e) => {
    if (multiTouch.current) return;
    const d = pageDrag.current; if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (d.horiz === null) {
      if (Math.hypot(dx, dy) < 8) return;
      d.horiz = Math.abs(dx) >= Math.abs(dy);
      if (!d.horiz) { pageDrag.current = null; return; }
    }
    d.dx = dx;
    const now = performance.now();
    d.samples.push({ x: e.clientX, t: now });
    while (d.samples.length > 2 && now - d.samples[0].t > 80) d.samples.shift();
    if (!d.raf) d.raf = requestAnimationFrame(() => {
      d.raf = 0;
      const tr = trackRef.current;
      if (tr) { tr.style.transition = 'none'; tr.style.transform = `translate3d(calc(${-(ws - 1) * 100}% + ${d.dx}px),0,0)`; }
      const wl = wallRef.current;
      if (wl) { wl.style.transition = 'none'; wl.style.transform = `translate3d(${-(ws - 1) * 22 + d.dx * 0.06}px,0,0) scale(1.09)`; }
    });
  };
  const finishPageDrag = (e, cancelled) => {
    const d = pageDrag.current; if (!d || (e && e.pointerId !== d.id)) return;
    pageDrag.current = null;
    if (d.raf) cancelAnimationFrame(d.raf);
    const tr = trackRef.current;
    if (tr) { tr.style.transition = ''; tr.style.transform = `translate3d(${-(ws - 1) * 100}%,0,0)`; }
    const wl = wallRef.current; if (wl) { wl.style.transition = ''; wl.style.transform = `translate3d(${-(ws - 1) * 22}px,0,0) scale(1.09)`; }
    if (!d.horiz) return;
    if (Math.abs(d.dx) > 12) suppressClick.current = Date.now();
    if (e && typeof e.clientX === 'number') d.samples.push({ x: e.clientX, t: performance.now() });
    while (d.samples.length > 3 && d.samples[d.samples.length - 1].t - d.samples[0].t > 80) d.samples.shift();
    const first = d.samples[0], last = d.samples[d.samples.length - 1];
    const velocity = last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0;
    const threshold = Math.min(32, window.innerWidth * 0.08);
    if (tr) tr.dataset.lastSwipe = `${Math.round(d.dx)},${velocity.toFixed(3)}`;
    const flick = Math.abs(velocity) > 0.12 && Math.abs(d.dx) > 18 && Math.sign(velocity) === Math.sign(d.dx);
    if (!cancelled && (d.dx < -threshold || (flick && velocity < 0))) goWs(ws);
    else if (!cancelled && (d.dx > threshold || (flick && velocity > 0))) goWs(ws - 2);
  };
  const onPageUp = (e) => { trackPointerEnd(e); if (!multiTouch.current) finishPageDrag(e, false); };
  const onPageCancel = (e) => { trackPointerEnd(e); finishPageDrag(e, true); };
  const onPageClickCapture = (e) => {
    if (Date.now() - suppressClick.current < 350) { e.preventDefault(); e.stopPropagation(); }
  };
  const wheelLock = useRef(0);
  const onMainWheel = (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const now = Date.now();
    if (now - wheelLock.current < 650) return;
    wheelLock.current = now;
    goWs(ws - 1 + (e.deltaY > 0 ? 1 : -1));
  };
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 });
  const wallY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);
  const wallScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.08]);
  const workspaces = [['1', '#atas'], ['2', '#project'], ['3', '#kerja'], ['4', '#fun'], ['5', '#kontak']];
  const notifRef = useDialogTrap(notif);
  const overviewRef = useDialogTrap(overview);
  const palettePrevRef = useRef(null);
  const paletteRef = useDialogTrap(palette, palettePrevRef);
  const openPalette = () => { palettePrevRef.current = document.activeElement; setPalette(true); };
  const btn = 'inline-block rounded-lg px-3.5 md:px-5 py-[9px] md:py-[11px] font-mono2 font-semibold text-[13px] transition-[transform,background-color,color,border-color,opacity] hover:-translate-y-[2px]';

  return (
    <MotionConfig reducedMotion="user">
    <div data-theme={theme} className="relative min-h-screen text-white font-body overflow-x-clip selection:bg-[var(--accent)]"
      style={{ background: th.bg, '--bg': th.bg, '--accent': customAccent || th.accent, '--accent2': th.accent2, '--panel': th.panel, '--tint': th.tint, '--gray': th.gray, '--page-zoom': pageZoom, '--blur': th.blur || '7px', '--font-theme': th.font }}>
      {/* BACKGROUND POLOS IKUT TEMA — tanpa gambar, lebih ringan */}
      <div aria-hidden="true" className="fixed inset-0 -z-10" style={{ background: th.bg }} />

      <MatrixRain on={matrix} />
      {/* WAYBAR — minimalis */}
      <header className="fixed top-0 left-0 right-0 z-[300] flex items-center gap-3 md:gap-4 px-3 md:px-5 h-8 bg-black/45 backdrop-blur-md border-b border-white/[0.08] font-mono2 text-[11.5px]">
        <a href="#atas" aria-label="farhan@arch" className="text-[var(--accent)] text-[15px] leading-none shrink-0">▲</a>
        <nav className="flex items-center gap-3.5" aria-label="Workspace">
          {workspaces.map(([n, href], i) => (
            <button key={n} type="button" aria-label={`Workspace ${n}`}
              onClick={() => { setWs(i + 1); go(href); }}
              className={`relative py-1 font-semibold transition-colors ${ws === i + 1 ? 'text-white' : 'text-white/40 hover:text-white/80'}`}>
              {n}
              {ws === i + 1 && <motion.span layoutId="ws-dot" className="absolute left-1/2 -translate-x-1/2 -bottom-[3px] w-1 h-1 rounded-full" style={{ background: 'var(--accent)' }} />}
            </button>
          ))}
        </nav>
        <span className="ml-auto flex items-center gap-3 md:gap-4 shrink-0">
          <button type="button" onClick={() => setOverview(true)} aria-label="Overview workspace" title="overview workspace"
            className="grid grid-cols-2 gap-[2.5px] p-1.5 rounded-md hover:bg-white/[0.1] transition-colors">
            {[0,1,2,3].map((i) => <span key={i} className="w-[5px] h-[5px] rounded-[1.5px]" style={{ background: 'var(--accent)' }} />)}
          </button>
          <button type="button" onClick={openPalette} aria-label="Cari / command palette"
            className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
            <span aria-hidden="true">⌕</span>
            <kbd className="hidden md:inline text-[10.5px] border border-white/15 rounded px-1.5 py-[1px] text-white/40">ctrl K</kbd>
          </button>
          <button type="button" onClick={cycleTheme} aria-label={`Tema ${th.label}, ketuk buat ganti tema`} title={`tema: ${th.label} — ketuk buat ganti tema`}
            className="w-7 h-7 shrink-0 grid place-items-center rounded-full hover:bg-white/[0.12] active:bg-white/[0.18] transition-colors">
            <span aria-hidden="true" className="block w-4 h-4 rounded-full border border-white/40" style={{ background: th.accent }} />
          </button>
          <span className="hidden lg:flex items-center gap-3 text-white/45 tabular-nums">
            <span title="volume">♪ 35%</span><span title="baterai">▰ 94%</span><span title="wifi">⌁</span><span title="cpu">cpu 12%</span><span title="ram">ram 3.1G</span>
          </span>
          <button type="button" onClick={() => setNotif(true)} aria-label="Notifikasi" title="notifikasi"
            className="text-white/60 hover:text-white transition-colors text-[15px] leading-none">◔</button>
          <span className="hidden md:block absolute left-1/2 -translate-x-1/2 text-white/85 font-medium tabular-nums">{clock} · bogor</span><span className="md:hidden text-white/80 font-medium tabular-nums">{clock}</span>
        </span>
      </header>

      <main id="atas" ref={mainRef} onWheel={onMainWheel} onPointerDownCapture={trackPointerDown} onPointerDown={onPageDown} onPointerMove={onPageMove} onPointerUp={onPageUp} onPointerCancel={onPageCancel} onClickCapture={onPageClickCapture} className="ws-main relative overflow-hidden" style={{ height: 'calc(100dvh - 32px)', marginTop: 32 }}>
        <div ref={trackRef} className="ws-track flex h-full" style={{ transform: `translate3d(${-(ws - 1) * 100}%,0,0)` }}>
        <section data-ws="1" aria-label="Workspace 1 desktop" className="ws-page">
          <div className="ws-inner" style={{ maxWidth: LAYOUTS[layout] || 1240 }}>
        {/* WORKSPACE 1 — tiling hero */}
        {hiddenBar('hero')}
        <div className="tile-masonry tile-dwindle">
          <Tile title="kitty — terminal" active style={{ order: heroOrder.indexOf('terminal') }} onSwap={() => swapHero('terminal')} dragGroup="hero" dragKey="terminal" onDrop={dropSwap} className={deskCls('hero', 'terminal')}>
            <Terminal go={go} showToast={showToast} setTheme={setTheme} theme={theme} setMatrix={setMatrix} cycleWall={cycleWall} openApp={openApp} setLocked={setLocked} setLayout={setLayout} />
          </Tile>
          <Tile title="fastfetch" delay={0.1} style={{ order: heroOrder.indexOf('fastfetch') }} onSwap={() => swapHero('fastfetch')} dragGroup="hero" dragKey="fastfetch" onDrop={dropSwap} className={deskCls('hero', 'fastfetch')}>
              <div className="flex gap-4">
                <span className="portrait-tint-wrap">
                  <img src={farhanImg} alt="Foto Farhan" width="480" height="640" />
                  <span aria-hidden="true" className="portrait-tint" />
                </span>
                <div className="font-mono2 text-[11px] md:text-[12.5px] leading-[1.85] min-w-0 break-words">
                  <p className="font-bold text-white">farhan<span className="text-white/50">@</span>arch</p>
                  <p className="text-white/40">-------------------</p>
                  <p><span className="text-[var(--accent)] font-semibold">OS</span> Arch Linux x86_64</p>
                  <p><span className="text-[var(--accent)] font-semibold">WM</span> Hyprland</p>
                  <p><span className="text-[var(--accent)] font-semibold">Nama</span> MUHAMAD FARHANUDIN</p>
                  <p><span className="text-[var(--accent)] font-semibold">Kota</span> Bogor, Indonesia</p>
                  <p><span className="text-[var(--accent)] font-semibold">Lagi belajar</span> react · tailwind</p>
                  <p><span className="text-[var(--accent)] font-semibold">Tema</span> {th.label}</p>
                  <p><span className="text-[var(--accent)] font-semibold">GitHub</span> {gh}</p>
                  <p><span className="text-[var(--accent)] font-semibold">Shell</span> zsh · kitty</p>
                  <p><span className="text-[var(--accent)] font-semibold">Uptime</span> 1h 35m</p>
                  <p><span className="text-[var(--accent)] font-semibold">Editor</span> vscode · nvim</p>
                  <p><span className="text-[var(--accent)] font-semibold">Musik</span> mpd · cava</p>
                  <p><span className="text-[var(--accent)] font-semibold">Project</span> 4 live, bisa dibuka</p>
                  <p className="flex gap-1.5 mt-2" aria-hidden="true">
                    {['#111111', '#3a3a3a', '#5c5c5c', '#8a8a8a', 'var(--accent)', 'var(--accent2)', '#c9c9c9', '#ffffff'].map((c) => (
                      <span key={c} className="w-4 h-4 rounded-[4px] border border-white/20" style={{ background: c }} />
                    ))}
                  </p>
                </div>
              </div>
            </Tile>
            <Tile title="halo.txt" delay={0.18} style={{ order: heroOrder.indexOf('halo') }} onSwap={() => swapHero('halo')} dragGroup="hero" dragKey="halo" onDrop={dropSwap} className={deskCls('hero', 'halo')}>
              <h1 className="font-semibold text-[26px] md:text-[34px] leading-[1.15]">Halo, saya Farhan.</h1>
              <p className="mt-3 text-white/70 leading-[1.65] text-[13.5px] md:text-[15px]">
                Tinggal di Bogor. Dulu servis HP, sempat mimpin tim housekeeping, terakhir jadi waiter
                di BBQ Plaza. Di sela-sela itu saya belajar bikin web sendiri — game, aplikasi kecil,
                apa aja yang kepikiran. Ini hasilnya, silakan diutak-atik.
              </p>
              <ul className="font-mono2 text-[12px] md:text-[12.5px] leading-[2] text-white/60 mt-4">
                <li><span className="text-[var(--accent)]">▸</span> lagi fokus: react + tailwind</li>
                <li><span className="text-[var(--accent)]">▸</span> basis bogor, bisa remote</li>
                <li><span className="text-[var(--accent)]">▸</span> 4 project live di workspace 2</li>
              </ul>
              <div className="flex flex-wrap gap-2.5 mt-auto pt-6">
                <button type="button" onClick={() => go('#project')} className={`${btn} bg-[var(--accent)] text-black`}>lihat project</button>
                <a className={`${btn} bg-white/[0.08] border border-white/15`} href="/assets/cv-hangxn.pdf" download>cv saya</a>
                <a className={`${btn} bg-white/[0.08] border border-white/15`} href="https://github.com/hangxn" target="_blank" rel="noopener">github ↗</a>
              </div>
          </Tile>
        <Tile title="btop — system monitor" sizeKey="btop" delay={0.05} style={{ order: orders.hero.indexOf('btop') }} className={deskCls('hero', 'btop')} onSwap={() => swapIn('hero', 'btop')} dragGroup="hero" dragKey="btop" onDrop={dropSwap}>
          <Btop />
        </Tile>
        <Tile title="pipes.sh" sizeKey="pipes" delay={0.12} style={{ order: orders.hero.indexOf('pipes') }} className={deskCls('hero', 'pipes')} onSwap={() => swapIn('hero', 'pipes')} dragGroup="hero" dragKey="pipes" onDrop={dropSwap}>
          <Pipes />
        </Tile>
        {/* TENTANG — satu masonry sama hero biar semua bisa drag-drop tukar posisi */}
        <Tile id="tentang" title="nvim — tentang.md" sizeKey="tentang" style={{ order: orders.hero.indexOf('tentang') }} className={deskCls('hero', 'tentang')} onSwap={() => swapIn('hero', 'tentang')} dragGroup="hero" dragKey="tentang" onDrop={dropSwap}>
          <p className="font-mono2 text-[12px] text-white/40 mb-4">1  # tentang saya</p>
          <p className="text-[15px] md:text-[19px] leading-[1.7] text-white/85">
            Saya nggak mulai dari jurusan IT. Kerjaan saya muter-muter: servis HP, konveksi,
            housekeeping resort, waiter. Web ini saya pelajari sendiri, pelan-pelan, kebanyakan
            malam hari sepulang kerja. Belum jago-jago amat, tapi empat project di sebelah
            beneran jalan dan bisa dibuka.
          </p>
          <p className="font-mono2 text-[12px] text-white/45 mt-auto pt-5">bogor · 4 project live · masih belajar tiap hari</p>
        </Tile>
        <Tile title="whoami — ringkas" sizeKey="whoami" delay={0.08} style={{ order: orders.hero.indexOf('whoami') }} className={deskCls('hero', 'whoami')} onSwap={() => swapIn('hero', 'whoami')} dragGroup="hero" dragKey="whoami" onDrop={dropSwap}>
          <p className="font-mono2 text-[12px] md:text-[13px] leading-[2] text-white/80 break-words">
            <span className="text-[var(--accent)] font-semibold">nama</span> MUHAMAD FARHANUDIN<br />
            <span className="text-[var(--accent)] font-semibold">kota</span> Bogor, Indonesia<br />
            <span className="text-[var(--accent)] font-semibold">status</span> lagi cari kerja / project<br />
            <span className="text-[var(--accent)] font-semibold">suka</span> bikin web, game kecil, utak-atik linux<br />
            <span className="text-[var(--accent)] font-semibold">fokus</span> react · tailwind · game web<br />
            <span className="text-[var(--accent)] font-semibold">github</span> github.com/hangxn<br />
            <span className="text-[var(--accent)] font-semibold">balas</span> whatsapp, biasanya hari yang sama
          </p>
          <div className="flex flex-wrap gap-2 mt-auto pt-4">
            <button type="button" onClick={() => go('#project')} className={`${btn} bg-[var(--accent)] text-black`}>./project</button>
            <button type="button" onClick={() => go('#kontak')} className={`${btn} bg-white/[0.08] border border-white/15`}>./kontak</button>
          </div>
        </Tile>
        </div>

          </div>
        </section>
        <section data-ws="2" aria-label="Workspace 2 project" className="ws-page">
          <div className="ws-inner" style={{ maxWidth: LAYOUTS[layout] || 1240 }}>
        {/* PROJECT */}
        <div id="project" className="mt-2 scroll-mt-20">
          <motion.h2 initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="font-mono2 font-extrabold text-[clamp(20px,3.2vw,30px)] leading-[1.05]">
            <span className="text-[var(--accent)]">~/</span>projects
          </motion.h2>
          <p className="font-mono2 text-[13px] text-white/55 mt-2">empat project yang sudah jadi dan bisa dibuka. klik aja, nggak usah sungkan.</p>
          <div className="tile-masonry tile-grid-2 mt-7">
            {PROJECTS.map((p, i) => (
              <Tile key={p.name} title={`~/projects/${p.name}`} delay={i * 0.07} style={{ order: orders.project.indexOf(p.name) }} onSwap={() => swapIn('project', p.name)} dragGroup="project" dragKey={p.name} onDrop={dropSwap}>
                <div className="relative h-[150px] md:h-[190px] -mx-4 md:-mx-6 -mt-4 md:-mt-6 mb-4 overflow-hidden">
                  <motion.img src={p.img} alt="" loading="lazy" whileHover={CAN_HOVER ? { scale: 1.07 } : undefined}
                    transition={{ duration: 0.35, ease: EASE }} className="h-full w-full object-cover" />
                  <span className="absolute top-3.5 left-3.5 font-mono2 text-[11.5px] font-bold rounded-md px-2.5 py-1 text-black" style={{ background: p.color }}>
                    {p.kind}
                  </span>
                </div>
                <h3 className="font-mono2 font-extrabold text-[18px] md:text-[24px] leading-none break-words">./{p.name}</h3>
                <p className="mt-2.5 leading-[1.6] text-white/72 text-[12.5px] md:text-[15px]">{p.desc}</p>
                <p className="font-mono2 text-[11px] text-white/50 mt-3"><span className="text-[#2fd67a]">●</span> live · bisa langsung dibuka · gratis</p>
                <ul className="flex flex-wrap gap-1.5 mt-2.5">
                  {p.tags.map((t) => (
                    <li key={t} className="font-mono2 text-[11.5px] font-semibold bg-white/[0.07] border border-white/12 rounded-md px-2.5 py-1">{t}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-2.5 md:gap-4 mt-auto pt-4">
                  <a className={`${btn} text-black`} style={{ background: p.color }} href={p.href} target="_blank" rel="noopener">▶ jalankan</a>
                  {p.preview && (
                    <button type="button" onClick={() => setLive((v) => !v)} className="font-mono2 font-semibold text-[13px] underline underline-offset-4">preview-live</button>
                  )}
                  <a className="font-mono2 font-semibold text-[13px] underline underline-offset-4 text-white/75" href={p.repo} target="_blank" rel="noopener">repo ↗</a>
                </div>
              </Tile>
            ))}
          </div>
          <AnimatePresence>
            {live && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                <div className="mt-3 rounded-[14px] overflow-hidden border border-white/12">
                  <iframe title="Preview live indxgams" loading="lazy" src="https://hangxn.github.io/indxgams/"
                    className="w-full h-[560px] md:h-[640px] border-0 block bg-white" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

          </div>
        </section>
        <section data-ws="3" aria-label="Workspace 3 kerja" className="ws-page">
          <div className="ws-inner" style={{ maxWidth: LAYOUTS[layout] || 1240 }}>
        <h2 className="font-mono2 font-extrabold text-[clamp(20px,3.2vw,30px)] leading-none mt-2"><span className="text-[var(--accent)]">~/</span>kerja</h2>
        <p className="font-mono2 text-[12.5px] text-white/55 mt-2 mb-5">pengalaman, keahlian, dan target saya.</p>
        {hiddenBar('kerja')}
        {/* KERJA + SKILL */}
        <div className="tile-masonry mt-3">
          <Tile id="kerja" title="cat pengalaman.log" style={{ order: orders.kerja.indexOf('pengalaman') }} onSwap={() => swapIn('kerja', 'pengalaman')} dragGroup="kerja" dragKey="pengalaman" onDrop={dropSwap} className={deskCls('kerja', 'pengalaman')}>
            <div className="space-y-7 md:space-y-5">
              {JOBS.map((j, i) => (
                <motion.article key={j.title}
                  initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30, delay: i * 0.04 }}
                  className="border-l-2 border-[var(--accent)] pl-3 md:pl-5">
                  <p className="font-mono2 text-[12px] tracking-[2px] text-white/45">{j.years}</p>
                  <h3 className="font-bold text-[17px] md:text-[22px] mt-1">{j.title}</h3>
                  <p className="font-semibold text-white/70">{j.place}</p>
                  <p className="text-white/62 leading-[1.65] mt-1 text-[13px] md:text-[15px]">{j.desc}</p>
                </motion.article>
              ))}
            </div>
          </Tile>
          <Tile title="pacman -Qe | keahlian" delay={0.08} style={{ order: orders.kerja.indexOf('keahlian') }} onSwap={() => swapIn('kerja', 'keahlian')} dragGroup="kerja" dragKey="keahlian" onDrop={dropSwap} className={deskCls('kerja', 'keahlian')}>
              <ul className="flex flex-wrap gap-2">
                {SKILLS.map((s, i) => (
                  <motion.li key={s}
                    initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15, delay: i * 0.035 }}
                    whileHover={CAN_HOVER ? { scale: 1.12, rotate: -3 } : undefined}
                    className="font-mono2 text-[12.5px] font-semibold bg-white/[0.07] border border-white/12 rounded-md px-3 py-[7px] cursor-default">
                    {s}
                  </motion.li>
                ))}
              </ul>
              <div className="font-mono2 text-[12px] mt-5 space-y-2.5">
                {[['javascript / react', 70], ['tailwind / css', 75], ['servis hp', 90], ['mimpin tim', 85], ['canva / figma', 65]].map(([n, v]) => (
                  <div key={n} className="flex items-center gap-3">
                    <span className="w-[132px] shrink-0 text-white/65 truncate">{n}</span>
                    <span className="flex-1 h-[7px] rounded-sm bg-white/[0.08] overflow-hidden">
                      <span className="block h-full rounded-sm" style={{ width: v + '%', background: 'var(--accent)' }} />
                    </span>
                    <span className="w-9 text-right text-white/50">{v}%</span>
                  </div>
                ))}
              </div>
              <p className="text-[12.5px] text-white/55 leading-[1.7] mt-5">
                Angka di atas perkiraan jujur, bukan hasil tes. Yang paling lama saya pegang
                justru kerja lapangan: servis HP, mimpin tim, melayani tamu. Web-nya menyusul,
                belajar sendiri tiap malam.
              </p>
              <p className="font-mono2 text-[11.5px] text-white/40 mt-auto pt-4">$ pacman -Qe · 8 paket utama · sisanya nyusul</p>
            </Tile>
          <Tile title="journalctl -f" sizeKey="journal" delay={0.18} style={{ order: orders.kerja.indexOf('journal') }} className={deskCls('kerja', 'journal')} onSwap={() => swapIn('kerja', 'journal')} dragGroup="kerja" dragKey="journal" onDrop={dropSwap}>
            <JournalLog />
          </Tile>
          <Tile title="pacman -Q | tools" sizeKey="tools" delay={0.2} style={{ order: orders.kerja.indexOf('tools') }} className={deskCls('kerja', 'tools')} onSwap={() => swapIn('kerja', 'tools')} dragGroup="kerja" dragKey="tools" onDrop={dropSwap}>
            <ul className="font-mono2 text-[12px] md:text-[13px] leading-[2] text-white/82 break-words">
              <li><span className="text-[var(--accent)]">▸</span> vscode · github</li>
              <li><span className="text-[var(--accent)]">▸</span> figma · canva</li>
              <li><span className="text-[var(--accent)]">▸</span> ai tools · 324 skills</li>
              <li><span className="text-[var(--accent)]">▸</span> arch linux · hyprland</li>
              <li><span className="text-[var(--accent)]">▸</span> kitty · zsh · nvim</li>
              <li><span className="text-[var(--accent)]">▸</span> git · github pages</li>
            </ul>
            <p className="font-mono2 text-[11.5px] text-white/40 mt-auto pt-4">semua gratis / open source, kecuali kopinya.</p>
          </Tile>
          <Tile title="cat target.txt" sizeKey="target" delay={0.24} style={{ order: orders.kerja.indexOf('target') }} className={deskCls('kerja', 'target')} onSwap={() => swapIn('kerja', 'target')} dragGroup="kerja" dragKey="target" onDrop={dropSwap}>
            <ul className="font-mono2 text-[12px] md:text-[13px] leading-[2] text-white/82 break-words">
              <li><span className="text-[var(--accent)]">▸</span> dapat kerja / project pertama di web</li>
              <li><span className="text-[var(--accent)]">▸</span> GEBUKARA rilis versi penuh</li>
              <li><span className="text-[var(--accent)]">▸</span> makin jago react, pelan-pelan</li>
              <li><span className="text-[var(--accent)]">▸</span> tetap di bogor, tetap ngoprek linux</li>
              <li><span className="text-[var(--accent)]">▸</span> portofolio ini terus diutak-atik</li>
            </ul>
            <p className="font-mono2 text-[11.5px] text-white/40 mt-auto pt-4">pelan-pelan aja, yang penting jalan terus.</p>
          </Tile>
          <Tile title="~/album-foto" sizeKey="album" delay={0.28} style={{ order: orders.kerja.indexOf('album') }} className={deskCls('kerja', 'album')} onSwap={() => swapIn('kerja', 'album')} dragGroup="kerja" dragKey="album" onDrop={dropSwap}>
            <AlbumFoto />
          </Tile>
        </div>

          </div>
        </section>
        <section data-ws="4" aria-label="Workspace 4 fun" className="ws-page">
          <div className="ws-inner" style={{ maxWidth: LAYOUTS[layout] || 1240 }}>
        <h2 className="font-mono2 font-extrabold text-[clamp(20px,3.2vw,30px)] leading-none mt-2"><span className="text-[var(--accent)]">~/</span>fun</h2>
        <p className="font-mono2 text-[12.5px] text-white/55 mt-2 mb-5">main-main dulu, portofolio juga boleh seru.</p>
        {hiddenBar('fun')}
        {/* FUN */}
        <div id="fun" className="tile-masonry mt-3 scroll-mt-20">
          <Tile title="~/fun/snake" active style={{ order: orders.fun.indexOf('snake') }} onSwap={() => swapIn('fun', 'snake')} dragGroup="fun" dragKey="snake" onDrop={dropSwap} className={deskCls('fun', 'snake')}>
            <Snake />
          </Tile>
          <Tile title="~/fun/catur" delay={0.02} style={{ order: orders.fun.indexOf('chess') }} onSwap={() => swapIn('fun', 'chess')} dragGroup="fun" dragKey="chess" onDrop={dropSwap} className={`chess-tile ${deskCls('fun', 'chess')}`}>
            <ChessGame />
          </Tile>
          <Tile title="~/fun/cava" delay={0.04} style={{ order: orders.fun.indexOf('cava') }} onSwap={() => swapIn('fun', 'cava')} dragGroup="fun" dragKey="cava" onDrop={dropSwap} className={deskCls('fun', 'cava')}>
            <CavaClock />
          </Tile>
          <Tile title="~/fun/typing-test" delay={0.08} style={{ order: orders.fun.indexOf('typing') }} onSwap={() => swapIn('fun', 'typing')} dragGroup="fun" dragKey="typing" onDrop={dropSwap} className={deskCls('fun', 'typing')}>
              <TypingTest />
            </Tile>
            <Tile title="~/fun/rice-control" delay={0.16} style={{ order: orders.fun.indexOf('rice') }} onSwap={() => swapIn('fun', 'rice')} dragGroup="fun" dragKey="rice" onDrop={dropSwap} className={deskCls('fun', 'rice')}>
              <div className="flex flex-wrap gap-2.5 font-mono2 text-[13px]">
                <button type="button" onClick={() => setMatrix((v) => !v)}
                  className="rounded-lg px-4 py-2.5 font-semibold bg-white/[0.08] border border-white/15 hover:-translate-y-[2px]">
                  {matrix ? 'matikan' : 'nyalakan'} matrix rain
                </button>
                <button type="button" onClick={cycleWall}
                  className="rounded-lg px-4 py-2.5 font-semibold bg-white/[0.08] border border-white/15 hover:-translate-y-[2px]">
                  background polos ikut tema
                </button>
                <label className="flex items-center gap-2.5 rounded-lg px-4 py-2.5 font-semibold bg-white/[0.08] border border-white/15 cursor-pointer hover:-translate-y-[2px]">
                  aksen custom
                  <input type="color" aria-label="Pilih warna aksen custom" defaultValue="#1793d1"
                    onChange={(e) => setCustomAccent(e.target.value)}
                    className="w-7 h-7 rounded cursor-pointer bg-transparent border-0 p-0" />
                </label>
                {customAccent && (
                  <button type="button" onClick={() => setCustomAccent(null)}
                    className="rounded-lg px-4 py-2.5 font-semibold bg-white/[0.08] border border-white/15 hover:-translate-y-[2px]">
                    reset aksen
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 mt-4 font-mono2 text-[13px]">
                <span className="text-white/45">layout:</span>
                {Object.keys(LAYOUTS).map((k) => (
                  <button key={k} type="button" onClick={() => { setLayout(k); showToast(`layout: ${k}`); }}
                    className={`rounded-lg px-4 py-2.5 font-semibold border hover:-translate-y-[2px] ${layout === k ? 'text-black border-transparent' : 'bg-white/[0.08] border-white/15'}`}
                    style={layout === k ? { background: 'var(--accent)' } : undefined}>
                    {k}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 mt-4 font-mono2 text-[13px]">
                <span className="text-white/45">ukuran page:</span>
                {[['kecil', 0.85], ['sedang', 1], ['besar', 1.15]].map(([label, z]) => (
                  <button key={label} type="button" onClick={() => { setZoom(z); showToast(`ukuran page: ${label}`); }}
                    className={`rounded-lg px-4 py-2.5 font-semibold border hover:-translate-y-[2px] ${pageZoom === z ? 'text-black border-transparent' : 'bg-white/[0.08] border-white/15'}`}
                    style={pageZoom === z ? { background: 'var(--accent)' } : undefined}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2.5 mt-4 font-mono2 text-[13px]">
                {Object.entries(APPS).map(([id, a]) => (
                  <button key={id} type="button" onClick={() => openApp(id)}
                    className="rounded-lg px-4 py-2.5 font-semibold bg-white/[0.08] border border-white/15 hover:-translate-y-[2px]">
                    <MIcon name={a.icon} size={18} /> {id}
                  </button>
                ))}
                <button type="button" onClick={() => setLocked(true)}
                  className="rounded-lg px-4 py-2.5 font-semibold bg-white/[0.08] border border-white/15 hover:-translate-y-[2px]">
                  <MIcon name="lock" size={18} /> lock
                </button>
              </div>
              <p className="font-mono2 text-[12px] text-white/45 mt-4 leading-[1.8]">
                perintah terminal: apps · open editor/calc/music/files/snake · layout tiling/fokus/lebar · lock · matrix · jendela bisa di-resize dari pojok kanan bawah
              </p>
          </Tile>
          <Tile title="~/fun/cowsay" sizeKey="cowsay" delay={0.2} style={{ order: orders.fun.indexOf('cowsay') }} className={deskCls('fun', 'cowsay')} onSwap={() => swapIn('fun', 'cowsay')} dragGroup="fun" dragKey="cowsay" onDrop={dropSwap}>
            <Cowsay />
          </Tile>
          <Tile title="~/fun/wttr — bogor" sizeKey="weather" delay={0.24} style={{ order: orders.fun.indexOf('weather') }} className={deskCls('fun', 'weather')} onSwap={() => swapIn('fun', 'weather')} dragGroup="fun" dragKey="weather" onDrop={dropSwap}>
            <WeatherTile />
          </Tile>
        </div>

          </div>
        </section>
        <section data-ws="5" aria-label="Workspace 5 kontak" className="ws-page">
          <div className="ws-inner" style={{ maxWidth: LAYOUTS[layout] || 1240 }}>
        <h2 className="font-mono2 font-extrabold text-[clamp(20px,3.2vw,30px)] leading-none mt-2"><span className="text-[var(--accent)]">~/</span>kontak</h2>
        <p className="font-mono2 text-[12.5px] text-white/55 mt-2 mb-5">sertifikat, pendidikan, dan cara hubungi saya.</p>
        {hiddenBar('kontak')}
        {/* KONTAK */}
        <div className="tile-masonry mt-3">
        <Tile id="kontak" title="mutt — pesan baru" active sizeKey="kontak" style={{ order: orders.kontak.indexOf('kontak') }} className={deskCls('kontak', 'kontak')} onSwap={() => swapIn('kontak', 'kontak')} dragGroup="kontak" dragKey="kontak" onDrop={dropSwap}>
          <h2 className="font-mono2 font-extrabold text-[clamp(22px,4vw,34px)] leading-[1.05]">
            ngobrol <span className="text-[var(--accent)]">aja dulu.</span>
          </h2>
          <p className="mt-3 text-white/68">Lagi cari kerja atau project sampingan. Kalau ada yang cocok, kabarin aja — email atau WhatsApp sama-sama boleh.</p>
          <a href="mailto:bisnis.farhanhgood@gmail.com"
            className="inline-block font-mono2 font-bold text-[clamp(12px,3.2vw,24px)] mt-5 bg-white text-black rounded-[10px] px-5 py-3 break-all hover:-rotate-1 transition-transform">
            bisnis.farhanhgood@gmail.com
          </a>
          <div className="flex flex-wrap gap-2.5 mt-8">
            <a className={`${btn} bg-white text-black`} href="https://wa.me/62895803227792" target="_blank" rel="noopener">whatsapp ↗</a>
            <button type="button" onClick={copyEmail} className={`${btn} bg-white text-black`}>salin-email</button>
            <a className={`${btn} bg-white/[0.08] border border-white/15`} href="https://github.com/hangxn" target="_blank" rel="noopener">github/@hangxn ↗</a>
            <a className={`${btn} bg-white/[0.08] border border-white/15`} href="/assets/cv-hangxn.pdf" download>download-cv.pdf</a>
            <button type="button" onClick={share} className={`${btn} bg-white/[0.14] border border-white/20`}>bagikan</button>
          </div>
          <ul className="font-mono2 text-[12px] leading-[2] text-white/55 mt-6">
            <li><span className="text-[var(--accent)]">▸</span> whatsapp paling cepat dibalas</li>
            <li><span className="text-[var(--accent)]">▸</span> email buat lamaran resmi</li>
            <li><span className="text-[var(--accent)]">▸</span> github buat lihat kode aslinya</li>
          </ul>
          <p className="font-mono2 text-[11.5px] text-white/40 mt-auto pt-6 break-words">
            © {new Date().getFullYear()} farhan · dibuat di bogor, diutak-atik terus
          </p>
        </Tile>
        <Tile title="status.txt" sizeKey="status" delay={0.08} style={{ order: orders.kontak.indexOf('status') }} className={deskCls('kontak', 'status')} onSwap={() => swapIn('kontak', 'status')} dragGroup="kontak" dragKey="status" onDrop={dropSwap}>
          <p className="font-mono2 text-[12px] md:text-[13px] leading-[2.05] text-white/80 break-words">
            <span className="text-[#2fd67a]">●</span> lagi cari kerja / project<br />
            <span className="text-[var(--accent)] font-semibold">basis</span> Bogor, Indonesia<br />
            <span className="text-[var(--accent)] font-semibold">kerja</span> remote bisa, on-site sekitar bogor oke<br />
            <span className="text-[var(--accent)] font-semibold">balas</span> whatsapp paling cepat, biasanya hari yang sama<br />
            <span className="text-[var(--accent)] font-semibold">project</span> 4 aplikasi live, semua bisa dibuka<br />
            <span className="text-[var(--accent)] font-semibold">bisa bikin</span> website, landing page, aplikasi web kecil, game browser<br />
            <span className="text-[var(--accent)] font-semibold">pengalaman</span> waiter, housekeeping, servis hp, konveksi<br />
            <span className="text-[var(--accent)] font-semibold">bahasa</span> indonesia · inggris dasar<br />
            <span className="text-[var(--accent)] font-semibold">cv</span> siap kirim, ada tombol download di sebelah
          </p>
          <p className="text-[12.5px] text-white/55 leading-[1.7] mt-4">
            Kalau ada lowongan atau project yang cocok, kabarin aja dulu. Ngobrol santai,
            lihat-lihat portofolio ini, baru putuskan. Nggak usah sungkan.
          </p>
          <div className="flex flex-wrap gap-2 mt-auto pt-4">
            <a className={`${btn} bg-white text-black`} href="https://wa.me/62895803227792" target="_blank" rel="noopener">whatsapp ↗</a>
            <a className={`${btn} bg-white/[0.08] border border-white/15`} href="https://github.com/hangxn" target="_blank" rel="noopener">github ↗</a>
          </div>
        </Tile>
        <Tile title="~/sertifikat" sizeKey="sertifikat" delay={0.14} style={{ order: orders.kontak.indexOf('sertifikat') }} className={deskCls('kontak', 'sertifikat')} onSwap={() => swapIn('kontak', 'sertifikat')} dragGroup="kontak" dragKey="sertifikat" onDrop={dropSwap}>
          <div className="grid gap-3">
            {[['K3', 'Keselamatan Kerja', 'sertifikat pelatihan K3'], ['MS Office', 'Microsoft Office', 'sertifikat Microsoft Office']].map(([badge, name, desc]) => (
              <div key={name} className="flex items-center gap-4 rounded-[4px] border border-white/12 bg-white/[0.04] p-4">
                <span className="grid place-items-center w-14 h-14 shrink-0 rounded-full border-2 border-[var(--accent)] font-mono2 font-extrabold text-[13px] text-center leading-tight">{badge}</span>
                <span>
                  <span className="block font-bold text-[15px] md:text-[17px]">{name}</span>
                  <span className="block text-white/55 text-[12.5px] mt-0.5">{desc}</span>
                </span>
                <span aria-hidden="true" className="ml-auto text-[var(--accent)] text-[18px]">▲</span>
              </div>
            ))}
          </div>
          <p className="font-mono2 text-[11.5px] text-white/40 mt-auto pt-4">dokumen aslinya bisa saya kirim kalau dibutuhkan buat lamaran.</p>
        </Tile>
        <Tile title="cat pendidikan.txt" sizeKey="pendidikan" delay={0.18} style={{ order: orders.kontak.indexOf('pendidikan') }} className={deskCls('kontak', 'pendidikan')} onSwap={() => swapIn('kontak', 'pendidikan')} dragGroup="kontak" dragKey="pendidikan" onDrop={dropSwap}>
          <ul className="font-mono2 text-[12px] md:text-[13.5px] leading-[2.1] text-white/85 break-words">
            <li><span className="text-[var(--accent)]">▸</span> SMA Negeri 1 Cipanas — IPS</li>
            <li className="text-white/50 pl-4">2017—2019</li>
            <li><span className="text-[var(--accent)]">▸</span> belajar web: otodidak, malam hari sepulang kerja</li>
            <li><span className="text-[var(--accent)]">▸</span> bahasa: indonesia · inggris dasar</li>
            <li><span className="text-[var(--accent)]">▸</span> sertifikat: K3 · Microsoft Office</li>
            <li><span className="text-[var(--accent)]">▸</span> sekarang: react · tailwind · game web</li>
          </ul>
          <p className="font-mono2 text-[11.5px] text-white/40 mt-auto pt-4">ijazah + sertifikat asli siap dikirim buat lamaran.</p>
        </Tile>
        <Tile title="~/link.txt" sizeKey="link" delay={0.22} style={{ order: orders.kontak.indexOf('link') }} className={deskCls('kontak', 'link')} onSwap={() => swapIn('kontak', 'link')} dragGroup="kontak" dragKey="link" onDrop={dropSwap}>
          <div className="grid gap-2.5 font-mono2 text-[13px]">
            {[['github ↗', 'https://github.com/hangxn'], ['whatsapp ↗', 'https://wa.me/62895803227792'], ['cv saya (pdf) ↓', '/assets/cv-hangxn.pdf'], ['email ↗', 'mailto:bisnis.farhanhgood@gmail.com']].map(([label, href]) => (
              <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener"
                className="rounded-[4px] border border-white/12 bg-white/[0.05] px-4 py-3 font-semibold hover:bg-white/[0.12] transition-colors">{label}</a>
            ))}
          </div>
          <p className="font-mono2 text-[11.5px] text-white/40 mt-auto pt-4">semua link resmi saya, bukan akun orang lain.</p>
        </Tile>
        <Tile title="faq.txt" sizeKey="faq" delay={0.26} style={{ order: orders.kontak.indexOf('faq') }} className={deskCls('kontak', 'faq')} onSwap={() => swapIn('kontak', 'faq')} dragGroup="kontak" dragKey="faq" onDrop={dropSwap}>
          <div className="space-y-4 text-[13.5px] md:text-[14.5px] leading-[1.65]">
            <p><strong className="font-mono2">bisa kerja remote?</strong><br /><span className="text-white/65">Bisa, basis saya di Bogor. On-site sekitar Bogor juga oke.</span></p>
            <p><strong className="font-mono2">project apa yang bisa dibikin?</strong><br /><span className="text-white/65">Website, landing page, aplikasi web kecil, game browser. Empat contohnya ada di workspace 2.</span></p>
            <p><strong className="font-mono2">balas chat berapa lama?</strong><br /><span className="text-white/65">WhatsApp paling cepat, biasanya hari yang sama.</span></p>
            <p><strong className="font-mono2">cv-nya mana?</strong><br /><span className="text-white/65">Ada tombol download-cv.pdf di tile sebelah, tinggal klik.</span></p>
            <p><strong className="font-mono2">portofolio ini dibikin pakai apa?</strong><br /><span className="text-white/65">React + Tailwind, tampilannya meniru desktop Arch Linux + Hyprland. Semua tile bisa digeser-geser, coba aja.</span></p>
          </div>
        </Tile>
        </div>
          </div>
        </section>
        </div>
      </main>



      <AnimatePresence>{!booted && <Sddm bg={th.bg} done={() => setBooted(true)} />}</AnimatePresence>
      <AnimatePresence>
        {locked && <Sddm lockMode bg={th.bg} done={() => setLocked(false)} />}
      </AnimatePresence>

      {/* FIREFLIES */}
      <div aria-hidden="true" className="fixed inset-0 z-[5] pointer-events-none overflow-hidden">
        {Array.from({ length: 10 }, (_, i) => (
          <motion.span key={i} className="absolute rounded-full bg-white"
            style={{ left: `${(i * 41) % 100}%`, top: `${(i * 29) % 100}%`, width: 2 + (i % 3), height: 2 + (i % 3), opacity: 0.25 }}
            animate={{ y: [0, -26 - (i % 5) * 8, 0], x: [0, (i % 2 ? 18 : -18), 0], opacity: [0.08, 0.75, 0.08] }}
            transition={{ duration: 5 + (i % 6), repeat: Infinity, ease: 'easeInOut', delay: i * 0.37 }} />
        ))}
      </div>

      <div ref={screenRef} aria-hidden="true" className="fixed inset-0 pointer-events-none" />
      {/* FLOATING WINDOWS */}
      <AnimatePresence>
      {wins.filter((w) => !w.min).map((w) => (
        <motion.section key={w.id} drag dragMomentum={false} dragElastic={0} dragConstraints={screenRef}
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28, mass: 0.9 }}
          exit={{ opacity: 0, scale: 0.9, y: 34, transition: { duration: 0.45, ease: [0.32, 0, 0.16, 1] } }}
          whileDrag={{ scale: 1.012, boxShadow: '0 40px 90px rgba(0,0,0,.75)' }}
          dragTransition={{ power: 0, timeConstant: 200 }}
          onPointerDown={() => focusApp(w.id)}
          className="fixed left-3 right-3 sm:left-auto sm:right-auto top-[64px] rounded-[14px] bg-[var(--panel)]/92 backdrop-blur-[var(--blur)] border border-white/15 shadow-[0_36px_90px_rgba(0,0,0,.65)] overflow-hidden hypr-border"
          style={{ zIndex: w.z, width: `min(94vw, ${w.w || APPS[w.id].w}px)`, height: w.h ? `${w.h}px` : undefined, left: undefined, marginLeft: `min(${w.x}px, 3vw)`, marginTop: w.y - 64, transformOrigin: '50% 100%' }}>
          <div className="flex items-center gap-2 px-4 py-2.5 bg-white/[0.05] border-b border-white/[0.08] cursor-grab active:cursor-grabbing">
            <span className="font-mono2 text-[12.5px] text-white/80 flex items-center gap-2"><MIcon name={APPS[w.id].icon} size={16} /> {APPS[w.id].title}</span>
            <span className="ml-auto flex gap-1.5">
              <button type="button" aria-label="Minimize" onClick={() => minApp(w.id)}
                className="w-6 h-6 rounded-md bg-white/[0.08] hover:bg-white/20 text-[12px]">–</button>
              <button type="button" aria-label="Tutup" onClick={() => closeApp(w.id)}
                className="w-6 h-6 rounded-md bg-white/[0.08] hover:bg-[#ff5d3a] text-[12px]">✕</button>
            </span>
          </div>
          <div className="p-5 overflow-y-auto" style={{ maxHeight: w.h ? `calc(${w.h}px - 41px)` : '70vh', height: w.h ? `calc(${w.h}px - 41px)` : undefined }}>
            {w.id === 'editor' && <EditorApp />}
            {w.id === 'calc' && <CalcApp />}
            {w.id === 'music' && <MusicApp />}
            {w.id === 'files' && <FilesApp openApp={openApp} />}
            {w.id === 'snake' && <Snake />}
          </div>
          <button type="button" aria-label="Ubah ukuran jendela" title="tarik buat resize"
            onPointerDown={(e) => startResize(e, w.id)}
            className="absolute bottom-0 right-0 w-7 h-7 cursor-nwse-resize touch-none flex items-end justify-end p-1 text-white/50 hover:text-white">
            <span className="block w-3.5 h-3.5 border-r-2 border-b-2 border-current rounded-br-[6px]" />
          </button>
        </motion.section>
      ))}
      </AnimatePresence>

      {/* APP LAUNCHER DOCK (desktop) + running apps */}
      <nav aria-label="Launcher aplikasi"
        className="hidden md:flex fixed bottom-4 left-1/2 -translate-x-1/2 z-[115] items-center gap-1.5 px-2.5 py-2 rounded-[18px] bg-[var(--panel)]/85 backdrop-blur-[var(--blur)] border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,.5)] font-mono2">
        {Object.entries(APPS).map(([id, a]) => (
          <motion.button key={id} type="button" onClick={() => openApp(id)} aria-label={`Buka ${a.title}`} title={a.title}
            whileHover={CAN_HOVER ? { scale: 1.22, y: -6 } : undefined} whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 380, damping: 16 }}
            className="relative w-11 h-11 rounded-[12px] bg-white/[0.07] text-[19px] flex items-center justify-center">
            <MIcon name={a.icon} size={24} />
            {wins.some((w) => w.id === id) && (
              <span className="absolute -bottom-[5px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full" style={{ background: 'var(--accent)' }} />
            )}
          </motion.button>
        ))}
        <span className="w-px self-stretch bg-white/15 mx-1" />
        <motion.button type="button" onClick={() => setLocked(true)} aria-label="Kunci layar" title="lock"
          whileHover={CAN_HOVER ? { scale: 1.22, y: -6 } : undefined} whileTap={{ scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 380, damping: 16 }}
          className="w-11 h-11 rounded-[12px] bg-white/[0.07] flex items-center justify-center"><MIcon name="lock" size={24} /></motion.button>
      </nav>

      {/* DOCK MOBILE */}
      <nav aria-label="Navigasi bawah" className="md:hidden fixed bottom-3 left-3 right-3 z-[110] flex justify-around rounded-[16px] bg-[var(--panel)]/90 backdrop-blur-[var(--blur)] border border-white/10 py-2 font-mono2">
        {[['⌂', 'home', '#atas', 1], ['▦', 'project', '#project', 2], ['▤', 'kerja', '#kerja', 3], ['◉', 'fun', '#fun', 4], ['✉', 'kontak', '#kontak', 5]].map(([icon, label, href, n]) => (
          <button key={label} type="button" onClick={() => { setWs(n); go(href); }}
            className={`flex flex-col items-center gap-[2px] px-3 py-1 rounded-[10px] transition-colors ${ws === n ? 'text-white' : 'text-white/45'}`}>
            <span className="text-[19px] leading-none" style={ws === n ? { color: 'var(--accent)' } : undefined}>{icon}</span>
            <span className="text-[10px] font-semibold">{label}</span>
          </button>
        ))}
      </nav>

      {/* NOTIFICATION PANEL */}
      <AnimatePresence>
        {notif && (
          <>
            <motion.button type="button" aria-label="Tutup panel notifikasi" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[205] bg-black/20 cursor-pointer" onClick={() => setNotif(false)}>
            </motion.button>
            <motion.aside ref={notifRef} role="dialog" aria-modal="true" aria-label="Panel notifikasi"
              initial={{ x: 340 }} animate={{ x: 0 }} exit={{ x: 340 }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              className="fixed top-11 right-0 bottom-0 z-[206] w-[320px] max-w-[86vw] bg-black/35 backdrop-blur-2xl border-l border-white/15 p-5 font-mono2 overflow-y-auto shadow-[-24px_0_60px_rgba(0,0,0,.45)]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[14px] font-semibold">Notifications</p>
                <span className="flex items-center gap-2">
                  <button type="button" onClick={() => setNotifList([])} disabled={!notifList.length}
                    className="text-[12px] border border-white/20 rounded px-2 py-1 text-white/60 hover:text-white disabled:opacity-35">Clear All</button>
                  <button type="button" onClick={() => setNotif(false)} aria-label="Tutup notifikasi" title="tutup"
                    className="w-7 h-7 rounded border border-white/20 text-white/70 hover:text-white text-[14px] leading-none">✕</button>
                </span>
              </div>
              <div className="flex items-center justify-between mt-5 text-[13px] text-white/70">
                <span>Do Not Disturb <span className="text-white/40">· {dnd ? 'aktif, toast dimatikan' : 'mati'}</span></span>
                <button type="button" role="switch" aria-checked={dnd} aria-label="Do Not Disturb" onClick={() => setDnd(!dnd)}
                  className="w-11 h-6 rounded-full relative shrink-0 border border-white/20 transition-colors"
                  style={{ background: dnd ? 'var(--accent)' : 'rgba(255,255,255,.12)' }}>
                  <span className="absolute top-[2px] left-[2px] w-[18px] h-[18px] rounded-full bg-white shadow transition-transform duration-200" style={{ transform: `translateX(${dnd ? 20 : 0}px)` }} />
                </button>
              </div>
              <div className="mt-6 rounded-[8px] border border-white/15 bg-white/[0.07] backdrop-blur-xl p-4">
                <PlayerControls />
              </div>
              {notifList.length === 0
                ? <p className="mt-5 text-[12.5px] text-white/40 leading-[1.8]">Tidak ada notifikasi. {dnd ? 'Do Not Disturb aktif, yang masuk ditahan.' : 'Notifikasi baru bakal muncul di sini.'}</p>
                : notifList.map((n, i) => (
                  <div key={i} className="mt-3 rounded-[8px] border border-white/15 bg-white/[0.07] backdrop-blur-xl p-4 flex justify-between gap-3">
                    <p className="text-[13px]">{n.msg}</p>
                    <p className="text-[11px] text-white/40 shrink-0">{n.at}</p>
                  </div>
                ))}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* WORKSPACE OVERVIEW */}
      <AnimatePresence>
        {overview && (
          <motion.div ref={overviewRef} role="dialog" aria-modal="true" aria-label="Overview workspace"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[210] bg-black/70 backdrop-blur-[var(--blur)] flex flex-col items-center justify-center px-5 py-10"
            onClick={() => setOverview(false)}>
            <p className="font-mono2 text-[13px] text-white/60 mb-5">workspace overview — klik buat lompat</p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
              {[['1','desktop','terminal · fastfetch'],['2','project','gebukara · lintara · indxgams · trendara'],['3','kerja','pengalaman · keahlian'],['4','fun','snake · catur · typing · rice'],['5','kontak','email · whatsapp · cv']].map(([n,label,desc],i) => (
                <motion.button key={n} type="button" initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24, delay: i * 0.03 }}
                  onClick={() => { goWs(i); setOverview(false); }}
                  className={`text-left rounded-[14px] p-4 border transition-colors ${ws === i + 1 ? 'hypr-border bg-white/[0.1]' : 'border-white/12 bg-white/[0.05] hover:bg-white/[0.1]'}`}>
                  <span className="font-mono2 font-extrabold text-[26px]" style={{ color: 'var(--accent)' }}>{n}</span>
                  <span className="block font-mono2 font-semibold text-[15px] mt-1">{label}</span>
                  <span className="block text-[12px] text-white/50 mt-1 leading-relaxed">{desc}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* COMMAND PALETTE (wofi) */}
      <AnimatePresence>
        {palette && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-start justify-center px-4 pt-[14vh]"
            onClick={() => setPalette(false)}>
            <motion.div ref={paletteRef} role="dialog" aria-modal="true" aria-label="Command palette"
              initial={{ opacity: 0, y: -18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -18, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[520px] rounded-[8px] bg-[var(--panel)]/95 backdrop-blur-[var(--blur)] border border-white/15 shadow-[0_40px_100px_rgba(0,0,0,.7)] overflow-hidden font-mono2">
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="wofi — cari project, bagian, tema…"
                aria-label="Cari project, bagian, atau tema"
                className="w-full bg-transparent outline-none px-5 py-4 text-[15px] placeholder:text-white/35 border-b border-white/10" />
              <div className="max-h-[46vh] overflow-y-auto p-2">
                {[
                  ...PROJECTS.map((p) => ({ label: `▶ ${p.name}`, hint: p.kind, run: () => window.open(p.href, '_blank', 'noopener') })),
                  ...[['⌂ home', '#atas'], ['◉ tentang', '#tentang'], ['▦ project', '#project'], ['▤ pengalaman', '#kerja'], ['✉ kontak', '#kontak']]
                    .map(([label, href]) => ({ label, hint: 'workspace', run: () => go(href) })),
                  ...THEME_KEYS.map((k) => ({ label: `◐ tema ${THEMES[k].label}`, hint: theme === k ? 'aktif' : 'tema', run: () => setTheme(k) })),
                  { label: '⧉ salin email', hint: 'aksi', run: copyEmail },
                  { label: '⬇ download cv', hint: 'aksi', run: () => window.open('/assets/cv-hangxn.pdf', '_blank', 'noopener') },
                ].filter((a) => a.label.toLowerCase().includes(query.toLowerCase())).map((a) => (
                  <button key={a.label} type="button"
                    onClick={() => { a.run(); setPalette(false); setQuery(''); }}
                    className="w-full flex items-center justify-between gap-4 text-left px-3.5 py-2.5 rounded-[9px] text-[13.5px] text-white/85 hover:bg-white/[0.08] transition-colors">
                    <span>{a.label}</span>
                    <span className="text-[11px] text-white/40">{a.hint}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div role="status" aria-live="polite"
            initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 80 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="fixed right-3 top-[68px] z-[160] font-mono2 text-[13px] bg-[var(--panel)]/95 backdrop-blur-[var(--blur)] border border-[var(--accent)]/50 rounded-[10px] px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,.55)] max-w-[90vw]">
            <span className="text-[var(--accent)] font-bold">dunst</span> · {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
