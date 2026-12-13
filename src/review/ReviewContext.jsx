import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { reportLink } from './store.js';

const ReviewContext = createContext(null);
export const useReview = () => useContext(ReviewContext);

const PREFS_KEY = 'pds-prototype-prefs';
const readPrefs = () => {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); } catch { return {}; }
};

/** Turns "role/primary" or "--pds-role-primary" into the CSS custom property name. */
export const tokenToVar = (name) =>
  name.startsWith('--') ? name : `--pds-${name.trim().replace(/[/.\s]+/g, '-').toLowerCase()}`;

/**
 * Prototype state shared by the shell, the avatar sheet, the assistant and the review flow.
 * `view` is a full-screen layer: walkthrough, report or past reports.
 */
export function ReviewProvider({ children }) {
  const prefs = readPrefs();
  const [theme, setTheme] = useState(prefs.theme || 'light');
  const [device, setDevice] = useState(prefs.device || (window.innerWidth >= 900 ? 'desktop' : 'mobile'));
  const [tokenOverride, setTokenOverride] = useState(null); // { name, cssVar, value }
  const [panel, setPanel] = useState(null); // null | 'review' | 'settings'
  const [chatOpen, setChatOpen] = useState(false);
  const [view, setView] = useState(() => {
    const id = new URLSearchParams(window.location.search).get('report');
    return id ? { type: 'report', id } : null;
  });
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  useEffect(() => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme, device }));
  }, [theme, device]);

  // Keep the address bar in step with an open report, so it can be shared as is.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (view?.type === 'report' && view.id && !view.draft) url.searchParams.set('report', view.id);
    else url.searchParams.delete('report');
    window.history.replaceState(null, '', url);
  }, [view]);

  // The token preview is set on <html> too, so tokens that alias it there pick it up.
  useEffect(() => {
    if (!tokenOverride) return undefined;
    const root = document.documentElement;
    root.style.setProperty(tokenOverride.cssVar, tokenOverride.value);
    return () => root.style.removeProperty(tokenOverride.cssVar);
  }, [tokenOverride]);

  const showToast = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const copyLink = useCallback(async (id) => {
    const link = reportLink(id);
    const fallback = () => {
      const area = document.createElement('textarea');
      area.value = link;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    };
    let copied = false;
    try { await navigator.clipboard.writeText(link); copied = true; } catch { copied = fallback(); }
    showToast(copied ? 'Link copied. Paste it in Slack or the review doc.' : `Copy this link: ${link}`);
  }, [showToast]);

  const value = useMemo(() => ({
    theme, setTheme, device, setDevice, tokenOverride, setTokenOverride,
    panel, openPanel: (tab = 'review') => { setChatOpen(false); setPanel(tab); }, closePanel: () => setPanel(null),
    chatOpen, setChatOpen,
    view,
    startReview: () => { setPanel(null); setChatOpen(false); setView({ type: 'walkthrough' }); },
    openReports: () => { setPanel(null); setChatOpen(false); setView({ type: 'reports' }); },
    openReport: (id, extra = {}) => { setPanel(null); setChatOpen(false); setView({ type: 'report', id, ...extra }); },
    closeView: () => setView(null),
    toast, showToast, copyLink,
  }), [theme, device, tokenOverride, panel, chatOpen, view, toast, showToast, copyLink]);

  return <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>;
}
