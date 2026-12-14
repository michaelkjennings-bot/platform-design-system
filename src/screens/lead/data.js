// Lead view sample data. Fictional people and numbers, labelled "Sample data" on screen.

export const LEAD = { name: 'Sam Rivera', initials: 'SR', role: 'Design lead' };

export const TYPE_GROUP = {
  'New component': 'components',
  'Component change': 'components',
  Rule: 'rules',
  'Agent rule': 'rules',
  'Token change': 'tokens',
};

export const STATUS = {
  new: { label: 'New', variant: 'informative' },
  review: { label: 'In review', variant: 'warning' },
  meeting: { label: 'Needs a meeting', variant: 'neutral' },
  changes: { label: 'Changes requested', variant: 'warning' },
  approved: { label: 'Approved', variant: 'positive' },
  system: { label: 'In the system', variant: 'accent' },
  declined: { label: 'Declined', variant: 'negative' },
};

export const OPEN_STATUSES = ['new', 'review', 'meeting'];
export const STATUS_FLOW = ['new', 'review', 'meeting', 'approved', 'system', 'declined'];

const lead = (decision = 'pending', comment = '', at = '') => ({ name: LEAD.name, initials: LEAD.initials, role: LEAD.role, you: true, decision, comment, at });
const eng = (decision, comment, at) => ({ name: 'Jordan Lee', initials: 'JL', role: 'Engineering lead', decision, comment, at });
const pm = (decision, comment, at) => ({ name: 'Priya Shah', initials: 'PS', role: 'Product lead', decision, comment, at });

