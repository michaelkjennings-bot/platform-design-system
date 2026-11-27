// Placeholder: proves tokens load and the theme switch works.
// The PDS components and the offers-feed prototype get built here next.
import React, { useState } from 'react';

const swatches = ['role/primary', 'role/secondary', 'role/accent', 'status/error', 'status/warning', 'bg/inverse'];

export default function App() {
  const [dark, setDark] = useState(false);
  return (
    <main data-theme={dark ? 'dark' : 'light'} style={{ minHeight: '100vh', padding: 'var(--pds-space-lg)', background: 'var(--pds-bg-primary)', color: 'var(--pds-text-primary)' }}>
      <h1>Platform Design System</h1>
      <button onClick={() => setDark(!dark)}>Switch to {dark ? 'light' : 'dark'}</button>
      <div style={{ display: 'flex', gap: 'var(--pds-space-sm)', marginTop: 'var(--pds-space-lg)' }}>
        {swatches.map((s) => (
          <div key={s} title={s} style={{ width: 64, height: 64, borderRadius: 'var(--pds-radius-md)', background: `var(--pds-${s.replace(/\//g, '-')})` }} />
        ))}
      </div>
    </main>
  );
}
