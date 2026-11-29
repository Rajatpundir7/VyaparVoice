/* Contains: React application bootstrap and root mount.
   Provides: Mounts the App component into the DOM root element with StrictMode. */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
