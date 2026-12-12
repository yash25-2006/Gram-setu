import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { Language, UserRole } from '../types/index.js';

export const requestOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { phoneNumber } = req.body;

    const otp = env.DEV_OTP_MODE ? env.DEV_STATIC_OTP : Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.otpVerification.create({
      data: {
        phoneNumber,
        otpHash: otp,
        expiresAt,
        attempts: 0,
      },
    });

    if (env.DEV_OTP_MODE) {
      console.log(`[DEV-AUTH] OTP for mobile ${phoneNumber}: >>> ${otp} <<< (Expires in 10m)`);
    }

    res.json({
      success: true,
      message: 'OTP sent successfully',
      data: {
        phoneNumber,
        devOtpNotice: env.DEV_OTP_MODE ? `Dev Mode Active. Use OTP: ${otp}` : undefined,
        expiresInSeconds: 600,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const verifyOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { phoneNumber, otp, preferredLanguage = 'MR', fullName } = req.body;

    const validRecord = await prisma.otpVerification.findFirst({
      where: {
        phoneNumber,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    const isValidOtp = validRecord?.otpHash === otp || (env.DEV_OTP_MODE && otp === env.DEV_STATIC_OTP);

    if (!isValidOtp) {
      res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP. Please enter the correct code.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (validRecord) {
      await prisma.otpVerification.update({
        where: { id: validRecord.id },
        data: { isUsed: true },
      });
    }

    let user = await prisma.user.findUnique({
      where: { phoneNumber },
      include: {
        customerProfile: true,
        addresses: {
          include: { village: true },
          orderBy: { isDefault: 'desc' },
        },
      },
    });

    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      user = await prisma.user.create({
        data: {
          phoneNumber,
          role: 'CUSTOMER',
          preferredLanguage: (preferredLanguage as Language) || 'MR',
          isVerified: true,
          customerProfile: {
            create: {
              fullName: fullName || `Gram User ${phoneNumber.slice(-4)}`,
            },
          },
        },
        include: {
          customerProfile: true,
          addresses: {
            include: { village: true },
          },
        },
      });
    } else if (preferredLanguage && user.preferredLanguage !== preferredLanguage) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          preferredLanguage: preferredLanguage as Language,
        },
        include: {
          customerProfile: true,
          addresses: {
            include: { village: true },
            orderBy: { isDefault: 'desc' },
          },
        },
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        phoneNumber: user.phoneNumber,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
      },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: isNewUser ? 'Welcome to GramSetu! Account created.' : 'Welcome back! Logged in successfully.',
      data: {
        user: {
          id: user.id,
          phoneNumber: user.phoneNumber,
          role: user.role,
          preferredLanguage: user.preferredLanguage,
          fullName: user.customerProfile?.fullName,
          email: user.customerProfile?.email,
          walletBalance: user.customerProfile?.walletBalance,
          defaultAddress: user.addresses[0] || null,
          isNewUser,
        },
        token,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Unauthenticated',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        customerProfile: true,
        addresses: {
          include: { village: true },
          orderBy: { isDefault: 'desc' },
        },
      },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.json({
      success: true,
      message: 'User profile retrieved',
      data: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        fullName: user.customerProfile?.fullName,
        email: user.customerProfile?.email,
        walletBalance: user.customerProfile?.walletBalance,
        addresses: user.addresses,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Unauthenticated',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const { fullName, preferredLanguage, email, alternatePhoneNumber } = req.body;

    if (preferredLanguage) {
      await prisma.user.update({
        where: { id: req.user.id },
        data: { preferredLanguage: preferredLanguage as Language },
      });
    }

    const profile = await prisma.customerProfile.upsert({
      where: { userId: req.user.id },
      update: {
        fullName: fullName ?? undefined,
        email: email ?? undefined,
        alternatePhoneNumber: alternatePhoneNumber ?? undefined,
      },
      create: {
        userId: req.user.id,
        fullName: fullName || 'Gram Customer',
        email: email || undefined,
        alternatePhoneNumber: alternatePhoneNumber || undefined,
      },
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: profile,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
