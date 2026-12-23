import React from 'react';

/*
 * Hand-built charts. PDS has no chart components or data-viz tokens yet
 * (see docs/proposals/data-viz-palette.md). Series colours come from
 * --lead-series-* in lead.css, which stand in for the proposed dataviz/series-* tokens.
 */

const W = 1000;

const toPoints = (values, max, height) =>
  values.map((v, i) => [(i / (values.length - 1)) * W, height - (v / max) * height]);

const linePath = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Multi-line chart of % of goal (0–100), with a dashed goal line at 100%. */
export function LineChart({ series, labels, height = 240, label }) {
  const ticks = [100, 75, 50, 25, 0];
  const summary = series.map((s) => `${s.label} ${s.values[s.values.length - 1]}% of goal`).join(', ');
  return (
    <figure className="lead-chart" aria-label={`${label}. ${summary}.`}>
      <div className="lead-chart__plot">
        <div className="lead-chart__y" aria-hidden="true">
          {ticks.map((t) => <span key={t}>{t}%</span>)}
        </div>
        <div className="lead-chart__area" style={{ height }}>
          <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" role="presentation" focusable="false">
            {ticks.map((t) => (
              <line key={t} x1="0" x2={W} y1={height - (t / 100) * height} y2={height - (t / 100) * height}
                className={t === 100 ? 'lead-chart__goal' : 'lead-chart__grid'} vectorEffect="non-scaling-stroke" />
            ))}
            {series.map((s) => (
              <path key={s.id} d={linePath(toPoints(s.values, 100, height))} className={`lead-chart__line lead-series--${s.id}`} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <span className="lead-chart__goal-label type-body-sm" aria-hidden="true">Goal</span>
          {series.map((s) => {
            const last = s.values[s.values.length - 1];
            return <span key={s.id} className={`lead-chart__dot lead-series--${s.id}`} style={{ top: `${100 - last}%` }} aria-hidden="true" />;
          })}
        </div>
      </div>
      <div className="lead-chart__x" aria-hidden="true">
        {labels.map((l, i) => <span key={i}>{l}</span>)}
      </div>
      <figcaption className="lead-chart__legend">
        {series.map((s) => (
          <span key={s.id} className="lead-chart__key">
            <span className={`lead-chart__swatch lead-series--${s.id}`} aria-hidden="true" />
            {s.label} <strong>{s.values[s.values.length - 1]}% of goal</strong>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

/** Small area sparkline. Scales to the min/max of its values. */
export function Sparkline({ values, id, height = 64 }) {
  const min = Math.min(...values) - 4;
  const max = Math.max(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * W, height - 4 - ((v - min) / (max - min)) * (height - 8)]);
  const line = linePath(pts);
  const area = `${line} L${W} ${height} L0 ${height} Z`;
  const last = pts[pts.length - 1];
  return (
    <div className="lead-spark" style={{ height }} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" focusable="false">
        <path d={area} className={`lead-spark__area lead-series--${id}`} />
        <path d={line} className={`lead-spark__line lead-series--${id}`} vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={`lead-chart__dot lead-series--${id}`} style={{ top: `${(last[1] / height) * 100}%` }} />
    </div>
  );
}

/** Thin progress bar (PDS has no progress component yet). */
/** live: still filling up, so a light keeps running to the leading edge. */
export function Progress({ value, max, label, live = false }) {
  return (
    <div className={`lead-progress${live ? ' lead-progress--live' : ''}${value === max ? ' lead-progress--full' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
      <span style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}
