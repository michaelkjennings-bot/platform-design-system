import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button, Container, IconButton, Tag, TextField } from '../components';
import OfferActivated from '../screens/OfferActivated.jsx';
import { overrideVars, useReview } from './ReviewContext.jsx';
import { DECISIONS, FINDINGS, KINDS, REVIEWER } from './content.js';
import { newReportId } from './store.js';
import { LayerHeader, Overlay } from './ui.jsx';

/** A live, non-interactive copy of the screen with the item under review outlined. */
function Preview({ finding }) {
  const boxRef = useRef(null);
  const { theme, tokenOverride } = useReview();

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    box.querySelector('.rv-preview__screen')?.setAttribute('inert', '');
    const el = box.querySelector(`[data-review-target="${finding.target}"]`);
    if (!el) return undefined;
    el.classList.add('rv-under-review');
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    box.scrollTop += r.top - b.top - (b.height - r.height) / 2;
    return () => {
      el.classList.remove('rv-under-review');
    };
  }, [finding]);

  return (
    <figure className="rv-preview">
      <span className="rv-preview__label type-body-sm">{KINDS[finding.kind].badge}</span>
      <div className="rv-preview__box" ref={boxRef} data-theme={theme} style={overrideVars(tokenOverride, theme)}>
        <div className="rv-preview__screen">
          <OfferActivated embedded />
        </div>
      </div>
      <figcaption className="type-body-sm rv-muted">
        Under review: the {finding.title.toLowerCase()} on the {FINDINGS.screenTitle} screen.
      </figcaption>
    </figure>
  );
}

/** The DocuSign-style pass: one flagged item per step, one decision each. */
export default function Walkthrough() {
  const { closeView, openReport, device } = useReview();
  const items = FINDINGS.findings;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({}); // id -> { decision, note }
  const finding = items[step];
  const answer = answers[finding.id] || {};
  const last = step === items.length - 1;

  const setAnswer = (patch) => setAnswers((a) => ({ ...a, [finding.id]: { ...a[finding.id], ...patch } }));

  const next = (e) => {
    e.preventDefault();
    if (!answer.decision) return;
    if (!last) { setStep(step + 1); return; }
    const report = {
      id: newReportId('offer-activated'),
      screen: FINDINGS.screen,
      screenTitle: FINDINGS.screenTitle,
      builtBy: FINDINGS.builtBy,
      reviewer: REVIEWER,
      createdAt: new Date().toISOString(),
      decisions: items.map((f) => ({
        findingId: f.id,
        kind: f.kind,
        title: f.title,
        what: f.what,
        suggestion: f.suggestion,
        decision: answers[f.id].decision,
        note: answers[f.id].note || '',
        team: answers[f.id].decision === 'propose' ? 'pending' : null,
      })),
    };
    openReport(report.id, { draft: report });
  };

  return (
    <Overlay kind="page" labelledBy="rv-walk-title" onClose={closeView}>
      <div className={`rv-page rv-page--${device}`}>
        <LayerHeader
          id="rv-walk-title"
          title="Review prototype"
          before={step > 0 && <IconButton shape="round" label="Previous item" icon={<ArrowLeft />} onClick={() => setStep(step - 1)} />}
          after={<p className="type-body-sm rv-muted rv-nowrap">{step + 1} of {items.length}</p>}
          onClose={closeView}
          closeLabel="Exit review"
        />
        <div className="rv-progress" role="progressbar" aria-valuemin={1} aria-valuemax={items.length} aria-valuenow={step + 1} aria-label="Review progress">
          {items.map((f, i) => <span key={f.id} className={i <= step ? 'is-done' : ''} />)}
        </div>

        <div className="rv-walk">
          <Preview finding={finding} />

          <form className="rv-walk__detail" onSubmit={next}>
            <Container key={finding.id} as="section" padding="medium" className={`rv-edge-light${answer.decision ? ' rv-edge-light--decided' : ''}`} aria-labelledby="rv-finding-title">
              <Tag variant={KINDS[finding.kind].variant}>{KINDS[finding.kind].label}</Tag>
              <h3 id="rv-finding-title" className="type-body-md-bold">{finding.title}</h3>
              <p className="type-body-sm"><strong>What the agent did:</strong> {finding.what}</p>
              <p className="type-body-sm"><strong>Its reason:</strong> {finding.why}</p>
              <p className="type-body-sm rv-muted">Tokens used: {finding.tokens.join(', ')}</p>
            </Container>

            <fieldset className="rv-choices">
              <legend className="type-body-md-bold">What should happen to it?</legend>
              {DECISIONS.map((d) => (
                <label key={d.id} className={`rv-choice${answer.decision === d.id ? ' is-selected' : ''}`}>
                  <input
                    type="radio"
                    name={`decision-${finding.id}`}
                    value={d.id}
                    checked={answer.decision === d.id}
                    onChange={() => setAnswer({ decision: d.id })}
                  />
                  <span className="rv-choice__text">
                    <span className="type-body-md-bold">{d.label}</span>
                    <span className="type-body-sm rv-muted">
                      {d.id === 'propose' ? `${d.help} Suggestion: ${finding.suggestion}` : d.help}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>

            <TextField
              label="Note for the team (optional)"
              value={answer.note || ''}
              onChange={(e) => setAnswer({ note: e.target.value })}
              className="rv-field"
            />

            <Button type="submit" variant="solid" className="rv-full" disabled={!answer.decision}>
              {last ? 'Finish and see report' : 'Save and next'}
            </Button>
            <p className="type-body-sm rv-muted">Every decision is saved to the review log with your name and the date.</p>
          </form>
        </div>
      </div>
    </Overlay>
  );
}
