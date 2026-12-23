import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { reportLink } from './store.js';

const ReviewContext = createContext(null);
/**
 * CSS variables a token preview sets. Changing role/primary also re-derives the
 * states built from it (hover, pressed, container), the way a real token change
 * would cascade through the tiers.
 */
export function overrideVars(override, theme = 'light') {
  if (!override) return {};
  const vars = { [override.cssVar]: override.value };
  if (override.cssVar === '--pds-role-primary') {
    const v = override.value;
    const toward = theme === 'dark' ? 'white' : 'black';
    const away = theme === 'dark' ? 'black' : 'white';
    Object.assign(vars, {
      '--pds-state-primary-hover': `color-mix(in srgb, ${v} 22%, transparent)`,
      '--pds-state-primary-pressed': `color-mix(in srgb, ${v} 36%, transparent)`,
      '--pds-state-primary-solid-hover': `color-mix(in srgb, ${v} 82%, ${toward})`,
      '--pds-state-primary-solid-pressed': `color-mix(in srgb, ${v} 68%, ${toward})`,
      '--pds-role-primary-container': `color-mix(in srgb, ${v} 16%, ${away})`,
      '--pds-role-on-primary-container': `color-mix(in srgb, ${v} 45%, ${toward})`,
    });
  }
  return vars;
}

export const useReview = () => useContext(ReviewContext);

/**
 * The review tool keeps its own theme, separate from the prototype under review, so the
 * two never read as one product. The lead view's Settings switch changes it, and it is
 * remembered. ?tool=light or ?tool=dark in the address wins on load.
 */
const TOOL_THEMES = ['light', 'dark'];
const DEFAULT_TOOL_THEME = 'dark';
const readToolTheme = (saved) => {
  const asked = new URLSearchParams(window.location.search).get('tool');
  return [asked, saved].find((t) => TOOL_THEMES.includes(t)) || DEFAULT_TOOL_THEME;
};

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
  const [toolTheme, setToolThemeState] = useState(() => readToolTheme(prefs.toolTheme));
  const [device, setDevice] = useState(prefs.device || (window.innerWidth >= 900 ? 'desktop' : 'mobile'));
  const [tokenOverride, setTokenOverride] = useState(null); // { name, cssVar, value }
  // Who is viewing: the designer (Offers prototype) or the design lead (lead view, desktop only).
  const [persona, setPersonaState] = useState(prefs.persona === 'lead' ? 'lead' : 'designer');
  // The demo always opens on the offers feed, even from an old ?screen=activated link
  // (slide 21). Activate on the Kroger offer moves to Offer activated in-app.
  const [screen, setScreen] = useState('feed');
  // Offer state lives here so it survives moving between the feed and Offer activated,
  // and switching between mobile and desktop. A reload resets it.
  const [savedOffers, setSavedOffers] = useState(() => new Set());
  const [activatedOffers, setActivatedOffers] = useState(() => new Set());
  const [panel, setPanel] = useState(null); // null | 'review' | 'settings'
  const [chatOpen, setChatOpen] = useState(false);
  const [view, setView] = useState(() => {
    const id = new URLSearchParams(window.location.search).get('report');
    return id ? { type: 'report', id } : null;
  });
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  useEffect(() => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme, toolTheme, device, persona }));
  }, [theme, toolTheme, device, persona]);

  const setToolTheme = useCallback((next) => {
    setToolThemeState(next);
    // Drop the address override, or a reload would undo the switch.
    const url = new URL(window.location.href);
    url.searchParams.delete('tool');
    window.history.replaceState(null, '', url);
  }, []);

  // In-app navigation between the designer screens, without reloading the page.
  const goTo = useCallback((nextScreen) => {
    setScreen(nextScreen);
    const url = new URL(window.location.href);
    if (nextScreen === 'feed') url.searchParams.delete('screen');
    else url.searchParams.set('screen', nextScreen);
    window.history.replaceState(null, '', url);
    window.scrollTo(0, 0);
    document.querySelector('.proto-screen')?.scrollTo({ top: 0 });
  }, []);

  const toggleSaved = useCallback((id) => setSavedOffers((prev) => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  }), []);
  const activateOffer = useCallback((id) => setActivatedOffers((prev) => new Set(prev).add(id)), []);

  const setPersona = useCallback((next, nextScreen) => {
    setPersonaState(next);
    setDevice(next === 'lead' ? 'desktop' : 'mobile');
    if (nextScreen) {
      setScreen(nextScreen);
      const url = new URL(window.location.href);
      url.searchParams.set('screen', nextScreen);
      window.history.replaceState(null, '', url);
    }
    setPanel(null);
    setChatOpen(false);
    window.scrollTo(0, 0);
  }, []);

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
    const vars = overrideVars(tokenOverride, theme);
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    return () => Object.keys(vars).forEach((k) => root.style.removeProperty(k));
  }, [tokenOverride, theme]);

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
    theme, setTheme, toolTheme, setToolTheme, device, setDevice, tokenOverride, setTokenOverride,
    persona, setPersona, screen, goTo,
    savedOffers, toggleSaved, activatedOffers, activateOffer,
    panel, openPanel: (tab = 'review') => { setChatOpen(false); setPanel(tab); }, closePanel: () => setPanel(null),
    chatOpen, setChatOpen,
    view,
    startReview: () => { setPanel(null); setChatOpen(false); setView({ type: 'walkthrough' }); },
    openReports: () => { setPanel(null); setChatOpen(false); setView({ type: 'reports' }); },
    openReport: (id, extra = {}) => { setPanel(null); setChatOpen(false); setView({ type: 'report', id, ...extra }); },
    closeView: () => setView(null),
    toast, showToast, copyLink,
  }), [theme, toolTheme, setToolTheme, device, tokenOverride, persona, setPersona, screen, goTo, savedOffers, toggleSaved, activatedOffers, activateOffer, panel, chatOpen, view, toast, showToast, copyLink]);

  return <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>;
}
