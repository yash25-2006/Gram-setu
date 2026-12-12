import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import villageRoutes from './villageRoutes.js';
import restaurantRoutes from './restaurantRoutes.js';
import cartRoutes from './cartRoutes.js';
import addressRoutes from './addressRoutes.js';
import orderRoutes from './orderRoutes.js';

import restaurantPortalRoutes from './restaurantPortalRoutes.js';
import deliveryPortalRoutes from './deliveryPortalRoutes.js';
import adminPortalRoutes from './adminPortalRoutes.js';

const router = Router();

// Public & Customer Core Routes
router.use('/', healthRoutes);
router.use('/auth', authRoutes);
router.use('/villages', villageRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/cart', cartRoutes);
router.use('/addresses', addressRoutes);
router.use('/orders', orderRoutes);

// Operational Role Portals
router.use('/portal/restaurant', restaurantPortalRoutes);
router.use('/portal/delivery', deliveryPortalRoutes);
router.use('/portal/admin', adminPortalRoutes);

export default router;
