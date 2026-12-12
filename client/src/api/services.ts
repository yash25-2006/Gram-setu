import { apiClient } from './client.ts';
import {
  Restaurant,
  CartData,
  Address,
  Order,
  User,
  Language,
} from '../types/index.ts';

// ----------------- Auth Services -----------------
export const requestOtpApi = async (phoneNumber: string) => {
  const response = await apiClient.post('/auth/request-otp', { phoneNumber });
  return response.data;
};

export const verifyOtpApi = async (
  phoneNumber: string,
  otp: string,
  preferredLanguage?: Language,
  fullName?: string
) => {
  const response = await apiClient.post('/auth/verify-otp', {
    phoneNumber,
    otp,
    preferredLanguage,
    fullName,
  });
  return response.data;
};

export const getMeApi = async (): Promise<{ success: boolean; data: User }> => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

export const updateProfileApi = async (data: {
  fullName?: string;
  preferredLanguage?: Language;
  email?: string;
  alternatePhoneNumber?: string;
}) => {
  const response = await apiClient.put('/auth/profile', data);
  return response.data;
};

// ----------------- Village Services -----------------
export const getVillagesApi = async (params?: { district?: string; taluka?: string }) => {
  const response = await apiClient.get('/villages', { params });
  return response.data;
};

export const getVillageByIdApi = async (id: string) => {
  const response = await apiClient.get(`/villages/${id}`);
  return response.data;
};

