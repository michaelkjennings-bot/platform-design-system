import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

/*
 * Motion study for Team progress. Off by default: add ?magic to the URL.
 * - Lines never swap out. The chosen one comes forward, the rest stay as faint context.
 * - The gradient wipes in the direction you moved through the tabs.
 * - Changing a filter bends the lines to their new values.
 * - A light runs along the line in the direction of time, and the end dot answers it.
 * The lines and numbers at rest are the same data as LineChart.
 */
export const LIVING_CHART = new URLSearchParams(window.location.search).has('magic');

const MORPH_MS = 420;
const TICKS = [100, 75, 50, 25, 0];
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const stillness = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Moves a list of numbers to its next values, starting from wherever it is now. */
function useMorph(target) {
  const [shown, setShown] = useState(target);
  const now = useRef(target);
  const key = target.join();
  useEffect(() => {
    const from = now.current;
    if (from.join() === key) return undefined;
    const put = (v) => { now.current = v; setShown(v); };
    if (stillness()) { put(target); return undefined; }
    const start = performance.now();
    let frame;
    const step = (time) => {
      const t = Math.min(1, Math.max(0, (time - start) / MORPH_MS));
      put(t === 1 ? target : target.map((v, i) => from[i] + (v - from[i]) * ease(t)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return shown;
}

export function LivingChart({ series, metric, labels, label, height = 240 }) {
  const uid = useId().replace(/:/g, '');
  const area = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = area.current;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const count = series[0].values.length;
  const flat = useMorph(series.flatMap((s) => s.values));
  const chosen = series.findIndex((s) => s.id === metric); // -1 is All metrics
  const y = (v) => height - (v / 100) * height;
  const drawn = series.map((s, i) => {
    const values = flat.slice(i * count, (i + 1) * count);
    const d = values.map((v, n) => `${n ? 'L' : 'M'}${((n / (count - 1)) * width).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
    return { ...s, d, end: values[count - 1], quiet: chosen !== -1 && chosen !== i };
  });
  const inView = chosen === -1 ? series : [series[chosen]];
  const last = (s) => s.values[count - 1];
  const summary = inView.map((s) => `${s.label} ${last(s)}% of goal`).join(', ');

  return (
    <figure className="lead-chart living" aria-label={`${label}. ${summary}.`}>
      <div className="lead-chart__plot">
        <div className="lead-chart__y" aria-hidden="true">{TICKS.map((t) => <span key={t}>{t}%</span>)}</div>
        <div className="lead-chart__area" style={{ height }} ref={area} aria-hidden="true">
          {drawn.map((s, i) => {
            const side = i === chosen ? 'in' : i < chosen ? 'before' : 'after';
            return (
              <div key={s.id} className={`living__wash living__wash--${side} lead-series--${s.id}`}>
                <svg width={width} height={height} focusable="false">
                  <defs>
                    <linearGradient id={`${uid}-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" className="living__stop" stopOpacity="0.42" />
                      <stop offset="1" className="living__stop" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={`${s.d} L${width} ${height} L0 ${height} Z`} fill={`url(#${uid}-${s.id})`} />
                </svg>
              </div>
            );
          })}
          <svg className="living__lines" width={width} height={height} focusable="false">
            {TICKS.map((t) => (
              <line key={t} x1="0" x2={width} y1={y(t)} y2={y(t)} className={t === 100 ? 'lead-chart__goal' : 'lead-chart__grid'} />
            ))}
            {drawn.map((s, i) => (
              <g key={s.id} className={`living__series lead-series--${s.id}${s.quiet ? ' living__series--quiet' : ''}`} style={{ '--turn': i }}>
                <path d={s.d} className="lead-chart__line" />
                <path d={s.d} pathLength="100" className="living__light" />
              </g>
            ))}
          </svg>
          <span className="lead-chart__goal-label type-body-sm">Goal</span>
          {drawn.map((s, i) => (
            <span key={s.id} className={`lead-chart__dot living__dot lead-series--${s.id}${s.quiet ? ' living__dot--quiet' : ''}`} style={{ top: `${100 - s.end}%`, '--turn': i }} />
          ))}
        </div>
      </div>
      <div className="lead-chart__x" aria-hidden="true">{labels.map((l, i) => <span key={i}>{l}</span>)}</div>
      <figcaption className="lead-chart__legend">
        {drawn.map((s) => (
          <span key={s.id} className={`lead-chart__key living__key${s.quiet ? ' living__key--quiet' : ''}`}>
            <span className={`lead-chart__swatch lead-series--${s.id}`} aria-hidden="true" />
            {s.label} <strong>{Math.round(s.end)}% of goal</strong>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

/** Four corner marks that glide to the card matching the chosen metric. */
export function CornerFrame({ index }) {
  const at = useRef(0);
  if (index >= 0) at.current = index;
  return (
    <span className={`living__frame${index < 0 ? ' living__frame--off' : ''}`} style={{ '--at': at.current }} aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  );
}
