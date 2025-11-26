import { Order, CreateOrderRequest, OrderStatus, Product } from '../types';
import { menuService } from './menuService';

const STORAGE_KEY = 'sopachuy_orders';

const getOrders = async (): Promise<Order[]> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

const createOrder = async (request: CreateOrderRequest): Promise<Order> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const orders = await getOrders();
  
  // Fetch products to get current prices and details
  const products = await menuService.getProducts();
  
  let total = 0;
  const orderItems = request.items.map(item => {
    const product = products.find(p => p.id === item.productId);
    const price = product ? product.price : 0;
    total += price * item.quantity;
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      productId: item.productId,
      product,
      quantity: item.quantity,
      specialInstructions: item.specialInstructions,
      isTakeaway: item.isTakeaway || false,
      price
    };
  });

  const newOrder: Order = {
    id: generateOrderId(orders),
    tableNumber: request.tableNumber,
    waiterId: request.waiterId,
    waiterName: request.waiterName,
    items: orderItems,
    status: 'pending',
    total,
    notes: request.notes,
    paymentMethod: request.paymentMethod,
    amountPaid: request.amountPaid,
    change: request.change,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  orders.unshift(newOrder); // Add to beginning
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  return newOrder;
};

const updateOrderStatus = async (id: string, status: OrderStatus): Promise<Order> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const orders = await getOrders();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) throw new Error('Order not found');

  const updatedOrder = { 
    ...orders[index], 
    status, 
    updatedAt: new Date().toISOString() 
  };
  orders[index] = updatedOrder;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  return updatedOrder;
};

const generateOrderId = (orders: Order[]): string => {
  // Simple incremental ID or timestamp based
  const count = orders.length + 1;
  return `#${count.toString().padStart(4, '0')}`;
};

export const orderService = {
  getOrders,
  createOrder,
  updateOrderStatus
};
