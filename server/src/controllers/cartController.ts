import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export const getCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            isOpen: true,
            pureVeg: true,
            village: true,
            serviceAreas: true,
          },
        },
        items: {
          include: {
            menuItem: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      res.json({
        success: true,
        message: 'Cart is empty',
        data: {
          id: cart?.id || null,
          restaurant: null,
          items: [],
          itemTotal: 0,
          deliveryFee: 0,
          taxesAndCharges: 0,
          totalAmount: 0,
          itemCount: 0,
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    let itemTotal = 0;
    let hasUnavailableItems = false;

    const formattedItems = cart.items.map((cartItem: typeof cart.items[0]) => {
      const currentPrice = Number(cartItem.menuItem.price);
      const subtotal = currentPrice * cartItem.quantity;
      itemTotal += subtotal;

      if (!cartItem.menuItem.isAvailable) {
        hasUnavailableItems = true;
      }

      return {
        id: cartItem.id,
        menuItemId: cartItem.menuItemId,
        name: cartItem.menuItem.name,
        localName: cartItem.menuItem.localName,
        price: currentPrice,
        isVeg: cartItem.menuItem.isVeg,
        isAvailable: cartItem.menuItem.isAvailable,
        quantity: cartItem.quantity,
        specialInstructions: cartItem.specialInstructions,
        subtotal,
      };
    });

    const deliveryFee = cart.restaurant.serviceAreas[0]?.deliveryFeeOverride
      ? Number(cart.restaurant.serviceAreas[0].deliveryFeeOverride)
      : env.DEFAULT_BASE_DELIVERY_FEE;

    const taxesAndCharges = 0;
    const totalAmount = Math.round((itemTotal + deliveryFee + taxesAndCharges) * 100) / 100;
    const itemCount = formattedItems.reduce((acc: number, item: { quantity: number }) => acc + item.quantity, 0);

    res.json({
      success: true,
      message: 'Cart retrieved successfully',
      data: {
        id: cart.id,
        restaurant: {
          id: cart.restaurant.id,
          name: cart.restaurant.name,
          isOpen: cart.restaurant.isOpen,
          village: cart.restaurant.village,
        },
        items: formattedItems,
        itemTotal: Math.round(itemTotal * 100) / 100,
        deliveryFee,
        taxesAndCharges,
        totalAmount,
        itemCount,
        hasUnavailableItems,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const addItemToCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { menuItemId, quantity = 1, specialInstructions, clearExistingIfConflict = false } = req.body;

    if (quantity <= 0) {
      res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const menuItem = await prisma.menuItem.findUnique({
      where: { id: menuItemId },
      include: {
        restaurant: {
          select: { id: true, name: true, isOpen: true, isApproved: true },
        },
      },
    });

    if (!menuItem) {
      res.status(404).json({
        success: false,
        message: 'Menu item not found',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (!menuItem.isAvailable) {
      res.status(400).json({
        success: false,
        message: `Item '${menuItem.name}' is currently unavailable`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (!menuItem.restaurant.isOpen) {
      res.status(400).json({
        success: false,
        message: `Restaurant '${menuItem.restaurant.name}' is currently closed`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const existingCart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        restaurant: { select: { id: true, name: true } },
        items: true,
      },
    });

    if (existingCart && existingCart.restaurantId !== menuItem.restaurantId && existingCart.items.length > 0) {
      if (!clearExistingIfConflict) {
        res.status(409).json({
          success: false,
          code: 'RESTAURANT_CONFLICT',
          message: `Your cart contains items from '${existingCart.restaurant.name}'. Would you like to clear your cart and start a new order with '${menuItem.restaurant.name}'?`,
          data: {
            existingRestaurant: existingCart.restaurant,
            newRestaurant: menuItem.restaurant,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      await prisma.cartItem.deleteMany({
        where: { cartId: existingCart.id },
      });
      await prisma.cart.update({
        where: { id: existingCart.id },
        data: { restaurantId: menuItem.restaurantId },
      });
    }

    const cart = await prisma.cart.upsert({
      where: { userId },
      update: {
        restaurantId: menuItem.restaurantId,
      },
      create: {
        userId,
        restaurantId: menuItem.restaurantId,
      },
    });

    const existingCartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_menuItemId: {
          cartId: cart.id,
          menuItemId,
        },
      },
    });

    if (existingCartItem) {
      await prisma.cartItem.update({
        where: { id: existingCartItem.id },
        data: {
          quantity: existingCartItem.quantity + quantity,
          specialInstructions: specialInstructions || existingCartItem.specialInstructions,
        },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          menuItemId,
          quantity,
          specialInstructions,
        },
      });
    }

    await getCart(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const itemId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { quantity, specialInstructions } = req.body;

    if (!itemId) {
      res.status(400).json({ success: false, message: 'Item ID is required', timestamp: new Date().toISOString() });
      return;
    }

    const cartItem = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      res.status(404).json({
        success: false,
        message: 'Cart item not found',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: itemId } });
    } else {
      await prisma.cartItem.update({
        where: { id: itemId },
        data: {
          quantity,
          specialInstructions: specialInstructions !== undefined ? specialInstructions : cartItem.specialInstructions,
        },
      });
    }

    await getCart(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const removeCartItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const itemId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!itemId) {
      res.status(400).json({ success: false, message: 'Item ID is required', timestamp: new Date().toISOString() });
      return;
    }

    const cartItem = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      res.status(404).json({
        success: false,
        message: 'Cart item not found',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    await prisma.cartItem.delete({ where: { id: itemId } });

    await getCart(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;

    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      await prisma.cart.delete({ where: { id: cart.id } });
    }

    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: {
        items: [],
        itemTotal: 0,
        deliveryFee: 0,
        totalAmount: 0,
        itemCount: 0,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