// ----------------- Restaurant Services -----------------
export const getRestaurantsApi = async (params?: {
  villageId?: string;
  search?: string;
  category?: string;
  isVeg?: boolean;
  page?: number;
  limit?: number;
}): Promise<{
  success: boolean;
  data: Restaurant[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> => {
  const response = await apiClient.get('/restaurants', { params });
  return response.data;
};

export const getRestaurantByIdApi = async (id: string): Promise<{ success: boolean; data: Restaurant }> => {
  const response = await apiClient.get(`/restaurants/${id}`);
  return response.data;
};

// ----------------- Cart Services -----------------
export const getCartApi = async (): Promise<{ success: boolean; data: CartData }> => {
  const response = await apiClient.get('/cart');
  return response.data;
};

export const addItemToCartApi = async (data: {
  menuItemId: string;
  quantity?: number;
  specialInstructions?: string;
  clearExistingIfConflict?: boolean;
}): Promise<{ success: boolean; data: CartData }> => {
  const response = await apiClient.post('/cart/items', data);
  return response.data;
};

export const updateCartItemApi = async (
  itemId: string,
  quantity: number,
  specialInstructions?: string
): Promise<{ success: boolean; data: CartData }> => {
  const response = await apiClient.patch(`/cart/items/${itemId}`, {
    quantity,
    specialInstructions,
  });
  return response.data;
};

export const removeCartItemApi = async (itemId: string): Promise<{ success: boolean; data: CartData }> => {
  const response = await apiClient.delete(`/cart/items/${itemId}`);
  return response.data;
};

export const clearCartApi = async (): Promise<{ success: boolean }> => {
  const response = await apiClient.delete('/cart');
  return response.data;
};

// ----------------- Address Services -----------------
export const getAddressesApi = async (): Promise<{ success: boolean; data: Address[] }> => {
  const response = await apiClient.get('/addresses');
  return response.data;
};

export const createAddressApi = async (data: {
  villageId: string;
  landmark: string;
  directions: string;
  houseIdentifier?: string;
  contactPersonName?: string;
  contactPhoneNumber?: string;
  addressType?: string;
  isDefault?: boolean;
}): Promise<{ success: boolean; data: Address }> => {
  const response = await apiClient.post('/addresses', data);
  return response.data;
};

export const updateAddressApi = async (id: string, data: Partial<Address>) => {
  const response = await apiClient.patch(`/addresses/${id}`, data);
  return response.data;
};

export const deleteAddressApi = async (id: string) => {
  const response = await apiClient.delete(`/addresses/${id}`);
  return response.data;
};

// ----------------- Order Services -----------------
export const createOrderApi = async (data: {
  deliveryAddressId: string;
  paymentMethod?: 'CASH_ON_DELIVERY' | 'UPI';
  customerNotes?: string;
}): Promise<{ success: boolean; message: string; data: Order }> => {
  const response = await apiClient.post('/orders', data);
  return response.data;
};

export const getMyOrdersApi = async (params?: { page?: number; limit?: number }) => {
  const response = await apiClient.get('/orders/my', { params });
  return response.data;
};

export const getOrderByIdApi = async (id: string): Promise<{ success: boolean; data: Order }> => {
  const response = await apiClient.get(`/orders/${id}`);
  return response.data;
};

// =========================================================================
// PHASE 3: RESTAURANT / SELLER PORTAL APIs
// =========================================================================

export const getMyRestaurantApi = async () => {
  const response = await apiClient.get('/portal/restaurant/my');
  return response.data;
};

export const updateMyRestaurantApi = async (data: {
  name?: string;
  description?: string;
  phone?: string;
  landmarkAddress?: string;
  openingTime?: string;
  closingTime?: string;
  pureVeg?: boolean;
  businessType?: string;
  fssaiNumber?: string;
  imageBannerUrl?: string;
}) => {
  const response = await apiClient.patch('/portal/restaurant/my', data);
  return response.data;
};

export const uploadDishPhotoApi = async (data: { image: string; fileName?: string }) => {
  const response = await apiClient.post('/portal/restaurant/upload-photo', data);
  return response.data;
};

export const getRestaurantDashboardApi = async () => {
  const response = await apiClient.get('/portal/restaurant/dashboard');
  return response.data;
};

export const toggleRestaurantOpenStatusApi = async () => {
  const response = await apiClient.patch('/portal/restaurant/toggle-status');
  return response.data;
};

export const getRestaurantOrdersApi = async (params?: { status?: string; page?: number; limit?: number }) => {
  const response = await apiClient.get('/portal/restaurant/orders', { params });
  return response.data;
};

export const acceptOrderApi = async (orderId: string) => {
  const response = await apiClient.post(`/portal/restaurant/orders/${orderId}/accept`);
  return response.data;
};

export const rejectOrderApi = async (orderId: string, reason?: string) => {
  const response = await apiClient.post(`/portal/restaurant/orders/${orderId}/reject`, { reason });
  return response.data;
};

export const startPreparingOrderApi = async (orderId: string, prepTimeMinutes = 20) => {
  const response = await apiClient.post(`/portal/restaurant/orders/${orderId}/prepare`, { prepTimeMinutes });
  return response.data;
};

export const markOrderReadyApi = async (orderId: string) => {
  const response = await apiClient.post(`/portal/restaurant/orders/${orderId}/ready`);
  return response.data;
};

// Menu Category & Item Management
export const createCategoryApi = async (data: { name: string; localName?: string; displayOrder?: number }) => {
  const response = await apiClient.post('/portal/restaurant/categories', data);
  return response.data;
};

export const updateCategoryApi = async (categoryId: string, data: { name?: string; localName?: string; isActive?: boolean }) => {
  const response = await apiClient.patch(`/portal/restaurant/categories/${categoryId}`, data);
  return response.data;
};

export const deleteCategoryApi = async (categoryId: string) => {
  const response = await apiClient.delete(`/portal/restaurant/categories/${categoryId}`);
  return response.data;
};

export const createMenuItemApi = async (data: {
  categoryId: string;
  name: string;
  localName?: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
  isTiffinEligible?: boolean;
  prepTimeMinutes?: number;
}) => {
  const response = await apiClient.post('/portal/restaurant/menu-items', data);
  return response.data;
};

export const updateMenuItemApi = async (itemId: string, data: {
  name?: string;
  localName?: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
  isTiffinEligible?: boolean;
  prepTimeMinutes?: number;
}) => {
  const response = await apiClient.patch(`/portal/restaurant/menu-items/${itemId}`, data);
  return response.data;
};

export const toggleItemAvailabilityApi = async (itemId: string) => {
  const response = await apiClient.patch(`/portal/restaurant/menu-items/${itemId}/toggle`);
  return response.data;
};

export const deleteMenuItemApi = async (itemId: string) => {
  const response = await apiClient.delete(`/portal/restaurant/menu-items/${itemId}`);
  return response.data;
};

// Restaurant Service Areas Management
export const getRestaurantServiceAreasApi = async () => {
  const response = await apiClient.get('/portal/restaurant/service-areas');
  return response.data;
};

export const addRestaurantServiceAreaApi = async (data: {
  serviceAreaId: string;
  deliveryFeeOverride?: number | null;
  minOrderAmount?: number | null;
  estimatedDeliveryMinutes?: number;
}) => {
  const response = await apiClient.post('/portal/restaurant/service-areas', data);
  return response.data;
};

export const updateRestaurantServiceAreaApi = async (id: string, data: {
  deliveryFeeOverride?: number | null;
  minOrderAmount?: number | null;
  estimatedDeliveryMinutes?: number;
}) => {
  const response = await apiClient.patch(`/portal/restaurant/service-areas/${id}`, data);
  return response.data;
};

export const deleteRestaurantServiceAreaApi = async (id: string) => {
  const response = await apiClient.delete(`/portal/restaurant/service-areas/${id}`);
  return response.data;
};

// =========================================================================
// PHASE 3: DELIVERY PARTNER PORTAL APIs
// =========================================================================

export const getDeliveryProfileApi = async () => {
  const response = await apiClient.get('/portal/delivery/profile');
  return response.data;
};

export const updateDeliveryProfileApi = async (data: {
  fullName?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  drivingLicenseNumber?: string;
}) => {
  const response = await apiClient.patch('/portal/delivery/profile', data);
  return response.data;
};

export const toggleDeliveryOnlineStatusApi = async () => {
  const response = await apiClient.patch('/portal/delivery/toggle-online');
  return response.data;
};

export const getDeliveryEarningsApi = async () => {
  const response = await apiClient.get('/portal/delivery/earnings');
  return response.data;
};

export const getAvailableDeliveriesApi = async () => {
  const response = await apiClient.get('/portal/delivery/available');
  return response.data;
};

export const getMyActiveDeliveriesApi = async () => {
  const response = await apiClient.get('/portal/delivery/active');
  return response.data;
};

export const acceptDeliveryApi = async (deliveryId: string) => {
  const response = await apiClient.post(`/portal/delivery/${deliveryId}/accept`);
  return response.data;
};

export const confirmPickupApi = async (deliveryId: string) => {
  const response = await apiClient.post(`/portal/delivery/${deliveryId}/pickup`);
  return response.data;
};

export const setOutForDeliveryApi = async (deliveryId: string) => {
  const response = await apiClient.post(`/portal/delivery/${deliveryId}/out-for-delivery`);
  return response.data;
};

export const verifyDeliveryOtpApi = async (deliveryId: string, otp: string) => {
  const response = await apiClient.post(`/portal/delivery/${deliveryId}/verify-otp`, { otp });
  return response.data;
};

export const getDeliveryHistoryApi = async () => {
  const response = await apiClient.get('/portal/delivery/history');
  return response.data;
};

// =========================================================================
// PHASE 3: ADMIN OPERATIONS PORTAL APIs
// =========================================================================

export const getAdminDashboardApi = async () => {
  const response = await apiClient.get('/portal/admin/dashboard');
  return response.data;
};

export const getAllRestaurantsAdminApi = async () => {
  const response = await apiClient.get('/portal/admin/restaurants');
  return response.data;
};

export const updateRestaurantStatusAdminApi = async (restaurantId: string, data: {
  isApproved?: boolean;
  isOpen?: boolean;
  commissionPercentage?: number;
}) => {
  const response = await apiClient.patch(`/portal/admin/restaurants/${restaurantId}`, data);
  return response.data;
};

export const getAllDeliveryPartnersAdminApi = async () => {
  const response = await apiClient.get('/portal/admin/delivery-partners');
  return response.data;
};

export const updateDeliveryPartnerStatusAdminApi = async (partnerId: string, data: {
  isApproved?: boolean;
  isOnline?: boolean;
  currentServiceAreaId?: string;
}) => {
  const response = await apiClient.patch(`/portal/admin/delivery-partners/${partnerId}`, data);
  return response.data;
};

export const getAllVillagesAdminApi = async () => {
  const response = await apiClient.get('/portal/admin/villages');
  return response.data;
};

export const createVillageAdminApi = async (data: {
  name: string;
  localName?: string;
  taluka: string;
  district: string;
  state?: string;
  pincode: string;
}) => {
  const response = await apiClient.post('/portal/admin/villages', data);
  return response.data;
};

export const updateVillageAdminApi = async (villageId: string, data: {
  name?: string;
  localName?: string;
  taluka?: string;
  district?: string;
  pincode?: string;
  isActive?: boolean;
}) => {
  const response = await apiClient.patch(`/portal/admin/villages/${villageId}`, data);
  return response.data;
};

export const getAllServiceAreasAdminApi = async () => {
  const response = await apiClient.get('/portal/admin/service-areas');
  return response.data;
};

export const createServiceAreaAdminApi = async (data: {
  name: string;
  description?: string;
  villageIds?: string[];
}) => {
  const response = await apiClient.post('/portal/admin/service-areas', data);
  return response.data;
};

export const monitorOrdersAdminApi = async (params?: {
  status?: string;
  restaurantId?: string;
  villageId?: string;
  page?: number;
  limit?: number;
}) => {
  const response = await apiClient.get('/portal/admin/orders', { params });
  return response.data;
};

export const getAllComplaintsAdminApi = async (params?: { status?: string }) => {
  const response = await apiClient.get('/portal/admin/complaints', { params });
  return response.data;
};

export const updateComplaintStatusAdminApi = async (complaintId: string, data: {
  status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'REJECTED';
  resolutionNotes?: string;
}) => {
  const response = await apiClient.patch(`/portal/admin/complaints/${complaintId}`, data);
  return response.data;
};

export const getAllCustomersAdminApi = async (params?: { search?: string; page?: number; limit?: number }) => {
  const response = await apiClient.get('/portal/admin/customers', { params });
  return response.data;
};

export const updateCustomerStatusAdminApi = async (customerId: string, data: { isActive: boolean }) => {
  const response = await apiClient.patch(`/portal/admin/customers/${customerId}`, data);
  return response.data;
};

export const updateOrderStatusAdminApi = async (orderId: string, data: { status: string; cancellationReason?: string }) => {
  const response = await apiClient.patch(`/portal/admin/orders/${orderId}/status`, data);
  return response.data;
};

export const getFinancialSummaryAdminApi = async () => {
  const response = await apiClient.get('/portal/admin/financials');
  return response.data;
};

export const getAllReviewsAdminApi = async () => {
  const response = await apiClient.get('/portal/admin/reviews');
  return response.data;
};

export const getPlatformSettingsAdminApi = async () => {
  const response = await apiClient.get('/portal/admin/settings');
  return response.data;
};

export const updatePlatformSettingAdminApi = async (data: { key: string; value: string; description?: string }) => {
  const response = await apiClient.patch('/portal/admin/settings', data);
  return response.data;
};

export const getAnalyticsDeepDiveAdminApi = async () => {
  const response = await apiClient.get('/portal/admin/analytics');
  return response.data;
};

