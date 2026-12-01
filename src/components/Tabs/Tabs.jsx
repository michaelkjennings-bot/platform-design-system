import React, { useId, useRef } from 'react';
import './Tabs.css';

/**
 * PDS Tab Group (with PDS Tab items).
 * Follows the WAI-ARIA tabs pattern: roving tabindex, arrow keys move focus
 * and select (automatic activation), Home/End jump to the first/last tab.
 * Pass `panelId` to point every tab's aria-controls at the panel it drives.
 */
export function Tabs({
  tabs = [],
  value,
  onChange,
  variant = 'bold',
  fill = false,
  label,
  panelId,
  id,
  className = '',
  ...rest
}) {
  const autoId = useId();
  const baseId = id || `pds-tabs-${autoId}`;
  const refs = useRef([]);
  const selectedIndex = Math.max(0, tabs.findIndex((t) => t.id === value));

  const select = (index) => {
    const tab = tabs[index];
    if (!tab) return;
    refs.current[index]?.focus();
    if (tab.id !== value) onChange?.(tab.id);
  };

  const onKeyDown = (event) => {
    const last = tabs.length - 1;
    const current = refs.current.indexOf(document.activeElement);
    const from = current === -1 ? selectedIndex : current;
    const next = {
      ArrowRight: from === last ? 0 : from + 1,
      ArrowLeft: from === 0 ? last : from - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      data-tabs-mode={variant === 'subtle' ? 'alt' : variant === 'neutral' ? 'neutral' : undefined}
      className={`pds-tabs pds-tabs--${variant}${fill ? ' pds-tabs--fill' : ''} ${className}`.trim()}
      onKeyDown={onKeyDown}
      {...rest}
    >
      {tabs.map((tab, index) => {
        const selected = index === selectedIndex;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            ref={(el) => (refs.current[index] = el)}
            id={tabId(baseId, tab.id)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            className={`pds-tab${selected ? ' pds-tab--selected' : ''}`}
            onClick={() => select(index)}
          >
            {Icon && (
              <span className="pds-tab__icon" aria-hidden="true">
                {React.isValidElement(Icon) ? Icon : <Icon />}
              </span>
            )}
            <span className="pds-tab__label" data-label={tab.label}>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** The id a tab button gets, so a tabpanel can point aria-labelledby at it. */
export const tabId = (baseId, id) => `${baseId}-tab-${id}`;

export default Tabs;
