import React, { useMemo, useState } from 'react';
import { Inbox, Search, Table2 } from 'lucide-react';
import { Avatar, Container, Tabs, Tag, tabId } from '../../components';
import { OPEN_STATUSES, STATUS, STATUS_FLOW, TYPE_GROUP } from './data.js';
import {
  ApprovalsHead, ApprovalRows, DecisionForm, NextUp, ProposalVisual, Segmented, SelectField, StatusTag, approvedCount, yourApproval,
} from './shared.jsx';

const VIEWS = [
  { id: 'table', label: 'Table', icon: Table2 },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
];

const ProposalLink = ({ p, openProposal }) => (
  <button type="button" className="lead-link lead-link--button" onClick={() => openProposal(p.id)}>{p.title}</button>
);

function TableView({ proposals, openProposal }) {
  const [group, setGroup] = useState('all');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [surface, setSurface] = useState('Any surface');
  const [by, setBy] = useState('Anyone');

  const count = (g) => proposals.filter((p) => g === 'all' || TYPE_GROUP[p.type] === g).length;
  const groups = [
    { id: 'all', label: `All  ${count('all')}` },
    { id: 'components', label: `Components  ${count('components')}` },
    { id: 'rules', label: `Rules  ${count('rules')}` },
    { id: 'tokens', label: `Tokens  ${count('tokens')}` },
  ];
  const surfaces = ['Any surface', ...new Set(proposals.map((p) => p.surface))];
  const people = ['Anyone', ...new Set(proposals.map((p) => p.by))];

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return proposals.filter((p) => (group === 'all' || TYPE_GROUP[p.type] === group)
      && (status === 'all' || (status === 'open' ? OPEN_STATUSES.includes(p.status) : p.status === status))
      && (surface === 'Any surface' || p.surface === surface)
      && (by === 'Anyone' || p.by === by)
      && (!q || `${p.title} ${p.type} ${p.by}`.toLowerCase().includes(q)));
  }, [proposals, group, query, status, surface, by]);

  return (
    <Container padding="none" className="lead-card lead-table-card">
      <Tabs id="queue-type" panelId="queue-table" label="Proposal type" variant="subtle" tabs={groups} value={group} onChange={setGroup} className="lead-tabs lead-tabs--inset" />
      <div className="lead-table__filters">
        <label className="lead-search lead-search--field">
          <Search aria-hidden="true" />
          <input type="search" placeholder="Search proposals" aria-label="Search proposals" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <SelectField label="Status" value={status} onChange={setStatus}
          options={[{ value: 'all', label: 'Any status' }, { value: 'open', label: 'Open' }, ...STATUS_FLOW.map((s) => ({ value: s, label: STATUS[s].label }))]} />
        <SelectField label="Surface" value={surface} onChange={setSurface} options={surfaces} />
        <SelectField label="Submitted by" value={by} onChange={setBy} options={people} />
        <p className="type-body-sm lead-muted lead-table__count" role="status">Showing {rows.length} of {proposals.length}</p>
      </div>
      <div id="queue-table" role="tabpanel" aria-labelledby={tabId('queue-type', group)} className="lead-table__scroll">
        <table className="lead-table">
          <thead>
            <tr>
              <th scope="col"><span className="visually-hidden">Unread</span></th>
              <th scope="col">Proposal</th>
              <th scope="col">Type</th>
              <th scope="col">Submitted by</th>
              <th scope="col">Surface</th>
              <th scope="col" aria-sort="descending">Submitted</th>
              <th scope="col">Approvals</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className={p.unread ? 'lead-table__row--unread' : undefined}>
                <td>{p.unread && <span className="lead-dot" aria-label="Unread" />}</td>
                <td><ProposalLink p={p} openProposal={openProposal} /></td>
                <td>{p.type}</td>
                <td className={p.unread ? 'lead-strong' : undefined}>{p.by}</td>
                <td>{p.surface}</td>
                <td>{p.submitted}</td>
                <td>{approvedCount(p)} of {p.approvals.length} approved</td>
                <td><StatusTag status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="lead-table__empty lead-muted" role="status">No proposals match these filters.</p>}
      </div>
    </Container>
  );
}

