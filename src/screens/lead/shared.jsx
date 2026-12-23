import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, CircleCheck } from 'lucide-react';
import { Avatar, Button, Tag, TextField } from '../../components';
import { OPEN_STATUSES, STATUS } from './data.js';
import { Progress } from './charts.jsx';
import ApprovalMoment from './ApprovalMoment.jsx';

export const StatusTag = ({ status }) => <Tag variant={STATUS[status].variant}>{STATUS[status].label}</Tag>;

export const approvedCount = (p) => p.approvals.filter((a) => a.decision === 'approved').length;

export const yourApproval = (p) => p.approvals.find((a) => a.you);

const justDecided = (p) => yourApproval(p)?.at === 'Just now';

/** Still waiting on you, in queue order starting after the current proposal. Anything you decided this session is skipped. */
export function needsYou(proposals, currentId) {
  const at = proposals.findIndex((p) => p.id === currentId);
  return [...proposals.slice(at + 1), ...proposals.slice(0, at)].filter((p) => {
    const mine = yourApproval(p);
    return mine && OPEN_STATUSES.includes(p.status) && ['pending', 'meeting'].includes(mine.decision) && !justDecided(p);
  });
}

/** Appears once you've decided, so you can keep reviewing without going back to the list. */
export function NextUp({ proposal, proposals, onNext, onQueue }) {
  const ref = useRef(null);
  const show = justDecided(proposal);
  // The button you clicked is gone, so move focus here instead of losing it.
  useEffect(() => { if (show) ref.current?.focus({ preventScroll: true }); }, [show]);
  // The last approval plays its moment, once, right after the click. Coming back later doesn't.
  const [celebrate, setCelebrate] = useState(false);
  const { decidedAt, status } = proposal;
  useEffect(() => { if (show && status === 'approved' && Date.now() - decidedAt < 1500) setCelebrate(true); }, [show, status, decidedAt]);
  const closeMoment = useCallback(() => setCelebrate(false), []);
  if (!show) return null;
  const left = needsYou(proposals, proposal.id);
  const next = left[0];
  return (
    <div className="lead-next" ref={ref} tabIndex={-1} role="group" aria-label="Next proposal">
      <div>
        <p className="type-body-md-bold">{next ? `Up next: ${next.title}` : 'You’re all caught up'}</p>
        <p className="type-body-sm lead-muted">
          {next ? `${next.by} · ${next.type} · ${left.length} left to review` : 'Nothing else is waiting on you.'}
        </p>
      </div>
      {next
        ? <Button variant="solid" endIcon={<ArrowRight />} aria-label={`Next: ${next.title}`} onClick={() => onNext(next.id)}>Next</Button>
        : onQueue && <Button variant="outline" onClick={onQueue}>Back to review queue</Button>}
      {celebrate && <ApprovalMoment proposal={proposal} onClose={closeMoment} />}
    </div>
  );
}