export const PROPOSALS = [
  {
    id: 'success-icon',
    title: 'Success icon',
    type: 'New component',
    by: 'Ana Ruiz',
    byInitials: 'AR',
    surface: 'Consumer app',
    submitted: '13 Dec',
    submittedLong: '13 Dec 2026',
    age: '2 days ago',
    status: 'review',
    unread: true,
    source: 'Offer activated prototype',
    foundBy: 'Agent build, logged gap',
    preview: 'invented-mark',
    whatAgentDid: 'Drew an 80px success mark on the Offer activated screen. The system has no success icon.',
    reason: 'A confirmation screen needs a clear success state, and nothing in PDS covers it.',
    proposal: 'Add a Success Icon component: Lucide circle-check, 48px, coloured with status/success.',
    tokens: 'role/primary, avatar/xxl/size (borrowed)',
    approvals: [
      eng('approved', 'Lucide icon at 48px works. No new asset needed.', '14 Dec, 9:10am'),
      pm('approved', 'Fine for the offers flow. Ship it with the next release.', '14 Dec, 11:42am'),
      lead(),
    ],
  },
  {
    id: 'offer-summary',
    title: 'Offer summary card',
    type: 'Component change',
    by: 'Chloe Park',
    byInitials: 'CP',
    surface: 'Consumer app',
    submitted: '13 Dec',
    submittedLong: '13 Dec 2026',
    age: '5 hours ago',
    status: 'new',
    unread: true,
    source: 'Offer activated prototype',
    foundBy: 'Agent build, logged duplicate',
    whatAgentDid: 'Rebuilt the offer header from Avatar and Tags instead of reusing the feed’s Offer card.',
    reason: 'Offer card lives inside the Offers Feed screen, not in the component library.',
    proposal: 'Promote Offer card to a system component with usage notes.',
    tokens: 'container/bg, container/border, avatar/lg/size',
    approvals: [eng('pending', '', ''), pm('pending', '', ''), lead()],
  },
  {
    id: 'step-badge',
    title: 'Step badge size token',
    type: 'Token change',
    by: 'Dev Patel',
    byInitials: 'DP',
    surface: 'Consumer app',
    submitted: '12 Dec',
    submittedLong: '12 Dec 2026',
    age: '1 day ago',
    status: 'review',
    unread: true,
    source: 'Offer activated prototype',
    foundBy: 'Agent build, borrowed token',
    whatAgentDid: 'Sized numbered step badges with avatar/md/size.',
    reason: 'PDS has no step-list pattern, so the agent borrowed the closest size token.',
    proposal: 'Add step/badge/size so step lists stop borrowing avatar tokens.',
    tokens: 'avatar/md/size (borrowed), role/primary-container',
    approvals: [eng('approved', 'One new size token is fine.', '13 Dec, 4:20pm'), pm('pending', '', ''), lead()],
  },
  {
    id: 'empty-state',
    title: 'Empty state pattern',
    type: 'New component',
    by: 'Ana Ruiz',
    byInitials: 'AR',
    surface: 'Web',
    submitted: '10 Dec',
    submittedLong: '10 Dec 2026',
    age: '3 days ago',
    status: 'meeting',
    unread: false,
    source: 'Search results redesign',
    foundBy: 'Designer request',
    whatAgentDid: 'Three teams built their own empty states with different illustrations and copy.',
    reason: 'There is no shared pattern for empty lists and no-results screens.',
    proposal: 'Add an Empty State pattern: icon, title, one line of help and an optional action.',
    tokens: 'text/tertiary, icon/size/md',
    approvals: [eng('approved', 'Happy with the structure.', '11 Dec, 10:05am'), pm('pending', '', ''), lead('meeting', 'Want to agree the illustration style together.', '11 Dec, 2:30pm')],
  },
  {
    id: 'date-picker',
    title: 'Date picker',
    type: 'New component',
    by: 'Dev Patel',
    byInitials: 'DP',
    surface: 'Internal tools',
    submitted: '5 Dec',
    submittedLong: '5 Dec 2026',
    age: '8 days ago',
    status: 'review',
    unread: false,
    source: 'Scheduling tool',
    foundBy: 'Designer request',
    whatAgentDid: 'Internal tools use three different date pickers from three libraries.',
    reason: 'Inconsistent keyboard support and formats across tools.',
    proposal: 'Add one accessible Date Picker built on the Text Field.',
    tokens: 'field/*, role/primary',
    approvals: [eng('approved', 'Engineering can take this in January.', '8 Dec, 9:00am'), pm('approved', 'Yes, please.', '8 Dec, 1:15pm'), lead()],
  },
  {
    id: 'log-invented',
    title: 'Log invented components',
    type: 'Agent rule',
    by: 'Ben Okafor',
    byInitials: 'BO',
    surface: 'All surfaces',
    submitted: '9 Dec',
    submittedLong: '9 Dec 2026',
    age: '4 days ago',
    status: 'approved',
    unread: false,
    source: 'Agent eval run',
    foundBy: 'Lead request',
    whatAgentDid: 'Agents filled gaps silently, so nobody knew what was made up.',
    reason: 'Reviewers need to see every invented piece before a prototype is shared.',
    proposal: 'Agents log every invented component, borrowed token and duplicate in review/findings.',
    tokens: 'n/a',
    approvals: [eng('approved', 'Agreed.', '9 Dec'), pm('approved', 'Agreed.', '9 Dec'), lead('approved', 'Yes.', '9 Dec')],
  },
  {
    id: 'tabs-modes',
    title: 'Tabs modes are styles',
    type: 'Rule',
    by: 'Eli Novak',
    byInitials: 'EN',
    surface: 'All surfaces',
    submitted: '8 Dec',
    submittedLong: '8 Dec 2026',
    age: '5 days ago',
    status: 'system',
    unread: false,
    source: 'Token audit',
    foundBy: 'Designer request',
    whatAgentDid: 'Tabs colour modes were named like themes, which confused people.',
    reason: 'Bold, Neutral and Subtle are styles, not themes.',
    proposal: 'Rename Tabs modes to Bold, Neutral and Subtle.',
    tokens: 'tabs/*',
    approvals: [eng('approved', '', '8 Dec'), pm('approved', '', '8 Dec'), lead('approved', '', '8 Dec')],
  },
  {
    id: 'tag-contrast',
    title: 'Tag contrast in dark mode',
    type: 'Token change',
    by: 'Faye Lin',
    byInitials: 'FL',
    surface: 'Mobile app',
    submitted: '6 Dec',
    submittedLong: '6 Dec 2026',
    age: '7 days ago',
    status: 'declined',
    unread: false,
    source: 'Accessibility audit',
    foundBy: 'Designer request',
    whatAgentDid: 'Proposed new dark-mode tag colours.',
    reason: 'Some tags looked low contrast in dark mode.',
    proposal: 'Swap the dark-mode tag container tokens.',
    tokens: 'status/*-container',
    approvals: [eng('declined', 'Current tokens already pass 4.5:1.', '7 Dec'), pm('pending', '', ''), lead('declined', 'Checked: they pass. Closing.', '7 Dec')],
  },
];

