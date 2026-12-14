import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, CircleCheck, ReceiptText, ShoppingBasket } from 'lucide-react';
import { Avatar, Button, Container, IconButton, Tag } from '../components';
import { useReview } from '../review/ReviewContext.jsx';
import TopNav, { BRAND } from './TopNav.jsx';
import { OFFERS } from './OffersFeed.jsx';
import './OfferActivated.css';

// The offer just activated in the Offers Feed.
const OFFER = {
  retailer: 'Kroger',
  initials: 'KR',
  title: 'Any brand of eggs, 12 ct',
  cashback: '$1.50',
  status: 'Ends Sunday',
};

const EARNED_THIS_MONTH = '$12.75';

const STEPS = [
  { id: 'buy', icon: <ShoppingBasket />, title: `Buy the eggs at ${OFFER.retailer}`, body: 'Any brand, 12 count, before the offer ends.' },
  { id: 'scan', icon: <ReceiptText />, title: 'Scan your receipt', body: `Upload it in the app and ${OFFER.cashback} is added to your earnings.` },
];

const TIPS = [
  'Lay the receipt flat on a dark surface in good light.',
  'Fit the whole receipt in frame, from the store name to the total.',
  'Scan within 7 days of your purchase.',
];

// Desktop only: a few more offers to keep the page useful after activating.
const MORE_OFFERS = ['target-oat-milk', 'walmart-bananas', 'starbucks-latte'].map((id) => OFFERS.find((o) => o.id === id));

function SuccessMark() {
  return (
    <span className="activated__mark" aria-hidden="true" data-review-target="success-mark">
      <CircleCheck />
    </span>
  );
}

function OfferSummary() {
  return (
    <Container as="section" padding="medium" shadow aria-labelledby="activated-offer" data-review-target="offer-summary">
      <div className="activated__offer">
        <Avatar size="lg" initials={OFFER.initials} alt={OFFER.retailer} />
        <div className="activated__offer-text">
          <p className="type-body-sm activated__muted">{OFFER.retailer}</p>
          <h2 id="activated-offer" className="type-body-md-bold">{OFFER.title}</h2>
        </div>
      </div>
      <div className="activated__tags">
        <Tag variant="positive">{OFFER.cashback} back</Tag>
        <Tag variant="warning">{OFFER.status}</Tag>
      </div>
    </Container>
  );
}

