import { useEffect, useRef } from 'react';
import { categoryLabel, getTemplate } from '../../components/templates/meta';
import { tr } from '../../i18n';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const INK = [[150, 330, 0], [340, 600, 120], [250, 120, 220], [90, 640, 300], [400, 250, 360], [260, 600, 420], [230, 470, 180]];
const EASE = 'cubic-bezier(.76,0,.18,1)';

/** Full-screen detail page that grows out of the chosen cover; the page image bleeds in like ink. */
export default function TemplateSheet({ id, from, image, onClose, onUse }: { id: string; from: DOMRect; image?: string; onClose: () => void; onUse: () => void }) {
  const t = getTemplate(id);
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const circles = useRef<(SVGCircleElement | null)[]>([]);
  const closing = useRef(false);

  const clip = () => `inset(${from.top}px ${window.innerWidth - from.right}px ${window.innerHeight - from.bottom}px ${from.left}px round 3px)`;

  useEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    el.animate([{ clipPath: clip() }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: reduce ? 1 : 900, easing: EASE, fill: 'backwards' });
    const begin = performance.now() + 450;
    let frame = 0;
    const bleed = (now: number) => {
      let done = true;
      circles.current.forEach((c, i) => {
        const p = reduce ? 1 : Math.min(1, Math.max(0, (now - begin - INK[i][2]) / 1250));
        c?.setAttribute('r', String(720 * (1 - (1 - p) ** 3)));
        if (p < 1) done = false;
      });
      if (!done) frame = requestAnimationFrame(bleed);
    };
    frame = requestAnimationFrame(bleed);
    return () => cancelAnimationFrame(frame);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    dialog.current!.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: clip() }], { duration: reduce ? 1 : 700, easing: EASE, fill: 'forwards' }).onfinish = onClose;
  };

  const lines = [
    <span className="lbl accent">{tr(`${categoryLabel(t.category)} template`, `Modèle · ${categoryLabel(t.category)}`)}</span>,
    <h2>{t.name}</h2>,
    <span className="muted">{t.ats ? tr('ATS-friendly', 'Compatible ATS') : tr('Designed layout', 'Mise en page design')} / {t.photo ? tr('Photo supported', 'Avec photo') : tr('No photo', 'Sans photo')} / {t.font}</span>,
    <p>{t.blurb} {tr('Your details stay the same when you switch templates.', 'Vos informations restent les mêmes quand vous changez de modèle.')}</p>,
    <button className="btn primary big" onClick={onUse}>{tr('Use this template', 'Utiliser ce modèle')}</button>,
  ];

  return (
    <dialog ref={dialog} className="sheet" aria-label={tr(`${t.name} template`, `Modèle ${t.name}`)} onCancel={(e) => { e.preventDefault(); close(); }}>
      <button className="box lbl sheet-close" onClick={close}>{tr('Close', 'Fermer')}</button>
      <div className="sheet-grid">
        <div className="sheet-text">{lines.map((line, i) => <span key={i} className="mask"><span className="rise" style={{ animationDelay: `${520 + i * 75}ms` }}>{line}</span></span>)}</div>
        <svg className="sheet-poster" viewBox="0 0 474 670" role="img" aria-label={tr(`Sample CV in the ${t.name} layout`, `Exemple de CV avec le modèle ${t.name}`)}>
          <defs>
            <filter id="ink" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="7" />
              <feDisplacementMap in="SourceGraphic" scale="120" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <mask id="bleed" maskUnits="userSpaceOnUse" x="0" y="0" width="474" height="670">
              <g filter="url(#ink)">{INK.map(([cx, cy], i) => <circle key={i} ref={(c) => { circles.current[i] = c; }} cx={cx} cy={cy} r="0" fill="#fff" />)}</g>
            </mask>
          </defs>
          <rect width="474" height="670" fill="#fff" />
          {image && <image href={image} width="474" height="670" preserveAspectRatio="xMidYMin meet" mask="url(#bleed)" />}
        </svg>
      </div>
    </dialog>
  );
}
