import { useEffect, useRef, useState, type ReactNode } from 'react';
import { tr } from '../../i18n';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { Crate, Drop, Rect } from './scene';
import './depot.css';

export type DepotItem = Crate & { name: string; eyebrow: string; title: ReactNode; body: string; action?: ReactNode };

export default function Depot({ id, word, heading, eyebrow, items, drops = [] }: { id: string; word: string; heading: string; eyebrow: string; items: DepotItem[]; drops?: Drop[] }) {
  const reduce = useReducedMotion();
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wordBox = useRef<HTMLDivElement>(null);
  const wordText = useRef<HTMLSpanElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const api = useRef<{ pick: (id: string) => void; dispose: () => void } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tight, setTight] = useState(false);
  const crates = useRef(items);
  const rules = useRef(drops);

  // The 3D code and its fonts load only when the section is close to the screen.
  useEffect(() => {
    let dead = false;
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      Promise.all([
        import('./scene'),
        document.fonts.load('900 40px "Archivo X"'),
        document.fonts.load('800 40px "Manrope Variable"'),
        document.fonts.load('italic 400 40px "Instrument Serif"'),
      ]).then(([{ createDepot }]) => {
        if (dead) return;
        api.current = createDepot(
          { stage: stage.current!, canvas: canvas.current!, word: wordBox.current!, wordText: wordText.current!, pill: pill.current! },
          crates.current, rules.current, reduce,
          (next: string | null, rect?: Rect) => {
            setShown(!!next);
            if (!next || !rect) return;
            setOpenId(next);
            const el = card.current!;
            Object.assign(el.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
            el.style.setProperty('--c', `${Math.min(rect.height / 200, rect.width / 480)}px`);
            setTight(rect.height < 112);
          },
          // Bring the opening container into view, unless it is already comfortably on screen.
          (top: number, bottom: number) => {
            const start = stage.current!.getBoundingClientRect().top;
            const header = 62, view = window.visualViewport?.height ?? window.innerHeight;
            const off = start + (top + bottom) / 2 - (header + view) / 2;
            if (start + top >= header && start + bottom <= view && Math.abs(off) < view * 0.2) return;
            window.scrollBy({ top: off, behavior: reduce ? 'auto' : 'smooth' });
          },
        );
        stage.current!.classList.add('ready');
      }).catch((e) => { console.error(e); if (!dead) setFailed(true); });
    }, { rootMargin: '400px' });
    near.observe(stage.current!);
    return () => { dead = true; near.disconnect(); api.current?.dispose(); api.current = null; };
  }, [reduce]);

  const item = items.find((i) => i.id === openId);
  return (
    <section id={id} ref={stage} className={`depot ${failed ? 'failed' : ''}`} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="sr-only">{heading}</h2>
      <div ref={wordBox} className="depot-word" aria-hidden="true"><span ref={wordText}>{word}</span></div>
      <canvas ref={canvas} aria-hidden="true" />
      <span ref={pill} className="depot-pill" aria-hidden="true">{tr('Pick a container ↓', 'Choisissez un conteneur ↓')}</span>
      <span className="depot-eyebrow">{eyebrow}</span>
      <div ref={card} className={`depot-card ${shown ? 'on' : ''} ${tight ? 'tight' : ''}`} aria-live="polite">
        {item && shown && (
          <>
            <span className="eb">{item.eyebrow}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
            {item.action}
          </>
        )}
      </div>
      <div className="depot-menu">
        {items.map((i) => <button key={i.id} onClick={() => api.current?.pick(i.id)} aria-expanded={shown && openId === i.id}>{tr('Open', 'Ouvrir\u00a0:')} {i.name}</button>)}
      </div>
      {failed && <ul className="depot-list">{items.map((i) => <li key={i.id}><h3>{i.title}</h3><p>{i.body}</p>{i.action}</li>)}</ul>}
    </section>
  );
}
