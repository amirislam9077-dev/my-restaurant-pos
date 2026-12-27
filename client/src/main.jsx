import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import { wantsNewDesign, newDesignFailed } from './next/design.js';

const render = () => ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// "New design" switch on: load the new CSS first; if anything fails the app opens in the old design
if (wantsNewDesign()) {
  import('./next/boot.js').then((b) => b.start()).then(render, (e) => {
    console.warn('new design could not load — back to the old design', e);
    newDesignFailed();
  });
} else {
  render();
}
