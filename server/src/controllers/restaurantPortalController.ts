import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { prisma } from '../config/prisma.js';
import { validateOrderTransition, VALID_STATUS_TRANSITIONS, OrderStatus } from '../utils/orderStateMachine.js';

// Helper to get authenticated user's restaurant
async function getRestaurantForUser(userId: string, userRole: string) {
  if (userRole === 'ADMIN') {
    // Admin can act on any restaurant if restaurantId is passed in header/query, or first restaurant
    return await prisma.restaurant.findFirst({
      include: {
        village: true,
        serviceAreas: { include: { serviceArea: { include: { villages: { include: { village: true } } } } } },
        categories: { include: { items: true }, orderBy: { displayOrder: 'asc' } },
      },
    });
  }

  // Check if owner
  let restaurant = await prisma.restaurant.findFirst({
    where: { ownerId: userId },
    include: {
      village: true,
      serviceAreas: { include: { serviceArea: { include: { villages: { include: { village: true } } } } } },
      categories: { include: { items: true }, orderBy: { displayOrder: 'asc' } },
    },
  });

  // If not owner, check if staff
  if (!restaurant) {
    const staffAssignment = await prisma.restaurantStaff.findFirst({
      where: { userId },
      include: {
        restaurant: {
          include: {
            village: true,
            serviceAreas: { include: { serviceArea: { include: { villages: { include: { village: true } } } } } },
            categories: { include: { items: true }, orderBy: { displayOrder: 'asc' } },
          },
        },
      },
    });
    if (staffAssignment) {
      restaurant = staffAssignment.restaurant;
    }
  }

  return restaurant;
}

