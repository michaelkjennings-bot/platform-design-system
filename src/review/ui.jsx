import React, { useEffect, useId, useRef } from 'react';
import { Info, X } from 'lucide-react';
import { IconButton, Tag } from '../components';
import { useReview } from './ReviewContext.jsx';

/*
 * Review-mode building blocks. PDS doesn't have these in code yet
 * (Sheet/Drawer, Switch, Inline Alert, Toast, Radio Card), so they live here
 * as prototype tooling, built from PDS tokens. Each is a candidate for the system.
 */

/**
 * A layer inside the prototype frame. kind: 'sheet' | 'drawer' | 'dock' | 'page'.
 * 'dock' sits beside the prototype and leaves it usable; the others are modal.
 */
export function Overlay({ kind = 'sheet', label, labelledBy, onClose, className = '', children }) {
  const panelRef = useRef(null);
  const { toolTheme } = useReview();
  const docked = kind === 'dock';

  useEffect(() => {
    const previous = document.activeElement;
    panelRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previous && document.contains(previous)) previous.focus();
    };
  }, [onClose]);

  return (
    <div className={`rv-overlay rv-overlay--${kind}`} data-studio="" data-theme={toolTheme}>
      {kind !== 'page' && !docked && <div className="rv-scrim" onClick={onClose} aria-hidden="true" />}
      <div
        ref={panelRef}
        className={`rv-panel rv-panel--${kind} ${className}`.trim()}
        role="dialog"
        aria-modal={docked ? undefined : 'true'}
        aria-label={label}
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        {kind === 'sheet' && <div className="rv-handle" aria-hidden="true" />}
        {children}
      </div>
    </div>
  );
}

/** Title row with a close button, used at the top of every layer. */
export function LayerHeader({ id, title, subtitle, onClose, closeLabel = 'Close', before, after }) {
  return (
    <header className="rv-layer-header">
      {before}
      <div className="rv-layer-header__text">
        <h2 id={id} className="type-body-lg-bold">{title}</h2>
        {subtitle && <p className="type-body-sm rv-muted">{subtitle}</p>}
      </div>
      {after}
      {onClose && <IconButton shape="round" label={closeLabel} icon={<X />} onClick={onClose} />}
    </header>
  );
}

export function Switch({ label, checked, onChange }) {
  const id = useId();
  return (
    <div className="rv-switch">
      <label htmlFor={id} className="type-body-md">{label}</label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className="rv-switch__track"
        onClick={() => onChange(!checked)}
      >
        <span className="rv-switch__thumb" />
      </button>
    </div>
  );
}

export function InlineAlert({ children }) {
  return (
    <div className="rv-alert" role="status">
      <Info aria-hidden="true" />
      <p className="type-body-sm">{children}</p>
    </div>
  );
}

export function Toast({ message }) {
  return (
    <div className="rv-toast-region" aria-live="polite">
      {message && <p className="rv-toast type-body-sm">{message}</p>}
    </div>
  );
}

/** One flagged item or decision: tag, title, one line of detail. */
export function FindingRow({ tag, title, detail, children }) {
  return (
    <li className="rv-finding-row">
      <Tag variant={tag.variant}>{tag.label}</Tag>
      <p className="type-body-md-bold">{title}</p>
      {detail && <p className="type-body-sm rv-muted">{detail}</p>}
      {children}
    </li>
  );
}
