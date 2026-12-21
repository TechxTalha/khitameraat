import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

const rootEl = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

const prerenderedRoute = rootEl.getAttribute('data-prerendered-route');
const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';

if (prerenderedRoute === normalizedPath && rootEl.firstElementChild) {
  hydrateRoot(rootEl, app);
} else {
  createRoot(rootEl).render(app);
}
