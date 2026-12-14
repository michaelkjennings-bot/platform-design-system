import React, { useId, useMemo, useState } from 'react';
import { Check, CircleCheck, Heart, Search } from 'lucide-react';
import { Avatar, Button, Container, IconButton, Tabs, Tag, TextField, tabId } from '../components';
import { useReview } from '../review/ReviewContext.jsx';
import TopNav from './TopNav.jsx';
import './OffersFeed.css';

const CATEGORIES = [
  { id: 'grocery', label: 'Grocery' },
  { id: 'dining', label: 'Dining' },
  { id: 'online', label: 'Online' },
];

// Tag variant for each expiry/status label.
const STATUS_VARIANT = { new: 'informative', ending: 'warning' };

const ACTIVATED_SCREEN_OFFER = 'kroger-eggs';

export const OFFERS = [
  { id: 'kroger-eggs', category: 'grocery', retailer: 'Kroger', initials: 'KR', title: 'Any brand of eggs, 12 ct', cashback: '$1.50', status: 'Ends Sunday', statusType: 'ending' },
  { id: 'target-oat-milk', category: 'grocery', retailer: 'Target', initials: 'TG', title: 'Good & Gather oat milk, 64 oz', cashback: '$0.75', status: '3 days left', statusType: 'ending' },
  { id: 'walmart-bananas', category: 'grocery', retailer: 'Walmart', initials: 'WM', title: 'Fresh bananas, 2 lb bag', cashback: '$0.50', status: 'New', statusType: 'new' },
  { id: 'safeway-coffee', category: 'grocery', retailer: 'Safeway', initials: 'SW', title: 'Any ground coffee, 12 oz', cashback: '$1.25', status: 'New', statusType: 'new' },
  { id: 'aldi-yogurt', category: 'grocery', retailer: 'Aldi', initials: 'AL', title: 'Greek yogurt, 32 oz tub', cashback: '$0.60', status: '4 days left', statusType: 'ending' },
  { id: 'costco-berries', category: 'grocery', retailer: 'Costco', initials: 'CO', title: 'Organic strawberries, 2 lb', cashback: '$1.00', status: 'Ends Sunday', statusType: 'ending' },
  { id: 'publix-bread', category: 'grocery', retailer: 'Publix', initials: 'PX', title: 'Any whole wheat bread loaf', cashback: '$0.40', status: 'New', statusType: 'new' },
  { id: 'wholefoods-avocado', category: 'grocery', retailer: 'Whole Foods', initials: 'WF', title: 'Hass avocados, 4 ct bag', cashback: '$0.80', status: '2 days left', statusType: 'ending' },
  { id: 'heb-cereal', category: 'grocery', retailer: 'H-E-B', initials: 'HB', title: 'Any family-size cereal', cashback: '$1.10', status: 'New', statusType: 'new' },
  { id: 'chipotle-bowl', category: 'dining', retailer: 'Chipotle', initials: 'CH', title: 'Any burrito or bowl', cashback: '$2.00', status: 'New', statusType: 'new' },
  { id: 'starbucks-latte', category: 'dining', retailer: 'Starbucks', initials: 'SB', title: 'Any grande handcrafted drink', cashback: '$1.00', status: 'Ends Sunday', statusType: 'ending' },
  { id: 'doordash-25', category: 'online', retailer: 'DoorDash', initials: 'DD', title: 'Any order of $25 or more', cashback: '$5.00', status: 'New', statusType: 'new' },
  { id: 'chewy-pet-food', category: 'online', retailer: 'Chewy', initials: 'CW', title: 'Any pet food order of $49 or more', cashback: '$3.00', status: '5 days left', statusType: 'ending' },
];

