import React from 'react';
import { ReviewProvider, useReview, overrideVars } from './ReviewContext.jsx';
import PrototypePanel from './PrototypePanel.jsx';
import Assistant from './Assistant.jsx';
import Walkthrough from './Walkthrough.jsx';
import { PastReports, ReportView } from './Reports.jsx';
import { Toast } from './ui.jsx';
import './review.css';

function Frame({ children }) {
  const { theme, toolTheme, device, tokenOverride, view, toast, persona, panel } = useReview();
  // The lead view is part of the review tool, so it follows the tool's theme.
  const isLead = persona === 'lead';
  const style = tokenOverride && !isLead ? overrideVars(tokenOverride, theme) : undefined;
  const docked = panel && device === 'desktop' && persona !== 'lead';
  return (
    <div className={`proto-stage proto-stage--${device}`} data-studio={isLead ? '' : undefined} data-theme={isLead ? toolTheme : theme} style={style}>
      <div className={`proto-frame${docked ? ' proto-frame--docked' : ''}`} data-device={device}>
        <div className="proto-screen">{children}</div>
        {view?.type === 'walkthrough' && <Walkthrough />}
        {view?.type === 'report' && <ReportView key={view.id} />}
        {view?.type === 'reports' && <PastReports />}
        <PrototypePanel />
        {!view && persona !== 'lead' && <Assistant />}
        <Toast message={toast} />
      </div>
    </div>
  );
}

/** Wraps any screen with Review mode: avatar panel, assistant, walkthrough and reports. */
export default function PrototypeShell({ children }) {
  return (
    <ReviewProvider>
      <Frame>{children}</Frame>
    </ReviewProvider>
  );
}
