import { Router } from 'express';
import { requestOtp, verifyOtp, getMe, updateProfile } from '../controllers/authController.js';
import { validateRequest } from '../middleware/validate.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requestOtpSchema, verifyOtpSchema } from '../schemas/index.js';

const router = Router();

router.post('/request-otp', validateRequest({ body: requestOtpSchema }), requestOtp);
router.post('/verify-otp', validateRequest({ body: verifyOtpSchema }), verifyOtp);
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, updateProfile);

export default router;
