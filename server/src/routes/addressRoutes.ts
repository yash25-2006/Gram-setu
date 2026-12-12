import { Router } from 'express';
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from '../controllers/addressController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validate.js';
import { ruralAddressSchema } from '../schemas/index.js';

const router = Router();

// All address routes require authentication
router.use(requireAuth);

router.get('/', getAddresses);
router.post('/', validateRequest({ body: ruralAddressSchema }), createAddress);
router.patch('/:id', updateAddress);
router.delete('/:id', deleteAddress);

export default router;
