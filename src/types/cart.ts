import type { IsoDateTimeString, VndAmount } from './common';

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  updatedAt?: IsoDateTimeString;
}

export interface DemoOrderItem {
  productId: string;
  productName: string;
  unitPrice: VndAmount;
  quantity: number;
  lineTotal: VndAmount;
}

export interface DemoOrderCustomerInfo {
  recipientName: string;
  phone: string;
  address: string;
  email?: string;
  note?: string;
  paymentMethod: string;
}

export interface DemoOrder {
  id: string;
  items: CartItem[];
  orderItems?: DemoOrderItem[];
  /** Product subtotal in integer VND (customer spec ends at product subtotal). */
  total: VndAmount;
  customer?: DemoOrderCustomerInfo;
  createdAt: IsoDateTimeString | string;
  status: 'demo';
}
