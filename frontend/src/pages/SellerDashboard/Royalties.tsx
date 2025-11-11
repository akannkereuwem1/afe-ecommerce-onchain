import { useState, useEffect } from 'react';
import { useWallet } from '../../context/WalletContext';
import {
  getClaimableRoyalties,
  claimRoyalties,
  claimRoyaltyForIP,
  getRoyaltyStats,
  getIPBalance,
  formatIPAmount,
  getIPAssetExplorerURL,
  type Royalty,
  type RoyaltyStats,
} from '../../lib/services/royaltyService';
import { Coins, ExternalLink, CheckCircle, Clock } from 'lucide-react';

const Royalties = () => {
  const { address, isConnected, primaryWallet } = useWallet();
  const [royalties, setRoyalties] = useState<Royalty[]>([]);
  const [stats, setStats] = useState<RoyaltyStats | null>(null);
  const [ipBalance, setIpBalance] = useState<string>('0');
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState<string | null>(null); // IP ID being claimed
  const [claimingAll, setClaimingAll] = useState(false);

  useEffect(() => {
    if (isConnected && address && primaryWallet?.connector) {
      loadRoyalties();
    }
  }, [isConnected, address, primaryWallet]);

  const loadRoyalties = async () => {
    if (!address || !primaryWallet?.connector) return;
    
    setLoading(true);
    try {
      const [claimableRoyalties, royaltyStats, balance] = await Promise.all([
        getClaimableRoyalties(primaryWallet.connector, address),
        getRoyaltyStats(primaryWallet.connector, address),
        getIPBalance(primaryWallet.connector, address),
      ]);
      setRoyalties(claimableRoyalties);
      setStats(royaltyStats);
      setIpBalance(balance);
    } catch (error) {
      console.error('Error loading royalties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClaimAll = async () => {
    if (!address || !primaryWallet?.connector) return;
    
    setClaimingAll(true);
    try {
      const result = await claimRoyalties(primaryWallet.connector, address);
      alert(`Successfully claimed royalties! Transaction: ${result.transactionHash}`);
      await loadRoyalties();
    } catch (error: any) {
      console.error('Error claiming royalties:', error);
      alert(`Failed to claim royalties: ${error.message}`);
    } finally {
      setClaimingAll(false);
    }
  };

  const handleClaimSingle = async (ipId: string) => {
    if (!address || !primaryWallet?.connector) return;
    
    setClaiming(ipId);
    try {
      const result = await claimRoyaltyForIP(primaryWallet.connector, ipId);
      alert(`Successfully claimed! Transaction: ${result.transactionHash}`);
      await loadRoyalties();
    } catch (error: any) {
      console.error('Error claiming royalty:', error);
      alert(`Failed to claim: ${error.message}`);
    } finally {
      setClaiming(null);
    }
  };

  if (!isConnected || !address) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">
            Please connect your wallet to view royalties.
          </p>
        </div>
      </div>
    );
  }

  const claimableRoyalties = royalties.filter((r) => r.claimable);
  const totalClaimable = claimableRoyalties.reduce(
    (sum, r) => sum + BigInt(r.claimableAmount),
    BigInt(0)
  );

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">
        Royalties
      </h2>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <Coins className="h-8 w-8 text-primary mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Claimable Royalties</p>
          <p className="text-2xl font-bold text-black dark:text-white">
            {formatIPAmount(totalClaimable.toString())} $IP
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <CheckCircle className="h-8 w-8 text-green-500 mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Claimed</p>
          <p className="text-2xl font-bold text-black dark:text-white">
            {stats ? formatIPAmount(stats.totalClaimed) : '0'} $IP
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <Coins className="h-8 w-8 text-primary mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Current Balance</p>
          <p className="text-2xl font-bold text-black dark:text-white">
            {formatIPAmount(ipBalance)} $IP
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <Clock className="h-8 w-8 text-yellow-500 mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Pending Claims</p>
          <p className="text-2xl font-bold text-black dark:text-white">
            {claimableRoyalties.length}
          </p>
        </div>
      </div>

      {/* Claim All Button */}
      {claimableRoyalties.length > 0 && (
        <div className="mb-6">
          <button
            onClick={handleClaimAll}
            disabled={claimingAll}
            className="bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white px-6 py-3 rounded-lg font-display font-semibold transition-colors flex items-center gap-2"
          >
            {claimingAll ? (
              <>
                <Clock className="h-5 w-5 animate-spin" />
                Claiming All Royalties...
              </>
            ) : (
              <>
                <Coins className="h-5 w-5" />
                Claim All Royalties ({formatIPAmount(totalClaimable.toString())} $IP)
              </>
            )}
          </button>
        </div>
      )}

      {/* Claimable Royalties List */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Loading royalties...</p>
        </div>
      ) : claimableRoyalties.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center">
          <Coins className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-black dark:text-white mb-2">
            No Claimable Royalties
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            You don't have any claimable royalties at the moment.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  IP Asset
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Claimable Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {claimableRoyalties.map((royalty) => (
                <tr key={royalty.ipId}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="text-sm font-medium text-black dark:text-white">
                          {royalty.ipAssetName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                          {royalty.ipId.slice(0, 10)}...
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-sm font-semibold text-black dark:text-white">
                      {formatIPAmount(royalty.claimableAmount)} $IP
                    </p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {royalty.claimable ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400">
                        <CheckCircle className="h-3 w-3" />
                        Claimable
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">
                        <Clock className="h-3 w-3" />
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <a
                        href={getIPAssetExplorerURL(royalty.ipId)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80 transition-colors"
                        title="View IP Asset"
                      >
                        <ExternalLink className="h-5 w-5" />
                      </a>
                      <button
                        onClick={() => handleClaimSingle(royalty.ipId)}
                        disabled={claiming === royalty.ipId}
                        className="bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        {claiming === royalty.ipId ? 'Claiming...' : 'Claim'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Claim History */}
      {stats && parseFloat(stats.totalClaimed) > 0 && (
        <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            Claim History
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Total claimed: {formatIPAmount(stats.totalClaimed)} $IP
          </p>
          {/* In production, this would show a list of historical claims */}
        </div>
      )}
    </div>
  );
};

export default Royalties;

