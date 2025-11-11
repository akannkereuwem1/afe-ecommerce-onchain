import { getProductsBySeller } from './productService';
import { getOrdersBySeller } from './orderService';
import { getRoyaltyStats } from './royaltyService';

/**
 * Analytics Service
 * 
 * Aggregates data from multiple sources to provide analytics
 */

export interface SalesAnalytics {
  totalSales: number;
  totalRevenue: number;
  averageOrderValue: number;
  salesByDate: { date: string; sales: number; revenue: number }[];
  salesByProduct: { productId: string; productTitle: string; sales: number; revenue: number }[];
}

export interface ProductAnalytics {
  totalProducts: number;
  activeProducts: number;
  productsByCategory: { category: string; count: number }[];
  topProducts: { productId: string; title: string; views: number; sales: number }[];
}

export interface RevenueAnalytics {
  totalRevenue: number;
  revenueByPeriod: { period: string; revenue: number }[];
  revenueByProduct: { productId: string; title: string; revenue: number }[];
  revenueTrend: 'up' | 'down' | 'stable';
}

export interface CustomerAnalytics {
  totalCustomers: number;
  repeatCustomers: number;
  newCustomers: number;
  averageOrderFrequency: number;
  customerRetentionRate: number;
}

export interface RoyaltyAnalytics {
  totalRoyalties: string;
  royaltiesByDate: { date: string; amount: string }[];
  royaltiesByIP: { ipId: string; ipName: string; amount: string }[];
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

/**
 * Get sales analytics
 */
export async function getSalesAnalytics(
  sellerWalletAddress: string,
  dateRange?: DateRange
): Promise<SalesAnalytics> {
  const orders = await getOrdersBySeller(sellerWalletAddress, {
    startDate: dateRange?.startDate,
    endDate: dateRange?.endDate,
  });

  const completedOrders = orders.filter((o) => o.status === 'Completed');
  const totalSales = completedOrders.length;
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const averageOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;

  // Group sales by date
  const salesByDateMap = new Map<string, { sales: number; revenue: number }>();
  completedOrders.forEach((order) => {
    const date = new Date(order.createdAt).toISOString().split('T')[0];
    const existing = salesByDateMap.get(date) || { sales: 0, revenue: 0 };
    salesByDateMap.set(date, {
      sales: existing.sales + 1,
      revenue: existing.revenue + order.totalAmount,
    });
  });

  const salesByDate = Array.from(salesByDateMap.entries())
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Group sales by product
  const salesByProductMap = new Map<
    string,
    { productTitle: string; sales: number; revenue: number }
  >();
  completedOrders.forEach((order) => {
    const existing = salesByProductMap.get(order.productId) || {
      productTitle: order.productTitle,
      sales: 0,
      revenue: 0,
    };
    salesByProductMap.set(order.productId, {
      productTitle: existing.productTitle,
      sales: existing.sales + order.quantity,
      revenue: existing.revenue + order.totalAmount,
    });
  });

  const salesByProduct = Array.from(salesByProductMap.entries()).map(
    ([productId, data]) => ({
      productId,
      ...data,
    })
  );

  return {
    totalSales,
    totalRevenue,
    averageOrderValue,
    salesByDate,
    salesByProduct,
  };
}

/**
 * Get product analytics
 */
export async function getProductAnalytics(
  sellerWalletAddress: string
): Promise<ProductAnalytics> {
  const products = await getProductsBySeller(sellerWalletAddress);
  const totalProducts = products.length;
  const activeProducts = products.length; // In production, filter by active status

  // Group products by category
  const productsByCategoryMap = new Map<string, number>();
  products.forEach((product) => {
    const category = product.category || 'Uncategorized';
    productsByCategoryMap.set(
      category,
      (productsByCategoryMap.get(category) || 0) + 1
    );
  });

  const productsByCategory = Array.from(productsByCategoryMap.entries()).map(
    ([category, count]) => ({ category, count })
  );

  // Top products (would need view/sales data)
  const topProducts = products.slice(0, 10).map((product) => ({
    productId: product.id || '',
    title: product.title,
    views: 0, // Would need to track views
    sales: 0, // Would need to aggregate from orders
  }));

  return {
    totalProducts,
    activeProducts,
    productsByCategory,
    topProducts,
  };
}

/**
 * Get revenue analytics
 */
export async function getRevenueAnalytics(
  sellerWalletAddress: string,
  dateRange?: DateRange
): Promise<RevenueAnalytics> {
  const salesAnalytics = await getSalesAnalytics(sellerWalletAddress, dateRange);
  const totalRevenue = salesAnalytics.totalRevenue;

  // Group revenue by period (weekly, monthly, etc.)
  const revenueByPeriodMap = new Map<string, number>();
  salesAnalytics.salesByDate.forEach(({ date, revenue }) => {
    // Group by week
    const dateObj = new Date(date);
    const weekStart = new Date(dateObj);
    weekStart.setDate(dateObj.getDate() - dateObj.getDay());
    const period = weekStart.toISOString().split('T')[0];
    
    revenueByPeriodMap.set(
      period,
      (revenueByPeriodMap.get(period) || 0) + revenue
    );
  });

  const revenueByPeriod = Array.from(revenueByPeriodMap.entries())
    .map(([period, revenue]) => ({ period, revenue }))
    .sort((a, b) => a.period.localeCompare(b.period));

  // Revenue by product
  const revenueByProduct = salesAnalytics.salesByProduct.map((sp) => ({
    productId: sp.productId,
    title: sp.productTitle,
    revenue: sp.revenue,
  }));

  // Calculate trend (compare last two periods)
  let revenueTrend: 'up' | 'down' | 'stable' = 'stable';
  if (revenueByPeriod.length >= 2) {
    const lastPeriod = revenueByPeriod[revenueByPeriod.length - 1].revenue;
    const prevPeriod = revenueByPeriod[revenueByPeriod.length - 2].revenue;
    if (lastPeriod > prevPeriod * 1.1) {
      revenueTrend = 'up';
    } else if (lastPeriod < prevPeriod * 0.9) {
      revenueTrend = 'down';
    }
  }

  return {
    totalRevenue,
    revenueByPeriod,
    revenueByProduct,
    revenueTrend,
  };
}

/**
 * Get customer analytics
 */
export async function getCustomerAnalytics(
  sellerWalletAddress: string,
  dateRange?: DateRange
): Promise<CustomerAnalytics> {
  const orders = await getOrdersBySeller(sellerWalletAddress, {
    startDate: dateRange?.startDate,
    endDate: dateRange?.endDate,
  });

  // Get unique customers
  const customerSet = new Set(orders.map((o) => o.buyerWalletAddress));
  const totalCustomers = customerSet.size;

  // Count orders per customer
  const customerOrderCounts = new Map<string, number>();
  orders.forEach((order) => {
    customerOrderCounts.set(
      order.buyerWalletAddress,
      (customerOrderCounts.get(order.buyerWalletAddress) || 0) + 1
    );
  });

  const repeatCustomers = Array.from(customerOrderCounts.values()).filter(
    (count) => count > 1
  ).length;

  const newCustomers = totalCustomers - repeatCustomers;

  // Calculate average order frequency
  const totalOrders = orders.length;
  const averageOrderFrequency =
    totalCustomers > 0 ? totalOrders / totalCustomers : 0;

  // Calculate retention rate (customers with >1 order / total customers)
  const customerRetentionRate =
    totalCustomers > 0 ? repeatCustomers / totalCustomers : 0;

  return {
    totalCustomers,
    repeatCustomers,
    newCustomers,
    averageOrderFrequency,
    customerRetentionRate,
  };
}

/**
 * Get royalty analytics
 */
export async function getRoyaltyAnalytics(
  walletClient: any,
  sellerWalletAddress: string,
  _dateRange?: DateRange
): Promise<RoyaltyAnalytics> {
  // This would integrate with royalty service
  // For now, return placeholder data
  
  const royaltyStats = await getRoyaltyStats(walletClient, sellerWalletAddress);
  
  return {
    totalRoyalties: royaltyStats.totalClaimed,
    royaltiesByDate: [], // Would need to query historical claims
    royaltiesByIP: [], // Would need to query by IP asset
  };
}

/**
 * Get comprehensive dashboard analytics
 */
export interface DashboardAnalytics {
  sales: SalesAnalytics;
  products: ProductAnalytics;
  revenue: RevenueAnalytics;
  customers: CustomerAnalytics;
  royalties: RoyaltyAnalytics;
  overview: {
    totalProducts: number;
    totalSales: number;
    totalRevenue: number;
    totalRoyalties: string;
    activeCustomers: number;
  };
}

export async function getDashboardAnalytics(
  walletClient: any,
  sellerWalletAddress: string,
  dateRange?: DateRange
): Promise<DashboardAnalytics> {
  const [sales, products, revenue, customers, royalties] =
    await Promise.all([
      getSalesAnalytics(sellerWalletAddress, dateRange),
      getProductAnalytics(sellerWalletAddress),
      getRevenueAnalytics(sellerWalletAddress, dateRange),
      getCustomerAnalytics(sellerWalletAddress, dateRange),
      getRoyaltyAnalytics(walletClient, sellerWalletAddress, dateRange),
    ]);

  return {
    sales,
    products,
    revenue,
    customers,
    royalties,
    overview: {
      totalProducts: products.totalProducts,
      totalSales: sales.totalSales,
      totalRevenue: revenue.totalRevenue,
      totalRoyalties: royalties.totalRoyalties,
      activeCustomers: customers.totalCustomers,
    },
  };
}

