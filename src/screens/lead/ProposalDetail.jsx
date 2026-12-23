import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Container, Tag } from '../../components';
import { useReview } from '../../review/ReviewContext.jsx';
import { ApprovalsHead, ApprovalRows, DecisionForm, NextUp, ProposalVisual, StatusTag, approvedCount, yourApproval } from './shared.jsx';

/** Proposed → In review → Approved → In the system. PDS has no stepper yet. */
function Tracker({ proposal }) {
  const ref = useRef(null);
  const before = useRef(proposal);
  const [advanced, setAdvanced] = useState(null);
  // You approve at the bottom of the page, so the step waits to move until you can see it.
  useEffect(() => {
    const was = before.current;
    before.current = proposal;
    if (was.id !== proposal.id || was.status === proposal.status || proposal.status !== 'approved') return undefined;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setAdvanced(proposal.id);
      seen.disconnect();
    }, { threshold: 1, rootMargin: '-130px 0px 0px 0px' });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [proposal]);
  // A light runs ahead of the current step while the proposal is still moving.
  const moving = ['new', 'review', 'approved'].includes(proposal.status);
  const done = approvedCount(proposal);
  const total = proposal.approvals.length;
  const at = { new: 1, review: 1, meeting: 1, changes: 1, approved: 2, system: 3, declined: 1 }[proposal.status];
  const steps = [
    { label: 'Proposed', note: proposal.submitted },
    { label: proposal.status === 'declined' ? 'Declined' : 'In review', tag: proposal.status === 'declined' ? null : `${done} of ${total} approved` },
    { label: 'Approved', note: proposal.status === 'approved' ? 'Queued to add' : '' },
    { label: 'In the system', note: 'Added to the design system and code' },
  ];
  return (
    <ol ref={ref} className={`lead-tracker${moving ? ' lead-tracker--moving' : ''}${advanced === proposal.id ? ' lead-tracker--advance' : ''}`} aria-label="Proposal status">
      {steps.map((s, i) => {
        const state = i < at ? 'done' : i === at ? 'current' : 'todo';
        return (
          <li key={s.label} className={`lead-tracker__step lead-tracker__step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="lead-tracker__badge" aria-hidden="true">{state === 'done' ? <Check /> : i + 1}</span>
            <span className={state === 'todo' ? 'type-body-md lead-muted' : 'type-body-md-bold'}>{s.label}</span>
            {s.tag && state === 'current' ? <Tag variant="warning">{s.tag}</Tag> : s.note && <span className="type-body-sm lead-muted">{s.note}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default function ProposalDetail({ proposal, proposals, openProposal, decide, go }) {
  const titleRef = useRef(null);
  // Opening a proposal (from a list or Next) starts you at its title.
  useEffect(() => { titleRef.current?.focus({ preventScroll: true }); }, [proposal.id]);
  const { setPersona } = useReview();
  const openInPrototype = () => {
    setPersona('designer', 'activated');
  };
  const mine = yourApproval(proposal);
  const others = proposal.approvals.filter((a) => !a.you);
  const last = others.every((a) => a.decision === 'approved');

  const overview = [
    ['Submitted by', proposal.by],
    ['Type', proposal.type],
    ['Surface', proposal.surface],
    ['Source', proposal.source],
    ['Found by', proposal.foundBy],
    ['Submitted', proposal.submittedLong],
  ];
  const what = [
    ['What the agent did', proposal.whatAgentDid],
    ['Its reason', proposal.reason],
    ['The proposal', proposal.proposal],
    ['Tokens used', proposal.tokens],
  ];

  return (
    <div className="lead-page lead-page--detail">
      <button type="button" className="lead-link lead-link--button lead-back" onClick={() => go({ page: 'queue' })}>
        <ArrowLeft aria-hidden="true" /> Review queue
      </button>

      <Container className="lead-card">
        <div className="lead-card__head">
          <div className="lead-tags">
            <h1 className="lead-title" ref={titleRef} tabIndex={-1}>{proposal.title}</h1>
            <Tag variant="neutral">{proposal.type}</Tag>
            <StatusTag status={proposal.status} />
          </div>
          {proposal.source.includes('Offer activated') && (
            <button type="button" className="lead-link lead-link--button" onClick={openInPrototype}>Open in prototype</button>
          )}
        </div>
        <Tracker proposal={proposal} />
        <p className="type-body-sm lead-muted lead-center">If any lead declines, the proposal closes and the agent rebuilds with existing components.</p>
        <hr className="lead-rule" />
        <h2 className="type-body-lg-bold">Overview</h2>
        <dl className="lead-facts">
          {overview.map(([k, v]) => (
            <div key={k}><dt className="type-body-sm lead-muted">{k}</dt><dd className="type-body-md">{v}</dd></div>
          ))}
        </dl>
      </Container>

      <Container className="lead-card">
        <h2 className="lead-h2">What’s proposed</h2>
        <div className="lead-proposed">
          <ProposalVisual proposal={proposal} />
          {what.map(([k, v]) => (
            <div key={k} className="lead-stack-sm">
              <h3 className="type-body-md-bold">{k}</h3>
              <p className="type-body-sm">{v}</p>
            </div>
          ))}
        </div>
      </Container>

      <Container className="lead-card">
        <ApprovalsHead proposal={proposal} />
        <ApprovalRows proposal={proposal} />
      </Container>

      {mine && (
        <Container className="lead-card">
          <div className="lead-card__head">
            <h2 className="lead-h2">Your decision</h2>
            {last && (mine.decision === 'pending' || mine.decision === 'meeting') && <span className="type-body-sm lead-muted">You’re the last approver</span>}
          </div>
          <DecisionForm key={proposal.id} proposal={proposal} decide={decide} />
          <NextUp key={`next-${proposal.id}`} proposal={proposal} proposals={proposals} onNext={openProposal} onQueue={() => go({ page: 'queue' })} />
        </Container>
      )}
    </div>
  );
}