// Team progress: % of each quarterly goal, weekly, Oct 1 – Dec 13.
export const WEEKS = ['Oct 1', '', 'Oct 15', '', 'Nov 1', '', 'Nov 15', '', 'Dec 1', '', 'Dec 13'];

export const SERIES = [
  { id: 'adoption', label: 'Adoption', values: [62, 64, 66, 70, 71, 74, 78, 80, 83, 86, 90] },
  { id: 'speed', label: 'Speed', values: [48, 50, 55, 53, 58, 62, 60, 66, 70, 74, 77] },
  { id: 'quality', label: 'Quality', values: [40, 46, 44, 50, 55, 52, 58, 63, 61, 67, 71] },
];

// Per-designer progress for the Team progress filter. Sample data, like the rest of the lead view.
export const DESIGNERS = ['Ana Ruiz', 'Chloe Park', 'Dev Patel', 'Marcus Webb'];

export const DESIGNER_SERIES = {
  'Ana Ruiz': [
    { id: 'adoption', label: 'Adoption', values: [70, 72, 75, 78, 80, 82, 85, 88, 90, 93, 95] },
    { id: 'speed', label: 'Speed', values: [55, 58, 60, 62, 64, 68, 70, 72, 75, 78, 82] },
    { id: 'quality', label: 'Quality', values: [50, 52, 55, 58, 60, 62, 66, 68, 70, 72, 76] },
  ],
  'Chloe Park': [
    { id: 'adoption', label: 'Adoption', values: [58, 60, 61, 65, 66, 70, 73, 75, 79, 82, 86] },
    { id: 'speed', label: 'Speed', values: [44, 45, 50, 48, 54, 57, 55, 61, 66, 70, 73] },
    { id: 'quality', label: 'Quality', values: [36, 42, 40, 47, 51, 49, 55, 60, 58, 64, 68] },
  ],
  'Dev Patel': [
    { id: 'adoption', label: 'Adoption', values: [55, 57, 60, 63, 64, 66, 70, 72, 76, 79, 84] },
    { id: 'speed', label: 'Speed', values: [52, 54, 58, 57, 62, 66, 64, 70, 73, 77, 80] },
    { id: 'quality', label: 'Quality', values: [42, 48, 45, 52, 57, 55, 60, 64, 63, 69, 73] },
  ],
  'Marcus Webb': [
    { id: 'adoption', label: 'Adoption', values: [48, 50, 52, 55, 57, 58, 62, 64, 66, 69, 72] },
    { id: 'speed', label: 'Speed', values: [40, 42, 46, 45, 49, 52, 51, 56, 60, 63, 66] },
    { id: 'quality', label: 'Quality', values: [34, 38, 37, 42, 46, 44, 49, 54, 52, 57, 61] },
  ],
};

export const KPIS = [
  { id: 'adoption', label: 'Adoption', value: '72%', note: 'of new screens built from system components', delta: '▲ 8 pts vs last quarter', since: '▲ 8 pts since Oct 1', short: 'of new screens from system components' },
  { id: 'speed', label: 'Speed', value: '6.5 days', note: 'median time from design to shipped', delta: '▼ 2.1 days vs last quarter', since: '▼ 2.1 days since Oct 1', short: 'median design to shipped' },
  { id: 'quality', label: 'Quality', value: '14', note: 'UI bugs reported this quarter', delta: '▼ 30% vs last quarter', since: '▼ 30% since Oct 1', short: 'UI bugs reported this quarter' },
];

export const STATS = [
  { label: 'Open UI bugs', value: '9', delta: '▼ 3', variant: 'positive', note: 'tagged design-system' },
  { label: 'Open issues', value: '23', delta: '▲ 4', variant: 'warning', note: 'components, tokens, docs' },
  { label: 'Design–eng rework', value: '1.4', delta: '▼ 0.6', variant: 'positive', note: 'handoff loops per feature' },
  { label: 'Waiting for review', value: '7', delta: '3 new', variant: 'informative', note: 'proposals in the queue' },
  { label: 'Time to decision', value: '2.3 days', delta: '▼ 1.5 days', variant: 'positive', note: 'median lead approval' },
];
