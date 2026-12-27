import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

// Kasirku's look (MIT, THIRD_PARTY_LICENSES/kasirku-LICENSE): Instrument Sans + Tailwind theme
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import './kasirku/kasirku.css';
import './next/next.css';
import { initializeTheme } from './kasirku/hooks/use-appearance';
import App from './App';

document.body.classList.add('font-sans', 'antialiased'); // Kasirku's <body class="font-sans antialiased">
initializeTheme(); // Light / Dark / System (saved as "appearance")

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
