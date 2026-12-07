import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';
import './styles-phase3.css';
import './developer.css'; /* developer page (preview): code photo hero, section photos, page-wide 3D motion */
import './motion.css'; /* motion upgrade (preview): loads last so it wins ties */

/* PWA: register the service worker in production builds only.
   Dev stays uncached so local changes always show fresh. */
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
