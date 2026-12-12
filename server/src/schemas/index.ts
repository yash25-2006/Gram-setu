import { z } from 'zod';

export const requestOtpSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^\d{10}$/, 'Mobile number must be exactly 10 digits'),
});

export const verifyOtpSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^\d{10}$/, 'Mobile number must be exactly 10 digits'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  preferredLanguage: z.enum(['EN', 'HI', 'MR', 'TE', 'TA', 'KN', 'BN', 'GU']).optional(),
  fullName: z.string().min(2, 'Name must be at least 2 characters').optional(),
});

export const ruralAddressSchema = z.object({
  villageId: z.string().uuid('Invalid Village UUID'),
  landmark: z.string().min(3, 'Landmark is required and must be descriptive (e.g., Near Hanuman Temple)'),
  directions: z.string().min(5, 'Additional directions are required for rural delivery (e.g., House behind primary school)'),
  houseIdentifier: z.string().optional(),
  contactPersonName: z.string().min(2).optional(),
  contactPhoneNumber: z.string().regex(/^[6-9]\d{9}$/).optional(),
  addressType: z.enum(['HOME', 'WORK', 'SHOP', 'FARM', 'OTHER']).default('HOME'),
});

export const calculateBreakdownSchema = z.object({
  itemTotal: z.number().positive('Item total must be greater than 0'),
  deliveryFee: z.number().nonnegative().optional(),
  commissionPercentage: z.number().min(0).max(100).optional(),
  taxesAndCharges: z.number().nonnegative().optional(),
});

export const transitionTestSchema = z.object({
  currentStatus: z.enum([
    'PLACED',
    'ACCEPTED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'PICKED_UP',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'REJECTED',
    'FAILED',
  ]),
  targetStatus: z.enum([
    'PLACED',
    'ACCEPTED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'PICKED_UP',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'REJECTED',
    'FAILED',
  ]),
});
