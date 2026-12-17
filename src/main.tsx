import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import { App } from '@/App';
import { captureSessionCodes } from '@/services/sessionCodes';

import '@/index.css';

// Before anything renders: take the product codes out of the entry URL, so the
// address bar never shows them and the first paint is already clean.
captureSessionCodes();

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Unable to mount the application: #root element was not found.');
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
