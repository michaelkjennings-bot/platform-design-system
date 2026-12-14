import React from 'react';
import { Bell, Heart, Search } from 'lucide-react';
import { Avatar, IconButton, TextField } from '../components';
import { useReview } from '../review/ReviewContext.jsx';
import './TopNav.css';

// Placeholder brand for the white-labelled prototype. Change it here only.
export const BRAND = 'BIRDY';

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

/** Bird mark: body, raised wing and beak in currentColor; the eye is cut out. */
export function BirdMark({ size = 34 }) {
  return (
    <svg className="bird-mark" width={size} height={size * 0.8} viewBox="0 0 50 40" aria-hidden="true">
      <defs>
        <mask id="bird-eye">
          <rect width="50" height="40" fill="white" />
          <circle cx="36.5" cy="12" r="1.9" fill="black" />
        </mask>
      </defs>
      <g fill="currentColor" mask="url(#bird-eye)">
        {/* Body: sweeps from the tail up to the round head */}
        <path d="M2 31.5C12 36 27 36.5 35 28.5C40.5 23 42.5 16 40 11.5C37.5 7 31 6.5 28.5 11C27 14 26.5 18 23 22C18 27 10.5 30 2 31.5Z" />
        {/* Wing: lifted up and back */}
        <path d="M25.5 18.5C19 17.5 13.5 12.5 13 2.5C18.5 5 23.5 9.5 27 15Z" />
        {/* Beak */}
        <path d="M40.2 9.6L47.5 12.6L40.6 15Z" />
      </g>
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
      <div className="topnav__brandbar">
      <div className="topnav__bar">
        <button type="button" className="topnav__logo" onClick={onHome} aria-label={`${BRAND} home`}>
          <BirdMark />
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
