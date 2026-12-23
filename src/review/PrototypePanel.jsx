import React, { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { Button, Tabs, TextField, tabId } from '../components';
import { useReview, tokenToVar } from './ReviewContext.jsx';
import { FINDINGS, KINDS } from './content.js';
import { FindingRow, LayerHeader, Overlay, Switch } from './ui.jsx';

const TABS = [
  { id: 'review', label: 'Review' },
  { id: 'settings', label: 'Settings' },
];

function ReviewTab() {
  const { startReview, openReports } = useReview();
  const count = FINDINGS.findings.length;
  return (
    <div className="rv-stack">
      <p className="type-body-sm">
        The automated check found {count} things the agent made up or borrowed. Review each one before
        you share this prototype.
      </p>
      <ul className="rv-list">
        {FINDINGS.findings.map((f) => (
          <FindingRow key={f.id} tag={KINDS[f.kind]} title={f.title} detail={f.what} />
        ))}
      </ul>
      <div className="rv-actions">
        <Button variant="solid" onClick={startReview}>Start review</Button>
        <Button variant="ghost" onClick={openReports}>View past reports</Button>
      </div>
    </div>
  );
}

function parseTokenChange(input) {
  const match = input.trim().match(/^([\w/.-]+)\s*(?:→|->|=|:|\s)\s*(.+)$/);
  if (!match) return { error: 'Use the form token → value, e.g. role/primary → #5274FF' };
  const [, name, value] = match;
  const cssVar = tokenToVar(name);
  const exists = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim() !== '';
  if (!exists) return { error: `There's no token called ${name}.` };
  return { name, cssVar, value: value.trim() };
}

export function SettingsForm() {
  const { theme, setTheme, toolTheme, setToolTheme, persona, device, setDevice, tokenOverride, setTokenOverride } = useReview();
  // The switch always changes the screen you're looking at.
  const isLead = persona === 'lead';
  const [draft, setDraft] = useState(tokenOverride ? `${tokenOverride.name} → ${tokenOverride.value}` : 'role/primary → #5274FF');
  const [error, setError] = useState('');

  const preview = (e) => {
    e.preventDefault();
    const result = parseTokenChange(draft);
    if (result.error) return setError(result.error);
    setError('');
    setTokenOverride(result);
  };

  return (
    <div className="rv-stack">
      <section className="rv-section" aria-labelledby="set-appearance">
        <h3 id="set-appearance" className="type-body-md-bold">Appearance</h3>
        {isLead
          ? <Switch label="Show Spatial Studio in dark mode" checked={toolTheme === 'dark'} onChange={(on) => setToolTheme(on ? 'dark' : 'light')} />
          : <Switch label="Show the prototype in dark mode" checked={theme === 'dark'} onChange={(on) => setTheme(on ? 'dark' : 'light')} />}
      </section>

      {/* The lead view is desktop only. */}
      {!isLead && <section className="rv-section" aria-labelledby="set-size">
        <h3 id="set-size" className="type-body-md-bold">Preview size</h3>
        <div className="rv-segmented" role="group" aria-labelledby="set-size">
          <Button variant={device === 'mobile' ? 'solid' : 'outline'} startIcon={<Smartphone />} aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}>
            Mobile
          </Button>
          <Button variant={device === 'desktop' ? 'solid' : 'outline'} startIcon={<Monitor />} aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>
            Desktop
          </Button>
        </div>
      </section>}

      {/* Token previews only affect the prototype, so the lead view doesn't offer them. */}
      {!isLead && <form className="rv-section" aria-labelledby="set-token" onSubmit={preview}>
        <h3 id="set-token" className="type-body-md-bold">Try a token change</h3>
        <TextField
          label="Token and new value"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          error={error || undefined}
          helper="Changes apply to this prototype only. To change the system, propose it from Review."
          className="rv-field"
          spellCheck={false}
          autoComplete="off"
        />
        <div className="rv-actions rv-actions--row">
          <Button type="submit" variant="outline">Preview change</Button>
          {tokenOverride && (
            <Button variant="ghost" onClick={() => setTokenOverride(null)}>Reset</Button>
          )}
        </div>
        {tokenOverride && (
          <p className="type-body-sm rv-muted" role="status">
            Previewing {tokenOverride.name} = {tokenOverride.value}
          </p>
        )}
      </form>}
    </div>
  );
}

/** Avatar → sheet (mobile) or drawer (desktop) with Review and Settings tabs. */
/** Designer / Lead switch at the top of the panel. Lead view is desktop only. */
function ViewingAs() {
  const { persona, setPersona } = useReview();
  return (
    <section className="rv-viewing-as" aria-labelledby="viewing-as-label">
      <p id="viewing-as-label" className="type-body-sm">Viewing as</p>
      <div className="rv-segmented" role="group" aria-labelledby="viewing-as-label">
        <Button variant={persona === 'designer' ? 'solid' : 'outline'} aria-pressed={persona === 'designer'} onClick={() => setPersona('designer')}>
          Designer
        </Button>
        <Button variant={persona === 'lead' ? 'solid' : 'outline'} aria-pressed={persona === 'lead'} onClick={() => setPersona('lead')}>
          Lead
        </Button>
      </div>
      <p className="type-body-sm rv-muted">Lead view opens the overview dashboard and review queue. Desktop only.</p>
    </section>
  );
}

export default function PrototypePanel() {
  const { panel, openPanel, closePanel, device, persona } = useReview();
  if (!panel) return null;
  const tabsId = 'proto-panel-tabs';
  const panelId = 'proto-panel-body';

  return (
    <Overlay kind={device !== 'desktop' ? 'sheet' : persona === 'lead' ? 'drawer' : 'dock'} labelledBy="proto-panel-title" onClose={closePanel}>
      <LayerHeader
        id="proto-panel-title"
        title="Prototype"
        subtitle={persona === 'lead' ? 'Lead view · sample data' : `${FINDINGS.screenTitle} · built by an agent from a brief`}
        onClose={closePanel}
      />
      <ViewingAs />
      <Tabs id={tabsId} panelId={panelId} label="Prototype tools" variant="neutral" fill tabs={TABS} value={panel} onChange={openPanel} />
      <div id={panelId} role="tabpanel" aria-labelledby={tabId(tabsId, panel)} className="rv-panel-body">
        {panel === 'review' ? <ReviewTab /> : <SettingsForm />}
      </div>
    </Overlay>
  );
}
