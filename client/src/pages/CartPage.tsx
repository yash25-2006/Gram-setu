import React from 'react';
import { useCart } from '../context/CartContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { useNavigate } from 'react-router-dom';
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Store,
  Bike,
} from 'lucide-react';
import { BackButton } from '../components/BackButton.tsx';

export const CartPage: React.FC = () => {
  const { cart, updateQuantity, removeItem, clearCart, isLoadingCart } = useCart();
  const { isAuthenticated, openLoginModal } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  if (isLoadingCart) {
    return (
      <div className="py-16 text-center space-y-3">
        <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-semibold text-gray-500">{t('cart.loading')}</p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center space-y-4 max-w-md mx-auto my-8">
        <div className="w-14 h-14 rounded-full bg-orange-100 text-brand-600 flex items-center justify-center mx-auto text-2xl">
          🛍️
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-gray-900 text-base">{t('cart.emptyTitle')}</h3>
          <p className="text-xs text-gray-500">
            {t('cart.emptySubtitle')}
          </p>
        </div>
        <button
          onClick={() => navigate('/')}
          className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs py-2.5 px-6 rounded-xl shadow-xs transition"
        >
          {t('cart.exploreKitchens')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-24 sm:pb-8 max-w-lg mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/" label={t('cart.back')} />

        <button
          onClick={clearCart}
          className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center space-x-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t('cart.clearCart')}</span>
        </button>
      </div>

      {/* Restaurant Header */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-orange-50 text-brand-600 rounded-xl">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">
              {cart.restaurant?.name || t('cart.villageKitchen')}
            </h3>
            <p className="text-xs text-gray-500">
              {t('cart.deliveringToCluster')}
            </p>
          </div>
        </div>
      </div>

      {/* Cart Items List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs divide-y divide-gray-100 overflow-hidden">
        {cart.items.map((item) => (
          <div key={item.id} className="p-4 flex items-center justify-between space-x-3">
            <div className="space-y-0.5 flex-1">
              <div className="flex items-center space-x-1.5">
                <span
                  className={`w-3 h-3 border flex items-center justify-center rounded-xs p-0.5 ${
                    item.isVeg ? 'border-green-600' : 'border-red-600'
                  }`}
                >
                  <span
                    className={`w-1 h-1 rounded-full ${
                      item.isVeg ? 'bg-green-600' : 'bg-red-600'
                    }`}
                  ></span>
                </span>
                <span className="font-bold text-gray-900 text-xs">{item.name}</span>
              </div>
              <div className="text-xs font-semibold text-gray-500 pl-4.5">
                ₹{item.price} each
              </div>
            </div>

            {/* Quantity Controller */}
            <div className="flex items-center space-x-2 bg-gray-50 border border-gray-200 rounded-xl p-1 shadow-xs">
              <button
                onClick={() => {
                  if (item.quantity <= 1) {
                    removeItem(item.id);
                  } else {
                    updateQuantity(item.id, item.quantity - 1);
                  }
                }}
                className="w-6 h-6 bg-white text-gray-700 hover:text-brand-600 rounded-lg flex items-center justify-center font-bold text-xs transition shadow-2xs"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-extrabold text-xs text-gray-900 px-1">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="w-6 h-6 bg-brand-500 text-white hover:bg-brand-600 rounded-lg flex items-center justify-center font-bold text-xs transition shadow-2xs"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            {/* Subtotal */}
            <div className="font-extrabold text-xs text-gray-900 w-14 text-right">
              ₹{item.subtotal}
            </div>
          </div>
        ))}
      </div>

      {/* Bill Details */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs space-y-3">
        <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider">
          {t('cart.billDetails')}
        </h4>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between text-gray-600">
            <span>{t('cart.itemTotal')}</span>
            <span className="font-semibold text-gray-900">₹{cart.itemTotal}</span>
          </div>

          <div className="flex justify-between text-gray-600">
            <span className="flex items-center space-x-1">
              <Bike className="w-3.5 h-3.5 text-gray-400" />
              <span>{t('cart.deliveryFee')}</span>
            </span>
            <span className="font-semibold text-gray-900">₹{cart.deliveryFee}</span>
          </div>

          <div className="flex justify-between text-gray-600">
            <span>{t('cart.platformFee')}</span>
            <span className="font-semibold text-green-700">{t('cart.free')}</span>
          </div>

          <div className="pt-2 border-t border-gray-200 flex justify-between text-sm font-extrabold text-gray-900">
            <span>{t('cart.toPay')}</span>
            <span className="text-brand-600">₹{cart.totalAmount}</span>
          </div>
        </div>
      </div>

      {/* Checkout Action Button */}
      <button
        onClick={() => {
          if (!isAuthenticated) {
            openLoginModal();
          } else {
            navigate('/checkout');
          }
        }}
        className="w-full bg-brand-500 hover:bg-brand-600 text-white font-extrabold py-3.5 px-4 rounded-2xl text-xs transition flex items-center justify-between shadow-md shadow-brand-500/25"
      >
        <div className="text-left">
          <span className="block text-[10px] text-orange-100 uppercase tracking-wider font-semibold">
            {cart.itemCount} {cart.itemCount === 1 ? t('cart.item') : t('cart.items')}
          </span>
          <span className="text-sm font-black">₹{cart.totalAmount}</span>
        </div>

        <div className="flex items-center space-x-1.5 font-bold">
          <span>{isAuthenticated ? t('cart.selectLandmarkAddress') : t('cart.loginToOrder')}</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </button>
    </div>
  );
};

