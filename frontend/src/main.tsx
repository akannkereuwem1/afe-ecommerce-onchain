// Import polyfills FIRST - before any other imports
import './polyfills';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { DarkModeProvider } from './context/DarkModeContext';
import { WalletProvider } from './context/WalletContext';
import Web3Providers from './lib/Web3Providers';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Web3Providers>
        <WalletProvider>
          <DarkModeProvider>
            <App />
          </DarkModeProvider>
        </WalletProvider>
      </Web3Providers>
    </BrowserRouter>
  </StrictMode>
);
