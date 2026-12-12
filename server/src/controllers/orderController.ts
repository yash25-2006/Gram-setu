import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { calculateOrderFinancials } from '../utils/pricingCalculator.js';
import { validateOrderTransition, VALID_STATUS_TRANSITIONS, OrderStatus } from '../utils/orderStateMachine.js';

export const createOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { deliveryAddressId, paymentMethod = 'CASH_ON_DELIVERY', customerNotes } = req.body;

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        restaurant: {
          include: {
            serviceAreas: {
              include: {
                serviceArea: {
                  include: {
                    villages: true,
                  },
                },
              },
            },
          },
        },
        items: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Your cart is empty. Please add items before placing an order.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const { restaurant } = cart;

    if (!restaurant.isApproved || !restaurant.isOpen) {
      res.status(400).json({
        success: false,
        message: `Restaurant '${restaurant.name}' is currently not accepting orders.`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const address = await prisma.address.findUnique({
      where: { id: deliveryAddressId },
      include: { village: true },
    });

    if (!address || address.userId !== userId) {
      res.status(400).json({
        success: false,
        message: 'Invalid delivery address. Please select a valid saved address.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const isVillageCovered = restaurant.serviceAreas.some((rsa: typeof restaurant.serviceAreas[0]) =>
      rsa.serviceArea.villages.some((sav: typeof rsa.serviceArea.villages[0]) => sav.villageId === address.villageId)
    );

    if (!isVillageCovered) {
      res.status(400).json({
        success: false,
        message: `Restaurant '${restaurant.name}' does not deliver to ${address.village.name} village. Please select a different address or restaurant.`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    let itemTotal = 0;
    const orderItemSnapshots: {
      menuItemId: string;
      itemName: string;
      itemPrice: number;
      quantity: number;
      subtotal: number;
    }[] = [];

    for (const item of cart.items) {
      if (!item.menuItem.isAvailable) {
        res.status(400).json({
          success: false,
          message: `Item '${item.menuItem.name}' is out of stock. Please update your cart.`,
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const currentPrice = Number(item.menuItem.price);
      const subtotal = currentPrice * item.quantity;
      itemTotal += subtotal;

      orderItemSnapshots.push({
        menuItemId: item.menuItemId,
        itemName: item.menuItem.name,
        itemPrice: currentPrice,
        quantity: item.quantity,
        subtotal,
      });
    }

    const serviceAreaConfig = restaurant.serviceAreas.find((rsa: typeof restaurant.serviceAreas[0]) =>
      rsa.serviceArea.villages.some((sav: typeof rsa.serviceArea.villages[0]) => sav.villageId === address.villageId)
    );

    const deliveryFee = serviceAreaConfig?.deliveryFeeOverride
      ? Number(serviceAreaConfig.deliveryFeeOverride)
      : 25.0;

    const commissionPercentage = Number(restaurant.commissionPercentage) || 10.0;

    const minOrderAmount = serviceAreaConfig?.minOrderAmount
      ? Number(serviceAreaConfig.minOrderAmount)
      : 0;

    if (itemTotal < minOrderAmount) {
      res.status(400).json({
        success: false,
        message: `Minimum order amount for ${address.village.name} is ₹${minOrderAmount}. Your item total is ₹${itemTotal}.`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const financials = calculateOrderFinancials({
      itemTotal,
      deliveryFee,
      commissionPercentage,
      taxesAndCharges: 0,
    });

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `GS-${dateStr}-${randomSuffix}`;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const createdOrder = await prisma.$transaction(async (tx: any) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          customerId: userId,
          restaurantId: restaurant.id,
          deliveryAddressId: address.id,
          status: 'PLACED',
          itemTotal: financials.itemTotal,
          deliveryFee: financials.deliveryFee,
          platformCommission: financials.platformCommission,
          restaurantEarning: financials.restaurantEarning,
          deliveryPartnerEarning: financials.deliveryPartnerEarning,
          taxesAndCharges: financials.taxesAndCharges,
          totalAmount: financials.totalAmount,
          paymentMethod: paymentMethod === 'UPI' ? 'UPI' : 'CASH_ON_DELIVERY',
          paymentStatus: 'PENDING',
          customerNotes: customerNotes || null,
        },
      });

      await tx.orderItem.createMany({
        data: orderItemSnapshots.map((item) => ({
          orderId: newOrder.id,
          menuItemId: item.menuItemId,
          itemName: item.itemName,
          itemPrice: item.itemPrice,
          quantity: item.quantity,
          subtotal: item.subtotal,
        })),
      });

      await tx.payment.create({
        data: {
          orderId: newOrder.id,
          amount: financials.totalAmount,
          method: paymentMethod === 'UPI' ? 'UPI' : 'CASH_ON_DELIVERY',
          status: 'PENDING',
          collectedBy: paymentMethod === 'CASH_ON_DELIVERY' ? 'DELIVERY_PARTNER' : 'UPI_GATEWAY',
        },
      });

      const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
      await tx.delivery.create({
        data: {
          orderId: newOrder.id,
          otpVerificationCode: otpCode,
        },
      });

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      await tx.cart.delete({ where: { id: cart.id } });

      return newOrder;
    });

    const fullOrder = await prisma.order.findUnique({
      where: { id: createdOrder.id },
      include: {
        restaurant: {
          select: { id: true, name: true, phone: true, landmarkAddress: true },
        },
        deliveryAddress: {
          include: { village: true },
        },
        orderItems: true,
        payments: true,
        delivery: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! Your village kitchen has received your order.',
      data: fullOrder,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { page = '1', limit = '10' } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const total = await prisma.order.count({
      where: { customerId: userId },
    });

    const orders = await prisma.order.findMany({
      where: { customerId: userId },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            landmarkAddress: true,
            village: true,
          },
        },
        deliveryAddress: {
          include: { village: true },
        },
        orderItems: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limitNum,
    });

    res.json({
      success: true,
      message: 'Orders retrieved successfully',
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

export const getOrderById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!id) {
      res.status(400).json({ success: false, message: 'Order ID is required', timestamp: new Date().toISOString() });
      return;
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            phone: true,
            landmarkAddress: true,
            village: true,
          },
        },
        deliveryAddress: {
          include: { village: true },
        },
        orderItems: true,
        payments: true,
        delivery: {
          include: {
            deliveryPartner: {
              include: {
                user: {
                  select: { phoneNumber: true },
                },
              },
            },
          },
        },
      },
    });

    if (!order || order.customerId !== userId) {
      res.status(404).json({
        success: false,
        message: 'Order not found',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const allStages: OrderStatus[] = [
      'PLACED',
      'ACCEPTED',
      'PREPARING',
      'READY_FOR_PICKUP',
      'PICKED_UP',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
    ];

    const currentStageIndex = allStages.indexOf(order.status as OrderStatus);
    const isCancelledOrRejected = ['CANCELLED', 'REJECTED', 'FAILED'].includes(order.status);

    const timeline = allStages.map((stage, idx) => ({
      stage,
      label: stage.replace(/_/g, ' '),
      isCompleted: !isCancelledOrRejected && currentStageIndex >= idx,
      isCurrent: !isCancelledOrRejected && currentStageIndex === idx,
    }));

    res.json({
      success: true,
      message: 'Order details retrieved',
      data: {
        ...order,
        timeline,
        isCancelledOrRejected,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const calculateOrderBreakdown = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { itemTotal, deliveryFee, commissionPercentage, taxesAndCharges } = req.body;

    const breakdown = calculateOrderFinancials({
      itemTotal,
      deliveryFee,
      commissionPercentage,
      taxesAndCharges,
    });

    res.json({
      success: true,
      message: 'Financial breakdown calculated successfully',
      data: breakdown,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const testOrderTransition = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { currentStatus, targetStatus } = req.body as { currentStatus: OrderStatus; targetStatus: OrderStatus };

    validateOrderTransition(currentStatus, targetStatus);

    const nextTransitions = VALID_STATUS_TRANSITIONS[targetStatus] || [];

    res.json({
      success: true,
      message: `Transition from '${currentStatus}' to '${targetStatus}' is valid.`,
      data: {
        currentStatus,
        targetStatus,
        validNextTransitions: nextTransitions,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
