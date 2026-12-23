import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, FileText, Repeat, Search, Settings } from 'lucide-react';
import { Avatar, IconButton, Tabs, Tag, tabId } from '../../components';
import { useReview } from '../../review/ReviewContext.jsx';
import { LEAD, PROPOSALS } from './data.js';
import Overview from './Overview.jsx';
import ReviewQueue from './ReviewQueue.jsx';
import ProposalDetail from './ProposalDetail.jsx';
import './lead.css';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'queue', label: 'Review queue' },
  { id: 'components', label: 'Components' },
  { id: 'rules', label: 'Rules & tokens' },
];

function AvatarMenu({ onClose }) {
  const { setPersona, openPanel, openReports } = useReview();
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector('button')?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    const onClick = (e) => !ref.current?.parentElement.contains(e.target) && onClose();
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [onClose]);
  const items = [
    { icon: Repeat, title: 'Switch to designer view', note: 'Back to the Offers prototype', run: () => setPersona('designer') },
    { icon: Settings, title: 'Settings', note: 'Dark mode', run: () => openPanel('settings') },
    { icon: FileText, title: 'Past reports', note: 'Review reports from designers', run: () => openReports() },
  ];
  return (
    <div className="lead-menu" ref={ref} role="menu" aria-label="Account">
      <div className="lead-menu__who">
        <Avatar size="lg" initials={LEAD.initials} alt={LEAD.name} />
        <div>
          <p className="type-body-md-bold">{LEAD.name}</p>
          <p className="type-body-sm lead-muted">{LEAD.role} · Lead view</p>
        </div>
      </div>
      {items.map(({ icon: Icon, title, note, run }) => (
        <button key={title} type="button" role="menuitem" className="lead-menu__item" onClick={() => { onClose(); run(); }}>
          <Icon aria-hidden="true" />
          <span>
            <span className="type-body-md">{title}</span>
            <span className="type-body-sm lead-muted">{note}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function Header({ section, onSection }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = useCallback(() => setMenuOpen(false), []);
  return (
    <header className="lead-header">
      <div className="lead-header__bar">
        <div className="lead-header__brand">
          <span className="type-body-lg-bold">Spatial Studio</span>
          <Tag variant="accent">Lead view</Tag>
        </div>
        <div className="lead-header__tools">
          <label className="lead-search">
            <Search aria-hidden="true" />
            <input type="search" placeholder="Search proposals, components, rules" aria-label="Search proposals, components, rules" />
          </label>
          <IconButton icon={<Bell />} label="Notifications" />
          <div className="lead-header__account">
            <button type="button" className="lead-header__me" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
              <Avatar size="md" initials={LEAD.initials} aria-hidden="true" />
              <span className="lead-header__name">
                <span className="type-body-md-bold">{LEAD.name}</span>
                <span className="type-body-sm lead-muted">{LEAD.role}</span>
              </span>
              <ChevronDown aria-hidden="true" />
            </button>
            {menuOpen && <AvatarMenu onClose={close} />}
          </div>
        </div>
      </div>
      <Tabs id="lead-nav" label="Lead view sections" variant="bold" tabs={SECTIONS} value={section} onChange={onSection} className="lead-nav" panelId="lead-main" />
    </header>
  );
}

/** Lead persona: overview dashboard, review queue and proposal detail. Desktop only. */
export default function LeadApp() {
  const { showToast } = useReview();
  const [route, setRoute] = useState({ page: 'overview' });
  const [queueView, setQueueView] = useState('table');
  const [proposals, setProposals] = useState(PROPOSALS);
  const mainRef = useRef(null);

  const go = (next) => {
    setRoute(next);
    mainRef.current?.closest('.proto-screen')?.scrollTo({ top: 0 });
  };

  const openProposal = (id) => {
    setProposals((all) => all.map((p) => (p.id === id ? { ...p, unread: false } : p)));
    go({ page: 'detail', id });
  };

  const decide = (id, decision, comment) => {
    const p = proposals.find((x) => x.id === id);
    setProposals((all) => all.map((x) => {
      if (x.id !== id) return x;
      const approvals = x.approvals.map((a) => (a.you ? { ...a, decision, comment, at: 'Just now' } : a));
      const allApproved = approvals.every((a) => a.decision === 'approved');
      const status = decision === 'approved' ? (allApproved ? 'approved' : 'review') : decision === 'meeting' ? 'meeting' : 'changes';
      return { ...x, approvals, status, unread: false, decidedAt: Date.now() };
    }));
    const first = p.by.split(' ')[0];
    const last = p.approvals.every((a) => a.you || a.decision === 'approved');
    // The last approval plays an overlay instead of a toast, see ApprovalMoment.jsx.
    if (decision === 'approved' && last) return;
    showToast({
      approved: `Approved. ${first} is notified. It still needs the other leads.`,
      meeting: `Added to the next design review agenda. ${first} is notified.`,
      changes: `Changes requested. ${first} gets your comment.`,
    }[decision]);
  };

  const section = route.page === 'detail' ? 'queue' : route.page;
  const props = { proposals, openProposal, decide, go };

  return (
    <div className="lead">
      <Header section={section} onSection={(id) => go({ page: id })} />
      <main id="lead-main" role="tabpanel" aria-labelledby={tabId('lead-nav', section)} className="lead-main" ref={mainRef}>
        {route.page === 'overview' && <Overview {...props} />}
        {route.page === 'queue' && <ReviewQueue {...props} view={queueView} onView={setQueueView} />}
        {route.page === 'detail' && <ProposalDetail {...props} proposal={proposals.find((p) => p.id === route.id)} />}
        {(route.page === 'components' || route.page === 'rules') && (
          <div className="lead-page">
            <h1 className="lead-title">{SECTIONS.find((s) => s.id === route.page).label}</h1>
            <p className="lead-muted">Not part of this prototype.</p>
          </div>
        )}
      </main>
    </div>
  );
}