function InboxView({ proposals, openProposal, decide }) {
  const bucket = (p) => {
    const mine = yourApproval(p);
    if (!OPEN_STATUSES.includes(p.status) && p.status !== 'changes') return 'decided';
    return mine?.decision === 'pending' || mine?.decision === 'meeting' ? 'me' : 'others';
  };
  const [tab, setTab] = useState('me');
  const lists = { me: [], others: [], decided: [] };
  proposals.forEach((p) => lists[bucket(p)].push(p));
  const tabs = [
    { id: 'me', label: `Needs me  ${lists.me.length}` },
    { id: 'others', label: `Waiting on others  ${lists.others.length}` },
    { id: 'decided', label: `Decided  ${lists.decided.length}` },
  ];
  const items = lists[tab];
  const [selectedId, setSelectedId] = useState(items[0]?.id);
  const selected = proposals.find((p) => p.id === selectedId) || items[0];

  return (
    <div className="lead-inbox">
      <Container padding="none" className="lead-card lead-inbox__list">
        <Tabs id="inbox-tabs" panelId="inbox-list" label="Inbox" variant="subtle" fill tabs={tabs} value={tab} onChange={(t) => { setTab(t); setSelectedId(lists[t][0]?.id); }} className="lead-tabs" />
        <ul id="inbox-list" role="tabpanel" aria-labelledby={tabId('inbox-tabs', tab)}>
          {items.map((p) => (
            <li key={p.id}>
              <button type="button" className="lead-inbox__item" aria-current={selected?.id === p.id || undefined} onClick={() => setSelectedId(p.id)}>
                <span className={`lead-dot${p.unread ? '' : ' lead-dot--read'}`} aria-label={p.unread ? 'Unread' : undefined} />
                <span className="lead-inbox__text">
                  <span className="lead-inbox__top"><span className="type-body-md-bold">{p.title}</span><span className="type-body-sm lead-muted">{p.age}</span></span>
                  <span className="lead-inbox__by"><Avatar size="sm" initials={p.byInitials} alt="" /><span className="type-body-sm lead-muted">{p.by} · {p.type}</span></span>
                  <span className="lead-inbox__status"><StatusTag status={p.status} /><span className="type-body-sm lead-muted">{approvedCount(p)} of {p.approvals.length} approved</span></span>
                </span>
              </button>
            </li>
          ))}
          {items.length === 0 && <li className="lead-muted lead-inbox__empty">Nothing here.</li>}
        </ul>
      </Container>

      {selected && (
        <Container className="lead-card lead-inbox__preview" aria-label={`${selected.title} preview`}>
          <div className="lead-card__head">
            <span className="lead-tags"><Tag variant="neutral">{selected.type}</Tag><StatusTag status={selected.status} /></span>
            <button type="button" className="lead-link lead-link--button" onClick={() => openProposal(selected.id)}>Open full details</button>
          </div>
          <div>
            <h2 className="lead-title lead-title--md">{selected.title}</h2>
            <p className="type-body-sm lead-muted">{selected.by} · from the {selected.source} · {selected.submitted}</p>
          </div>
          <div className="lead-inbox__what">
            <ProposalVisual proposal={selected} />
            <div className="lead-stack-sm">
              <h3 className="type-body-md-bold">What the agent did</h3>
              <p className="type-body-sm">{selected.whatAgentDid}</p>
              <h3 className="type-body-md-bold">Proposal</h3>
              <p className="type-body-sm">{selected.proposal}</p>
            </div>
          </div>
          <ApprovalsHead proposal={selected} as="h3" />
          <ApprovalRows proposal={selected} compact />
          <div className="lead-decision-box">
            <h3 className="type-body-md-bold">Your decision</h3>
            <DecisionForm key={selected.id} proposal={selected} decide={decide} />
            <NextUp key={`next-${selected.id}`} proposal={selected} proposals={proposals} onNext={(id) => { setTab('me'); setSelectedId(id); }} />
          </div>
        </Container>
      )}
    </div>
  );
}

export default function ReviewQueue({ view, onView, ...props }) {
  const open = props.proposals.filter((p) => OPEN_STATUSES.includes(p.status)).length;
  return (
    <div className="lead-page">
      <div className="lead-page__head">
        <div>
          <h1 className="lead-title">Review queue <Tag variant="informative">{open} open</Tag></h1>
          <p className="lead-muted">
            {view === 'table'
              ? 'Proposals from designers and agent builds. Decide here, and meet only when it needs a conversation.'
              : 'Sorted by what needs you. Type, surface and designer are filters, not separate lists.'}
          </p>
        </div>
        <div className="lead-view-toggle">
          <span className="type-body-sm lead-muted" id="queue-view-label">View</span>
          <Segmented label="Queue view" options={VIEWS} value={view} onChange={onView} />
        </div>
      </div>
      {view === 'table' ? <TableView {...props} /> : <InboxView {...props} />}
      {view === 'table' && (
        <p className="lead-flow type-body-sm lead-muted">
          Status flow: {STATUS_FLOW.map((s) => <StatusTag key={s} status={s} />)}
        </p>
      )}
    </div>
  );
}
