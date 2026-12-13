import React from 'react';
import OffersFeed from './screens/OffersFeed.jsx';
import OfferActivated from './screens/OfferActivated.jsx';
import PrototypeShell from './review/PrototypeShell.jsx';

export default function App() {
  const screen = new URLSearchParams(window.location.search).get('screen');
  return (
    <PrototypeShell>
      {screen === 'activated' ? <OfferActivated /> : <OffersFeed />}
    </PrototypeShell>
  );
}
