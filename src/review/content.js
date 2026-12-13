import findingsLog from '../../review/findings/offer-activated.json';

export const FINDINGS = findingsLog;

export const KINDS = {
  invented: { label: 'Invented', variant: 'informative', badge: 'Invented by agent' },
  'borrowed-token': { label: 'Borrowed token', variant: 'warning', badge: 'Borrowed token' },
  duplicate: { label: 'Duplicate', variant: 'neutral', badge: 'Duplicate of a pattern' },
};

export const DECISIONS = [
  { id: 'keep', label: 'Keep for this prototype', help: 'Fine here. Nothing changes in the system.', tag: { label: 'Kept for prototype', variant: 'neutral' } },
  { id: 'propose', label: 'Propose to the system', help: 'Goes to the team review queue for the next design session.', tag: { label: 'Proposed', variant: 'accent' } },
  { id: 'reject', label: 'Reject', help: 'The agent rebuilds it with existing components.', tag: { label: 'Rejected', variant: 'negative' } },
];

export const decisionById = (id) => DECISIONS.find((d) => d.id === id);

export const REVIEWER = 'Mike Jennings';
