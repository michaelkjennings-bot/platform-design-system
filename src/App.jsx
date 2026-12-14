import React from 'react';
import OffersFeed from './screens/OffersFeed.jsx';
import OfferActivated from './screens/OfferActivated.jsx';
import LeadApp from './screens/lead/LeadApp.jsx';
import PrototypeShell from './review/PrototypeShell.jsx';
import { useReview } from './review/ReviewContext.jsx';

function Screens() {
  const { persona, screen } = useReview();
  if (persona === 'lead') return <LeadApp />;
  return screen === 'activated' ? <OfferActivated /> : <OffersFeed />;
}

export default function App() {
  return (
    <PrototypeShell>
      <Screens />
    </PrototypeShell>
  );
}
