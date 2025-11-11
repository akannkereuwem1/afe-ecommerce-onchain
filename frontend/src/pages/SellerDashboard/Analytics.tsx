import { useState, useEffect } from 'react';
import { useWallet } from '../../context/WalletContext';
import { getDashboardAnalytics, type DashboardAnalytics } from '../../lib/services/analyticsService';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { format } from 'date-fns';
import {
  BarChart3,
  Package,
  ShoppingBag,
  Coins,
  Users,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';

const COLORS = ['#ff9815', '#1d0074', '#8B5CF6', '#EC4899', '#10B981'];

const Analytics = () => {
  const { address, isConnected, primaryWallet } = useWallet();
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    if (isConnected && address && primaryWallet?.connector) {
      loadAnalytics();
    }
  }, [isConnected, address, dateRange, primaryWallet]);

  const loadAnalytics = async () => {
    if (!address || !primaryWallet?.connector) return;
    
    setLoading(true);
    try {
      const dateRangeObj = getDateRange(dateRange);
      const data = await getDashboardAnalytics(
        primaryWallet.connector,
        address,
        dateRangeObj
      );
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDateRange = (range: '7d' | '30d' | '90d' | 'all') => {
    if (range === 'all') return undefined;
    
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - (range === '7d' ? 7 : range === '30d' ? 30 : 90));
    
    return {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    };
  };

  if (!isConnected || !address) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">
            Please connect your wallet to view analytics.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">No analytics data available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-black dark:text-white">
          Analytics Dashboard
        </h2>
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value as any)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="all">All time</option>
        </select>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <Package className="h-8 w-8 text-primary" />
            {analytics.revenue.revenueTrend === 'up' && (
              <TrendingUp className="h-5 w-5 text-green-500" />
            )}
            {analytics.revenue.revenueTrend === 'down' && (
              <TrendingDown className="h-5 w-5 text-red-500" />
            )}
            {analytics.revenue.revenueTrend === 'stable' && (
              <Minus className="h-5 w-5 text-gray-500" />
            )}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Products</p>
          <p className="text-2xl font-bold text-black dark:text-white">
            {analytics.overview.totalProducts}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <ShoppingBag className="h-8 w-8 text-primary mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Sales</p>
          <p className="text-2xl font-bold text-black dark:text-white">
            {analytics.overview.totalSales}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <Coins className="h-8 w-8 text-primary mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
          <p className="text-2xl font-bold text-black dark:text-white">
            ₦{analytics.overview.totalRevenue.toLocaleString()}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <BarChart3 className="h-8 w-8 text-primary mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Royalties</p>
          <p className="text-2xl font-bold text-black dark:text-white">
            {parseFloat(analytics.overview.totalRoyalties || '0').toFixed(2)} $IP
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <Users className="h-8 w-8 text-primary mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Customers</p>
          <p className="text-2xl font-bold text-black dark:text-white">
            {analytics.overview.activeCustomers}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Sales Volume Over Time */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            Sales Volume Over Time
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.sales.salesByDate}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => format(new Date(value), 'MMM dd')}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#ff9815"
                strokeWidth={2}
                name="Sales"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue by Product */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            Revenue by Product
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.sales.salesByProduct.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="productTitle" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#ff9815" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            Products by Category
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.products.productsByCategory}
                dataKey="count"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {analytics.products.productsByCategory.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Trend */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            Revenue Trend
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={analytics.revenue.revenueByPeriod}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#ff9815"
                fill="#ff9815"
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            Top Performing Products
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                    Product
                  </th>
                  <th className="text-right py-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                    Revenue
                  </th>
                </tr>
              </thead>
              <tbody>
                {analytics.revenue.revenueByProduct.slice(0, 5).map((product) => (
                  <tr
                    key={product.productId}
                    className="border-b border-gray-100 dark:border-gray-800"
                  >
                    <td className="py-2 text-sm text-black dark:text-white">
                      {product.title}
                    </td>
                    <td className="py-2 text-sm text-right font-medium text-black dark:text-white">
                      ₦{product.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            Customer Statistics
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Total Customers</span>
              <span className="font-semibold text-black dark:text-white">
                {analytics.customers.totalCustomers}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Repeat Customers</span>
              <span className="font-semibold text-black dark:text-white">
                {analytics.customers.repeatCustomers}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">New Customers</span>
              <span className="font-semibold text-black dark:text-white">
                {analytics.customers.newCustomers}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">
                Retention Rate
              </span>
              <span className="font-semibold text-black dark:text-white">
                {(analytics.customers.customerRetentionRate * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;

