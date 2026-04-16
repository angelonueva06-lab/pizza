export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'on the way' | 'delivered';

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  image: string;
  isAvailable: boolean;
  inventoryCount: number;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  totalAmount: number;
  deliveryFee: number;
  address: string;
  phone: string;
  createdAt: any;
  items: OrderItem[];
}

export interface DeliverySettings {
  baseFee: number;
  freeDeliveryThreshold: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'admin' | 'user' | 'rider';
}
