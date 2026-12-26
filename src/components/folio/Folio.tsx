import { ArrowLeft, ArrowRight, Check, Search, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useStore } from '../../store/useStore';
import { coverFor } from '../preview/covers';
import { categoryLabel, getTemplate, type Category } from '../templates/meta';
import { tr } from '../../i18n';
import { KEYS, ring, spring, type Pose } from './physics';
import './folio.css';

const BOOKS = ['corporate', 'minimal', 'designer', 'academic', 'executive', 'contemporary', 'portfolio', 'researcher', 'management', 'twocolumn', 'visual', 'graduate'].map(getTemplate);
const CATEGORIES: Category[] = ['Professional', 'Modern', 'Creative', 'Academic'];
const TILTS = [-16, 12, -8, 15, -13, 9, -18, 11, -6, 17, -12, 7];
const tosses = () => tr(['Nice throw.', 'It always comes back.', 'Gravity: optional.'], ['Joli lancer.', 'Il revient toujours.', 'Gravité\u00a0: facultative.']);
const SEEDS = BOOKS.map((_, i) => Math.sin(i * 91.7) * 0.5 + 0.5);
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const zero = (): Pose => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0.15, o: 0, open: 0 });

const Mark = ({ text, query }: { text: string; query: string }) => {
  const at = query ? fold(text).indexOf(fold(query)) : -1;
  return at < 0 ? <>{text}</> : <>{text.slice(0, at)}<mark>{text.slice(at, at + query.length)}</mark>{text.slice(at + query.length)}</>;
};

