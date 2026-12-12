import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  calculateOrderBreakdown,
  testOrderTransition,
} from '../controllers/orderController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validate.js';
import { calculateBreakdownSchema, transitionTestSchema } from '../schemas/index.js';

const router = Router();

// Public calculation & state machine test routes
router.post('/calculate', validateRequest({ body: calculateBreakdownSchema }), calculateOrderBreakdown);
router.post('/validate-transition', validateRequest({ body: transitionTestSchema }), testOrderTransition);

// Authenticated customer order routes
router.post('/', requireAuth, createOrder);
router.get('/my', requireAuth, getMyOrders);
router.get('/:id', requireAuth, getOrderById);

export default router;
