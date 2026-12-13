import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Link as LinkIcon } from 'lucide-react';
import { Button, Container, IconButton, Tag } from '../components';
import { useReview } from './ReviewContext.jsx';
import { decisionById } from './content.js';
import { getReport, listReports, reportStatus, saveReport } from './store.js';
import { FindingRow, InlineAlert, LayerHeader, Overlay } from './ui.jsx';

const formatDate = (iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(iso).toLocaleDateString('en-GB', opts);

const countOf = (report, id) => report.decisions.filter((d) => d.decision === id).length;

const TEAM_TAG = {
  pending: { label: 'Pending team review', variant: 'warning' },
  accepted: { label: 'Accepted by team', variant: 'positive' },
  declined: { label: 'Declined by team', variant: 'neutral' },
};

/** Level 1: the designer's decisions. Level 2: the team accepts or declines each proposal. */
export function ReportView() {
  const { view, closeView, openReports, copyLink, showToast, device } = useReview();
  const [report, setReport] = useState(view.draft || null);
  const [saved, setSaved] = useState(!view.draft);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (view.draft) return;
    getReport(view.id).then((r) => (r ? setReport(r) : setMissing(true)));
  }, [view]);

  const persist = async (next = report) => {
    const result = await saveReport(next);
    setReport(result);
    setSaved(true);
    return result;
  };

  const onSave = async () => {
    const result = await persist();
    showToast(`Report saved to ${result.savedTo}`);
  };

  const onCopy = async () => {
    if (!saved) await persist();
    copyLink(report.id);
  };

  const setTeam = async (findingId, team) => {
    const next = { ...report, decisions: report.decisions.map((d) => (d.findingId === findingId ? { ...d, team } : d)) };
    await persist(next);
    showToast(team === 'accepted' ? 'Accepted. It becomes a rule or a component.' : 'Declined. It stays in the prototype only.');
  };

  const back = view.from === 'reports' ? openReports : closeView;

  return (
    <Overlay kind="page" labelledBy="rv-report-title" onClose={closeView}>
      <div className={`rv-page rv-page--narrow rv-page--${device}`}>
        <LayerHeader
          id="rv-report-title"
          title="Review report"
          subtitle={report && `${report.screenTitle} · reviewed by ${report.reviewer} · ${formatDate(report.createdAt)}`}
          before={view.from === 'reports' && <IconButton shape="round" label="Back to past reports" icon={<ArrowLeft />} onClick={back} />}
          onClose={closeView}
        />

        {missing && <p className="type-body-md">This report isn&rsquo;t in the review log on this machine.</p>}

        {report && (
          <>
            <div className="rv-stats">
              {['propose', 'keep', 'reject'].map((id) => (
                <Container key={id} padding="medium" className="rv-stat">
                  <p className="type-body-lg-bold">{countOf(report, id)}</p>
                  <p className="type-body-sm rv-muted">{{ propose: 'Proposed', keep: 'Kept', reject: 'Rejected' }[id]}</p>
                </Container>
              ))}
            </div>

            <ul className="rv-list">
              {report.decisions.map((d) => {
                const dec = decisionById(d.decision);
                const detail = d.decision === 'propose' ? d.suggestion
                  : d.decision === 'reject' ? 'The agent rebuilds it with existing components next time.'
                  : 'Fine in this prototype. Nothing changes in the system.';
                return (
                  <FindingRow key={d.findingId} tag={dec.tag} title={d.title} detail={detail}>
                    {d.note && <p className="type-body-sm">Note: {d.note}</p>}
                    {d.team && (
                      <div className="rv-team">
                        <Tag variant={TEAM_TAG[d.team].variant}>{TEAM_TAG[d.team].label}</Tag>
                        {d.team === 'pending' && saved && (
                          <div className="rv-actions rv-actions--row">
                            <Button variant="outline" onClick={() => setTeam(d.findingId, 'accepted')}>Team accepts</Button>
                            <Button variant="ghost" onClick={() => setTeam(d.findingId, 'declined')}>Team declines</Button>
                          </div>
                        )}
                      </div>
                    )}
                  </FindingRow>
                );
              })}
            </ul>

            {countOf(report, 'propose') > 0 && (
              <InlineAlert>
                {report.decisions.filter((d) => d.team === 'pending').length > 0
                  ? `${report.decisions.filter((d) => d.team === 'pending').length} proposal${report.decisions.filter((d) => d.team === 'pending').length > 1 ? 's are' : ' is'} in the team review queue for the next design session.`
                  : 'The team has decided every proposal in this report.'}
              </InlineAlert>
            )}

            <section className="rv-section" aria-labelledby="rv-next">
              <h3 id="rv-next" className="type-body-md-bold">What happens next</h3>
              <ol className="rv-steps type-body-sm">
                <li>This report is saved to the review log in the repo.</li>
                <li>The team accepts or declines each proposal at the design session.</li>
                <li>Accepted ones become a rule or a component, and the next build follows them.</li>
              </ol>
              {saved && report.savedTo && <p className="type-body-sm rv-muted">Saved to {report.savedTo}</p>}
            </section>

            <div className="rv-actions">
              {!view.from && (
                <Button variant="solid" onClick={onSave} disabled={saved}>
                  {saved ? 'Report saved' : 'Save report'}
                </Button>
              )}
              <Button variant="outline" startIcon={<LinkIcon />} onClick={onCopy}>Copy link for the team</Button>
              {!view.from && saved && <Button variant="ghost" onClick={openReports}>View past reports</Button>}
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}

/** Statement-style list of saved reports, newest first, grouped by month. */
export function PastReports() {
  const { closeView, openReport, copyLink, device } = useReview();
  const [reports, setReports] = useState(null);

  useEffect(() => { listReports().then(setReports); }, []);

  const groups = useMemo(() => {
    const map = new Map();
    (reports || []).forEach((r) => {
      const key = formatDate(r.createdAt, { month: 'long', year: 'numeric' });
      map.set(key, [...(map.get(key) || []), r]);
    });
    return [...map.entries()];
  }, [reports]);

  return (
    <Overlay kind="page" labelledBy="rv-reports-title" onClose={closeView}>
      <div className={`rv-page rv-page--narrow rv-page--${device}`}>
        <LayerHeader
          id="rv-reports-title"
          title="Past reports"
          subtitle="Prototype reviews, newest first. Open one to see every decision, or copy its link for the team."
          onClose={closeView}
        />

        {reports && reports.length === 0 && (
          <p className="type-body-md rv-muted">No reports yet. Run a review from the avatar menu or the assistant.</p>
        )}

        {groups.map(([month, rows]) => (
          <section key={month} className="rv-month" aria-label={month}>
            <h3 className="type-body-md-bold rv-muted">{month}</h3>
            <ul className="rv-list">
              {rows.map((r) => {
                const status = reportStatus(r);
                return (
                  <li key={r.id} className="rv-report-row">
                    <button type="button" className="rv-report-row__open" onClick={() => openReport(r.id, { from: 'reports' })}>
                      <span className="type-body-md-bold">{r.screenTitle}</span>
                      <span className="type-body-sm rv-muted">
                        {formatDate(r.createdAt, { day: 'numeric', month: 'short' })} · {r.reviewer} · {countOf(r, 'propose')} proposed, {countOf(r, 'keep')} kept, {countOf(r, 'reject')} rejected
                      </span>
                      <Tag variant={status.variant}>{status.label}</Tag>
                    </button>
                    <IconButton shape="round" label={`Copy link to the ${r.screenTitle} report`} icon={<LinkIcon />} onClick={() => copyLink(r.id)} />
                    <ChevronRight className="rv-report-row__chevron" aria-hidden="true" />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </Overlay>
  );
}
