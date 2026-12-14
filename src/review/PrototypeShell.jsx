import React from 'react';
import { ReviewProvider, useReview, overrideVars } from './ReviewContext.jsx';
import PrototypePanel from './PrototypePanel.jsx';
import Assistant from './Assistant.jsx';
import Walkthrough from './Walkthrough.jsx';
import { PastReports, ReportView } from './Reports.jsx';
import { Toast } from './ui.jsx';
import './review.css';

function Frame({ children }) {
  const { theme, device, tokenOverride, view, toast, persona } = useReview();
  const style = tokenOverride ? overrideVars(tokenOverride, theme) : undefined;
  return (
    <div className={`proto-stage proto-stage--${device}`} data-theme={theme} style={style}>
      <div className="proto-frame" data-device={device}>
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
