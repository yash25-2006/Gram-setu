import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export const getRestaurants = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      villageId,
      search,
      category,
      isVeg,
      page = '1',
      limit = '20',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    // Build Prisma where conditions
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereConditions: any = {
      isApproved: true,
    };

    if (villageId && typeof villageId === 'string') {
      whereConditions.serviceAreas = {
        some: {
          serviceArea: {
            isActive: true,
            villages: {
              some: {
                villageId: villageId,
              },
            },
          },
        },
      };
    }

    if (search && typeof search === 'string') {
      whereConditions.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        {
          menuItems: {
            some: {
              name: { contains: search, mode: 'insensitive' },
              isAvailable: true,
            },
          },
        },
      ];
    }

    if (category && typeof category === 'string') {
      whereConditions.categories = {
        some: {
          name: { contains: category, mode: 'insensitive' },
        },
      };
    }

    if (isVeg === 'true') {
      whereConditions.pureVeg = true;
    }

    const total = await prisma.restaurant.count({ where: whereConditions });

    const restaurants = await prisma.restaurant.findMany({
      where: whereConditions,
      include: {
        village: {
          select: {
            id: true,
            name: true,
            taluka: true,
            district: true,
          },
        },
        serviceAreas: {
          include: {
            serviceArea: true,
          },
        },
        categories: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            localName: true,
          },
        },
        reviews: {
          select: {
            restaurantRating: true,
          },
        },
      },
      skip,
      take: limitNum,
      orderBy: [{ isOpen: 'desc' }, { createdAt: 'desc' }],
    });

    const formattedRestaurants = restaurants.map((r: typeof restaurants[0]) => {
      const ratingCount = r.reviews.length;
      const averageRating =
        ratingCount > 0
          ? Math.round((r.reviews.reduce((acc: number, curr: { restaurantRating: number }) => acc + curr.restaurantRating, 0) / ratingCount) * 10) / 10
          : null;

      const serviceAreaConfig = r.serviceAreas[0];
      const deliveryFee = serviceAreaConfig?.deliveryFeeOverride
        ? Number(serviceAreaConfig.deliveryFeeOverride)
        : env.DEFAULT_BASE_DELIVERY_FEE;
      const estimatedDeliveryMinutes = serviceAreaConfig?.estimatedDeliveryMinutes || 45;

      return {
        id: r.id,
        name: r.name,
        businessType: r.businessType,
        description: r.description,
        phone: r.phone,
        landmarkAddress: r.landmarkAddress,
        village: r.village,
        isOpen: r.isOpen,
        pureVeg: r.pureVeg,
        openingTime: r.openingTime,
        closingTime: r.closingTime,
        imageBannerUrl: r.imageBannerUrl,
        rating: averageRating,
        totalReviews: ratingCount,
        deliveryFee,
        estimatedDeliveryMinutes,
        categories: r.categories,
      };
    });

    res.json({
      success: true,
      message: 'Restaurants retrieved successfully',
      data: formattedRestaurants,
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

export const getRestaurantById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!id) {
      res.status(400).json({
        success: false,
        message: 'Restaurant ID is required',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { id },
      include: {
        village: true,
        serviceAreas: {
          include: {
            serviceArea: {
              include: {
                villages: {
                  include: { village: true },
                },
              },
            },
          },
        },
        categories: {
          where: { isActive: true },
          orderBy: { displayOrder: 'asc' },
          include: {
            items: {
              where: { isAvailable: true },
              orderBy: { createdAt: 'asc' },
            },
          },
        },
        reviews: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            customer: {
              select: {
                customerProfile: {
                  select: { fullName: true },
                },
              },
            },
          },
        },
      },
    });

    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: `Restaurant with ID '${id}' not found`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const ratingCount = restaurant.reviews.length;
    const averageRating =
      ratingCount > 0
        ? Math.round(
            (restaurant.reviews.reduce((acc: number, curr: { restaurantRating: number }) => acc + curr.restaurantRating, 0) / ratingCount) * 10
          ) / 10
        : null;

    const deliveryFee = restaurant.serviceAreas[0]?.deliveryFeeOverride
      ? Number(restaurant.serviceAreas[0].deliveryFeeOverride)
      : env.DEFAULT_BASE_DELIVERY_FEE;

    res.json({
      success: true,
      message: 'Restaurant details retrieved',
      data: {
        id: restaurant.id,
        name: restaurant.name,
        businessType: restaurant.businessType,
        description: restaurant.description,
        phone: restaurant.phone,
        landmarkAddress: restaurant.landmarkAddress,
        village: restaurant.village,
        isOpen: restaurant.isOpen,
        pureVeg: restaurant.pureVeg,
        openingTime: restaurant.openingTime,
        closingTime: restaurant.closingTime,
        imageBannerUrl: restaurant.imageBannerUrl,
        rating: averageRating,
        totalReviews: ratingCount,
        deliveryFee,
        estimatedDeliveryMinutes: restaurant.serviceAreas[0]?.estimatedDeliveryMinutes || 45,
        minOrderAmount: restaurant.serviceAreas[0]?.minOrderAmount
          ? Number(restaurant.serviceAreas[0].minOrderAmount)
          : 0,
        servedVillages: restaurant.serviceAreas.flatMap((sa: typeof restaurant.serviceAreas[0]) =>
          sa.serviceArea.villages.map((sav: typeof sa.serviceArea.villages[0]) => sav.village)
        ),
        categories: restaurant.categories,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