/** Native select styled as a PDS field. PDS has no Select in code yet. */
export function SelectField({ label, value, onChange, options, className = '', hideLabel = false }) {
  const id = `lead-select-${label.toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <div className={`lead-select ${className}`.trim()}>
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : 'type-body-sm'}>{label}</label>
      <div className="lead-select__control">
        <select id={id} value={value} onChange={(e) => onChange?.(e.target.value)}>
          {options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
        </select>
        <ChevronDown aria-hidden="true" />
      </div>
    </div>
  );
}

/** Two-option segmented control. PDS has no segmented control yet. */
export function Segmented({ label, options, value, onChange }) {
  return (
    <div className="lead-segmented" role="group" aria-label={label}>
      {options.map(({ id, label: text, icon: Icon }) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>
          {Icon && <Icon aria-hidden="true" />}
          {text}
        </button>
      ))}
    </div>
  );
}

const DECISION_TAG = {
  approved: { label: 'Approved', variant: 'positive' },
  pending: { label: 'Pending', variant: 'warning' },
  meeting: { label: 'Needs a meeting', variant: 'neutral' },
  changes: { label: 'Changes requested', variant: 'warning' },
  declined: { label: 'Declined', variant: 'negative' },
};

export const DecisionTag = ({ decision }) => <Tag variant={DECISION_TAG[decision].variant}>{DECISION_TAG[decision].label}</Tag>;

/** Approvals header with progress, used on the detail page and the inbox preview. */
export function ApprovalsHead({ proposal, as: H = 'h2' }) {
  const done = approvedCount(proposal);
  const total = proposal.approvals.length;
  return (
    <div className="lead-approvals__head">
      <H className="lead-h2">Approvals</H>
      <div className="lead-approvals__meter">
        <Progress value={done} max={total} label={`${done} of ${total} approved`} live={done < total && OPEN_STATUSES.includes(proposal.status)} />
        <span className="type-body-sm lead-muted">{done} of {total} approved</span>
      </div>
    </div>
  );
}

export function ApprovalRows({ proposal, compact = false }) {
  return (
    <ul className={`lead-approvals${compact ? ' lead-approvals--compact' : ''}`}>
      {proposal.approvals.map((a) => (
        <li key={a.name} className="lead-approval">
          {!compact && <DecisionTag decision={a.decision} />}
          <Avatar size={compact ? 'sm' : 'md'} initials={a.initials} alt={a.name} />
          <div className="lead-approval__who">
            <p className="type-body-md-bold">{a.name}{a.you ? ' (you)' : ''}</p>
            <p className="type-body-sm lead-muted">{a.role}</p>
          </div>
          <div className="lead-approval__comment">
            {a.comment ? (
              <>
                {!compact && <p className="type-body-sm lead-muted">Comment</p>}
                <p className="type-body-sm">{compact ? `“${a.comment}”` : a.comment}</p>
              </>
            ) : (
              <p className="type-body-sm lead-muted">{a.decision !== 'pending' ? 'No comment' : a.you ? 'Waiting on you' : 'No decision yet'}</p>
            )}
          </div>
          {compact ? <DecisionTag decision={a.decision} /> : (
            <p className="type-body-sm lead-muted lead-nowrap">{a.at || (a.you ? 'Waiting on you' : '')}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Approve / Request changes / Needs a meeting. Shows the outcome once you've decided. */
export function DecisionForm({ proposal, decide, layout = 'row' }) {
  const [comment, setComment] = useState('');
  const [changing, setChanging] = useState(false);
  const mine = yourApproval(proposal);
  const first = proposal.by.split(' ')[0];
  const others = proposal.approvals.filter((a) => !a.you);
  const last = others.every((a) => a.decision === 'approved');

  if (!mine) return null;
  const meetingNow = mine.decision === 'meeting' && justDecided(proposal);
  if ((mine.decision !== 'pending' && mine.decision !== 'meeting') || (meetingNow && !changing)) {
    return (
      <div className="lead-decided" role="status">
        <DecisionTag decision={mine.decision} />
        <p className="type-body-sm">
          {mine.decision === 'approved' && proposal.status === 'approved'
            ? 'All leads approved. It’s queued to be added to Figma and code, and shows as In the system once it ships.'
            : meetingNow ? 'It’s on the next design review agenda.'
            : `You decided ${mine.at === 'Just now' ? 'just now' : `on ${mine.at}`}.`}
        </p>
        {meetingNow && <button type="button" className="lead-link lead-link--button" onClick={() => setChanging(true)}>Change decision</button>}
      </div>
    );
  }

  const submit = (decision) => decide(proposal.id, decision, comment.trim());
  return (
    <div className={`lead-decision lead-decision--${layout}`}>
      {mine.decision === 'meeting' && (
        <p className="type-body-sm lead-muted">You asked for a meeting. It's on the next design review agenda.</p>
      )}
      <TextField
        label={`Add a comment for ${first} (optional)`}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="lead-decision__field"
      />
      <div className="lead-decision__actions">
        <Button variant="solid" onClick={() => submit('approved')}>Approve</Button>
        <Button variant="outline" onClick={() => submit('changes')}>Request changes</Button>
        {mine.decision !== 'meeting' && <Button variant="ghost" onClick={() => submit('meeting')}>Needs a meeting</Button>}
      </div>
      <p className="type-body-sm lead-muted">
        {last
          ? 'You’re the last approver. Approving moves it to Approved and queues it to be added to Figma and code.'
          : '“Needs a meeting” adds it to the next design review agenda. Everything else stays async.'}
      </p>
    </div>
  );
}

/** What the agent drew vs the proposed fix. Only the success icon has a visual. */
export function ProposalVisual({ proposal }) {
  if (proposal.preview !== 'invented-mark') {
    return <div className="lead-visual lead-visual--empty type-body-sm lead-muted">No preview attached</div>;
  }
  return (
    <div className="lead-visual">
      <span className="lead-visual__mark" aria-hidden="true"><CircleCheck /></span>
      <span className="type-body-sm lead-muted">Agent-drawn success mark</span>
    </div>
  );
}
