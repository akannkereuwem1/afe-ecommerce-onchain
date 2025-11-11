import { Routes, Route, Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useWallet } from "../../context/WalletContext";
import { getSellerProfile } from "../../lib/services/sellerProfileService";
import { getSellerStats } from "../../lib/services/sellerIndexService";
import type { SellerProfile } from "../../lib/services/sellerProfileService";
import type { SellerStats } from "../../lib/services/sellerIndexService";
import { 
  LayoutDashboard, 
  Package, 
  BarChart3, 
  Coins, 
  ShoppingBag, 
  MessageSquare, 
  Settings,
  Plus,
  CheckCircle,
  Clock,
  MapPin
} from "lucide-react";

// Placeholder components - will be implemented in next phases
const Products = () => <div className="p-8"><h2 className="text-2xl font-bold mb-4">Products</h2><p>Product management coming soon...</p></div>;
const Analytics = () => <div className="p-8"><h2 className="text-2xl font-bold mb-4">Analytics</h2><p>Analytics dashboard coming soon...</p></div>;
const Royalties = () => <div className="p-8"><h2 className="text-2xl font-bold mb-4">Royalties</h2><p>Royalty claims coming soon...</p></div>;
const Orders = () => <div className="p-8"><h2 className="text-2xl font-bold mb-4">Orders</h2><p>Order management coming soon...</p></div>;
const Messages = () => <div className="p-8"><h2 className="text-2xl font-bold mb-4">Messages</h2><p>Messaging system coming soon...</p></div>;
const SettingsPage = () => <div className="p-8"><h2 className="text-2xl font-bold mb-4">Settings</h2><p>Settings page coming soon...</p></div>;
const AddProduct = () => <div className="p-8"><h2 className="text-2xl font-bold mb-4">Add Product</h2><p>Product upload form coming soon...</p></div>;

const SellerDashboard = () => {
  const { address, isConnected } = useWallet();
  const location = useLocation();
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [sellerStats, setSellerStats] = useState<SellerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isConnected && address) {
      loadSellerProfile();
    }
  }, [isConnected, address]);

  const loadSellerProfile = async () => {
    if (!address) return;
    
    setLoading(true);
    try {
      const profile = await getSellerProfile(address);
      setSellerProfile(profile);
      
      if (profile) {
        const stats = await getSellerStats(address);
        setSellerStats(stats);
      }
    } catch (error) {
      console.error("Error loading seller profile:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected || !address) {
    return (
      <div className="min-h-screen bg-bglight dark:bg-bgdark flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Please connect your wallet</h2>
          <p className="text-gray-600 dark:text-gray-400">You need to be connected to access the seller dashboard.</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { path: "/seller/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/seller/dashboard/products", icon: Package, label: "Products" },
    { path: "/seller/dashboard/analytics", icon: BarChart3, label: "Analytics" },
    { path: "/seller/dashboard/royalties", icon: Coins, label: "Royalties" },
    { path: "/seller/dashboard/orders", icon: ShoppingBag, label: "Orders" },
    { path: "/seller/dashboard/messages", icon: MessageSquare, label: "Messages" },
    { path: "/seller/dashboard/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 min-h-screen sticky top-0">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h1 className="font-display text-2xl font-bold text-black dark:text-white">
              Seller Dashboard
            </h1>
            {loading ? (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Loading...</p>
            ) : sellerProfile ? (
              <>
                <p className="text-sm font-medium text-black dark:text-white mt-2">
                  {sellerProfile.name}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </p>
                {sellerProfile.isVerified ? (
                  <div className="flex items-center gap-1 mt-2 text-primary">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-xs font-medium">Verified</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 mt-2 text-gray-500">
                    <Clock className="h-4 w-4" />
                    <span className="text-xs">Verification Pending</span>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {address.slice(0, 6)}...{address.slice(-4)}
              </p>
            )}
          </div>
          
          <nav className="p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-primary text-white"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-display font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <Link
              to="/seller/dashboard/products/add"
              className="flex items-center gap-3 px-4 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg transition-colors font-display font-semibold"
            >
              <Plus className="h-5 w-5" />
              <span>Add Product</span>
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <Routes>
            <Route index element={
              <div className="p-8">
                <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">Dashboard Overview</h2>
                
                {loading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-600 dark:text-gray-400">Loading seller profile...</p>
                  </div>
                ) : sellerProfile ? (
                  <div className="space-y-6">
                    {/* Profile Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                      <h3 className="text-lg font-semibold mb-4 text-black dark:text-white">Seller Profile</h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Business Name</p>
                          <p className="font-medium text-black dark:text-white">{sellerProfile.name}</p>
                        </div>
                        {sellerProfile.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
                              <p className="font-medium text-black dark:text-white">{sellerProfile.location}</p>
                            </div>
                          </div>
                        )}
                        {sellerProfile.bio && (
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Bio</p>
                            <p className="text-black dark:text-white">{sellerProfile.bio}</p>
                          </div>
                        )}
                        <div className="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                          {sellerProfile.isVerified ? (
                            <>
                              <CheckCircle className="h-5 w-5 text-primary" />
                              <span className="text-sm font-medium text-primary">Verified Artisan</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-5 w-5 text-gray-400" />
                              <span className="text-sm text-gray-600 dark:text-gray-400">Verification Pending</span>
                            </>
                          )}
                        </div>
                        {sellerProfile.spgNftContractAddress && (
                          <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                            <p className="text-sm text-gray-600 dark:text-gray-400">SPG NFT Collection</p>
                            <p className="text-xs font-mono text-black dark:text-white break-all">
                              {sellerProfile.spgNftContractAddress}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stats Card */}
                    {sellerStats && (
                      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <h3 className="text-lg font-semibold mb-4 text-black dark:text-white">Statistics</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Products</p>
                            <p className="text-2xl font-bold text-black dark:text-white">{sellerStats.productsCount}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Sales</p>
                            <p className="text-2xl font-bold text-black dark:text-white">{sellerStats.salesCount}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Revenue</p>
                            <p className="text-2xl font-bold text-black dark:text-white">₦{sellerStats.totalRevenue.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Rating</p>
                            <p className="text-2xl font-bold text-black dark:text-white">
                              {sellerStats.averageRating > 0 ? sellerStats.averageRating.toFixed(1) : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
                    <p className="text-yellow-800 dark:text-yellow-200">
                      No seller profile found. Please complete the onboarding process.
                    </p>
                    <Link
                      to="/seller/onboard"
                      className="inline-block mt-4 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg font-display font-semibold transition-colors"
                    >
                      Complete Onboarding
                    </Link>
                  </div>
                )}
              </div>
            } />
            <Route path="products" element={<Products />} />
            <Route path="products/add" element={<AddProduct />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="royalties" element={<Royalties />} />
            <Route path="orders" element={<Orders />} />
            <Route path="messages" element={<Messages />} />
            <Route path="settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default SellerDashboard;