function OfferCard({ offer, saved, activated, onToggleSave, onActivate }) {
  const titleId = useId();
  return (
    <Container as="article" padding="medium" shadow className="offer-card" aria-labelledby={titleId}>
      <div className="offer-card__header">
        <Avatar size="lg" initials={offer.initials} alt={offer.retailer} />
        <div className="offer-card__text">
          <p className="type-body-sm offer-card__retailer">{offer.retailer}</p>
          <h3 id={titleId} className="type-body-md-bold">{offer.title}</h3>
        </div>
        <IconButton
          shape="round"
          label={saved ? `Remove ${offer.retailer} offer from saved` : `Save ${offer.retailer} offer`}
          aria-pressed={saved}
          onClick={onToggleSave}
          className="offer-card__save"
          icon={<Heart fill={saved ? 'currentColor' : 'none'} />}
        />
      </div>

      <div className="offer-card__tags">
        <Tag variant="positive">{offer.cashback} back</Tag>
        <Tag variant={STATUS_VARIANT[offer.statusType]}>{offer.status}</Tag>
      </div>

      {activated ? (
        <Button variant="outline" startIcon={<Check />} className="offer-card__cta" aria-disabled="true">
          Activated
        </Button>
      ) : (
        <Button variant="solid" className="offer-card__cta" onClick={onActivate}>
          Activate offer
        </Button>
      )}

      <p className="offer-card__confirmation type-body-sm" role="status">
        {activated && (
          <>
            <CircleCheck aria-hidden="true" />
            <span>Activated. {offer.cashback} back is added when you buy at {offer.retailer}.</span>
          </>
        )}
      </p>
    </Container>
  );
}

export default function OffersFeed() {
  const review = useReview();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('grocery');
  // Kept in the prototype context, so Back from Offer activated shows the offer as activated.
  const saved = review.savedOffers;
  const activated = review.activatedOffers;
  const desktop = review?.device === 'desktop';
  const tabsId = 'offer-categories';
  const panelId = 'offer-categories-panel';

  const visibleOffers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFERS.filter(
      (o) =>
        o.category === category &&
        (!q || o.retailer.toLowerCase().includes(q) || o.title.toLowerCase().includes(q)),
    );
  }, [query, category]);

  // The Kroger offer is the one with a built Offer activated screen; the others confirm in place.
  const activate = (id) => {
    review.activateOffer(id);
    if (id === ACTIVATED_SCREEN_OFFER) review.goTo('activated');
  };

  return (
    <div className="offers-page">
      {desktop && (
        <TopNav category={category} onCategory={setCategory} query={query} onQuery={setQuery} onHome={() => setCategory('grocery')} />
      )}
      <main className="offers-feed">
        {desktop ? (
          <div className="offers-feed__title">
            <h1 className="type-body-lg-bold">{CATEGORIES.find((c) => c.id === category).label} offers</h1>
            <p className="type-body-sm offers-feed__earned">Activate an offer, buy the item, then scan your receipt.</p>
          </div>
        ) : (
          <>
        <header className="offers-feed__header">
          <div>
            <h1 className="type-body-lg-bold">Offers</h1>
            <p className="type-body-sm offers-feed__earned">$12.75 earned this month</p>
          </div>
          <button
            type="button"
            className="offers-feed__profile"
            aria-label="Prototype review and settings"
            aria-haspopup="dialog"
            onClick={() => review?.openPanel('review')}
          >
            <Avatar size="md" initials="MJ" aria-hidden="true" />
          </button>
        </header>

        <TextField
          id="offer-search"
          type="search"
          label="Search offers"
          placeholder="Brand, product or store"
          endIcon={<Search />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="offers-feed__search"
        />

        <Tabs
          id={tabsId}
          panelId={panelId}
          label="Offer categories"
          variant="subtle"
          fill
          tabs={CATEGORIES}
          value={category}
          onChange={setCategory}
        />

          </>
        )}

        <section
          id={panelId}
          role={desktop ? undefined : 'tabpanel'}
          aria-labelledby={desktop ? undefined : tabId(tabsId, category)}
          className="offers-feed__panel"
        >
          <h2 className="type-body-md-bold">Featured offers</h2>
          {visibleOffers.length > 0 ? (
            <ul className="offers-feed__list">
              {visibleOffers.map((offer) => (
                <li key={offer.id}>
                  <OfferCard
                    offer={offer}
                    saved={saved.has(offer.id)}
                    activated={activated.has(offer.id)}
                    onToggleSave={() => review.toggleSaved(offer.id)}
                    onActivate={() => activate(offer.id)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="type-body-sm offers-feed__empty" role="status">
              No {CATEGORIES.find((c) => c.id === category).label.toLowerCase()} offers match “{query.trim()}”.
            </p>
          )}
        </section>
      </main>

    </div>
  );
}
