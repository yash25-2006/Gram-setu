import { Router } from 'express';
import {
  getDeliveryProfile,
  updateDeliveryProfile,
  toggleOnlineStatus,
  getDeliveryEarnings,
  getAvailableDeliveries,
  getMyActiveDeliveries,
  acceptDelivery,
  confirmPickup,
  setOutForDelivery,
  verifyDeliveryOtp,
  getDeliveryHistory,
} from '../controllers/deliveryPortalController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Enforce role authorization: Only Delivery Partners and Admins
router.use(requireAuth);
router.use(requireRole(['DELIVERY_PARTNER', 'ADMIN']));

// Partner profile & availability
router.get('/profile', getDeliveryProfile);
router.patch('/profile', updateDeliveryProfile);
router.patch('/toggle-online', toggleOnlineStatus);

// Earnings & metrics
router.get('/earnings', getDeliveryEarnings);

// Delivery pool & active orders
router.get('/available', getAvailableDeliveries);
router.get('/active', getMyActiveDeliveries);
router.get('/history', getDeliveryHistory);

// Delivery lifecycle actions
router.post('/:id/accept', acceptDelivery);
router.post('/:id/pickup', confirmPickup);
router.post('/:id/out-for-delivery', setOutForDelivery);
router.post('/:id/verify-otp', verifyDeliveryOtp);

export default router;
