import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Button, Container, Tabs, Tag, tabId } from '../../components';
import { DESIGNERS, PERIOD_LABELS, progressSeries, KPIS, LEAD, OPEN_STATUSES, SERIES, STATS, WEEKS } from './data.js';
import { LineChart, Sparkline } from './charts.jsx';
import { CornerFrame, LIVING_CHART, LivingChart } from './LivingChart.jsx';
import { SelectField, approvedCount } from './shared.jsx';

const PERIODS = ['Current quarter', 'Last 30 days', 'Last quarter', 'Year to date'];
const SURFACES = ['All surfaces', 'Consumer app', 'Mobile app', 'Web', 'Internal tools'];
const METRIC_TABS = [
  { id: 'all', label: 'All metrics' },
  { id: 'adoption', label: 'Adoption' },
  { id: 'speed', label: 'Speed' },
  { id: 'quality', label: 'Quality' },
];

function Kpi({ label, value, note, delta, variant = 'positive', children }) {
  return (
    <div className="lead-kpi">
      <p className="type-body-md-bold lead-muted">{label}</p>
      <p className="lead-kpi__value">{value}</p>
      <p className="type-body-sm lead-muted">{note}</p>
      <Tag variant={variant} className="lead-trend">{delta}</Tag>
      {children}
    </div>
  );
}

const ALL_DESIGNERS = 'All designers';

// Period and surface are shared with the page filters, so changing either place updates both.
function TeamProgress({ period, setPeriod, surface, setSurface, metric, setMetric }) {
  const [designer, setDesigner] = useState(ALL_DESIGNERS);
  const base = progressSeries(designer, period, surface);
  const labels = PERIOD_LABELS[period] || WEEKS;
  const series = metric === 'all' ? base : base.filter((s) => s.id === metric);
  const who = [designer === ALL_DESIGNERS ? 'whole team' : designer, surface === 'All surfaces' ? null : surface].filter(Boolean).join(', ');
  return (
    <Container className="lead-card">
      <div className="lead-card__head">
        <div className="lead-progress__title">
          <h2 className="lead-h2">Team progress</h2>
          <SelectField label="Designer" hideLabel value={designer} onChange={setDesigner}
            options={[ALL_DESIGNERS, ...DESIGNERS]} className="lead-progress__filter" />
          <SelectField label="Chart time period" hideLabel value={period} onChange={setPeriod}
            options={PERIODS} className="lead-progress__filter" />
          <SelectField label="Chart surface" hideLabel value={surface} onChange={setSurface}
            options={SURFACES} className="lead-progress__filter" />
        </div>
        <a href="#report" className="lead-link" onClick={(e) => e.preventDefault()}>Open full report</a>
      </div>
      <Tabs id="team-metric" panelId="team-metric-panel" label="Metric" variant="subtle" tabs={METRIC_TABS} value={metric} onChange={setMetric} className="lead-tabs" />
      <div id="team-metric-panel" role="tabpanel" aria-labelledby={tabId('team-metric', metric)}>
        <p className="type-body-sm lead-muted lead-chart__caption">% of goal, {who}, {period.toLowerCase()}</p>
        {LIVING_CHART
          ? <LivingChart series={base} metric={metric} labels={labels} label={`Team progress for ${who}, percent of goal, ${period.toLowerCase()}`} />
          : <LineChart series={series} labels={labels} label={`Team progress for ${who}, percent of goal, ${period.toLowerCase()}`} />}
      </div>
    </Container>
  );
}

function NeedsReview({ proposals, openProposal, go }) {
  const open = proposals.filter((p) => OPEN_STATUSES.includes(p.status));
  const unread = open.filter((p) => p.unread).length;
  return (
    <Container className="lead-card lead-needs">
      <div className="lead-card__head">
        <h2 className="lead-h2">Needs your review</h2>
        {unread > 0 && <Tag variant="informative">{unread} new</Tag>}
      </div>
      <ul className="lead-needs__list">
        {open.map((p) => (
          <li key={p.id}>
            <button type="button" className="lead-needs__row" onClick={() => openProposal(p.id)}>
              <span className={`lead-dot${p.unread ? '' : ' lead-dot--read'}`} aria-label={p.unread ? 'Unread' : undefined} />
              <span className="lead-needs__text">
                <span className="type-body-md-bold">{p.title}</span>
                <span className="type-body-sm lead-muted">{p.by} · {p.type}</span>
              </span>
              <span className="type-body-sm lead-muted lead-nowrap">{approvedCount(p)} of {p.approvals.length} approved</span>
              <ChevronRight aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <Button variant="outline" className="lead-full" onClick={() => go({ page: 'queue' })}>Open review queue</Button>
    </Container>
  );
}

export default function Overview(props) {
  const [period, setPeriod] = useState(PERIODS[0]);
  const [surface, setSurface] = useState(SURFACES[0]);
  const [metric, setMetric] = useState('all');
  const open = props.proposals.filter((p) => OPEN_STATUSES.includes(p.status));
  const stats = STATS.map((s) => (s.label === 'Waiting for review'
    ? { ...s, value: String(open.length), delta: `${open.filter((p) => p.unread).length} new` }
    : s));

  return (
    <div className="lead-page">
      <div className="lead-page__head">
        <div>
          <h1 className="lead-title">Good morning, {LEAD.name.split(' ')[0]}</h1>
          <p className="lead-muted">How the system is doing across product teams this quarter.</p>
        </div>
        <div className="lead-filters">
          <SelectField label="Time period" value={period} onChange={setPeriod} options={PERIODS} />
          <SelectField label="Surface" value={surface} onChange={setSurface} options={SURFACES} />
        </div>
      </div>

      <Container className="lead-section">
        <div className="lead-card__head">
          <h2 className="lead-h2">System health</h2>
          <span className="type-body-sm lead-muted">Baselines set in month one</span>
        </div>
        <div className="lead-grid lead-grid--3">
          {KPIS.map((k) => <Kpi key={k.id} {...k} />)}
        </div>
      </Container>

      <Container className="lead-section">
        <h2 className="lead-h2">Quality and review</h2>
        <div className="lead-grid lead-grid--5">
          {stats.map((s) => (
            <div key={s.label} className="lead-kpi lead-kpi--small">
              <p className="type-body-sm lead-muted">{s.label}</p>
              <p className="lead-kpi__row"><span className="lead-kpi__value lead-kpi__value--md">{s.value}</span><Tag variant={s.variant} className={/[▲▼]/.test(s.delta) ? 'lead-trend' : undefined}>{s.delta}</Tag></p>
              <p className="type-body-sm lead-muted">{s.note}</p>
            </div>
          ))}
        </div>
      </Container>

      <div className="lead-row">
        <div className="lead-col">
          <TeamProgress period={period} setPeriod={setPeriod} surface={surface} setSurface={setSurface} metric={metric} setMetric={setMetric} />
          <div className="lead-grid lead-grid--3 living-cards">
            {LIVING_CHART && <CornerFrame index={KPIS.findIndex((k) => k.id === metric)} />}
            {KPIS.map((k) => {
              const s = SERIES.find((x) => x.id === k.id);
              return (
                <Kpi key={k.id} label={k.label} value={k.value} note={k.short} delta={k.since}>
                  <Sparkline id={k.id} values={s.values} />
                  <p className="type-body-sm lead-muted">{period}</p>
                </Kpi>
              );
            })}
          </div>
        </div>
        <NeedsReview {...props} />
      </div>
    </div>
  );
}
