import { useState, useEffect } from 'react';
import { useWallet } from '../../context/WalletContext';
import {
  getOrdersBySeller,
  updateOrderStatus,
  type Order,
  type OrderStatus,
} from '../../lib/services/orderService';
import { getProductImageURL } from '../../lib/services/productService';
import { format } from 'date-fns';
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Truck,
  Package,
  X,
} from 'lucide-react';

const Orders = () => {
  const { address, isConnected, primaryWallet } = useWallet();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isConnected && address) {
      loadOrders();
    }
  }, [isConnected, address]);

  const loadOrders = async () => {
    if (!address) return;
    
    setLoading(true);
    try {
      const sellerOrders = await getOrdersBySeller(address);
      setOrders(sellerOrders);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus) => {
    if (!address || !primaryWallet?.connector) return;
    
    setUpdatingStatus(orderId);
    try {
      await updateOrderStatus(primaryWallet.connector, address, orderId, newStatus);
      await loadOrders();
      if (selectedOrder?.id === orderId) {
        const updated = await getOrdersBySeller(address);
        const updatedOrder = updated.find((o) => o.id === orderId);
        if (updatedOrder) setSelectedOrder(updatedOrder);
      }
    } catch (error: any) {
      console.error('Error updating order status:', error);
      alert(`Failed to update order status: ${error.message}`);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.buyerWalletAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.productTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusConfig: Record<OrderStatus, { label: string; icon: any; color: string }> = {
    Pending: {
      label: 'Pending',
      icon: Clock,
      color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400',
    },
    Processing: {
      label: 'Processing',
      icon: Package,
      color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400',
    },
    Shipped: {
      label: 'Shipped',
      icon: Truck,
      color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400',
    },
    Completed: {
      label: 'Completed',
      icon: CheckCircle,
      color: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400',
    },
    Cancelled: {
      label: 'Cancelled',
      icon: X,
      color: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400',
    },
  };

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const transitions: Record<OrderStatus, OrderStatus[]> = {
      Pending: ['Processing', 'Cancelled'],
      Processing: ['Shipped', 'Cancelled'],
      Shipped: ['Completed'],
      Completed: [],
      Cancelled: [],
    };
    return transitions[currentStatus]?.[0] || null;
  };

  if (!isConnected || !address) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">
            Please connect your wallet to view orders.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">Orders</h2>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by order ID, buyer, or product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="pl-10 pr-8 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Status</option>
              {Object.keys(statusConfig).map((status) => (
                <option key={status} value={status}>
                  {statusConfig[status as OrderStatus].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Loading orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center">
          <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-black dark:text-white mb-2">
            No orders found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {orders.length === 0
              ? 'You don\'t have any orders yet'
              : 'Try adjusting your search or filters'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Buyer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredOrders.map((order) => {
                const StatusIcon = statusConfig[order.status].icon;
                const nextStatus = getNextStatus(order.status);
                
                return (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-medium text-black dark:text-white">
                        {order.orderId}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {order.productImageCid && (
                          <img
                            src={getProductImageURL(order.productImageCid)}
                            alt={order.productTitle}
                            className="w-10 h-10 rounded object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://via.placeholder.com/40x40?text=No+Image';
                            }}
                          />
                        )}
                        <p className="text-sm text-black dark:text-white">
                          {order.productTitle}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                        {order.buyerWalletAddress.slice(0, 6)}...
                        {order.buyerWalletAddress.slice(-4)}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-semibold text-black dark:text-white">
                        ₦{order.totalAmount.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Qty: {order.quantity}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig[order.status].color}`}
                      >
                        <StatusIcon className="h-3 w-3" />
                        {statusConfig[order.status].label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {format(new Date(order.createdAt), 'MMM dd, yyyy')}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {nextStatus && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusUpdate(order.id!, nextStatus);
                          }}
                          disabled={updatingStatus === order.id}
                          className="bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                        >
                          {updatingStatus === order.id ? 'Updating...' : `Mark as ${nextStatus}`}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-black dark:text-white">
                  Order Details
                </h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Order Info */}
              <div>
                <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Order Information
                </h4>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Order ID</span>
                    <span className="font-mono text-black dark:text-white">
                      {selectedOrder.orderId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Status</span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        statusConfig[selectedOrder.status].color
                      }`}
                    >
                      {(() => {
                        const StatusIcon = statusConfig[selectedOrder.status].icon;
                        return <StatusIcon className="h-3 w-3" />;
                      })()}
                      {statusConfig[selectedOrder.status].label}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Date</span>
                    <span className="text-black dark:text-white">
                      {format(new Date(selectedOrder.createdAt), 'PPpp')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Product Info */}
              <div>
                <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Product
                </h4>
                <div className="flex items-center gap-4">
                  {selectedOrder.productImageCid && (
                    <img
                      src={getProductImageURL(selectedOrder.productImageCid)}
                      alt={selectedOrder.productTitle}
                      className="w-20 h-20 rounded object-cover"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-black dark:text-white">
                      {selectedOrder.productTitle}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Quantity: {selectedOrder.quantity}
                    </p>
                    <p className="text-lg font-bold text-primary">
                      ₦{selectedOrder.totalAmount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Buyer Info */}
              <div>
                <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Buyer
                </h4>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                  <p className="font-mono text-black dark:text-white">
                    {selectedOrder.buyerWalletAddress}
                  </p>
                </div>
              </div>

              {/* Shipping Info */}
              {selectedOrder.shippingAddress && (
                <div>
                  <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                    Shipping Address
                  </h4>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                    <p className="text-black dark:text-white">
                      {selectedOrder.shippingAddress}
                    </p>
                  </div>
                </div>
              )}

              {/* Status History */}
              <div>
                <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Status History
                </h4>
                <div className="space-y-2">
                  {selectedOrder.statusHistory.map((update, index) => {
                    const StatusIcon = statusConfig[update.status].icon;
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 rounded-lg p-3"
                      >
                        <StatusIcon className="h-5 w-5 text-gray-400" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-black dark:text-white">
                            {statusConfig[update.status].label}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {format(new Date(update.timestamp), 'PPpp')}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              {getNextStatus(selectedOrder.status) && (
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => {
                      const nextStatus = getNextStatus(selectedOrder.status);
                      if (nextStatus) {
                        handleStatusUpdate(selectedOrder.id!, nextStatus);
                      }
                    }}
                    disabled={updatingStatus === selectedOrder.id}
                    className="w-full bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white px-4 py-3 rounded-lg font-display font-semibold transition-colors"
                  >
                    {updatingStatus === selectedOrder.id
                      ? 'Updating...'
                      : `Mark as ${getNextStatus(selectedOrder.status)}`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


export default Orders;