export const getMyRestaurant = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;

    const restaurant = await getRestaurantForUser(userId, userRole);

    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: 'No restaurant associated with this user account.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.json({
      success: true,
      message: 'Restaurant details retrieved',
      data: restaurant,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyRestaurant = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: 'No restaurant associated with this user account.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Role check: Only Owner and Admin can edit restaurant configuration
    if (userRole === 'RESTAURANT_STAFF') {
      res.status(403).json({
        success: false,
        message: 'Forbidden: Only restaurant owners and admins can update restaurant profile details.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const {
      name,
      description,
      phone,
      landmarkAddress,
      openingTime,
      closingTime,
      pureVeg,
      businessType,
      fssaiNumber,
      imageBannerUrl,
    } = req.body;

    const updated = await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: {
        name: name !== undefined && name.trim() ? name.trim() : undefined,
        description: description !== undefined ? description?.trim() : undefined,
        phone: phone !== undefined ? phone?.trim() : undefined,
        landmarkAddress: landmarkAddress !== undefined ? landmarkAddress?.trim() : undefined,
        openingTime: openingTime !== undefined ? openingTime : undefined,
        closingTime: closingTime !== undefined ? closingTime : undefined,
        pureVeg: pureVeg !== undefined ? Boolean(pureVeg) : undefined,
        businessType: businessType !== undefined ? businessType : undefined,
        fssaiNumber: fssaiNumber !== undefined ? fssaiNumber?.trim() : undefined,
        imageBannerUrl: imageBannerUrl !== undefined ? imageBannerUrl : undefined,
      },
      include: {
        village: true,
        serviceAreas: { include: { serviceArea: { include: { villages: { include: { village: true } } } } } },
        categories: { include: { items: true }, orderBy: { displayOrder: 'asc' } },
      },
    });

    res.json({
      success: true,
      message: 'Restaurant details updated successfully',
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getRestaurantDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [todayOrdersCount, pendingOrdersCount, preparingOrdersCount, readyOrdersCount, deliveredOrdersCount, totalDeliveredOrders] = await Promise.all([
      prisma.order.count({
        where: { restaurantId: restaurant.id, createdAt: { gte: startOfToday } },
      }),
      prisma.order.count({
        where: { restaurantId: restaurant.id, status: 'PLACED' },
      }),
      prisma.order.count({
        where: { restaurantId: restaurant.id, status: { in: ['ACCEPTED', 'PREPARING'] } },
      }),
      prisma.order.count({
        where: { restaurantId: restaurant.id, status: 'READY_FOR_PICKUP' },
      }),
      prisma.order.count({
        where: { restaurantId: restaurant.id, status: 'DELIVERED', createdAt: { gte: startOfToday } },
      }),
      prisma.order.findMany({
        where: { restaurantId: restaurant.id, status: 'DELIVERED' },
        select: { restaurantEarning: true, itemTotal: true, platformCommission: true },
      }),
    ]);

    const todayRevenue = totalDeliveredOrders.reduce((sum, o) => sum + Number(o.restaurantEarning), 0);
    const totalGrossSales = totalDeliveredOrders.reduce((sum, o) => sum + Number(o.itemTotal), 0);
    const totalCommissionPaid = totalDeliveredOrders.reduce((sum, o) => sum + Number(o.platformCommission), 0);

    res.json({
      success: true,
      message: 'Dashboard stats retrieved',
      data: {
        restaurant: {
          id: restaurant.id,
          name: restaurant.name,
          isOpen: restaurant.isOpen,
          isApproved: restaurant.isApproved,
          commissionPercentage: restaurant.commissionPercentage,
        },
        metrics: {
          todayOrders: todayOrdersCount,
          pendingOrders: pendingOrdersCount,
          preparingOrders: preparingOrdersCount,
          readyOrders: readyOrdersCount,
          todayDeliveredOrders: deliveredOrdersCount,
          todayRevenue: Math.round(todayRevenue * 100) / 100,
          totalGrossSales: Math.round(totalGrossSales * 100) / 100,
          totalCommissionPaid: Math.round(totalCommissionPaid * 100) / 100,
        },
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getRestaurantOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const { status, page = '1', limit = '20' } = req.query;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { restaurantId: restaurant.id };
    if (status && typeof status === 'string' && status !== 'ALL') {
      where.status = status;
    }

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: {
          deliveryAddress: { include: { village: true } },
          orderItems: true,
          payments: true,
          delivery: { include: { deliveryPartner: { include: { user: true } } } },
        },
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: limitNum,
      }),
    ]);

    res.json({
      success: true,
      message: 'Restaurant orders retrieved',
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

export const acceptOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Order not found for this restaurant', timestamp: new Date().toISOString() });
      return;
    }

    validateOrderTransition(order.status as OrderStatus, 'ACCEPTED');

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'ACCEPTED' },
    });

    res.json({
      success: true,
      message: `Order #${order.orderNumber} accepted successfully.`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const rejectOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { reason = 'Kitchen is overloaded / items unavailable' } = req.body;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Order not found', timestamp: new Date().toISOString() });
      return;
    }

    validateOrderTransition(order.status as OrderStatus, 'REJECTED');

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'REJECTED',
        cancellationReason: reason,
      },
    });

    res.json({
      success: true,
      message: `Order #${order.orderNumber} rejected.`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const startPreparingOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { prepTimeMinutes = 20 } = req.body;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Order not found', timestamp: new Date().toISOString() });
      return;
    }

    validateOrderTransition(order.status as OrderStatus, 'PREPARING');

    const prepDeadline = new Date(Date.now() + prepTimeMinutes * 60 * 1000);

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'PREPARING',
        prepTimeMinutes,
        prepDeadline,
      },
    });

    res.json({
      success: true,
      message: `Order #${order.orderNumber} is now PREPARING (Est: ${prepTimeMinutes} mins).`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const markOrderReady = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Order not found', timestamp: new Date().toISOString() });
      return;
    }

    validateOrderTransition(order.status as OrderStatus, 'READY_FOR_PICKUP');

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'READY_FOR_PICKUP' },
    });

    res.json({
      success: true,
      message: `Order #${order.orderNumber} is READY FOR PICKUP. Nearby delivery partners can now accept this order.`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Category & Menu Item Management -----------------

export const createCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const { name, localName, displayOrder = 0 } = req.body;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const category = await prisma.menuCategory.create({
      data: {
        restaurantId: restaurant.id,
        name,
        localName: localName || null,
        displayOrder,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const categoryId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { name, localName, displayOrder, isActive } = req.body;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const category = await prisma.menuCategory.findUnique({ where: { id: categoryId } });
    if (!category || category.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Category not found', timestamp: new Date().toISOString() });
      return;
    }

    const updated = await prisma.menuCategory.update({
      where: { id: categoryId },
      data: {
        name: name ?? undefined,
        localName: localName ?? undefined,
        displayOrder: displayOrder ?? undefined,
        isActive: isActive ?? undefined,
      },
    });

    res.json({
      success: true,
      message: 'Category updated',
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const categoryId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const category = await prisma.menuCategory.findUnique({ where: { id: categoryId } });
    if (!category || category.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Category not found', timestamp: new Date().toISOString() });
      return;
    }

    await prisma.menuItem.deleteMany({ where: { categoryId } });
    await prisma.menuCategory.delete({ where: { id: categoryId } });

    res.json({
      success: true,
      message: 'Category and its items deleted',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const uploadDishPhoto = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const { image, fileName } = req.body;
    if (!image || typeof image !== 'string') {
      res.status(400).json({ success: false, message: 'Image data is required (base64 string)', timestamp: new Date().toISOString() });
      return;
    }

    // Support data URI or raw base64
    const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let mimeType = 'image/jpeg';
    let base64Data = image;

    if (matches && matches.length === 3) {
      mimeType = matches[1];
      base64Data = matches[2];
    }

    // Validate MIME type (JPEG, PNG, WebP)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowedTypes.includes(mimeType.toLowerCase())) {
      res.status(400).json({
        success: false,
        message: 'Invalid image format. Allowed formats: JPEG, PNG, WebP',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const buffer = Buffer.from(base64Data, 'base64');
    // Validate size (max 5MB = 5 * 1024 * 1024 bytes)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (buffer.length > MAX_SIZE) {
      res.status(400).json({
        success: false,
        message: 'Image size exceeds maximum allowed size of 5 MB',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const ext = mimeType.split('/')[1] === 'jpeg' ? 'jpg' : mimeType.split('/')[1] || 'png';
    const uploadDir = path.resolve(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const safeId = crypto.randomBytes(8).toString('hex');
    const safeFileName = `dish-${restaurant.id}-${Date.now()}-${safeId}.${ext}`;
    const filePath = path.join(uploadDir, safeFileName);

    await fs.promises.writeFile(filePath, buffer);

    const relativeUrl = `/uploads/${safeFileName}`;

    res.status(201).json({
      success: true,
      message: 'Dish photo uploaded successfully',
      data: {
        imageUrl: relativeUrl,
        fileName: safeFileName,
        size: buffer.length,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const createMenuItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const {
      categoryId,
      name,
      localName,
      description,
      price,
      imageUrl,
      isVeg = true,
      isAvailable = true,
      isTiffinEligible = false,
      prepTimeMinutes = 15,
    } = req.body;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const category = await prisma.menuCategory.findUnique({ where: { id: categoryId } });
    if (!category || category.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Invalid category for this restaurant', timestamp: new Date().toISOString() });
      return;
    }

    const item = await prisma.menuItem.create({
      data: {
        restaurantId: restaurant.id,
        categoryId,
        name,
        localName: localName || null,
        description: description || null,
        price,
        imageUrl: imageUrl || null,
        isVeg,
        isAvailable,
        isTiffinEligible,
        prepTimeMinutes,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Menu item created successfully',
      data: item,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateMenuItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const itemId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const {
      name,
      localName,
      description,
      price,
      imageUrl,
      isVeg,
      isAvailable,
      isTiffinEligible,
      prepTimeMinutes,
    } = req.body;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const item = await prisma.menuItem.findUnique({ where: { id: itemId } });
    if (!item || item.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Menu item not found', timestamp: new Date().toISOString() });
      return;
    }

    const updated = await prisma.menuItem.update({
      where: { id: itemId },
      data: {
        name: name ?? undefined,
        localName: localName ?? undefined,
        description: description ?? undefined,
        price: price !== undefined ? price : undefined,
        imageUrl: imageUrl !== undefined ? imageUrl : undefined,
        isVeg: isVeg !== undefined ? isVeg : undefined,
        isAvailable: isAvailable !== undefined ? isAvailable : undefined,
        isTiffinEligible: isTiffinEligible !== undefined ? isTiffinEligible : undefined,
        prepTimeMinutes: prepTimeMinutes !== undefined ? prepTimeMinutes : undefined,
      },
    });

    res.json({
      success: true,
      message: 'Menu item updated',
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const toggleItemAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const itemId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const item = await prisma.menuItem.findUnique({ where: { id: itemId } });
    if (!item || item.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Menu item not found', timestamp: new Date().toISOString() });
      return;
    }

    const updated = await prisma.menuItem.update({
      where: { id: itemId },
      data: { isAvailable: !item.isAvailable },
    });

    res.json({
      success: true,
      message: `Item '${item.name}' is now ${updated.isAvailable ? 'AVAILABLE (In Stock)' : 'UNAVAILABLE (Out of Stock)'}`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMenuItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const itemId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const item = await prisma.menuItem.findUnique({ where: { id: itemId } });
    if (!item || item.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Menu item not found', timestamp: new Date().toISOString() });
      return;
    }

    await prisma.menuItem.delete({ where: { id: itemId } });

    res.json({
      success: true,
      message: 'Menu item deleted',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const toggleRestaurantOpenStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const updated = await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { isOpen: !restaurant.isOpen },
    });

    res.json({
      success: true,
      message: `Restaurant is now ${updated.isOpen ? 'OPEN for online orders' : 'CLOSED'}`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// ----------------- Service Area Management -----------------

export const getRestaurantServiceAreas = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    // Configured service areas for this restaurant
    const configuredAreas = await prisma.restaurantServiceArea.findMany({
      where: { restaurantId: restaurant.id },
      include: {
        serviceArea: {
          include: {
            villages: {
              include: {
                village: true,
              },
            },
          },
        },
      },
      orderBy: { serviceArea: { name: 'asc' } },
    });

    // All available platform service area clusters
    const availableAreas = await prisma.serviceArea.findMany({
      where: { isActive: true },
      include: {
        villages: {
          include: {
            village: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      message: 'Restaurant service areas retrieved',
      data: {
        configuredAreas,
        availableAreas,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const addRestaurantServiceArea = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const { serviceAreaId, deliveryFeeOverride, minOrderAmount, estimatedDeliveryMinutes } = req.body;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    if (!serviceAreaId || typeof serviceAreaId !== 'string') {
      res.status(400).json({ success: false, message: 'Service area cluster ID is required', timestamp: new Date().toISOString() });
      return;
    }

    // Verify service area exists
    const serviceArea = await prisma.serviceArea.findUnique({
      where: { id: serviceAreaId },
      include: { villages: { include: { village: true } } },
    });

    if (!serviceArea) {
      res.status(404).json({ success: false, message: 'Selected service area cluster does not exist', timestamp: new Date().toISOString() });
      return;
    }

    // Prevent duplicate assignment
    const existing = await prisma.restaurantServiceArea.findUnique({
      where: {
        restaurantId_serviceAreaId: {
          restaurantId: restaurant.id,
          serviceAreaId,
        },
      },
    });

    if (existing) {
      res.status(400).json({
        success: false,
        message: `Service area '${serviceArea.name}' is already configured for your kitchen.`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Validate numerical values
    const parsedFee = deliveryFeeOverride !== undefined && deliveryFeeOverride !== '' && !isNaN(Number(deliveryFeeOverride))
      ? Math.max(0, Number(deliveryFeeOverride))
      : null;
    const parsedMinOrder = minOrderAmount !== undefined && minOrderAmount !== '' && !isNaN(Number(minOrderAmount))
      ? Math.max(0, Number(minOrderAmount))
      : null;
    const parsedDeliveryTime = estimatedDeliveryMinutes && !isNaN(Number(estimatedDeliveryMinutes))
      ? Math.min(180, Math.max(10, Math.round(Number(estimatedDeliveryMinutes))))
      : 45;

    const created = await prisma.restaurantServiceArea.create({
      data: {
        restaurantId: restaurant.id,
        serviceAreaId,
        deliveryFeeOverride: parsedFee,
        minOrderAmount: parsedMinOrder,
        estimatedDeliveryMinutes: parsedDeliveryTime,
      },
      include: {
        serviceArea: {
          include: {
            villages: {
              include: {
                village: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: `Service area '${serviceArea.name}' successfully added to your kitchen coverage.`,
      data: created,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateRestaurantServiceArea = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const areaId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { deliveryFeeOverride, minOrderAmount, estimatedDeliveryMinutes } = req.body;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const targetArea = await prisma.restaurantServiceArea.findUnique({
      where: { id: areaId },
      include: { serviceArea: true },
    });

    if (!targetArea || targetArea.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Service area configuration not found for this restaurant', timestamp: new Date().toISOString() });
      return;
    }

    const parsedFee = deliveryFeeOverride !== undefined
      ? (deliveryFeeOverride === null || deliveryFeeOverride === '' ? null : Math.max(0, Number(deliveryFeeOverride)))
      : undefined;
    const parsedMinOrder = minOrderAmount !== undefined
      ? (minOrderAmount === null || minOrderAmount === '' ? null : Math.max(0, Number(minOrderAmount)))
      : undefined;
    const parsedDeliveryTime = estimatedDeliveryMinutes !== undefined
      ? Math.min(180, Math.max(10, Math.round(Number(estimatedDeliveryMinutes))))
      : undefined;

    const updated = await prisma.restaurantServiceArea.update({
      where: { id: areaId },
      data: {
        deliveryFeeOverride: parsedFee,
        minOrderAmount: parsedMinOrder,
        estimatedDeliveryMinutes: parsedDeliveryTime,
      },
      include: {
        serviceArea: {
          include: {
            villages: {
              include: {
                village: true,
              },
            },
          },
        },
      },
    });

    res.json({
      success: true,
      message: `Service area '${targetArea.serviceArea.name}' settings updated successfully.`,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRestaurantServiceArea = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const areaId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const restaurant = await getRestaurantForUser(userId, userRole);
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'Restaurant not found', timestamp: new Date().toISOString() });
      return;
    }

    const targetArea = await prisma.restaurantServiceArea.findUnique({
      where: { id: areaId },
      include: { serviceArea: true },
    });

    if (!targetArea || targetArea.restaurantId !== restaurant.id) {
      res.status(404).json({ success: false, message: 'Service area configuration not found', timestamp: new Date().toISOString() });
      return;
    }

    await prisma.restaurantServiceArea.delete({
      where: { id: areaId },
    });

    res.json({
      success: true,
      message: `Service area '${targetArea.serviceArea.name}' removed from your kitchen.`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
