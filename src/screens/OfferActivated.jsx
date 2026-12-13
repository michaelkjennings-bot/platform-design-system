import React, { useState } from 'react';
import { CircleCheck, ReceiptText, ShoppingBasket } from 'lucide-react';
import { Avatar, Button, Container, Tag } from '../components';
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

// `embedded` renders the screen inside the review walkthrough preview.
export default function OfferActivated({ embedded = false }) {
  const [showTips, setShowTips] = useState(false);

  return (
    <div className={`activated-page${embedded ? ' activated-page--embedded' : ''}`}>
      <main className="activated">
        <header className="activated__hero">
          <Avatar size="xxl" icon={<CircleCheck />} alt="" data-review-target="success-mark" />
          <h1 className="type-body-lg-bold">Offer activated</h1>
          <p className="type-body-md activated__lead">
            You&rsquo;re set. Buy the item, then scan your receipt to get paid.
          </p>
        </header>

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

        <Container as="section" padding="medium" aria-labelledby="activated-earnings">
          <h2 id="activated-earnings" className="type-body-sm activated__muted">Earned this month</h2>
          <p className="type-body-lg-bold">{EARNED_THIS_MONTH}</p>
          <p className="type-body-sm activated__muted">
            {OFFER.cashback} more once your receipt is verified.
          </p>
        </Container>

        <div className="activated__actions">
          <Button variant="solid" className="activated__action" onClick={() => { window.location.search = ''; }}>
            Back to offers
          </Button>
          <Button
            variant="outline"
            className="activated__action"
            aria-expanded={showTips}
            aria-controls="receipt-tips"
            onClick={() => setShowTips((v) => !v)}
          >
            {showTips ? 'Hide receipt-scanning tips' : 'View receipt-scanning tips'}
          </Button>
        </div>

        {showTips && (
          <Container as="section" id="receipt-tips" padding="medium" aria-labelledby="tips-title">
            <h2 id="tips-title" className="type-body-md-bold">Receipt-scanning tips</h2>
            <ul className="activated__tips type-body-sm">
              {TIPS.map((tip) => <li key={tip}>{tip}</li>)}
            </ul>
          </Container>
        )}
      </main>

    </div>
  );
}
