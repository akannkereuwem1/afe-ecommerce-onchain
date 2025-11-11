import { createComposeDBClient, authenticateWithEthereum } from '../composedbClient';

/**
 * Order Service
 * 
 * Handles order management including creation, status updates, and queries
 */

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Completed' | 'Cancelled';

export interface Order {
  id?: string;
  orderId: string; // Unique order identifier
  sellerWalletAddress: string;
  buyerWalletAddress: string;
  productId: string;
  productTitle: string;
  productImageCid?: string;
  quantity: number;
  price: number;
  totalAmount: number;
  status: OrderStatus;
  shippingAddress?: string;
  notes?: string;
  statusHistory: OrderStatusUpdate[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderStatusUpdate {
  status: OrderStatus;
  timestamp: string;
  notes?: string;
}

export interface OrderInput {
  buyerWalletAddress: string;
  productId: string;
  productTitle: string;
  productImageCid?: string;
  quantity: number;
  price: number;
  shippingAddress?: string;
  notes?: string;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
}

/**
 * Create a new order
 */
export async function createOrder(
  ethereumProvider: any,
  sellerWalletAddress: string,
  orderInput: OrderInput
): Promise<Order> {
  const did = await authenticateWithEthereum(ethereumProvider, sellerWalletAddress);
  const composeClient = createComposeDBClient(did);

  const now = new Date().toISOString();
  const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const orderData: Order = {
    orderId,
    sellerWalletAddress,
    buyerWalletAddress: orderInput.buyerWalletAddress,
    productId: orderInput.productId,
    productTitle: orderInput.productTitle,
    productImageCid: orderInput.productImageCid,
    quantity: orderInput.quantity,
    price: orderInput.price,
    totalAmount: orderInput.price * orderInput.quantity,
    status: 'Pending',
    shippingAddress: orderInput.shippingAddress,
    notes: orderInput.notes,
    statusHistory: [{
      status: 'Pending',
      timestamp: now,
    }],
    createdAt: now,
    updatedAt: now,
  };

  const mutation = `
    mutation CreateOrder($content: OrderInput!) {
      createOrder(input: { content: $content }) {
        document {
          id
          orderId
          sellerWalletAddress
          buyerWalletAddress
          productId
          productTitle
          productImageCid
          quantity
          price
          totalAmount
          status
          shippingAddress
          notes
          statusHistory
          createdAt
          updatedAt
        }
      }
    }
  `;

  try {
    const result = await composeClient.executeQuery(mutation, {
      content: orderData,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    return data.createOrder?.document as Order;
  } catch (error) {
    console.error('Error creating order:', error);
    // Return order data even if ComposeDB fails (for development)
    return {
      ...orderData,
      id: `temp-${Date.now()}`,
    } as Order;
  }
}

/**
 * Get orders by seller wallet address
 */
export async function getOrdersBySeller(
  sellerWalletAddress: string,
  filters?: {
    status?: OrderStatus;
    startDate?: string;
    endDate?: string;
  }
): Promise<Order[]> {
  const query = `
    query GetOrdersBySeller($sellerWalletAddress: String!, $filters: OrderFiltersInput) {
      orderIndex(filters: { sellerWalletAddress: { equalTo: $sellerWalletAddress }, ...$filters }) {
        edges {
          node {
            id
            orderId
            sellerWalletAddress
            buyerWalletAddress
            productId
            productTitle
            productImageCid
            quantity
            price
            totalAmount
            status
            shippingAddress
            notes
            statusHistory
            createdAt
            updatedAt
          }
        }
      }
    }
  `;

  try {
    const composeClient = createComposeDBClient({} as any);
    
    const filterInput: any = {};
    if (filters?.status) {
      filterInput.status = { equalTo: filters.status };
    }

    const result = await composeClient.executeQuery(query, {
      sellerWalletAddress,
      filters: Object.keys(filterInput).length > 0 ? filterInput : undefined,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    const edges = data?.orderIndex?.edges || [];
    let orders = edges.map((edge: any) => edge.node as Order);

    // Filter by date range if provided
    if (filters?.startDate || filters?.endDate) {
      orders = orders.filter((order: Order) => {
        const orderDate = new Date(order.createdAt);
        if (filters.startDate && orderDate < new Date(filters.startDate)) {
          return false;
        }
        if (filters.endDate && orderDate > new Date(filters.endDate)) {
          return false;
        }
        return true;
      });
    }

    return orders;
  } catch (error) {
    console.error('Error getting orders by seller:', error);
    return [];
  }
}

/**
 * Get order by ID
 */
export async function getOrderById(orderId: string): Promise<Order | null> {
  const query = `
    query GetOrder($id: ID!) {
      node(id: $id) {
        ... on Order {
          id
          orderId
          sellerWalletAddress
          buyerWalletAddress
          productId
          productTitle
          productImageCid
          quantity
          price
          totalAmount
          status
          shippingAddress
          notes
          statusHistory
          createdAt
          updatedAt
        }
      }
    }
  `;

  try {
    const composeClient = createComposeDBClient({} as any);
    
    const result = await composeClient.executeQuery(query, {
      id: orderId,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    return data.node as Order | null;
  } catch (error) {
    console.error('Error getting order by ID:', error);
    return null;
  }
}

/**
 * Update order status
 * Valid transitions: Pending → Processing → Shipped → Completed
 */
export async function updateOrderStatus(
  ethereumProvider: any,
  sellerWalletAddress: string,
  orderId: string,
  newStatus: OrderStatus,
  notes?: string
): Promise<Order> {
  const did = await authenticateWithEthereum(ethereumProvider, sellerWalletAddress);
  const composeClient = createComposeDBClient(did);

  // Get existing order
  const existingOrder = await getOrderById(orderId);
  if (!existingOrder) {
    throw new Error('Order not found');
  }

  // Validate status transition
  const validTransitions: Record<OrderStatus, OrderStatus[]> = {
    Pending: ['Processing', 'Cancelled'],
    Processing: ['Shipped', 'Cancelled'],
    Shipped: ['Completed'],
    Completed: [],
    Cancelled: [],
  };

  const allowedStatuses = validTransitions[existingOrder.status];
  if (!allowedStatuses.includes(newStatus)) {
    throw new Error(`Invalid status transition from ${existingOrder.status} to ${newStatus}`);
  }

  // Update order
  const now = new Date().toISOString();
  const statusUpdate: OrderStatusUpdate = {
    status: newStatus,
    timestamp: now,
    notes,
  };

  const updatedStatusHistory = [...existingOrder.statusHistory, statusUpdate];

  const updatedData: Partial<Order> = {
    ...existingOrder,
    status: newStatus,
    statusHistory: updatedStatusHistory,
    updatedAt: now,
  };

  const mutation = `
    mutation UpdateOrder($id: ID!, $content: OrderInput!) {
      updateOrder(input: { id: $id, content: $content }) {
        document {
          id
          orderId
          sellerWalletAddress
          buyerWalletAddress
          productId
          productTitle
          productImageCid
          quantity
          price
          totalAmount
          status
          shippingAddress
          notes
          statusHistory
          createdAt
          updatedAt
        }
      }
    }
  `;

  try {
    const result = await composeClient.executeQuery(mutation, {
      id: orderId,
      content: updatedData,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    return data.updateOrder?.document as Order;
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
}

/**
 * Get order statistics for seller
 */
export async function getOrderStats(
  sellerWalletAddress: string,
  startDate?: string,
  endDate?: string
): Promise<OrderStats> {
  const orders = await getOrdersBySeller(sellerWalletAddress, {
    startDate,
    endDate,
  });

  const stats: OrderStats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === 'Pending').length,
    processingOrders: orders.filter((o) => o.status === 'Processing').length,
    shippedOrders: orders.filter((o) => o.status === 'Shipped').length,
    completedOrders: orders.filter((o) => o.status === 'Completed').length,
    cancelledOrders: orders.filter((o) => o.status === 'Cancelled').length,
    totalRevenue: orders
      .filter((o) => o.status === 'Completed')
      .reduce((sum, o) => sum + o.totalAmount, 0),
    averageOrderValue: 0,
  };

  if (stats.totalOrders > 0) {
    stats.averageOrderValue = stats.totalRevenue / stats.completedOrders || 0;
  }

  return stats;
}

