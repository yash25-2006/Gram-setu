import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CartData } from '../types/index.ts';
import {
  getCartApi,
  addItemToCartApi,
  updateCartItemApi,
  removeCartItemApi,
  clearCartApi,
} from '../api/services.ts';
import { useAuth } from './AuthContext.tsx';

interface RestaurantConflictInfo {
  existingRestaurant: { id: string; name: string };
  newRestaurant: { id: string; name: string };
  pendingMenuItemId: string;
  pendingQuantity: number;
  pendingInstructions?: string;
}

interface CartContextType {
  cart: CartData | null;
  isLoadingCart: boolean;
  refreshCart: () => Promise<void>;
  addItem: (menuItemId: string, quantity?: number, specialInstructions?: string) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  conflictInfo: RestaurantConflictInfo | null;
  resolveConflict: (replace: boolean) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, openLoginModal } = useAuth();
  const [cart, setCart] = useState<CartData | null>(null);
  const [isLoadingCart, setIsLoadingCart] = useState<boolean>(false);
  const [conflictInfo, setConflictInfo] = useState<RestaurantConflictInfo | null>(null);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    setIsLoadingCart(true);
    try {
      const res = await getCartApi();
      if (res.success) {
        setCart(res.data);
      }
    } catch (err) {
      console.warn('Failed to load cart:', err);
    } finally {
      setIsLoadingCart(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated, refreshCart]);

  const addItem = async (
    menuItemId: string,
    quantity = 1,
    specialInstructions?: string
  ): Promise<boolean> => {
    if (!isAuthenticated) {
      openLoginModal();
      return false;
    }

    try {
      const res = await addItemToCartApi({
        menuItemId,
        quantity,
        specialInstructions,
        clearExistingIfConflict: false,
      });

      if (res.success && res.data) {
        setCart(res.data);
        return true;
      }
      return false;
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const customErr = err as any;
      if (customErr.code === 'RESTAURANT_CONFLICT' && customErr.data) {
        setConflictInfo({
          existingRestaurant: customErr.data.existingRestaurant,
          newRestaurant: customErr.data.newRestaurant,
          pendingMenuItemId: menuItemId,
          pendingQuantity: quantity,
          pendingInstructions: specialInstructions,
        });
      } else {
        alert(customErr.message || 'Failed to add item to cart');
      }
      return false;
    }
  };

  const resolveConflict = async (replace: boolean) => {
    if (!conflictInfo) return;

    if (replace) {
      try {
        const res = await addItemToCartApi({
          menuItemId: conflictInfo.pendingMenuItemId,
          quantity: conflictInfo.pendingQuantity,
          specialInstructions: conflictInfo.pendingInstructions,
          clearExistingIfConflict: true,
        });
        if (res.success && res.data) {
          setCart(res.data);
        }
      } catch (err: unknown) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        alert((err as any).message || 'Failed to update cart');
      }
    }
    setConflictInfo(null);
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    try {
      const res = await updateCartItemApi(itemId, quantity);
      if (res.success && res.data) {
        setCart(res.data);
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to update item quantity');
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      const res = await removeCartItemApi(itemId);
      if (res.success && res.data) {
        setCart(res.data);
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      await clearCartApi();
      setCart(null);
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to clear cart');
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoadingCart,
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        conflictInfo,
        resolveConflict,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
