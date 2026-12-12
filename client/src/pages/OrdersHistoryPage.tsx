import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { Order } from '../types/index.ts';
import { getMyOrdersApi } from '../api/services.ts';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Store,
  ChevronRight,
} from 'lucide-react';
import { BackButton } from '../components/BackButton.tsx';

export const OrdersHistoryPage: React.FC = () => {
  const { isAuthenticated, openLoginModal } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getMyOrdersApi();
        if (res.success && res.data) {
          setOrders(res.data);
        }
      } catch (err: unknown) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setError((err as any).message || 'Failed to load order history');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center space-y-4 max-w-md mx-auto my-8">
        <div className="w-12 h-12 rounded-full bg-orange-100 text-brand-600 flex items-center justify-center mx-auto text-xl">
          🔒
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-gray-900 text-sm">{t('tracking.pleaseLogIn')}</h3>
          <p className="text-xs text-gray-500">
            {t('tracking.loginToTrackOrders')}
          </p>
        </div>
        <button
          onClick={openLoginModal}
          className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs py-2.5 px-6 rounded-xl shadow-xs transition cursor-pointer"
        >
          {t('tracking.loginWithMobile')}
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-16 text-center space-y-3">
        <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-semibold text-gray-500">{t('tracking.loadingOrders')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-24 sm:pb-8 max-w-lg mx-auto">
      <div className="flex items-center space-x-2">
        <BackButton fallbackPath="/" />
        <Clock className="w-5 h-5 text-brand-600 ml-1" />
        <h2 className="text-base font-bold text-gray-900">{t('tracking.myOrders')}</h2>
      </div>

      {error ? (
        <div className="bg-red-50 p-4 rounded-xl border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-orange-100 text-brand-600 flex items-center justify-center mx-auto text-2xl">
            🍲
          </div>
          <h4 className="font-bold text-gray-900 text-sm">{t('tracking.noOrdersYet')}</h4>
          <p className="text-xs text-gray-500">
            {t('tracking.noOrdersSubtitle')}
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-brand-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs cursor-pointer"
          >
            {t('cart.exploreKitchens')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              onClick={() => navigate(`/orders/${order.id}`)}
              className="bg-white rounded-2xl p-4 border border-gray-200 hover:border-brand-400 hover:shadow-md transition cursor-pointer space-y-3"
            >
              <div className="flex items-start justify-between border-b border-gray-100 pb-2">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <Store className="w-4 h-4 text-brand-600" />
                    <span className="font-bold text-gray-900 text-sm">
                      {order.restaurant.name}
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-500 block">
                    {order.deliveryAddress?.village?.name || 'Village'} • {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                    order.status === 'DELIVERED'
                      ? 'bg-green-100 text-green-800'
                      : ['CANCELLED', 'REJECTED', 'FAILED'].includes(order.status)
                      ? 'bg-red-100 text-red-800'
                      : 'bg-orange-100 text-brand-800 animate-pulse'
                  }`}
                >
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="text-xs text-gray-700 space-y-1">
                {order.orderItems.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.quantity}x {item.itemName}
                    </span>
                    <span className="font-semibold text-gray-900">₹{Number(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-gray-500 block">{t('cart.totalAmount')}</span>
                  <span className="font-black text-sm text-gray-900">₹{Number(order.totalAmount)}</span>
                </div>

                <div className="flex items-center space-x-1 font-bold text-brand-600">
                  <span>{t('tracking.trackDetails')}</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
