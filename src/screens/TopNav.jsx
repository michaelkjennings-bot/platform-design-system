import React from 'react';
import { Bell, Heart, Search } from 'lucide-react';
import { Avatar, IconButton, TextField } from '../components';
import { useReview } from '../review/ReviewContext.jsx';
import './TopNav.css';

// Placeholder brand for the white-labelled prototype. Change it here only.
export const BRAND = 'HONEY';

export const NAV_CATEGORIES = [
  { id: 'grocery', label: 'Grocery' },
  { id: 'dining', label: 'Dining' },
  { id: 'online', label: 'Online' },
  { id: 'travel', label: 'Travel' },
  { id: 'health', label: 'Health & beauty' },
  { id: 'home', label: 'Home' },
  { id: 'gift-cards', label: 'Gift cards' },
  { id: 'weekly', label: 'Weekly deals' },
];

/** Honeycomb mark: three filled cells and one outlined cell, in the primary role colour. */
export function HiveMark({ size = 32 }) {
  return (
    <svg className="hive-mark" width={size} height={size} viewBox="0 0 26 24" aria-hidden="true">
      <g fill="currentColor">
      <polygon points="6.20,3.50 10.10,5.75 10.10,10.25 6.20,12.50 2.30,10.25 2.30,5.75" />
      <polygon points="15.21,3.50 19.10,5.75 19.10,10.25 15.21,12.50 11.31,10.25 11.31,5.75" />
      <polygon points="10.70,11.30 14.60,13.55 14.60,18.05 10.70,20.30 6.81,18.05 6.81,13.55" />
      </g>
      <polygon points="19.71,10.70 24.13,13.25 24.13,18.35 19.71,20.90 15.29,18.35 15.29,13.25" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Desktop top navigation: logo, search, account actions, then a category bar.
 * Categories the prototype doesn't have yet are placeholders and do nothing.
 */
export default function TopNav({ category, onCategory, query = '', onQuery, onHome }) {
  const review = useReview();
  const live = new Set(['grocery', 'dining', 'online']);
  return (
    <header className="topnav">
      <div className="topnav__bar">
        <button type="button" className="topnav__logo" onClick={onHome} aria-label={`${BRAND} home`}>
          <HiveMark />
          <span className="topnav__wordmark" aria-hidden="true">{BRAND}</span>
        </button>

        <form className="topnav__search" role="search" onSubmit={(e) => e.preventDefault()}>
          <TextField
            id="topnav-search"
            type="search"
            label="Search offers"
            placeholder="Search brands, products or stores"
            endIcon={<Search />}
            value={query}
            onChange={(e) => onQuery?.(e.target.value)}
          />
        </form>

        <div className="topnav__actions">
          <span className="topnav__earned type-body-sm">
            <span className="topnav__muted">Earned this month</span>
            <strong className="type-body-md-bold">$12.75</strong>
          </span>
          <IconButton icon={<Heart />} label="Saved offers" />
          <IconButton icon={<Bell />} label="Notifications" />
          <button
            type="button"
            className="topnav__profile"
            aria-label="Prototype review and settings"
            aria-haspopup="dialog"
            onClick={() => review?.openPanel('review')}
          >
            <Avatar size="md" initials="MJ" aria-hidden="true" />
          </button>
        </div>
      </div>

      <nav className="topnav__cats" aria-label="Offer categories">
        <ul>
          {NAV_CATEGORIES.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className="topnav__cat type-body-sm"
                aria-current={c.id === category ? 'page' : undefined}
                onClick={() => live.has(c.id) && onCategory?.(c.id)}
              >
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
