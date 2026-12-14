import React, { useState } from 'react';
import { ChevronDown, CircleCheck } from 'lucide-react';
import { Avatar, Button, Tag, TextField } from '../../components';
import { STATUS } from './data.js';
import { Progress } from './charts.jsx';

export const StatusTag = ({ status }) => <Tag variant={STATUS[status].variant}>{STATUS[status].label}</Tag>;

export const approvedCount = (p) => p.approvals.filter((a) => a.decision === 'approved').length;

export const yourApproval = (p) => p.approvals.find((a) => a.you);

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
        <Progress value={done} max={total} label={`${done} of ${total} approved`} />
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
              <p className="type-body-sm lead-muted">{a.you && a.decision === 'pending' ? 'Waiting on you' : 'No decision yet'}</p>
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
  const mine = yourApproval(proposal);
  const first = proposal.by.split(' ')[0];
  const others = proposal.approvals.filter((a) => !a.you);
  const last = others.every((a) => a.decision === 'approved');

  if (!mine) return null;
  if (mine.decision !== 'pending' && mine.decision !== 'meeting') {
    return (
      <div className="lead-decided" role="status">
        <DecisionTag decision={mine.decision} />
        <p className="type-body-sm">
          {mine.decision === 'approved' && proposal.status === 'approved'
            ? 'All leads approved. It’s queued to be added to Figma and code, and shows as In the system once it ships.'
            : `You decided ${mine.at === 'Just now' ? 'just now' : `on ${mine.at}`}.`}
        </p>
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
