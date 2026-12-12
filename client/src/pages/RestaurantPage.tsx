import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.tsx';
import { Restaurant, MenuItem } from '../types/index.ts';
import { getRestaurantByIdApi } from '../api/services.ts';
import { useCart } from '../context/CartContext.tsx';
import { BackButton } from '../components/BackButton.tsx';
import {
  Star,
  Clock,
  Bike,
  Plus,
  Minus,
  ShoppingBag,
  MapPin,
  Sparkles,
} from 'lucide-react';

export const RestaurantPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { cart, addItem, updateQuantity, removeItem } = useCart();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('ALL');

  useEffect(() => {
    const fetchRestaurant = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const res = await getRestaurantByIdApi(id);
        if (res.success) {
          setRestaurant(res.data);
        }
      } catch (err: unknown) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setError((err as any).message || 'Failed to load restaurant details');
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [id]);

  if (loading) {
    return (
      <div className="py-12 text-center space-y-3">
        <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-semibold text-gray-500">{t('customer.loadingKitchens')}</p>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="bg-red-50 p-8 rounded-2xl border border-red-200 text-center space-y-3 max-w-md mx-auto my-8">
        <p className="text-xs font-bold text-red-700">{error || t('customer.restaurantNotFound')}</p>
        <button
          onClick={() => navigate('/')}
          className="bg-brand-500 text-white font-bold text-xs px-4 py-2 rounded-xl"
        >
          {t('customer.returnToKitchens')}
        </button>
      </div>
    );
  }

  const getItemCartState = (menuItemId: string) => {
    if (!cart || cart.items.length === 0) return { inCart: false, quantity: 0, cartItemId: null };
    const found = cart.items.find((i) => i.menuItemId === menuItemId);
    return {
      inCart: !!found,
      quantity: found ? found.quantity : 0,
      cartItemId: found ? found.id : null,
    };
  };

  const categories = restaurant.categories || [];
  const filteredCategories =
    activeCategoryTab === 'ALL'
      ? categories
      : categories.filter((c) => c.id === activeCategoryTab);

  const isCartFromThisRestaurant = cart && cart.restaurant?.id === restaurant.id;

  const getBusinessTypeLabel = (type: string) => {
    if (type === 'HOME_KITCHEN') {
      return language === 'MR' ? '🏠 घरगुती भोजनालय' : language === 'HI' ? '🏠 घरेलू रसोई' : '🏠 Village Home Kitchen';
    }
    if (type === 'TIFFIN_SERVICE') {
      return language === 'MR' ? '🥡 रोजचा डबा व जेवण' : language === 'HI' ? '🥡 दैनिक टिफिन और भोजन' : '🥡 Daily Tiffin & Meals';
    }
    return language === 'MR' ? '🏪 गावचे हॉटेल' : language === 'HI' ? '🏪 ग्रामीण रेस्तरां' : '🏪 Village Restaurant';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-28">
      {/* Top Navigation Back Bar */}
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/" label={t('customer.allKitchens')} />
      </div>

      {/* Restaurant Header Card */}
      <section className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                  {restaurant.name}
                </h2>
                {restaurant.pureVeg && (
                  <span className="w-4 h-4 border border-green-600 flex items-center justify-center rounded-xs p-0.5">
                    <span className="w-2 h-2 rounded-full bg-green-600"></span>
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded text-[11px]">
                  {getBusinessTypeLabel(restaurant.businessType)}
                </span>
                <span>•</span>
                <span className="truncate">{restaurant.village?.name || 'Rural Cluster'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-1 bg-green-50 border border-green-200 text-green-800 px-2.5 py-1 rounded-xl text-xs font-bold">
              <Star className="w-3.5 h-3.5 fill-green-600 text-green-600" />
              <span>{restaurant.rating || '4.8'}</span>
            </div>
          </div>

          <div className="flex items-start space-x-1.5 text-xs text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
            <MapPin className="w-4 h-4 text-brand-500 flex-shrink-0 mt-0.5" />
            <span className="font-medium">{restaurant.landmarkAddress}</span>
          </div>

          {restaurant.description && (
            <p className="text-xs text-gray-600 leading-relaxed pt-1">{restaurant.description}</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100 text-xs">
          <div className="bg-orange-50/50 p-2 rounded-xl text-center">
            <span className="text-[10px] text-gray-500 block font-semibold">{t('customer.prepAndDelivery')}</span>
            <span className="font-bold text-gray-900 flex items-center justify-center space-x-1 mt-0.5">
              <Clock className="w-3 h-3 text-brand-600" />
              <span>~{restaurant.estimatedDeliveryMinutes} {t('common.mins')}</span>
            </span>
          </div>

          <div className="bg-orange-50/50 p-2 rounded-xl text-center">
            <span className="text-[10px] text-gray-500 block font-semibold">{t('cart.deliveryFee')}</span>
            <span className="font-bold text-gray-900 flex items-center justify-center space-x-1 mt-0.5">
              <Bike className="w-3 h-3 text-brand-600" />
              <span>₹{restaurant.deliveryFee}</span>
            </span>
          </div>

          <div className="bg-orange-50/50 p-2 rounded-xl text-center">
            <span className="text-[10px] text-gray-500 block font-semibold">{t('customer.status')}</span>
            <span
              className={`font-bold block mt-0.5 ${
                restaurant.isOpen ? 'text-green-700' : 'text-gray-500'
              }`}
            >
              {restaurant.isOpen ? t('customer.openNow') : t('customer.closed')}
            </span>
          </div>
        </div>
      </section>

      {/* Menu Categories Tab Filter */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setActiveCategoryTab('ALL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
            activeCategoryTab === 'ALL'
              ? 'bg-brand-500 text-white shadow-xs'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          {t('customer.allItems')} ({categories.reduce((acc, c) => acc + c.items.length, 0)})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategoryTab(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              activeCategoryTab === cat.id
                ? 'bg-brand-500 text-white shadow-xs'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {language === 'MR' && cat.localName ? cat.localName : cat.name} ({cat.items.length})
          </button>
        ))}
      </div>

      {/* Categorized Menu Items List */}
      <section className="space-y-6">
        {filteredCategories.map((category) => (
          <div key={category.id} className="space-y-3">
            <div className="flex items-center space-x-2 border-b border-gray-200 pb-2">
              <h3 className="text-base font-bold text-gray-900">
                {language === 'MR' && category.localName ? category.localName : category.name}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
              {category.items.map((item: MenuItem) => {
                const { inCart, quantity, cartItemId } = getItemCartState(item.id);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs flex items-start justify-between space-x-4 hover:border-gray-300 transition"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`w-3.5 h-3.5 border flex items-center justify-center rounded-xs p-0.5 ${
                            item.isVeg ? 'border-green-600' : 'border-red-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.isVeg ? 'bg-green-600' : 'bg-red-600'
                            }`}
                          ></span>
                        </span>
                        <h4 className="font-bold text-gray-900 text-sm">{item.name}</h4>
                      </div>

                      {item.localName && (
                        <p className="text-xs text-gray-500 font-medium pl-5.5">
                          {item.localName}
                        </p>
                      )}

                      <div className="font-extrabold text-sm text-gray-900 pl-5.5 pt-0.5">
                        ₹{item.price}
                      </div>

                      {item.description && (
                        <p className="text-xs text-gray-600 pl-5.5 pt-1 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      {item.isTiffinEligible && (
                        <div className="pl-5.5 pt-1">
                          <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-brand-700 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                            <Sparkles className="w-3 h-3 text-brand-500" />
                            <span>{t('customer.tiffinEligible')}</span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-shrink-0 pt-1">
                      {inCart && isCartFromThisRestaurant ? (
                        <div className="flex items-center space-x-2 bg-brand-50 border border-brand-300 rounded-xl p-1 shadow-xs">
                          <button
                            onClick={() => {
                              if (quantity <= 1 && cartItemId) {
                                removeItem(cartItemId);
                              } else if (cartItemId) {
                                updateQuantity(cartItemId, quantity - 1);
                              }
                            }}
                            className="w-7 h-7 bg-white text-brand-700 hover:bg-brand-500 hover:text-white rounded-lg flex items-center justify-center font-bold transition shadow-xs cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-extrabold text-xs text-brand-900 px-1">
                            {quantity}
                          </span>
                          <button
                            onClick={() => {
                              if (cartItemId) {
                                updateQuantity(cartItemId, quantity + 1);
                              }
                            }}
                            className="w-7 h-7 bg-brand-500 text-white hover:bg-brand-600 rounded-lg flex items-center justify-center font-bold transition shadow-xs cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addItem(item.id, 1)}
                          disabled={!item.isAvailable || !restaurant.isOpen}
                          className="bg-white hover:bg-brand-500 text-brand-700 hover:text-white font-extrabold text-xs py-2 px-4 rounded-xl border border-brand-300 shadow-xs transition flex items-center space-x-1 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t('customer.add')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* Floating Bottom Cart Action Bar */}
      {cart && cart.itemCount > 0 && (
        <div className="fixed bottom-16 sm:bottom-6 left-4 right-4 max-w-md mx-auto z-40 animate-in slide-in-from-bottom duration-200">
          <div
            onClick={() => navigate('/cart')}
            className="bg-brand-600 hover:bg-brand-700 text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-between cursor-pointer transition border border-brand-400"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-bold">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold block">
                  {cart.itemCount} {cart.itemCount === 1 ? t('cart.item') : t('cart.items')} {t('customer.added')}
                </span>
                <span className="text-[10px] text-orange-200">
                  {t('customer.from')} {cart.restaurant?.name || t('cart.villageKitchen')}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-sm">₹{cart.totalAmount}</span>
              <span className="text-xs font-bold bg-white text-brand-700 px-3 py-1 rounded-xl shadow-xs">
                {t('customer.viewCart')} →
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
