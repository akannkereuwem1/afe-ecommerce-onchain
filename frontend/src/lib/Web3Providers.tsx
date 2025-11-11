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

/**
 * Web3 Providers wrapper for Dynamic wallet and Wagmi
 * Provides wallet connection capabilities with social login support
 */
export default function Web3Providers({ children }: PropsWithChildren) {
  if (!DYNAMIC_ENV_ID) {
    // Fallback: render children without wallet providers if Dynamic not configured
    return <>{children}</>;
  }

  return (
    <DynamicContextProvider
      settings={{
        environmentId: DYNAMIC_ENV_ID,
        walletConnectors: [EthereumWalletConnectors],
        // Add Aeneid chain to Dynamic's EVM networks configuration
        evmNetworks: [
          {
            chainId: aeneid.id,
            name: aeneid.name,
            nativeCurrency: aeneid.nativeCurrency,
            rpcUrls: {
              default: {
                http: Array.isArray(aeneid.rpcUrls.default.http)
                  ? aeneid.rpcUrls.default.http
                  : [aeneid.rpcUrls.default.http],
              },
            },
            blockExplorers: aeneid.blockExplorers?.default
              ? {
                  default: {
                    name: aeneid.blockExplorers.default.name,
                    url: aeneid.blockExplorers.default.url,
                  },
                }
              : undefined,
          },
        ],
      }}
    >
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <DynamicWagmiConnector>
            {children}
          </DynamicWagmiConnector>
        </QueryClientProvider>
      </WagmiProvider>
    </DynamicContextProvider>
  );
}

