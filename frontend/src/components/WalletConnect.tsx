import { useWallet } from "../context/WalletContext";
import { DynamicWidget } from "@dynamic-labs/sdk-react-core";
import { Wallet } from "lucide-react";

const WalletConnect = () => {
  const { isConnected, address, connectWallet } = useWallet();

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <Wallet className="h-4 w-4" />
          <span className="text-sm font-medium text-black dark:text-white">
            {address.slice(0, 6)}...{address.slice(-4)}
          </span>
        </div>
        <DynamicWidget />
      </div>
    );
  }

  return (
    <button
      onClick={connectWallet}
      className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-display font-semibold transition-colors flex items-center gap-2"
    >
      <Wallet className="h-4 w-4" />
      Connect Wallet
    </button>
  );
};

export default WalletConnect;

