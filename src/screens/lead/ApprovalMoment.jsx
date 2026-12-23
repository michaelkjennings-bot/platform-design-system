import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Avatar } from '../../components';

/** The system, drawn as plain blocks so it works for any proposal. The new part takes the empty place. */
const COLS = 4;
const COUNT = 12;
const SLOT = 6;
const distance = (i) => Math.hypot((i % COLS) - (SLOT % COLS), Math.floor(i / COLS) - Math.floor(SLOT / COLS));

const STAY = 5000;
const FADE = 400;

/**
 * The last approval. The leads' lines meet, a part forms, and it travels to its place in the system.
 * It stands in for the toast: it plays, fades away by itself, and never takes focus. The record stays on the page.
 * A click or Escape sends it away early. With reduced motion it shows the end state.
 */
export default function ApprovalMoment({ proposal, onClose }) {
  const [leaving, setLeaving] = useState(false);
  const stageRef = useRef(null);
  const fromRef = useRef(null);
  const slotRef = useRef(null);
  const first = proposal.by.split(' ')[0];
  const n = proposal.approvals.length;

  // Measure the trip before the first paint. The part really lives in its slot, so resizing never strands it.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const a = fromRef.current.getBoundingClientRect();
    const b = slotRef.current.getBoundingClientRect();
    // The tool can be drawn scaled, so convert screen pixels back to layout pixels.
    const zoom = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
    stage.style.setProperty('--from-x', `${(a.left + a.width / 2 - b.left - b.width / 2) / zoom}px`);
    stage.style.setProperty('--from-y', `${(a.top + a.height / 2 - b.top - b.height / 2) / zoom}px`);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLeaving(true), STAY);
    const onKey = (e) => e.key === 'Escape' && setLeaving(true);
    document.addEventListener('keydown', onKey);
    return () => { clearTimeout(timer); document.removeEventListener('keydown', onKey); };
  }, []);
  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(onClose, FADE);
    return () => clearTimeout(timer);
  }, [leaving, onClose]);

  const paths = proposal.approvals.map((_, i) => `M0 ${((i + 0.5) / n) * 100} C55 ${((i + 0.5) / n) * 100} 45 50 100 50`);

  return createPortal(
    <div className={`moment-layer${leaving ? ' moment-layer--leaving' : ''}`} onClick={() => setLeaving(true)}>
      <div className="moment">
      <div className="moment__stage" aria-hidden="true" ref={stageRef}>
        <div className="moment__leads">
          {proposal.approvals.map((a) => (
            <span key={a.name} className={`moment__lead${a.you ? ' moment__lead--you' : ''}`}><Avatar size="md" initials={a.initials} alt="" /></span>
          ))}
        </div>
        <Lines paths={paths} className="moment__lines--in" />
        <span className="moment__meet" ref={fromRef} />
        <Lines paths={['M0 50 L100 50']} className="moment__lines--out" />
        <div className="moment__system">
          {Array.from({ length: COUNT }, (_, i) => (i === SLOT
            ? <span key={i} className="moment__slot" ref={slotRef}><span className="moment__part" /></span>
            : <span key={i} className="moment__tile" style={{ '--far': distance(i) }} />
          ))}
        </div>
      </div>
      <div className="moment__words" role="status">
        <p className="lead-h2">{proposal.title} is approved</p>
        <p className="type-body-md lead-muted">All {n} leads said yes. {first} is notified, and it’s queued to be added to Figma and code.</p>
      </div>
      </div>
    </div>,
    document.querySelector('.proto-frame'),
  );
}

function Lines({ paths, className }) {
  const draw = (cls) => (
    <svg className={cls} viewBox="0 0 100 100" preserveAspectRatio="none">
      {paths.map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}
    </svg>
  );
  return <span className={`moment__lines ${className}`}>{draw('moment__line')}{draw('moment__light')}</span>;
}
