import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';

export const getAdminDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalCustomers,
      totalRestaurants,
      activeRestaurants,
      totalDeliveryPartners,
      onlineDeliveryPartners,
      totalVillages,
      totalOrdersCount,
      todayOrdersCount,
      deliveredOrdersCount,
      cancelledOrdersCount,
      openComplaintsCount,
      completedOrders,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.restaurant.count(),
      prisma.restaurant.count({ where: { isOpen: true, isApproved: true } }),
      prisma.deliveryPartner.count(),
      prisma.deliveryPartner.count({ where: { isOnline: true, isApproved: true } }),
      prisma.village.count({ where: { isActive: true } }),
      prisma.order.count(),
      prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.order.count({ where: { status: 'DELIVERED' } }),
      prisma.order.count({ where: { status: { in: ['CANCELLED', 'REJECTED', 'FAILED'] } } }),
      prisma.complaint.count({ where: { status: 'OPEN' } }),
      prisma.order.findMany({
        where: { status: 'DELIVERED' },
        select: {
          totalAmount: true,
          itemTotal: true,
          platformCommission: true,
          restaurantEarning: true,
          deliveryFee: true,
        },
      }),
    ]);

    const grossGMV = completedOrders.reduce((acc, o) => acc + Number(o.totalAmount), 0);
    const totalPlatformCommission = completedOrders.reduce((acc, o) => acc + Number(o.platformCommission), 0);
    const totalRestaurantPayouts = completedOrders.reduce((acc, o) => acc + Number(o.restaurantEarning), 0);
    const totalDeliveryFees = completedOrders.reduce((acc, o) => acc + Number(o.deliveryFee), 0);

    res.json({
      success: true,
      message: 'Admin dashboard analytics retrieved',
      data: {
        users: {
          totalCustomers,
          totalRestaurants,
          activeRestaurants,
          totalDeliveryPartners,
          onlineDeliveryPartners,
          totalVillages,
        },
        orders: {
          totalOrders: totalOrdersCount,
          todayOrders: todayOrdersCount,
          deliveredOrders: deliveredOrdersCount,
          cancelledOrders: cancelledOrdersCount,
          openComplaints: openComplaintsCount,
        },
        financials: {
          grossGMV: Math.round(grossGMV * 100) / 100,
          totalPlatformCommission: Math.round(totalPlatformCommission * 100) / 100,
          totalRestaurantPayouts: Math.round(totalRestaurantPayouts * 100) / 100,
          totalDeliveryFees: Math.round(totalDeliveryFees * 100) / 100,
        },
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Restaurant Management -----------------

export const getAllRestaurantsAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const restaurants = await prisma.restaurant.findMany({
      include: {
        village: true,
        owner: { select: { phoneNumber: true, customerProfile: { select: { fullName: true } } } },
        serviceAreas: { include: { serviceArea: true } },
        _count: { select: { orders: true, menuItems: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      message: 'Restaurants retrieved',
      data: restaurants,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateRestaurantStatusAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const restaurantId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { isApproved, isOpen, commissionPercentage } = req.body;

    const updated = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        isApproved: isApproved !== undefined ? isApproved : undefined,
        isOpen: isOpen !== undefined ? isOpen : undefined,
        commissionPercentage: commissionPercentage !== undefined ? commissionPercentage : undefined,
      },
      include: { village: true },
    });

    res.json({
      success: true,
      message: `Restaurant '${updated.name}' updated successfully`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Delivery Partner Management -----------------

export const getAllDeliveryPartnersAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const partners = await prisma.deliveryPartner.findMany({
      include: {
        user: { select: { phoneNumber: true, customerProfile: true, isActive: true } },
        serviceArea: { include: { villages: { include: { village: true } } } },
        _count: { select: { deliveries: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      message: 'Delivery partners retrieved',
      data: partners,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateDeliveryPartnerStatusAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const partnerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { isApproved, isOnline, currentServiceAreaId } = req.body;

    const updated = await prisma.deliveryPartner.update({
      where: { id: partnerId },
      data: {
        isApproved: isApproved !== undefined ? isApproved : undefined,
        isOnline: isOnline !== undefined ? isOnline : undefined,
        currentServiceAreaId: currentServiceAreaId !== undefined ? currentServiceAreaId : undefined,
      },
      include: { user: true, serviceArea: true },
    });

    res.json({
      success: true,
      message: `Delivery partner updated`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Village Management -----------------

export const getAllVillagesAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const villages = await prisma.village.findMany({
      include: {
        serviceAreaVillages: { include: { serviceArea: true } },
        _count: { select: { restaurants: true, addresses: true } },
      },
      orderBy: [{ taluka: 'asc' }, { name: 'asc' }],
    });

    res.json({
      success: true,
      message: 'Villages retrieved',
      data: villages,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const createVillageAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, localName, taluka, district, state = 'Maharashtra', pincode } = req.body;

    const village = await prisma.village.create({
      data: {
        name,
        localName: localName || null,
        taluka,
        district,
        state,
        pincode,
      },
    });

    res.status(201).json({
      success: true,
      message: `Village '${village.name}' registered successfully`,
      data: village,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateVillageAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const villageId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { name, localName, taluka, district, pincode, isActive } = req.body;

    const updated = await prisma.village.update({
      where: { id: villageId },
      data: {
        name: name ?? undefined,
        localName: localName ?? undefined,
        taluka: taluka ?? undefined,
        district: district ?? undefined,
        pincode: pincode ?? undefined,
        isActive: isActive !== undefined ? isActive : undefined,
      },
    });

    res.json({
      success: true,
      message: 'Village metadata updated',
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Service Area Management -----------------

export const getAllServiceAreasAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const areas = await prisma.serviceArea.findMany({
      include: {
        villages: { include: { village: true } },
        restaurantServiceAreas: { include: { restaurant: { select: { id: true, name: true } } } },
        deliveryPartners: { include: { user: { select: { phoneNumber: true } } } },
      },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      message: 'Service areas retrieved',
      data: areas,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const createServiceAreaAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, description, villageIds = [] } = req.body;

    const area = await prisma.serviceArea.create({
      data: {
        name,
        description: description || null,
        villages: {
          create: villageIds.map((vid: string) => ({ villageId: vid })),
        },
      },
      include: {
        villages: { include: { village: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: `Service area cluster '${area.name}' created`,
      data: area,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Order Operations Monitoring -----------------

export const monitorOrdersAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, restaurantId, villageId, page = '1', limit = '25' } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 25));
    const skip = (pageNum - 1) * limitNum;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};
    if (status && typeof status === 'string' && status !== 'ALL') {
      where.status = status;
    }
    if (restaurantId && typeof restaurantId === 'string') {
      where.restaurantId = restaurantId;
    }
    if (villageId && typeof villageId === 'string') {
      where.deliveryAddress = { villageId };
    }

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: {
          restaurant: { select: { id: true, name: true, phone: true } },
          customer: { select: { phoneNumber: true, customerProfile: { select: { fullName: true } } } },
          deliveryAddress: { include: { village: true } },
          orderItems: true,
          delivery: { include: { deliveryPartner: { include: { user: { select: { phoneNumber: true } } } } } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
    ]);

    res.json({
      success: true,
      message: 'Orders retrieved for monitoring',
      data: orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Complaint Management -----------------

export const getAllComplaintsAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.query;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};
    if (status && typeof status === 'string' && status !== 'ALL') {
      where.status = status;
    }

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        user: { select: { phoneNumber: true, customerProfile: true } },
        order: {
          include: {
            restaurant: { select: { name: true } },
            deliveryAddress: { include: { village: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      message: 'Complaints retrieved',
      data: complaints,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Customer Management -----------------

export const getAllCustomersAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search, page = '1', limit = '50' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { role: 'CUSTOMER' };
    if (search && typeof search === 'string') {
      where.OR = [
        { phoneNumber: { contains: search } },
        { customerProfile: { fullName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, customers] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        include: {
          customerProfile: true,
          addresses: { include: { village: true } },
          _count: { select: { orders: true, complaints: true, reviews: true } },
          orders: {
            where: { status: 'DELIVERED' },
            select: { totalAmount: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
    ]);

    const formatted = customers.map((c) => {
      const totalSpent = c.orders.reduce((acc, o) => acc + Number(o.totalAmount), 0);
      return {
        id: c.id,
        phoneNumber: c.phoneNumber,
        fullName: c.customerProfile?.fullName || 'GramSetu Customer',
        email: c.customerProfile?.email,
        walletBalance: Number(c.customerProfile?.walletBalance || 0),
        isActive: c.isActive,
        isVerified: c.isVerified,
        createdAt: c.createdAt,
        totalOrdersCount: c._count.orders,
        totalComplaintsCount: c._count.complaints,
        totalReviewsCount: c._count.reviews,
        totalSpent: Math.round(totalSpent * 100) / 100,
        primaryVillage: c.addresses[0]?.village?.name || 'Multi-Village',
      };
    });

    res.json({
      success: true,
      message: 'Customers retrieved',
      data: formatted,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateCustomerStatusAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const customerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { isActive } = req.body;

    const updated = await prisma.user.update({
      where: { id: customerId },
      data: { isActive: isActive !== undefined ? isActive : undefined },
      include: { customerProfile: true },
    });

    res.json({
      success: true,
      message: `Customer ${updated.customerProfile?.fullName || updated.phoneNumber} status updated`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Order Admin Intervention -----------------

export const updateOrderStatusAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { status, cancellationReason } = req.body;

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { delivery: true },
    });

    if (!existingOrder) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = {
      status,
      cancellationReason: cancellationReason || existingOrder.cancellationReason,
    };

    if (status === 'DELIVERED') {
      updateData.paymentStatus = 'COMPLETED';
    } else if (['CANCELLED', 'REJECTED', 'FAILED'].includes(status)) {
      if (existingOrder.paymentStatus === 'COMPLETED' && existingOrder.paymentMethod === 'UPI') {
        updateData.paymentStatus = 'REFUNDED';
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const ord = await tx.order.update({
        where: { id: orderId },
        data: updateData,
        include: {
          restaurant: true,
          customer: { include: { customerProfile: true } },
          delivery: true,
        },
      });

      if (status === 'DELIVERED' && ord.delivery) {
        await tx.delivery.update({
          where: { orderId },
          data: { deliveredAt: new Date() },
        });
      }

      return ord;
    });

    res.json({
      success: true,
      message: `Order #${updated.orderNumber} status changed to ${status}`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Financials & Reconciliation -----------------

export const getFinancialSummaryAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [payments, orders] = await Promise.all([
      prisma.payment.findMany({
        include: {
          order: {
            select: {
              orderNumber: true,
              totalAmount: true,
              platformCommission: true,
              restaurantEarning: true,
              deliveryFee: true,
              restaurant: { select: { name: true } },
              customer: { select: { phoneNumber: true, customerProfile: { select: { fullName: true } } } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.order.findMany({
        where: { status: 'DELIVERED' },
        select: {
          totalAmount: true,
          platformCommission: true,
          restaurantEarning: true,
          deliveryFee: true,
          paymentMethod: true,
          paymentStatus: true,
        },
      }),
    ]);

    const grossGMV = orders.reduce((acc, o) => acc + Number(o.totalAmount), 0);
    const totalCommissions = orders.reduce((acc, o) => acc + Number(o.platformCommission), 0);
    const totalRestaurantEarnings = orders.reduce((acc, o) => acc + Number(o.restaurantEarning), 0);
    const totalDeliveryFees = orders.reduce((acc, o) => acc + Number(o.deliveryFee), 0);

    const codGMV = orders.filter((o) => o.paymentMethod === 'CASH_ON_DELIVERY').reduce((acc, o) => acc + Number(o.totalAmount), 0);
    const upiGMV = orders.filter((o) => o.paymentMethod === 'UPI').reduce((acc, o) => acc + Number(o.totalAmount), 0);

    res.json({
      success: true,
      message: 'Financial summary retrieved',
      data: {
        totals: {
          grossGMV: Math.round(grossGMV * 100) / 100,
          totalCommissions: Math.round(totalCommissions * 100) / 100,
          totalRestaurantEarnings: Math.round(totalRestaurantEarnings * 100) / 100,
          totalDeliveryFees: Math.round(totalDeliveryFees * 100) / 100,
          codGMV: Math.round(codGMV * 100) / 100,
          upiGMV: Math.round(upiGMV * 100) / 100,
        },
        payments,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Reviews & Feedback -----------------

export const getAllReviewsAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        customer: { select: { phoneNumber: true, customerProfile: { select: { fullName: true } } } },
        restaurant: { select: { id: true, name: true } },
        deliveryPartner: { include: { user: { select: { phoneNumber: true, customerProfile: { select: { fullName: true } } } } } },
        order: { select: { orderNumber: true, totalAmount: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    res.json({
      success: true,
      message: 'Reviews retrieved',
      data: reviews,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Platform Settings -----------------

export const getPlatformSettingsAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const configs = await prisma.platformConfig.findMany({
      orderBy: { key: 'asc' },
    });

    res.json({
      success: true,
      message: 'Platform settings retrieved',
      data: configs,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updatePlatformSettingAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { key, value, description } = req.body;

    const config = await prisma.platformConfig.upsert({
      where: { key },
      update: { value, description: description || undefined },
      create: { key, value, description: description || null },
    });

    res.json({
      success: true,
      message: `Setting '${key}' updated`,
      data: config,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Analytics Deep Dive -----------------

export const getAnalyticsDeepDiveAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [orders, restaurants, villages, deliveryPartners] = await Promise.all([
      prisma.order.findMany({
        include: {
          deliveryAddress: { include: { village: true } },
          restaurant: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.restaurant.findMany({
        select: { id: true, name: true, isApproved: true, isOpen: true, commissionPercentage: true },
      }),
      prisma.village.findMany({
        select: { id: true, name: true, taluka: true, pincode: true },
      }),
      prisma.deliveryPartner.findMany({
        include: { user: { select: { customerProfile: { select: { fullName: true } } } } },
      }),
    ]);

    // Status breakdown
    const statusCounts: Record<string, number> = {};
    const villageOrders: Record<string, number> = {};
    const restaurantOrders: Record<string, { count: number; gmv: number }> = {};
    const paymentMethodCounts: Record<string, number> = {};

    for (const ord of orders) {
      statusCounts[ord.status] = (statusCounts[ord.status] || 0) + 1;
      paymentMethodCounts[ord.paymentMethod] = (paymentMethodCounts[ord.paymentMethod] || 0) + 1;

      const vName = ord.deliveryAddress?.village?.name || 'Other';
      villageOrders[vName] = (villageOrders[vName] || 0) + 1;

      const rName = ord.restaurant?.name || 'Other';
      if (!restaurantOrders[rName]) {
        restaurantOrders[rName] = { count: 0, gmv: 0 };
      }
      restaurantOrders[rName].count += 1;
      restaurantOrders[rName].gmv += Number(ord.totalAmount);
    }

    res.json({
      success: true,
      message: 'Analytics insights retrieved',
      data: {
        totalOrders: orders.length,
        statusCounts,
        paymentMethodCounts,
        villageOrders,
        topRestaurants: Object.entries(restaurantOrders)
          .map(([name, val]) => ({ name, orders: val.count, gmv: Math.round(val.gmv * 100) / 100 }))
          .sort((a, b) => b.gmv - a.gmv)
          .slice(0, 10),
        totalVillages: villages.length,
        totalRestaurants: restaurants.length,
        totalFleet: deliveryPartners.length,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
