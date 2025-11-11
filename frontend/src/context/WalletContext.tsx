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

export function WalletProvider({ children }: { children: ReactNode }) {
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
        console.warn('setShowLinkNewWalletModal not available, use DynamicWidget component');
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

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}

