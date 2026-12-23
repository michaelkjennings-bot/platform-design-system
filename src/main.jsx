import React from 'react';
import { createRoot } from 'react-dom/client';
import './tokens.css';
import './base.css';
import App from './App.jsx';
import './review/palette.css';

createRoot(document.getElementById('root')).render(<App />);
