import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { Button, IconButton, TextField } from '../components';
import { useReview } from './ReviewContext.jsx';
import { FINDINGS, KINDS } from './content.js';

const SUGGESTIONS = ['Review prototype', 'Lead view', 'Dark mode', 'Desktop view', 'Past reports'];

const GREETING = {
  from: 'assistant',
  text: 'Hi Mike. I can review this prototype, open the lead view, switch the theme or screen size, or open past reports.',
};

function summary() {
  const counts = {};
  FINDINGS.findings.forEach((f) => { counts[f.kind] = (counts[f.kind] || 0) + 1; });
  const parts = Object.entries(counts).map(([k, n]) => `${n} ${KINDS[k].label.toLowerCase()}`);
  return `The check found ${FINDINGS.findings.length} items on ${FINDINGS.screenTitle}: ${parts.join(', ')}. Want to walk through them?`;
}

/**
 * A deliberately simple assistant: it matches a few commands.
 * "Review prototype" starts the same walkthrough as the avatar menu.
 */
export default function Assistant() {
  const review = useReview();
  const { chatOpen, setChatOpen, device } = review;
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    if (chatOpen) document.getElementById('rv-chat-input')?.focus();
  }, [chatOpen]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  const reply = (text) => {
    const t = text.toLowerCase();
    if (/\blead\b|manager/.test(t)) return { text: 'Opening the lead view on desktop.', run: () => review.setPersona('lead') };
    if (/review|check|walk/.test(t)) return { text: summary(), action: 'review' };
    if (/past|report|history/.test(t)) return { text: 'Opening past reports.', run: review.openReports };
    if (/dark/.test(t)) return { text: 'Switched to dark mode.', run: () => review.setTheme('dark') };
    if (/light/.test(t)) return { text: 'Switched to light mode.', run: () => review.setTheme('light') };
    if (/desktop|wide/.test(t)) return { text: 'Showing the desktop layout.', run: () => review.setDevice('desktop') };
    if (/mobile|phone/.test(t)) return { text: 'Showing the mobile layout.', run: () => review.setDevice('mobile') };
    if (/setting|token/.test(t)) return { text: 'Opening settings.', run: () => review.openPanel('settings') };
    return { text: 'I can only do a few things in this prototype: review it, switch theme or screen size, or open past reports.' };
  };

  const send = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const answer = reply(clean);
    setMessages((m) => [...m, { from: 'user', text: clean }, { from: 'assistant', text: answer.text, action: answer.action }]);
    setInput('');
    answer.run?.();
  };

  return (
    <>
      {chatOpen && (
        <section className={`rv-chat rv-chat--${device}`} role="dialog" aria-labelledby="rv-chat-title">
          <header className="rv-chat__header">
            <Sparkles aria-hidden="true" className="rv-chat__spark" />
            <h2 id="rv-chat-title" className="type-body-md-bold">Prototype assistant</h2>
            <IconButton shape="round" label="Close assistant" icon={<X />} onClick={() => setChatOpen(false)} />
          </header>

          <ol className="rv-chat__messages" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <li key={i} className={`rv-bubble rv-bubble--${m.from}`}>
                <p className="type-body-sm">{m.text}</p>
                {m.action === 'review' && (
                  <Button variant="solid" onClick={review.startReview}>Start review</Button>
                )}
              </li>
            ))}
          </ol>

          {messages.length === 1 && (
            <div className="rv-chips" aria-label="Suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="rv-chip type-body-sm" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          )}

          <form className="rv-chat__input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <TextField
              label="Message"
              placeholder="Ask or type a command"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="rv-field rv-chat__field"
              autoComplete="off"
              id="rv-chat-input"
            />
            <IconButton type="submit" shape="round" label="Send" icon={<Send />} />
          </form>
        </section>
      )}

      <button
        type="button"
        className="rv-fab"
        aria-label={chatOpen ? 'Close prototype assistant' : 'Open prototype assistant'}
        aria-expanded={chatOpen}
        onClick={() => setChatOpen(!chatOpen)}
      >
        <Sparkles aria-hidden="true" />
      </button>
    </>
  );
}
