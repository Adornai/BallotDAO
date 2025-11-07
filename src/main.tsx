// src/main.tsx

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css' // This will work now

// 1. Import RainbowKit, Wagmi, and Celo Sepolia
import '@rainbow-me/rainbowkit/styles.css';
import { RainbowKitProvider, getDefaultConfig } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { celoSepolia } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// 2. Configure Wagmi and RainbowKit
const config = getDefaultConfig({
  appName: 'Celo Voting dApp',
  // --- PASTE YOUR PROJECT ID HERE ---
  projectId: '1ac4ca1b648190db3d03b3f47c156c3b', 
  chains: [celoSepolia],
  ssr: false, // We are not doing server-side rendering
});

// 3. Set up a query client
const queryClient = new QueryClient();

// 4. Wrap your app in all the new providers
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <App />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>,
)