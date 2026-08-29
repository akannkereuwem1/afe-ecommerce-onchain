"use client";
import { createConfig, WagmiProvider } from "wagmi";
import { http } from "viem";
import { mainnet } from "viem/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DynamicContextProvider } from "@dynamic-labs/sdk-react-core";
import { DynamicWagmiConnector } from "@dynamic-labs/wagmi-connector";
import { EthereumWalletConnectors } from "@dynamic-labs/ethereum";
import type { PropsWithChildren } from "react";
import { aeneid } from "@story-protocol/core-sdk";

// Setup wagmi config for Story Protocol (Aeneid testnet) and Ethereum Mainnet
// Dynamic wallet connectors require Ethereum Mainnet to be available
const config = createConfig({
  chains: [mainnet, aeneid],
  multiInjectedProviderDiscovery: false,
  transports: {
    [mainnet.id]: http(),
    [aeneid.id]: http(),
  },
});

const queryClient = new QueryClient();

const DYNAMIC_ENV_ID = import.meta.env.VITE_DYNAMIC_ENVIRONMENT_ID;

if (!DYNAMIC_ENV_ID) {
  console.warn("VITE_DYNAMIC_ENVIRONMENT_ID not set. Wallet connection will fail.");
}

// Wagmi + React Query are always mounted so wallet-aware hooks (useAccount,
// useWalletClient, ...) have a provider even when Dynamic is not configured.
// The Dynamic connector is only added once an environment id is available.
function WagmiTree({
  children,
  withDynamicConnector,
}: PropsWithChildren<{ withDynamicConnector?: boolean }>) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {withDynamicConnector ? (
          <DynamicWagmiConnector>{children}</DynamicWagmiConnector>
        ) : (
          children
        )}
      </QueryClientProvider>
    </WagmiProvider>
  );
}

/**
 * Web3 Providers wrapper for Dynamic wallet and Wagmi
 * Provides wallet connection capabilities with social login support
 */
export default function Web3Providers({ children }: PropsWithChildren) {
  if (!DYNAMIC_ENV_ID) {
    // Dynamic not configured: still provide Wagmi so wallet hooks work in a
    // disconnected state instead of crashing the app.
    return <WagmiTree>{children}</WagmiTree>;
  }

  return (
    <DynamicContextProvider
      settings={{
        environmentId: DYNAMIC_ENV_ID,
        walletConnectors: [EthereumWalletConnectors],
        // Note: evmNetworks might not be available in all Dynamic SDK versions
        // If needed, configure networks through Dynamic dashboard or use overrides
      } as any}
    >
      <WagmiTree withDynamicConnector>{children}</WagmiTree>
    </DynamicContextProvider>
  );
}

