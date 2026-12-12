export type UserRole = 'CUSTOMER' | 'RESTAURANT_OWNER' | 'RESTAURANT_STAFF' | 'DELIVERY_PARTNER' | 'ADMIN';
export type LoginRoleType = 'CUSTOMER' | 'RESTAURANT_OWNER' | 'DELIVERY_PARTNER' | 'ADMIN';

export type Language = 'EN' | 'HI' | 'MR';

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

export interface User {
  id: string;
  phoneNumber: string;
  role: UserRole;
  preferredLanguage: Language;
  fullName?: string;
  email?: string;
  walletBalance?: number;
  addresses?: Address[];
  defaultAddress?: Address | null;
}

export interface Village {
  id: string;
  name: string;
  localName?: string;
  taluka: string;
  district: string;
  state: string;
  pincode: string;
  isActive: boolean;
  latitude?: number;
  longitude?: number;
}

export interface Address {
  id: string;
  userId: string;
  villageId: string;
  landmark: string;
  directions: string;
  houseIdentifier?: string;
  contactPersonName?: string;
  contactPhoneNumber?: string;
  addressType: AddressType;
  isDefault: boolean;
  village: Village;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  localName?: string;
  description?: string;
  price: number;
  isAvailable: boolean;
  isVeg: boolean;
  imageUrl?: string;
  isTiffinEligible: boolean;
  prepTimeMinutes: number;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  localName?: string;
  displayOrder: number;
  isActive: boolean;
  items: MenuItem[];
}

export interface Restaurant {
  id: string;
  name: string;
  businessType: BusinessType;
  description?: string;
  phone: string;
  landmarkAddress: string;
  village: Village;
  isOpen: boolean;
  pureVeg: boolean;
  openingTime?: string;
  closingTime?: string;
  imageBannerUrl?: string;
  rating: number | null;
  totalReviews: number;
  deliveryFee: number;
  estimatedDeliveryMinutes: number;
  minOrderAmount?: number;
  commissionPercentage?: number;
  fssaiNumber?: string;
  categories?: MenuCategory[];
  servedVillages?: Village[];
}

export interface CartItem {
  id: string;
  menuItemId: string;
  name: string;
  localName?: string;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
  quantity: number;
  specialInstructions?: string;
  subtotal: number;
}

export interface CartData {
  id: string | null;
  restaurant: {
    id: string;
    name: string;
    isOpen: boolean;
    village?: Village;
  } | null;
  items: CartItem[];
  itemTotal: number;
  deliveryFee: number;
  taxesAndCharges: number;
  totalAmount: number;
  itemCount: number;
  hasUnavailableItems?: boolean;
}

export interface TimelineStage {
  stage: OrderStatus;
  label: string;
  isCompleted: boolean;
  isCurrent: boolean;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  itemName: string;
  itemPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  restaurantId: string;
  deliveryAddressId: string;
  status: OrderStatus;
  itemTotal: number;
  deliveryFee: number;
  platformCommission: number;
  restaurantEarning: number;
  deliveryPartnerEarning: number;
  taxesAndCharges: number;
  totalAmount: number;
  paymentMethod: 'CASH_ON_DELIVERY' | 'UPI';
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  cancellationReason?: string;
  customerNotes?: string;
  createdAt: string;
  updatedAt: string;
  restaurant: {
    id: string;
    name: string;
    phone: string;
    landmarkAddress: string;
    village: Village;
  };
  deliveryAddress: Address;
  orderItems: OrderItem[];
  timeline?: TimelineStage[];
  delivery?: {
    otpVerificationCode?: string;
    deliveryPartner?: {
      user: { phoneNumber: string };
    };
  };
}

export interface FinancialBreakdown {
  itemTotal: number;
  deliveryFee: number;
  platformCommission: number;
  restaurantEarning: number;
  deliveryPartnerEarning: number;
  taxesAndCharges: number;
  totalAmount: number;
}
