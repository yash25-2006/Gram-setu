export type UserRole = 'CUSTOMER' | 'RESTAURANT_OWNER' | 'RESTAURANT_STAFF' | 'DELIVERY_PARTNER' | 'ADMIN';

export type Language = 'EN' | 'HI' | 'MR' | 'TE' | 'TA' | 'KN' | 'BN' | 'GU';

export type BusinessType = 'RESTAURANT' | 'HOME_KITCHEN' | 'TIFFIN_SERVICE' | 'SWEET_SHOP' | 'GROCERY_ESSENTIALS';

export type AddressType = 'HOME' | 'WORK' | 'SHOP' | 'FARM' | 'OTHER';

export type OrderStatus =
  | 'PLACED'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REJECTED'
  | 'FAILED';

export type PaymentMethod = 'CASH_ON_DELIVERY' | 'UPI';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface FinancialBreakdownInput {
  itemTotal: number;
  deliveryFee: number;
  commissionPercentage?: number;
  taxesAndCharges?: number;
}

export interface FinancialBreakdownResult {
  itemTotal: number;
  deliveryFee: number;
  platformCommission: number;
  restaurantEarning: number;
  deliveryPartnerEarning: number;
  taxesAndCharges: number;
  totalAmount: number;
}
