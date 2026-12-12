import fs from 'fs';
import path from 'path';

export interface SamplePlatformConfig {
  key: string;
  value: string;
  description?: string;
}

export interface SampleVillage {
  id: string;
  name: string;
  localName?: string;
  taluka: string;
  district: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  isActive: boolean;
}

export interface SampleServiceArea {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  villageIds: string[];
}

export interface SampleUser {
  id: string;
  phoneNumber: string;
  role: 'CUSTOMER' | 'RESTAURANT_OWNER' | 'RESTAURANT_STAFF' | 'DELIVERY_PARTNER' | 'ADMIN';
  preferredLanguage: 'EN' | 'HI' | 'MR';
  isVerified: boolean;
  fullName: string;
  email?: string;
  deliveryPartner?: {
    vehicleType: 'BICYCLE' | 'SCOOTER' | 'MOTORCYCLE' | 'AUTO_RICKSHAW' | 'ELECTRIC_VEHICLE';
    vehicleNumber?: string;
    drivingLicenseNumber?: string;
    isOnline: boolean;
    isApproved: boolean;
    currentServiceAreaId: string;
    rating?: number;
    totalDeliveries?: number;
  };
  defaultAddress?: {
    id: string;
    villageId: string;
    landmark: string;
    directions: string;
    houseIdentifier?: string;
    contactPersonName?: string;
    contactPhoneNumber?: string;
    isDefault: boolean;
    addressType: 'HOME' | 'WORK' | 'SHOP' | 'FARM' | 'OTHER';
  };
}

export interface SampleRestaurant {
  id: string;
  name: string;
  businessType: 'RESTAURANT' | 'HOME_KITCHEN' | 'TIFFIN_SERVICE' | 'SWEET_SHOP' | 'GROCERY_ESSENTIALS';
  description?: string;
  phone: string;
  ownerPhone: string;
  villageId: string;
  landmarkAddress: string;
  isOpen: boolean;
  isApproved: boolean;
  commissionPercentage: number;
  pureVeg: boolean;
  openingTime?: string;
  closingTime?: string;
  rating?: number;
  totalReviews?: number;
  serviceAreas?: Array<{
    serviceAreaId: string;
    estimatedDeliveryMinutes: number;
    minOrderAmount: number;
    deliveryFeeOverride?: number;
  }>;
}

export interface SampleMenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  localName?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface SampleMenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  localName?: string;
  description?: string;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
  isTiffinEligible: boolean;
  prepTimeMinutes: number;
}

export interface SampleOrder {
  id: string;
  orderNumber: string;
  customerPhone: string;
  restaurantId: string;
  addressId: string;
  status: string;
  itemTotal: number;
  deliveryFee: number;
  platformCommission: number;
  restaurantEarning: number;
  deliveryPartnerEarning: number;
  taxesAndCharges: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  customerNotes?: string;
  items: Array<{
    menuItemId: string;
    itemName: string;
    itemPrice: number;
    quantity: number;
    subtotal: number;
  }>;
  delivery?: {
    riderPhone?: string;
    status: string;
    otpCode: string;
    isOtpVerified: boolean;
    deliveryFee: number;
  };
}

export interface SampleComplaint {
  id: string;
  customerPhone: string;
  orderId?: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  resolutionNotes?: string;
}

function loadJsonFile<T>(filename: string): T {
  // Look in root data/sample/ first, fallback to server/data/sample/
  const possiblePaths = [
    path.resolve(__dirname, '../../../data/sample', filename),
    path.resolve(__dirname, '../../data/sample', filename),
    path.resolve(process.cwd(), '../data/sample', filename),
    path.resolve(process.cwd(), 'data/sample', filename),
  ];

  for (const filePath of possiblePaths) {
    if (fs.existsSync(filePath)) {
      try {
        const raw = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(raw) as T;
      } catch (err) {
        console.error(`Error parsing JSON file ${filePath}:`, err);
      }
    }
  }

  throw new Error(`Sample data file not found: ${filename}`);
}

export const sampleDataLoader = {
  getPlatformConfigs: (): SamplePlatformConfig[] => loadJsonFile<SamplePlatformConfig[]>('platformConfig.json'),
  getVillages: (): SampleVillage[] => loadJsonFile<SampleVillage[]>('villages.json'),
  getServiceAreas: (): SampleServiceArea[] => loadJsonFile<SampleServiceArea[]>('serviceAreas.json'),
  getUsers: (): SampleUser[] => loadJsonFile<SampleUser[]>('users.json'),
  getRestaurants: (): SampleRestaurant[] => loadJsonFile<SampleRestaurant[]>('restaurants.json'),
  getMenuCategories: (): SampleMenuCategory[] => loadJsonFile<SampleMenuCategory[]>('menuCategories.json'),
  getMenuItems: (): SampleMenuItem[] => loadJsonFile<SampleMenuItem[]>('menuItems.json'),
  getOrders: (): SampleOrder[] => loadJsonFile<SampleOrder[]>('orders.json'),
  getComplaints: (): SampleComplaint[] => loadJsonFile<SampleComplaint[]>('complaints.json'),
  getDemoAccounts: (): Record<string, unknown[]> => loadJsonFile<Record<string, unknown[]>>('demoAccounts.json'),
};
