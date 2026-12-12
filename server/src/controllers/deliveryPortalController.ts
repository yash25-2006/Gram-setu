import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { validateOrderTransition, OrderStatus } from '../utils/orderStateMachine.js';

// Helper to get authenticated user's delivery partner profile
async function getPartnerForUser(userId: string) {
  return await prisma.deliveryPartner.findUnique({
    where: { userId },
    include: {
      user: {
        include: {
          customerProfile: true,
        },
      },
      serviceArea: {
        include: {
          villages: { include: { village: true } },
        },
      },
    },
  });
}

export const getDeliveryProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const partner = await getPartnerForUser(userId);

    if (!partner) {
      res.status(404).json({
        success: false,
        message: 'Delivery partner profile not found for this account.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [todayDeliveries, totalDeliveriesRecord] = await Promise.all([
      prisma.delivery.findMany({
        where: {
          deliveryPartnerId: partner.id,
          deliveredAt: { gte: startOfToday },
          order: { status: 'DELIVERED' },
        },
        include: { order: { select: { deliveryPartnerEarning: true } } },
      }),
      prisma.delivery.findMany({
        where: {
          deliveryPartnerId: partner.id,
          order: { status: 'DELIVERED' },
        },
        include: { order: { select: { deliveryPartnerEarning: true } } },
      }),
    ]);

    const todayEarnings = todayDeliveries.reduce((sum, d) => sum + Number(d.order.deliveryPartnerEarning), 0);
    const totalEarnings = totalDeliveriesRecord.reduce((sum, d) => sum + Number(d.order.deliveryPartnerEarning), 0);

    res.json({
      success: true,
      message: 'Delivery partner profile retrieved',
      data: {
        id: partner.id,
        fullName: partner.user.customerProfile?.fullName || 'Delivery Partner',
        phoneNumber: partner.user.phoneNumber,
        vehicleType: partner.vehicleType,
        vehicleNumber: partner.vehicleNumber,
        drivingLicenseNumber: partner.drivingLicenseNumber,
        isOnline: partner.isOnline,
        isApproved: partner.isApproved,
        rating: partner.rating,
        serviceArea: partner.serviceArea,
        metrics: {
          todayDeliveriesCount: todayDeliveries.length,
          todayEarnings: Math.round(todayEarnings * 100) / 100,
          totalDeliveriesCount: partner.totalDeliveries,
          totalEarnings: Math.round(totalEarnings * 100) / 100,
        },
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateDeliveryProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const partner = await getPartnerForUser(userId);

    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner not found', timestamp: new Date().toISOString() });
      return;
    }

    const { fullName, vehicleType, vehicleNumber, drivingLicenseNumber } = req.body;

    if (fullName && typeof fullName === 'string') {
      await prisma.customerProfile.upsert({
        where: { userId },
        update: { fullName: fullName.trim() },
        create: { userId, fullName: fullName.trim() },
      });
    }

    const updatedPartner = await prisma.deliveryPartner.update({
      where: { id: partner.id },
      data: {
        vehicleType: vehicleType !== undefined ? vehicleType : undefined,
        vehicleNumber: vehicleNumber !== undefined ? vehicleNumber?.trim() : undefined,
        drivingLicenseNumber: drivingLicenseNumber !== undefined ? drivingLicenseNumber?.trim() : undefined,
      },
      include: {
        user: { include: { customerProfile: true } },
        serviceArea: { include: { villages: { include: { village: true } } } },
      },
    });

    res.json({
      success: true,
      message: 'Profile details updated successfully',
      data: {
        id: updatedPartner.id,
        fullName: updatedPartner.user.customerProfile?.fullName || 'Delivery Partner',
        phoneNumber: updatedPartner.user.phoneNumber,
        vehicleType: updatedPartner.vehicleType,
        vehicleNumber: updatedPartner.vehicleNumber,
        drivingLicenseNumber: updatedPartner.drivingLicenseNumber,
        isOnline: updatedPartner.isOnline,
        isApproved: updatedPartner.isApproved,
        rating: updatedPartner.rating,
        serviceArea: updatedPartner.serviceArea,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryEarnings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const partner = await getPartnerForUser(userId);

    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner not found', timestamp: new Date().toISOString() });
      return;
    }

    const now = new Date();
    
    // Start of Today
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    // Start of This Week (Monday)
    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    // Start of This Month (1st)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const completedDeliveries = await prisma.delivery.findMany({
      where: {
        deliveryPartnerId: partner.id,
        order: { status: 'DELIVERED' },
      },
      include: {
        order: {
          include: {
            restaurant: { select: { name: true, landmarkAddress: true } },
            deliveryAddress: { include: { village: true } },
            orderItems: true,
          },
        },
      },
      orderBy: { deliveredAt: 'desc' },
    });

    const todayDeliveries = completedDeliveries.filter(d => d.deliveredAt && new Date(d.deliveredAt) >= startOfToday);
    const weeklyDeliveries = completedDeliveries.filter(d => d.deliveredAt && new Date(d.deliveredAt) >= startOfWeek);
    const monthlyDeliveries = completedDeliveries.filter(d => d.deliveredAt && new Date(d.deliveredAt) >= startOfMonth);

    const todayEarnings = todayDeliveries.reduce((sum, d) => sum + Number(d.order.deliveryPartnerEarning), 0);
    const weeklyEarnings = weeklyDeliveries.reduce((sum, d) => sum + Number(d.order.deliveryPartnerEarning), 0);
    const monthlyEarnings = monthlyDeliveries.reduce((sum, d) => sum + Number(d.order.deliveryPartnerEarning), 0);
    const totalEarnings = completedDeliveries.reduce((sum, d) => sum + Number(d.order.deliveryPartnerEarning), 0);

    res.json({
      success: true,
      message: 'Delivery earnings retrieved successfully',
      data: {
        todayEarnings: Math.round(todayEarnings * 100) / 100,
        todayDeliveriesCount: todayDeliveries.length,
        weeklyEarnings: Math.round(weeklyEarnings * 100) / 100,
        weeklyDeliveriesCount: weeklyDeliveries.length,
        monthlyEarnings: Math.round(monthlyEarnings * 100) / 100,
        monthlyDeliveriesCount: monthlyDeliveries.length,
        totalEarnings: Math.round(totalEarnings * 100) / 100,
        totalDeliveriesCount: completedDeliveries.length,
        recentDeliveries: completedDeliveries.slice(0, 30).map(d => ({
          id: d.id,
          orderId: d.orderId,
          orderNumber: d.order.orderNumber,
          restaurantName: d.order.restaurant.name,
          villageName: d.order.deliveryAddress.village.name,
          earning: Number(d.order.deliveryPartnerEarning),
          deliveredAt: d.deliveredAt || d.updatedAt,
          paymentMethod: d.order.paymentMethod,
          paymentStatus: d.order.paymentStatus,
        })),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const toggleOnlineStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const partner = await getPartnerForUser(userId);

    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner profile not found', timestamp: new Date().toISOString() });
      return;
    }

    const updated = await prisma.deliveryPartner.update({
      where: { id: partner.id },
      data: { isOnline: !partner.isOnline },
    });

    res.json({
      success: true,
      message: `You are now ${updated.isOnline ? 'ONLINE and eligible for delivery requests' : 'OFFLINE'}`,
      data: { isOnline: updated.isOnline },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getAvailableDeliveries = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const partner = await getPartnerForUser(userId);

    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner not found', timestamp: new Date().toISOString() });
      return;
    }

    if (!partner.isOnline) {
      res.json({
        success: true,
        message: 'You are currently OFFLINE. Switch status to ONLINE to view available deliveries.',
        data: [],
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Find deliveries where no partner is assigned and order is ready or accepted
    const available = await prisma.delivery.findMany({
      where: {
        deliveryPartnerId: null,
        order: {
          status: { in: ['READY_FOR_PICKUP', 'PREPARING', 'ACCEPTED'] },
        },
      },
      include: {
        order: {
          include: {
            restaurant: { select: { id: true, name: true, phone: true, landmarkAddress: true, village: true } },
            deliveryAddress: { include: { village: true } },
            orderItems: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json({
      success: true,
      message: 'Available deliveries retrieved',
      data: available,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getMyActiveDeliveries = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const partner = await getPartnerForUser(userId);

    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner not found', timestamp: new Date().toISOString() });
      return;
    }

    const activeDeliveries = await prisma.delivery.findMany({
      where: {
        deliveryPartnerId: partner.id,
        order: {
          status: { in: ['READY_FOR_PICKUP', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'ACCEPTED', 'PREPARING'] },
        },
      },
      include: {
        order: {
          include: {
            restaurant: { select: { id: true, name: true, phone: true, landmarkAddress: true, village: true } },
            deliveryAddress: { include: { village: true } },
            orderItems: true,
          },
        },
      },
      orderBy: { assignedAt: 'desc' },
    });

    res.json({
      success: true,
      message: 'Active deliveries retrieved',
      data: activeDeliveries,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const acceptDelivery = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const deliveryId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const partner = await getPartnerForUser(userId);
    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner not found', timestamp: new Date().toISOString() });
      return;
    }

    if (!partner.isOnline) {
      res.status(400).json({ success: false, message: 'Please go ONLINE first to accept delivery requests.', timestamp: new Date().toISOString() });
      return;
    }

    // Atomic transaction with concurrency protection
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await prisma.$transaction(async (tx: any) => {
      const delivery = await tx.delivery.findUnique({
        where: { id: deliveryId },
        include: { order: true },
      });

      if (!delivery) {
        throw new Error('Delivery request not found.');
      }

      if (delivery.deliveryPartnerId !== null) {
        throw new Error('This delivery request has already been assigned to another partner.');
      }

      if (['CANCELLED', 'REJECTED', 'DELIVERED'].includes(delivery.order.status)) {
        throw new Error(`Cannot accept delivery for order in '${delivery.order.status}' status.`);
      }

      const updatedDelivery = await tx.delivery.update({
        where: { id: deliveryId },
        data: {
          deliveryPartnerId: partner.id,
          assignedAt: new Date(),
        },
        include: {
          order: {
            include: {
              restaurant: { select: { id: true, name: true, phone: true, landmarkAddress: true, village: true } },
              deliveryAddress: { include: { village: true } },
              orderItems: true,
            },
          },
        },
      });

      return updatedDelivery;
    });

    res.json({
      success: true,
      message: `Delivery assigned successfully. Proceed to ${result.order.restaurant.name} for pickup.`,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const msg = (error as any).message || 'Failed to accept delivery';
    res.status(409).json({
      success: false,
      message: msg,
      timestamp: new Date().toISOString(),
    });
  }
};

export const confirmPickup = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const deliveryId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const partner = await getPartnerForUser(userId);
    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner not found', timestamp: new Date().toISOString() });
      return;
    }

    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: { order: true },
    });

    if (!delivery || delivery.deliveryPartnerId !== partner.id) {
      res.status(403).json({ success: false, message: 'Unauthorized delivery confirmation', timestamp: new Date().toISOString() });
      return;
    }

    validateOrderTransition(delivery.order.status as OrderStatus, 'PICKED_UP');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updated = await prisma.$transaction(async (tx: any) => {
      await tx.order.update({
        where: { id: delivery.orderId },
        data: { status: 'PICKED_UP' },
      });

      return await tx.delivery.update({
        where: { id: deliveryId },
        data: { pickupAt: new Date() },
        include: {
          order: {
            include: {
              deliveryAddress: { include: { village: true } },
              restaurant: true,
            },
          },
        },
      });
    });

    res.json({
      success: true,
      message: `Pickup confirmed. Navigate to ${updated.order.deliveryAddress.village.name} landmark address.`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const setOutForDelivery = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const deliveryId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const partner = await getPartnerForUser(userId);
    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner not found', timestamp: new Date().toISOString() });
      return;
    }

    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: { order: true },
    });

    if (!delivery || delivery.deliveryPartnerId !== partner.id) {
      res.status(403).json({ success: false, message: 'Unauthorized delivery action', timestamp: new Date().toISOString() });
      return;
    }

    validateOrderTransition(delivery.order.status as OrderStatus, 'OUT_FOR_DELIVERY');

    await prisma.order.update({
      where: { id: delivery.orderId },
      data: { status: 'OUT_FOR_DELIVERY' },
    });

    res.json({
      success: true,
      message: 'Status updated: OUT FOR DELIVERY. Customer can track your arrival.',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const verifyDeliveryOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const deliveryId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { otp } = req.body;

    const partner = await getPartnerForUser(userId);
    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner not found', timestamp: new Date().toISOString() });
      return;
    }

    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: { order: true },
    });

    if (!delivery || delivery.deliveryPartnerId !== partner.id) {
      res.status(403).json({ success: false, message: 'Unauthorized delivery verification', timestamp: new Date().toISOString() });
      return;
    }

    if (delivery.order.status !== 'OUT_FOR_DELIVERY' && delivery.order.status !== 'PICKED_UP') {
      res.status(400).json({
        success: false,
        message: `Cannot verify delivery for order in '${delivery.order.status}' status. Must be OUT_FOR_DELIVERY.`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Verify 4-digit OTP
    if (!otp || String(otp).trim() !== String(delivery.otpVerificationCode).trim()) {
      res.status(400).json({
        success: false,
        message: 'Invalid Delivery Verification Code (OTP). Ask customer for the 4-digit code shown in their GramSetu app.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Execute completion in transaction
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const completed = await prisma.$transaction(async (tx: any) => {
      // 1. Update order status to DELIVERED and payment to COMPLETED
      await tx.order.update({
        where: { id: delivery.orderId },
        data: {
          status: 'DELIVERED',
          paymentStatus: 'COMPLETED',
        },
      });

      // 2. Update delivery record
      const updatedDelivery = await tx.delivery.update({
        where: { id: deliveryId },
        data: {
          deliveredAt: new Date(),
        },
        include: {
          order: {
            include: {
              restaurant: true,
              deliveryAddress: { include: { village: true } },
            },
          },
        },
      });

      // 3. Increment partner total deliveries
      await tx.deliveryPartner.update({
        where: { id: partner.id },
        data: {
          totalDeliveries: { increment: 1 },
        },
      });

      // 4. Mark payment as completed
      await tx.payment.updateMany({
        where: { orderId: delivery.orderId },
        data: {
          status: 'COMPLETED',
          paymentTimestamp: new Date(),
        },
      });

      return updatedDelivery;
    });

    res.json({
      success: true,
      message: `🎉 Delivery successfully completed! Order #${completed.order.orderNumber} delivered to ${completed.order.deliveryAddress.village.name}.`,
      data: completed,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const partner = await getPartnerForUser(userId);

    if (!partner) {
      res.status(404).json({ success: false, message: 'Delivery partner not found', timestamp: new Date().toISOString() });
      return;
    }

    const deliveries = await prisma.delivery.findMany({
      where: {
        deliveryPartnerId: partner.id,
        order: { status: 'DELIVERED' },
      },
      include: {
        order: {
          include: {
            restaurant: { select: { name: true, landmarkAddress: true } },
            deliveryAddress: { include: { village: true } },
          },
        },
      },
      orderBy: { deliveredAt: 'desc' },
      take: 50,
    });

    res.json({
      success: true,
      message: 'Completed deliveries history retrieved',
      data: deliveries,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
