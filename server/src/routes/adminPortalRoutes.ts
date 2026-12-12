import { Router } from 'express';
import {
  getAdminDashboard,
  getAllRestaurantsAdmin,
  updateRestaurantStatusAdmin,
  getAllDeliveryPartnersAdmin,
  updateDeliveryPartnerStatusAdmin,
  getAllVillagesAdmin,
  createVillageAdmin,
  updateVillageAdmin,
  getAllServiceAreasAdmin,
  createServiceAreaAdmin,
  monitorOrdersAdmin,
  updateOrderStatusAdmin,
  getAllCustomersAdmin,
  updateCustomerStatusAdmin,
  getFinancialSummaryAdmin,
  getAllReviewsAdmin,
  getPlatformSettingsAdmin,
  updatePlatformSettingAdmin,
  getAnalyticsDeepDiveAdmin,
  getAllComplaintsAdmin,
} from '../controllers/adminPortalController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Enforce strict Admin-only role authorization
router.use(requireAuth);
router.use(requireRole(['ADMIN']));

// Overview analytics
router.get('/dashboard', getAdminDashboard);
router.get('/analytics', getAnalyticsDeepDiveAdmin);

// Restaurant Operations
router.get('/restaurants', getAllRestaurantsAdmin);
router.patch('/restaurants/:id', updateRestaurantStatusAdmin);

// Delivery Partner Operations
router.get('/delivery-partners', getAllDeliveryPartnersAdmin);
router.patch('/delivery-partners/:id', updateDeliveryPartnerStatusAdmin);

// Customer Operations
router.get('/customers', getAllCustomersAdmin);
router.patch('/customers/:id', updateCustomerStatusAdmin);

// Village Operations
router.get('/villages', getAllVillagesAdmin);
router.post('/villages', createVillageAdmin);
router.patch('/villages/:id', updateVillageAdmin);

// Service Area Operations
router.get('/service-areas', getAllServiceAreasAdmin);
router.post('/service-areas', createServiceAreaAdmin);

// Global Order Monitoring & Interventions
router.get('/orders', monitorOrdersAdmin);
router.patch('/orders/:id/status', updateOrderStatusAdmin);

// Financials & Settlements
router.get('/financials', getFinancialSummaryAdmin);

// Reviews & Feedback
router.get('/reviews', getAllReviewsAdmin);

// Platform Settings
router.get('/settings', getPlatformSettingsAdmin);
router.patch('/settings', updatePlatformSettingAdmin);

// Complaint Management
router.get('/complaints', getAllComplaintsAdmin);

export default router;

