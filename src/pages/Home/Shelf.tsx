import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { coverFor } from '../../components/preview/covers';
import { TEMPLATES, categoryLabel } from '../../components/templates/meta';
import { tr } from '../../i18n';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useStore } from '../../store/useStore';
import TemplateSheet from './TemplateSheet';

const N = TEMPLATES.length;
const COUNT = N * 3; // three copies make the shelf loop
const START = TEMPLATES.findIndex((t) => t.id === 'contemporary') + N;
const PERSPECTIVE = 1400;
const mod = (v: number, n: number) => ((v % n) + n) % n;
const smooth = (x: number) => x * x * (3 - 2 * x);

/** A line that slides up inside its own mask whenever its text changes. */
const Slide = ({ text, className }: { text: string; className: string }) => (
  <span className="mask"><span key={text} className={`slide ${className}`}>{text}</span></span>
);

export default function Shelf() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const [active, setActive] = useState(START % N);
  const [images, setImages] = useState<Record<string, string>>({});
  const [detail, setDetail] = useState<{ id: string; from: DOMRect } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const tapes = useRef<(HTMLDivElement | null)[]>([]);
  const probe = useRef<HTMLSpanElement>(null);
  const motion = useRef({ s: START, t: START, hover: -1, tiltX: 0, tiltY: 0, mx: 0, my: 0 });
  const drag = useRef<{ x: number; t: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const step = useRef(60);

  // Covers are real PDF renders, loaded for the tapes near the centre.
  useEffect(() => {
    let live = true;
    for (const offset of [0, -1, 1]) {
      const { id } = TEMPLATES[mod(active + offset, N)];
      coverFor(id).then((url) => live && setImages((m) => (m[id] ? m : { ...m, [id]: url }))).catch(console.error);
    }
    return () => { live = false; };
  }, [active]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let current = -1;
    let XS: number[] = [];
    let H = 0;
    let U = 0;

    const measure = () => {
      H = probe.current!.offsetHeight;
      U = H * (window.innerWidth < 768 ? 1.05 : 1.3);
      // Screen position is the running total of the depth scale along the arc.
      XS = [0];
      for (let u = 2; u <= U * 3; u += 2) XS.push(XS[XS.length - 1] + 2 / (1 + (u / U) ** 1.6));
    };
    measure();
    window.addEventListener('resize', measure);

    const tick = (now: number) => {
      if (!root.current) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const box = root.current.getBoundingClientRect();
      // Nothing to draw while the shelf is scrolled out of view.
      if (box.bottom < 0 || box.top > window.innerHeight) { frame = requestAnimationFrame(tick); return; }
      const m = motion.current;
      const ease = (k: number) => (reduce ? 1 : 1 - Math.exp(-k * dt));
      m.s += (m.t - m.s) * ease(drag.current?.moved ? 18 : 5.2);
      if (Math.abs(m.s - START) > COUNT) {
        const shift = Math.sign(m.s - START) * COUNT;
        m.s -= shift; m.t -= shift;
        if (drag.current) drag.current.t -= shift;
      }
      const index = mod(Math.round(m.s), N);
      if (index !== current) { current = index; setActive(index); }

      const ws = H * 0.15;
      const d = H * 0.707; // A4 cover
      const gap = H * 0.035;
      step.current = ws + gap;
      const onCover = Math.abs(m.mx) < d * 0.55 && Math.abs(m.my - box.height / 2) < H * 0.55;
      m.tiltY += ((onCover ? (m.mx / (d * 0.55)) * 8 : (m.mx / box.width) * 4) - m.tiltY) * ease(7);
      m.tiltX += ((onCover ? -((m.my - box.height / 2) / (H / 2)) * 5 : 0) - m.tiltX) * ease(7);

      tapes.current.forEach((el, v) => {
        if (!el) return;
        const r = mod(v - m.s + COUNT / 2, COUNT) - COUNT / 2;
        const o = smooth(Math.max(0, 1 - Math.abs(r)));
        const B = Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5;
        const u = r * (ws + gap) + (d - ws + 1.4 * gap) * B;
        const au = Math.abs(u);
        const hidden = au > U * 1.95;
        el.style.visibility = hidden ? 'hidden' : 'visible';
        if (hidden) return;
        const sc = 1 / (1 + (au / U) ** 1.6);
        const k = 1 / sc;
        const lift = Number(el.dataset.lift ?? 0);
        const nextLift = lift + ((m.hover === v && Math.abs(r) > 0.5 ? 1 : 0) - lift) * ease(12);
        el.dataset.lift = String(nextLift);
        const x = Math.sign(u) * (XS[Math.min(XS.length - 1, Math.round(au / 2))] ?? 0) * k;
        const y = (H * 0.5 * (1 - sc) * 0.42 + o * H * 0.012 - nextLift * H * 0.05) * k;
        const z = PERSPECTIVE * (1 - k) + o * H * 0.1;
        const turn = Math.sign(u) * Math.min(1, au / U) * 26 * (1 - o) - 89.9 * o + m.tiltY * o;
        el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${m.tiltX * o}deg) rotateY(${turn}deg)`;
        el.style.zIndex = String(Math.round(3000 + z));
        el.style.setProperty('--shade', String(Math.min(0.6, o * 0.55 + (1 - sc) * 0.32)));
        el.style.setProperty('--cover-shade', String((1 - o) * 0.82));
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', measure); };
  }, [reduce]);

  // Sideways wheel or trackpad moves the shelf; vertical scrolling stays with the page.
  useEffect(() => {
    const el = root.current!;
    let idle = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      motion.current.t += (e.deltaX / step.current) * 0.5;
      clearTimeout(idle);
      idle = window.setTimeout(() => { motion.current.t = Math.round(motion.current.t); }, 160);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => { el.removeEventListener('wheel', wheel); clearTimeout(idle); };
  }, []);

  const move = useCallback((by: number) => { motion.current.t = Math.round(motion.current.t) + by; }, []);
  /** Shortest way round to a template. */
  const goTo = (index: number) => {
    const from = Math.round(motion.current.t);
    motion.current.t = from + mod(index - from + N / 2, N) - N / 2;
  };
  const open = (v: number) => setDetail({ id: TEMPLATES[v % N].id, from: tapes.current[v]!.querySelector('.tape-cover')!.getBoundingClientRect() });
  const click = (v: number) => {
    if (suppressClick.current) return;
    const r = mod(v - motion.current.t + COUNT / 2, COUNT) - COUNT / 2;
    if (Math.abs(r) < 0.5) open(v); else motion.current.t = Math.round(motion.current.t + r);
  };

  // Chrome does not reliably hit-test the front-facing cover inside the 3D scene, so match it by position.
  const clickShelf = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('.tape')) return;
    const box = root.current!.getBoundingClientRect();
    const H = probe.current!.offsetHeight;
    if (Math.abs(e.clientX - box.left - box.width / 2) > H * 0.37 || Math.abs(e.clientY - box.top - box.height / 2) > H * 0.53) return;
    const centred = mod(Math.round(motion.current.t), COUNT);
    if (!suppressClick.current) open(centred);
  };
  const down = (e: PointerEvent) => { drag.current = { x: e.clientX, t: motion.current.t, moved: false }; suppressClick.current = false; };
  const moved = (e: PointerEvent) => {
    const box = root.current!.getBoundingClientRect();
    motion.current.mx = e.clientX - box.left - box.width / 2;
    motion.current.my = e.clientY - box.top;
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.x) > 5) { d.moved = true; suppressClick.current = true; root.current!.setPointerCapture(e.pointerId); }
    if (d.moved) motion.current.t = d.t - (e.clientX - d.x) / step.current;
  };
  const up = () => { if (drag.current?.moved) motion.current.t = Math.round(motion.current.t); drag.current = null; };
  const hover = (e: MouseEvent) => {
    const tape = (e.target as HTMLElement).closest<HTMLElement>('.tape');
    motion.current.hover = tape ? Number(tape.dataset.v) : -1;
  };

  const t = TEMPLATES[active];
  return (
    <div className="shelf-block" onKeyDown={(e) => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); }}>
      <span ref={probe} className="shelf-probe" aria-hidden="true" />
      <div className="floor" aria-hidden="true" />
      <div ref={root} className="shelf" role="group" aria-label={tr('Template shelf. Use the left and right arrow keys to browse.', 'Étagère de modèles. Utilisez les flèches gauche et droite pour parcourir.')}
        onPointerDown={down} onPointerMove={moved} onPointerUp={up} onPointerCancel={up} onClick={clickShelf} onMouseOver={hover} onMouseLeave={() => { motion.current.hover = -1; motion.current.mx = 0; }}>
        <div className="stage">
          {Array.from({ length: COUNT }, (_, v) => {
            const item = TEMPLATES[v % N];
            const isActive = v % N === active;
            return (
              <div key={v} role="button" data-v={v} ref={(el) => { tapes.current[v] = el; }} className="tape" style={{ '--c': item.primary } as CSSProperties}
                tabIndex={v === active + N ? 0 : -1} aria-hidden={v < N || v >= N * 2} aria-label={isActive ? tr(`Open ${item.name}`, `Ouvrir ${item.name}`) : tr(`Show ${item.name}`, `Afficher ${item.name}`)} onClick={() => click(v)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(v); } }}>
                <span className="tape-spine"><i /><b>{item.name}</b><em>CV</em></span>
                <span className="tape-cover" style={images[item.id] ? { backgroundImage: `url(${images[item.id]})` } : undefined}>{!images[item.id] && <span>{item.name}</span>}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="caption" aria-live="polite">
        <button className="arrow" aria-label={tr('Previous template', 'Modèle précédent')} onClick={() => move(-1)}><ArrowLeft size={22} strokeWidth={1.4} /></button>
        <div>
          <Slide text={t.name} className="caption-title" />
          <Slide text={t.ats ? tr('ATS-friendly', 'Compatible ATS') : tr('Designed layout', 'Mise en page design')} className="lbl accent" />
          <span className="rule" />
          <Slide text={`${categoryLabel(t.category)} — ${t.photo ? tr('Photo supported', 'Avec photo') : tr('No photo', 'Sans photo')}`} className="caption-meta" />
        </div>
        <button className="arrow" aria-label={tr('Next template', 'Modèle suivant')} onClick={() => move(1)}><ArrowRight size={22} strokeWidth={1.4} /></button>
      </div>

      <div className="ruler">
        <span className="ruler-dot" style={{ left: `${(active / (N - 1)) * 100}%` }} />
        {TEMPLATES.map((x, i) => (
          <button key={x.id} style={{ left: `${(i / (N - 1)) * 100}%` }} className={i % 4 === 0 ? 'major' : ''} aria-label={tr(`Go to ${x.name}`, `Aller à ${x.name}`)} aria-current={i === active} onClick={() => goTo(i)}>
            {i % 4 === 0 && <span>{categoryLabel(x.category)}</span>}
          </button>
        ))}
      </div>

      {detail && (
        <TemplateSheet id={detail.id} from={detail.from} image={images[detail.id]} onClose={() => setDetail(null)}
          onUse={() => {
            const s = useStore.getState();
            if (s.cvs.some((c) => c.id === s.currentId)) s.applyTemplate(detail.id); else s.createCV(detail.id);
            navigate('/builder');
          }} />
      )}
    </div>
  );
}
