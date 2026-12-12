import { Router } from 'express';
import {
  getMyRestaurant,
  updateMyRestaurant,
  uploadDishPhoto,
  getRestaurantDashboard,
  getRestaurantOrders,
  acceptOrder,
  rejectOrder,
  startPreparingOrder,
  markOrderReady,
  createCategory,
  updateCategory,
  deleteCategory,
  createMenuItem,
  updateMenuItem,
  toggleItemAvailability,
  deleteMenuItem,
  toggleRestaurantOpenStatus,
  getRestaurantServiceAreas,
  addRestaurantServiceArea,
  updateRestaurantServiceArea,
  deleteRestaurantServiceArea,
} from '../controllers/restaurantPortalController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Enforce role authorization: Only Restaurant Owners, Staff, and Admins
router.use(requireAuth);
router.use(requireRole(['RESTAURANT_OWNER', 'RESTAURANT_STAFF', 'ADMIN']));

// Restaurant profile & Dashboard
router.get('/my', getMyRestaurant);
router.patch('/my', updateMyRestaurant);
router.post('/upload-photo', uploadDishPhoto);
router.get('/dashboard', getRestaurantDashboard);
router.patch('/toggle-status', toggleRestaurantOpenStatus);

// Order queue & state transitions
router.get('/orders', getRestaurantOrders);
router.post('/orders/:id/accept', acceptOrder);
router.post('/orders/:id/reject', rejectOrder);
router.post('/orders/:id/prepare', startPreparingOrder);
router.post('/orders/:id/ready', markOrderReady);

// Category Management
router.post('/categories', createCategory);
router.patch('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Menu Item Management
router.post('/menu-items', createMenuItem);
router.patch('/menu-items/:id', updateMenuItem);
router.patch('/menu-items/:id/toggle', toggleItemAvailability);
router.delete('/menu-items/:id', deleteMenuItem);

// Service Areas Management
router.get('/service-areas', getRestaurantServiceAreas);
router.post('/service-areas', addRestaurantServiceArea);
router.patch('/service-areas/:id', updateRestaurantServiceArea);
router.delete('/service-areas/:id', deleteRestaurantServiceArea);

export default router;
