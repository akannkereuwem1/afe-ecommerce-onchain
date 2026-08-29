import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useAccount, useDisconnect } from "wagmi";
import { useDynamicContext } from "@dynamic-labs/sdk-react-core";

interface WalletContextType {
  address: string | undefined;
  isConnected: boolean;
  isConnecting: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  primaryWallet: any;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

// Wallet features require Dynamic (and its Wagmi connector) to be configured.
// Web3Providers only mounts the Dynamic/Wagmi providers when this is set, so we
// mirror the same check here to avoid calling their hooks without a provider.
const isWalletConfigured = Boolean(import.meta.env.VITE_DYNAMIC_ENVIRONMENT_ID);

function ConnectedWalletProvider({ children }: { children: ReactNode }) {
  const { address, isConnected, isConnecting } = useAccount();
  const { disconnect } = useDisconnect();
  const dynamicContext = useDynamicContext();
  const primaryWallet = dynamicContext.primaryWallet;

  // Use type assertion for Dynamic SDK method that may not be in types
  const setShowLinkNewWalletModal = (dynamicContext as any).setShowLinkNewWalletModal;

  const connectWallet = async () => {
    try {
      // Use DynamicWidget's built-in connect or the modal method if available
      if (setShowLinkNewWalletModal) {
        setShowLinkNewWalletModal(true);
      } else {
        // Fallback: trigger DynamicWidget programmatically
        // DynamicWidget handles connection internally
        console.warn("setShowLinkNewWalletModal not available, use DynamicWidget component");
      }
    } catch (error) {
      console.error("Error connecting wallet:", error);
      throw error;
    }
  };

  const disconnectWallet = () => {
    disconnect();
  };

  return (
    <WalletContext.Provider
      value={{
        address,
        isConnected,
        isConnecting,
        connectWallet,
        disconnectWallet,
        primaryWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

// Rendered when wallet providers are not configured. Exposes a disconnected
// state without touching the Wagmi/Dynamic hooks, so the app still renders.
function DisconnectedWalletProvider({ children }: { children: ReactNode }) {
  const connectWallet = async () => {
    console.warn(
      "Wallet connection is unavailable. Set VITE_DYNAMIC_ENVIRONMENT_ID to enable it."
    );
  };

  return (
    <WalletContext.Provider
      value={{
        address: undefined,
        isConnected: false,
        isConnecting: false,
        connectWallet,
        disconnectWallet: () => {},
        primaryWallet: null,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const Provider = isWalletConfigured
    ? ConnectedWalletProvider
    : DisconnectedWalletProvider;
  return <Provider>{children}</Provider>;
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}