function Steps() {
  return (
    <section aria-labelledby="activated-next" className="activated__section">
      <h2 id="activated-next" className="type-body-md-bold">What happens next</h2>
      <ol className="activated__steps" data-review-target="step-badges">
        {STEPS.map((step, i) => (
          <li key={step.id} className="activated__step">
            <span className="activated__step-icon" aria-hidden="true">{step.icon}</span>
            <div>
              <p className="type-body-md-bold">{i + 1}. {step.title}</p>
              <p className="type-body-sm activated__muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Earnings() {
  return (
    <Container as="section" padding="medium" aria-labelledby="activated-earnings">
      <h2 id="activated-earnings" className="type-body-sm activated__muted">Earned this month</h2>
      <p className="type-body-lg-bold">{EARNED_THIS_MONTH}</p>
      <p className="type-body-sm activated__muted">
        {OFFER.cashback} more once your receipt is verified.
      </p>
    </Container>
  );
}

function Tips({ id = 'receipt-tips' }) {
  return (
    <Container as="section" id={id} padding="medium" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="type-body-md-bold">Before you scan</h2>
      <ul className="activated__tips type-body-sm">
        {TIPS.map((tip) => <li key={tip}>{tip}</li>)}
      </ul>
    </Container>
  );
}

function MoreOffer({ offer }) {
  const [on, setOn] = useState(false);
  return (
    <Container as="article" padding="medium" shadow className="activated__more-card" aria-label={`${offer.retailer}: ${offer.title}`}>
      <div className="activated__offer">
        <Avatar size="md" initials={offer.initials} alt={offer.retailer} />
        <div className="activated__offer-text">
          <p className="type-body-sm activated__muted">{offer.retailer}</p>
          <h3 className="type-body-md-bold">{offer.title}</h3>
        </div>
      </div>
      <div className="activated__tags">
        <Tag variant="positive">{offer.cashback} back</Tag>
      </div>
      <Button
        variant="outline"
        className="activated__action"
        startIcon={on ? <Check /> : undefined}
        aria-pressed={on}
        onClick={() => setOn(true)}
      >
        {on ? 'Activated' : 'Activate offer'}
      </Button>
    </Container>
  );
}

/** Desktop: top nav, breadcrumb, two-column body, then more offers. */
function DesktopActivated() {
  const review = useReview();
  const goToFeed = () => review?.goTo('feed');
  return (
    <div className="activated-page activated-page--desktop">
      <TopNav category="grocery" onCategory={goToFeed} onHome={goToFeed} />
      <main className="activated-desk">
        <nav className="activated-desk__crumbs type-body-sm" aria-label="Breadcrumb">
          <button type="button" className="activated-desk__back" onClick={goToFeed}>
            <ChevronLeft aria-hidden="true" /> Offers
          </button>
          <ChevronRight aria-hidden="true" className="activated-desk__sep" />
          <span>Grocery</span>
          <ChevronRight aria-hidden="true" className="activated-desk__sep" />
          <span aria-current="page">{OFFER.retailer}</span>
        </nav>

        <div className="activated-desk__grid">
          <div className="activated-desk__main">
            <Container as="section" padding="large" aria-labelledby="activated-title" className="activated-desk__hero">
              <SuccessMark />
              <div>
                <h1 id="activated-title" className="type-body-lg-bold">Offer activated</h1>
                <p className="type-body-md activated__lead">
                  You&rsquo;re set. Buy the item, then scan your receipt to get paid.
                </p>
              </div>
            </Container>
            <OfferSummary />
            <Steps />
          </div>

          <aside className="activated-desk__side" aria-label="Your earnings">
            <Earnings />
            <Button
              variant="solid"
              className="activated__action"
              onClick={() => review?.showToast(`Scanning opens your camera in the ${BRAND} app.`)}
            >
              Scan and pay
            </Button>
            <Tips id="receipt-tips-desk" />
          </aside>
        </div>

        <section aria-labelledby="more-offers" className="activated-desk__more">
          <div className="activated-desk__more-head">
            <h2 id="more-offers" className="type-body-md-bold">More grocery and dining offers</h2>
            <button type="button" className="activated-desk__link type-body-sm" onClick={goToFeed}>See all offers</button>
          </div>
          <ul className="activated-desk__more-list">
            {MORE_OFFERS.map((o) => <li key={o.id}><MoreOffer offer={o} /></li>)}
          </ul>
        </section>
      </main>
    </div>
  );
}

// `embedded` renders the screen inside the review walkthrough preview (always the compact layout).
export default function OfferActivated({ embedded = false }) {
  const [showTips, setShowTips] = useState(false);
  const review = useReview();
  if (review?.device === 'desktop' && !embedded) return <DesktopActivated />;
  const goToFeed = () => review?.goTo('feed');

  // Inside the walkthrough preview the chrome is shown but does nothing.
  const goBack = () => { if (!embedded) goToFeed(); };
  const openPanel = () => { if (!embedded) review?.openPanel('review'); };

  return (
    <div className={`activated-page${embedded ? ' activated-page--embedded' : ''}`}>
      <main className="activated">
        <nav className="activated__bar" aria-label="Offer">
          <IconButton icon={<ChevronLeft />} label="Back to offers" onClick={goBack} />
          <button
            type="button"
            className="activated__profile"
            aria-label="Prototype review and settings"
            aria-haspopup="dialog"
            onClick={openPanel}
          >
            <Avatar size="md" initials="MJ" aria-hidden="true" />
          </button>
        </nav>

        <header className="activated__hero">
          <SuccessMark />
          <h1 className="type-body-lg-bold">Offer activated</h1>
          <p className="type-body-md activated__lead">
            You&rsquo;re set. Buy the item, then scan your receipt to get paid.
          </p>
        </header>

        <OfferSummary />
        <Steps />
        <Earnings />

        <div className="activated__actions">
          <Button
            variant="solid"
            className="activated__action"
            aria-expanded={showTips}
            aria-controls="receipt-tips"
            onClick={() => setShowTips((v) => !v)}
          >
            Scan and pay
          </Button>
        </div>

        {showTips && <Tips />}
      </main>
    </div>
  );
}