export default function Folio() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const favorites = useStore((s) => s.favorites);
  const toggleFavorite = useStore((s) => s.toggleFavorite);

  const [mode, setMode] = useState<'orbit' | 'grid'>('orbit');
  const [focus, setFocus] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [typing, setTyping] = useState(false);
  const [pointed, setPointed] = useState(0);
  const [shelf, setShelf] = useState(false);
  const [toast, setToast] = useState('');
  const [images, setImages] = useState<Record<string, string>>({});
  const [mini, setMini] = useState(0);
  const [near, setNear] = useState(false);

  const root = useRef<HTMLElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const shadows = useRef<(HTMLDivElement | null)[]>([]);
  const tip = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const shelfButton = useRef<HTMLButtonElement>(null);
  const toastTimer = useRef(0);

  const matches = BOOKS.map((b, i) => (!category || b.category === category) && fold(`${b.name} ${categoryLabel(b.category)} ${b.blurb}`).includes(fold(query.trim())) ? i : -1).filter((i) => i >= 0);

  const sim = useRef({
    p: BOOKS.map(zero), v: BOOKS.map(zero), tilts: [...TILTS], phase: 0, phaseV: 0, mx: 0.5, my: 0.5, px: -999, py: -999,
    hover: -1, openedAt: 0, peek: false, born: 0,
    drag: null as null | { i: number; dx: number; dy: number; x: number; y: number; vx: number; vy: number; moved: number; time: number },
  });
  const view = useRef({ mode, focus, matches });
  view.current = { mode, focus, matches };

  const say = (text: string) => {
    clearTimeout(toastTimer.current);
    setToast(text);
    toastTimer.current = window.setTimeout(() => setToast(''), 1800);
  };

  const openBook = (i: number) => {
    sim.current.openedAt = performance.now();
    sim.current.peek = false;
    sim.current.drag = null;
    setFocus(i);
    setShelf(false);
    setTyping(false);
    input.current?.blur();
    sim.current.hover = -1;
    tip.current!.style.opacity = '0';
    const box = root.current!.getBoundingClientRect();
    if (Math.abs(box.top - 62) > 40) root.current!.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  const stepBook = (by: number) => {
    const list = view.current.matches.length ? view.current.matches : BOOKS.map((_, i) => i);
    const at = list.indexOf(view.current.focus ?? list[0]);
    openBook(list[(at + by + list.length) % list.length]);
  };
  const arrange = (next: 'orbit' | 'grid') => {
    if (next === view.current.mode) return;
    for (const v of sim.current.v) { v.rz += (Math.random() - 0.5) * 260; v.z += 260 + Math.random() * 200; }
    setMode(next);
  };
  const shuffle = () => {
    const s = sim.current;
    s.tilts = s.tilts.map(() => Math.random() * 36 - 18);
    s.phaseV += 0.06;
    for (const v of s.v) { v.x += (Math.random() - 0.5) * 900; v.y += (Math.random() - 0.5) * 700; v.rz += (Math.random() - 0.5) * 300; }
    say(tr('Shelf shuffled', 'Étagère mélangée'));
  };

  // Covers are real renders of each template, loaded once the section is close.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); seen.disconnect(); } }, { rootMargin: '300px' });
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let live = true;
    for (const b of BOOKS) coverFor(b.id).then((url) => live && setImages((m) => ({ ...m, [b.id]: url }))).catch(console.error);
    return () => { live = false; };
  }, [near]);

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setMini((m) => m + 1), 2600);
    return () => clearInterval(timer);
  }, [reduce]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const box = root.current!.getBoundingClientRect();
      if (box.bottom < 200 || box.top > window.innerHeight - 200) return;
      const field = (e.target as HTMLElement).closest('input,textarea,select,dialog');
      if (e.key === '/' && !field) { e.preventDefault(); setFocus(null); input.current?.focus(); }
      if (view.current.focus === null || field) return;
      if (e.key === 'Escape') setFocus(null);
      if (e.key === 'ArrowLeft') stepBook(-1);
      if (e.key === 'ArrowRight') stepBook(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /* ---------- the single animation loop ---------- */
  useEffect(() => {
    let frame = 0, last = performance.now(), visible = false;
    let W = 0, H = 0, BW = 0, BH = 0, mobile = false;
    let path = ring(1, 1);
    const s = sim.current;

    const el = root.current!;
    const measure = () => {
      W = el.clientWidth; H = el.clientHeight;
      mobile = W < 760;
      BW = Math.min(mobile ? Math.min(W * 0.3, 140) : clamp(W * 0.128, 130, 230), H * 0.21);
      BH = BW * 1.414;
      el.style.setProperty('--w', `${BW}px`);
      el.style.setProperty('--h', `${BH}px`);
      el.style.setProperty('--d', `${BW * 0.085}px`);
      el.style.setProperty('--H', `${H}px`);
      path = ring(W * (mobile ? 0.5 : 0.42), H * (mobile ? 0.39 : 0.35));
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) s.born ||= performance.now();
    }, { threshold: 0.15 });
    seen.observe(el);

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      if (!visible || !root.current) return;
      const { mode, focus, matches } = view.current;
      const time = reduce ? 0 : now / 1000;
      if (!reduce && focus === null && mode === 'orbit' && !s.drag) s.phase += 0.035 * dt;
      s.phase += s.phaseV;
      s.phaseV *= 0.93;

      const cols = mobile ? 3 : 6;
      const rows = Math.max(1, Math.ceil(matches.length / cols));
      const gs = Math.min(0.78, (H * 0.48) / (rows * BH * 1.08), (W * 0.94) / (cols * BW * 1.16));

      for (let i = 0; i < BOOKS.length; i++) {
        const el = els.current[i];
        if (!el) continue;
        const k = matches.indexOf(i);
        const p = s.p[i], v = s.v[i], seed = SEEDS[i], depth = 0.6 + seed * 0.8;
        const t: Pose = { x: W / 2, y: H * 0.53, z: 0, rx: 0, ry: 0, rz: s.tilts[i], s: 1, o: 1, open: 0 };
        let held = false;

        if (k < 0) Object.assign(t, { x: W / 2 + (seed - 0.5) * W * 0.7, y: H + 1.2 * BH, rz: s.tilts[i] * 3, o: 0 });
        else if (mode === 'grid') {
          const row = Math.floor(k / cols), inRow = Math.min(cols, matches.length - row * cols);
          t.x = W / 2 + (k - row * cols - (inRow - 1) / 2) * BW * gs * 1.16 - (s.mx - 0.5) * 14 * depth;
          t.y = H * 0.72 + (row - (rows - 1) / 2) * BH * gs * 1.08 - (s.my - 0.5) * 10 * depth;
          Object.assign(t, { s: gs, rz: 0, rx: (s.my - 0.5) * -8, ry: (s.mx - 0.5) * 12 });
        } else {
          const [rx, ry] = path(s.phase / (Math.PI * 2) + k / matches.length);
          let x = W / 2 + rx, y = H * 0.53 + ry;
          const edge = y < H * 0.53 ? Math.max(0, 1 - Math.abs(rx) / (W * (mobile ? 0.36 : 0.2))) : 0;
          y -= edge * (H * 0.17 + BH * 0.35);
          x += (s.mx - 0.5) * -38 * depth;
          y += (s.my - 0.5) * -26 * depth + (reduce ? 0 : Math.sin(time * 0.7 + i * 1.7) * 5);
          const ox = x - s.px, oy = y - s.py, far = Math.hypot(ox, oy);
          if (far < BW * 1.25 && far > 1) {
            const push = (1 - far / (BW * 1.25)) * BW * 0.35;
            x += (ox / far) * push; y += (oy / far) * push;
          }
          Object.assign(t, { x, y, s: 1 - edge * 0.25, rx: (s.my - 0.5) * -16, ry: (s.mx - 0.5) * 22, rz: s.tilts[i] + (reduce ? 0 : Math.sin(time * 0.5 + i) * 1.5) });
        }

        if (focus !== null) {
          if (i === focus) {
            const big = mobile ? Math.min(1.5, (H * 0.34) / BH) : Math.min(1.6, (H * 0.56) / BH);
            const open = now - s.openedAt > (reduce ? 0 : 650) ? (s.peek ? 0.07 : 0.92) : 0;
            Object.assign(t, {
              x: mobile ? W / 2 + (open > 0.5 ? BW * big * 0.42 : 0) : Math.max(BW * big * 1.5 + 30, W * 0.53 - (BW * big) / 2 - 24),
              y: H * (mobile ? 0.3 : 0.5), z: 120, s: big, o: 1, rz: 0, rx: (s.my - 0.5) * -6, ry: -12 + (s.mx - 0.5) * 10, open,
            });
          } else {
            const a = Math.atan2(p.y - H * 0.53, p.x - W / 2);
            Object.assign(t, { x: W / 2 + Math.cos(a) * W * 0.62, y: H * 0.53 + Math.sin(a) * H * 0.62, o: 0, open: 0 });
          }
        } else if (s.drag?.i === i) {
          held = true;
          Object.assign(t, { z: 110, s: (mode === 'grid' ? gs : 1) * 1.1, o: 1, rz: s.tilts[i] + s.drag.vx * 2.2, ry: s.drag.vx * 3, rx: -s.drag.vy * 3 });
          p.x = s.drag.x + s.drag.dx; p.y = s.drag.y + s.drag.dy; v.x = v.y = 0;
          t.x = p.x; t.y = p.y;
          s.drag.vx *= 0.85; s.drag.vy *= 0.85;
        } else if (s.hover === i && k >= 0) {
          t.z = 70; t.s *= 1.07; t.rz *= 0.45; t.open = 0.06;
        }

        // Not yet released: wait at the headline.
        const released = reduce || (s.born && now - s.born > 250 + i * 70);
        if (!released) Object.assign(t, { x: W / 2, y: H * 0.5, s: 0.15, o: 0 });
        if (reduce || !released) { if (!held) for (const key of KEYS) { p[key] = t[key]; v[key] = 0; } }
        else spring(p, v, t, dt);

        const o = clamp(p.o, 0, 1);
        el.style.transform = `translate3d(${p.x - BW / 2}px,${p.y - BH / 2}px,${p.z}px) rotateZ(${p.rz}deg) rotateX(${p.rx}deg) rotateY(${p.ry}deg) scale(${p.s})`;
        el.style.opacity = o > 0.99 ? '1' : String(o);
        el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        el.style.zIndex = String(Math.round(1000 + p.z * 4 + p.s * 100 + (i === focus || held ? 2000 : 0)));
        el.style.setProperty('--open', String(clamp(p.open, 0, 1)));
        el.style.setProperty('--gx', `${p.ry * 2.4}%`);
        const shadow = shadows.current[i]!;
        const lift = clamp(p.z / 140, 0, 1);
        shadow.style.transform = `translate(${p.x - (BW * p.s) / 2}px,${p.y + (BH * p.s) / 2 - 14 + lift * 40}px) scale(${p.s})`;
        shadow.style.opacity = String(o * (1 - lift * 0.55) * (focus !== null && i !== focus ? 0 : 1));
      }
    };
    frame = requestAnimationFrame(tick);

    // The wheel spins the ring with sideways movement; up and down keeps scrolling the page.
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); s.phaseV += e.deltaX * 0.00009; }
      else s.phaseV += e.deltaY * 0.00003;
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); el.removeEventListener('wheel', wheel); };
  }, [reduce]);

  /* ---------- pointer ---------- */
  const at = (e: PointerEvent) => {
    const r = root.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  };
  /** Topmost book under a point, worked out from the simulated positions. */
  const hit = (x: number, y: number) => {
    const s = sim.current;
    const w = parseFloat(root.current!.style.getPropertyValue('--w'));
    let best = -1, z = -Infinity;
    view.current.matches.forEach((i) => {
      const p = s.p[i], a = (-p.rz * Math.PI) / 180;
      const dx = (x - p.x) * Math.cos(a) - (y - p.y) * Math.sin(a), dy = (x - p.x) * Math.sin(a) + (y - p.y) * Math.cos(a);
      const order = p.z * 4 + p.s * 100 + i / 100;
      if (Math.abs(dx) < (w * p.s) / 2 && Math.abs(dy) < (w * 1.414 * p.s) / 2 && order > z) { best = i; z = order; }
    });
    return best;
  };
  const isControl = (e: PointerEvent) => !!(e.target as HTMLElement).closest('button,a,input,.fr-panel,.fr-drop,.fr-search');

  const down = (e: PointerEvent) => {
    if (isControl(e) || e.button) return;
    setShelf(false);
    const s = sim.current, q = at(e), i = hit(q.x, q.y);
    if (view.current.focus !== null) { if (i !== view.current.focus) setFocus(null); return; }
    s.drag = { i, dx: i < 0 ? 0 : s.p[i].x - q.x, dy: i < 0 ? 0 : s.p[i].y - q.y, x: q.x, y: q.y, vx: 0, vy: 0, moved: 0, time: e.timeStamp };
    if (i >= 0) root.current!.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const s = sim.current, q = at(e);
    s.mx = q.x / q.w; s.my = q.y / q.h;
    const mouse = e.pointerType === 'mouse';
    s.px = mouse ? q.x : -999; s.py = mouse ? q.y : -999;
    const d = s.drag;
    if (d) {
      const frames = Math.max(1, (e.timeStamp - d.time) / 16.7);
      d.vx = (q.x - d.x) / frames; d.vy = (q.y - d.y) / frames;
      d.moved += Math.hypot(q.x - d.x, q.y - d.y);
      if (d.i < 0) s.phaseV = (q.x - d.x) * 0.0022 * (q.y < q.h / 2 ? 1 : -1);
      d.x = q.x; d.y = q.y; d.time = e.timeStamp;
    }
    s.hover = !mouse || d || isControl(e) || view.current.focus !== null ? -1 : hit(q.x, q.y);
    const label = tip.current!;
    label.style.opacity = s.hover < 0 ? '0' : '1';
    root.current!.style.cursor = d && d.i >= 0 ? 'grabbing' : s.hover >= 0 ? 'pointer' : '';
    if (s.hover >= 0) {
      label.textContent = `${BOOKS[s.hover].name} · ${categoryLabel(BOOKS[s.hover].category)}`;
      label.style.transform = `translate(${Math.min(q.x + 16, q.w - 220)}px,${q.y + 20}px)`;
    }
  };
  const up = (e: PointerEvent) => {
    const s = sim.current, d = s.drag;
    s.drag = null;
    if (!d || d.i < 0) return;
    if (e.type === 'pointerup' && d.moved < 6) { openBook(d.i); return; }
    s.v[d.i].x = d.vx * 60; s.v[d.i].y = d.vy * 60;
    say(tosses()[Math.floor(Math.random() * 3)]);
  };

  /* ---------- shelf and search ---------- */
  const save = (i: number) => {
    const b = BOOKS[i];
    const had = favorites.includes(b.id);
    toggleFavorite(b.id);
    if (had) { say(tr('Removed from your shelf', 'Retiré de votre étagère')); return; }
    say(tr('Added to your shelf', 'Ajouté à votre étagère'));
    const from = els.current[i]?.getBoundingClientRect(), to = shelfButton.current!.getBoundingClientRect();
    if (reduce || !from || !images[b.id]) return;
    const clone = Object.assign(document.createElement('img'), { src: images[b.id], className: 'fr-fly', alt: '' });
    Object.assign(clone.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px` });
    document.body.append(clone);
    const dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + to.height / 2 - from.top - from.height / 2;
    clone.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(160deg) scale(.45)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.08)`, opacity: 0.6 }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' })
      .onfinish = () => { clone.remove(); shelfButton.current?.animate([{ scale: 1.25 }, { scale: 1 }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' }); };
  };
  const results = query.trim() ? matches : [];
  const searchKeys = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setPointed((n) => Math.min(results.length - 1, n + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setPointed((n) => Math.max(0, n - 1)); }
    if (e.key === 'Enter' && results[pointed] !== undefined) openBook(results[pointed]);
    if (e.key === 'Escape') { setQuery(''); input.current?.blur(); }
  };

  const cover = (id: string, extra?: ReactNode) => (
    <span className="fr-cv" style={{ backgroundColor: getTemplate(id).primary }}>{images[id] && <img src={images[id]} alt="" draggable={false} />}{extra}</span>
  );
  const book = focus === null ? null : BOOKS[focus];
  const saved = favorites.map(getTemplate);
  const next = BOOKS[mini % BOOKS.length];

  return (
    <section ref={root} id="featured" className={`folio ${focus !== null ? 'focused' : ''} ${mode}`} aria-labelledby="featured-title"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onPointerLeave={() => { sim.current.hover = -1; sim.current.px = -999; tip.current!.style.opacity = '0'; }}>
      <header className="fr-top">
        <span className="fr-count">{tr('16 templates · 4 styles', '16 modèles · 4 styles')}</span>
        <h2 id="featured-title" className="fr-mark">{tr('Featured', 'Modèles')}<br />{tr('Templates', 'à la une')}</h2>
        <div className="fr-search">
          <Search size={15} />
          <input ref={input} value={query} placeholder={tr('Search templates', 'Rechercher un modèle')} aria-label={tr('Search featured templates', 'Rechercher parmi les modèles à la une')}
            onChange={(e) => { setQuery(e.target.value); setPointed(0); setFocus(null); }} onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} onKeyDown={searchKeys} />
          <kbd>/</kbd>
          {typing && query.trim() && (
            <div className="fr-drop" onPointerDown={(e) => e.preventDefault()}>
              {results.slice(0, 5).map((i, n) => (
                <button key={BOOKS[i].id} className={n === pointed ? 'on' : ''} onClick={() => openBook(i)}>
                  {cover(BOOKS[i].id)}<span><b><Mark text={BOOKS[i].name} query={query.trim()} /></b><small><Mark text={categoryLabel(BOOKS[i].category)} query={query.trim()} /></small></span>
                </button>
              ))}
              {!results.length && <p>{tr(`No templates match “${query.trim()}”.`, `Aucun modèle pour «\u00a0${query.trim()}\u00a0».`)} <Link to="/templates">{tr('Browse all 16', 'Voir les 16')}</Link></p>}
            </div>
          )}
        </div>
        <div className="fr-shelf">
          <button ref={shelfButton} className="fr-pill" aria-expanded={shelf} onClick={() => setShelf((v) => !v)}>{tr('My Shelf', 'Mon étagère')} <b>{saved.length}</b></button>
          {shelf && (
            <div className="fr-drop">
              {saved.map((t) => {
                const i = BOOKS.indexOf(t);
                return <button key={t.id} onClick={() => (i >= 0 ? openBook(i) : navigate('/templates'))}>{cover(t.id)}<span><b>{t.name}</b><small>{categoryLabel(t.category)}</small></span></button>;
              })}
              {!saved.length && <p>{tr('Your shelf is empty. Open a book and add it.', 'Votre étagère est vide. Ouvrez un livre et ajoutez-le.')}</p>}
            </div>
          )}
        </div>
      </header>

      <div className="fr-hero">
        <p className="fr-head">
          <span><span>{tr('One Shelf for', 'Une étagère pour')}</span></span>
          <span><span>{tr('Every', 'chaque')} <button className="fr-mini" aria-label={tr('Shuffle the shelf', 'Mélanger l’étagère')} onClick={shuffle}><span key={mini} style={{ '--c': next.primary } as CSSProperties}>{cover(next.id)}</span></button> {tr('Career Story.', 'parcours.')}</span></span>
        </p>
        <p className="fr-sub">{tr('CV templates you can pick up, open and make your own.', 'Des modèles de CV à saisir, ouvrir et vous approprier.')}</p>
        <button className="fr-cta" onClick={() => arrange(mode === 'orbit' ? 'grid' : 'orbit')}>{mode === 'orbit' ? tr('View Collections', 'Voir la collection') : tr('Back to Orbit', 'Retour à l’orbite')} <ArrowRight size={16} /></button>
        <div className="fr-chips">
          {CATEGORIES.map((c) => <button key={c} aria-pressed={category === c} onClick={() => setCategory(category === c ? null : c)}>{categoryLabel(c)} {BOOKS.filter((b) => b.category === c).length}</button>)}
        </div>
      </div>

      <div className="fr-shadows" aria-hidden="true">{BOOKS.map((b, i) => <div key={b.id} ref={(el) => { shadows.current[i] = el; }} />)}</div>
      <div className="fr-stage">
        {BOOKS.map((b, i) => (
          <div key={b.id} ref={(el) => { els.current[i] = el; }} className="fr-book" role="button" aria-label={tr(`Open ${b.name} template`, `Ouvrir le modèle ${b.name}`)}
            tabIndex={matches.includes(i) && focus === null ? 0 : -1} style={{ '--c': b.primary, '--c2': b.secondary } as CSSProperties}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBook(i); } }}>
            <div className="fr-3d">
              <i className="back" /><i className="top" /><i className="bottom" /><i className="fore" />
              <i className="spine"><em>{b.name}</em></i>
              <div className="page1"><small>{categoryLabel(b.category)}</small><strong>{b.name}</strong><p>{b.blurb}</p><small>{b.ats ? tr('ATS-friendly', 'Compatible ATS') : tr('Designed layout', 'Mise en page design')} · {b.font}</small></div>
              <div className="front">{cover(b.id, <span className="sheen" />)}<span className="inside"><b>CVCraft</b></span></div>
            </div>
          </div>
        ))}
      </div>

      <div ref={tip} className="fr-tip" aria-hidden="true" />

      {book && focus !== null && (
        <>
          <div className="fr-panel" key={book.id}>
            <span className="fr-kicker">{categoryLabel(book.category)} · {tr('Template', 'Modèle')}</span>
            <h3>{book.name}</h3>
            <span className="fr-by">{tr('Set in', 'Police')} {book.font}</span>
            <div className="fr-meta"><span><b>{book.ats ? tr('Yes', 'Oui') : tr('No', 'Non')}</b>{tr('ATS-friendly', 'Compatible ATS')}</span><span><b>{book.photo ? tr('Yes', 'Oui') : tr('No', 'Non')}</b>Photo</span><span><b>A4</b>{tr('or Letter', 'ou Lettre')}</span></div>
            <p className="fr-note">{book.blurb} {tr('Your details stay the same when you switch templates.', 'Vos informations restent les mêmes quand vous changez de modèle.')}</p>
            <div className="fr-actions">
              <button className="fr-cta" onClick={() => { const s = useStore.getState(); if (s.cvs.some((c) => c.id === s.currentId)) s.applyTemplate(book.id); else s.createCV(book.id); navigate('/builder'); }}>{tr('Use this template', 'Utiliser ce modèle')}</button>
              <button onClick={() => { sim.current.peek = !sim.current.peek; }}>{tr('Read sample', 'Lire l’exemple')}</button>
              <button className={favorites.includes(book.id) ? 'saved' : ''} onClick={() => save(focus)}>{favorites.includes(book.id) ? <>{tr('On your shelf', 'Sur votre étagère')} <Check size={14} /></> : tr('Add to shelf', 'Ajouter à l’étagère')}</button>
            </div>
          </div>
          <button className="fr-close" aria-label={tr('Close', 'Fermer')} onClick={() => setFocus(null)}><X size={18} /></button>
          <div className="fr-nav">
            <button aria-label={tr('Previous book', 'Livre précédent')} onClick={() => stepBook(-1)}><ArrowLeft size={18} /></button>
            <button aria-label={tr('Next book', 'Livre suivant')} onClick={() => stepBook(1)}><ArrowRight size={18} /></button>
          </div>
        </>
      )}

      <span className="fr-hints">{tr('Drag to throw · Drag space to spin · Click to open', 'Glissez pour lancer · Faites tourner le fond · Cliquez pour ouvrir')}</span>
      <div className="fr-switch" role="group" aria-label={tr('Layout', 'Disposition')}>
        {(['orbit', 'grid'] as const).map((m) => <button key={m} aria-pressed={mode === m} onClick={() => arrange(m)}>{m === 'orbit' ? tr('Orbit', 'Orbite') : tr('Grid', 'Grille')}</button>)}
      </div>
      <div className={`fr-toast ${toast ? 'on' : ''}`} role="status">{toast}</div>
    </section>
  );
}
