import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.tsx';
import { Order } from '../types/index.ts';
import { getOrderByIdApi } from '../api/services.ts';
import { BackButton } from '../components/BackButton.tsx';
import {
  Store,
  MapPin,
  Phone,
  RefreshCw,
  Check,
} from 'lucide-react';

export const OrderTrackingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchOrder = async (isManual = false) => {
    if (!id) return;
    if (isManual) setRefreshing(true);
    try {
      const res = await getOrderByIdApi(id);
      if (res.success && res.data) {
        setOrder(res.data);
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setError((err as any).message || 'Failed to retrieve order tracking details.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(() => fetchOrder(), 15000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return (
      <div className="py-16 text-center space-y-3">
        <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-semibold text-gray-500">{t('tracking.connecting')}</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-red-50 p-8 rounded-2xl border border-red-200 text-center space-y-3 max-w-md mx-auto my-8">
        <p className="text-xs font-bold text-red-700">{error || t('tracking.orderNotFound')}</p>
        <button
          onClick={() => navigate('/orders')}
          className="bg-brand-500 text-white font-bold text-xs px-4 py-2 rounded-xl"
        >
          {t('tracking.viewAllOrders')}
        </button>
      </div>
    );
  }

  const timeline = order.timeline || [];

  const getStatusBanner = (status: string) => {
    switch (status) {
      case 'PLACED':
        return t('tracking.placed');
      case 'ACCEPTED':
        return t('tracking.accepted');
      case 'PREPARING':
        return t('tracking.preparing');
      case 'READY_FOR_PICKUP':
        return t('tracking.readyForPickup');
      case 'PICKED_UP':
        return t('tracking.pickedUp');
      case 'OUT_FOR_DELIVERY':
        return t('tracking.outForDelivery');
      case 'DELIVERED':
        return t('tracking.delivered');
      default:
        return `${t('tracking.orderStatus')}: ${status}`;
    }
  };

  return (
    <div className="space-y-5 pb-24 sm:pb-8 max-w-lg mx-auto">
      {/* Back and Refresh Header */}
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/orders" label={t('tracking.myOrders')} />

        <button
          onClick={() => fetchOrder(true)}
          disabled={refreshing}
          className="flex items-center space-x-1 text-xs font-bold text-brand-600 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-3 py-1.5 rounded-full transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{t('tracking.refresh')}</span>
        </button>
      </div>

      {/* Order Status Banner */}
      <section className="bg-gradient-to-br from-brand-500 to-amber-600 text-white rounded-2xl p-5 shadow-md space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold bg-white/20 px-2 py-0.5 rounded-full">
            {t('tracking.orderNumber', { number: order.orderNumber })}
          </span>
          <span className="text-xs text-orange-100 font-medium">
            {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <h2 className="text-xl font-black tracking-tight pt-1">
          {getStatusBanner(order.status)}
        </h2>

        <p className="text-xs text-orange-100">
          {t('tracking.fromKitchenToVillage', {
            restaurant: order.restaurant.name,
            village: order.deliveryAddress.village.name,
          })}
        </p>

        {/* 4-digit Delivery OTP */}
        {order.delivery?.otpVerificationCode && order.status !== 'DELIVERED' && (
          <div className="pt-2">
            <div className="bg-white text-gray-900 rounded-xl p-3 flex items-center justify-between shadow-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block">
                  {t('tracking.otpTitle')}
                </span>
                <span className="text-xs text-gray-600">
                  {t('tracking.otpSubtitle')}
                </span>
              </div>
              <div className="text-lg font-black tracking-widest text-brand-600 bg-orange-50 px-3 py-1 rounded-lg border border-orange-200">
                {order.delivery.otpVerificationCode}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Visual State Machine Lifecycle Timeline */}
      <section className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
        <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider">
          {t('tracking.timeline')}
        </h3>

        <div className="space-y-4 pl-2">
          {timeline.map((step, idx) => {
            const isLast = idx === timeline.length - 1;

            return (
              <div key={step.stage} className="relative flex items-start space-x-3">
                {!isLast && (
                  <div
                    className={`absolute left-3.5 top-7 bottom-0 w-0.5 -ml-px ${
                      step.isCompleted ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}

                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 z-10 ${
                    step.isCompleted
                      ? 'bg-green-600 text-white shadow-xs'
                      : step.isCurrent
                      ? 'bg-brand-500 text-white ring-4 ring-orange-100 animate-pulse'
                      : 'bg-gray-100 text-gray-400 border border-gray-200'
                  }`}
                >
                  {step.isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <span className="text-[11px]">{idx + 1}</span>
                  )}
                </div>

                <div className="pt-0.5 space-y-0.5">
                  <span
                    className={`text-xs block font-bold ${
                      step.isCompleted
                        ? 'text-gray-900'
                        : step.isCurrent
                        ? 'text-brand-600'
                        : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="text-[11px] text-gray-500 block">
                    {step.stage === 'PLACED' && t('tracking.placedDesc')}
                    {step.stage === 'ACCEPTED' && t('tracking.acceptedDesc')}
                    {step.stage === 'PREPARING' && t('tracking.preparingDesc')}
                    {step.stage === 'READY_FOR_PICKUP' && t('tracking.readyForPickupDesc')}
                    {step.stage === 'PICKED_UP' && t('tracking.pickedUpDesc')}
                    {step.stage === 'OUT_FOR_DELIVERY' && t('tracking.outForDeliveryDesc')}
                    {step.stage === 'DELIVERED' && t('tracking.deliveredDesc')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Delivery Landmark Address Card */}
      <section className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-2">
        <div className="flex items-center space-x-2 text-xs font-bold text-gray-900">
          <MapPin className="w-4 h-4 text-brand-500" />
          <span>{t('tracking.deliveryLandmark')}</span>
        </div>

        <div className="p-3 bg-gray-50 rounded-xl space-y-1 text-xs">
          <div className="font-bold text-gray-900">
            {t('common.village')}: {order.deliveryAddress.village.name} (Taluka {order.deliveryAddress.village.taluka}, {order.deliveryAddress.village.pincode})
          </div>
          <div className="text-gray-700">
            <span className="font-semibold text-gray-900">{t('common.landmark')}: </span>
            {order.deliveryAddress.landmark}
          </div>
          <div className="text-gray-600 text-[11px]">
            <span className="font-semibold text-gray-900">{t('common.directions')}: </span>
            {order.deliveryAddress.directions}
          </div>
          {order.deliveryAddress.houseIdentifier && (
            <div className="text-gray-500 text-[11px]">
              {order.deliveryAddress.houseIdentifier}
            </div>
          )}
        </div>
      </section>

      {/* Ordered Items Summary */}
      <section className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2">
          <div className="flex items-center space-x-2 text-xs font-bold text-gray-900">
            <Store className="w-4 h-4 text-brand-600" />
            <span>{order.restaurant.name}</span>
          </div>
          <a
            href={`tel:${order.restaurant.phone}`}
            className="inline-flex items-center space-x-1 text-xs font-bold text-brand-600 hover:text-brand-700"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{t('tracking.callKitchen')}</span>
          </a>
        </div>

        <div className="divide-y divide-gray-100 text-xs">
          {order.orderItems.map((item) => (
            <div key={item.id} className="py-2 flex justify-between items-center">
              <div>
                <span className="font-bold text-gray-900">
                  {item.quantity}x {item.itemName}
                </span>
                <span className="text-gray-500 text-[11px] block">
                  ₹{Number(item.itemPrice)} each
                </span>
              </div>
              <span className="font-bold text-gray-900">₹{Number(item.subtotal)}</span>
            </div>
          ))}
        </div>

        {/* Bill Breakdown */}
        <div className="pt-2 border-t border-gray-200 space-y-1.5 text-xs text-gray-600">
          <div className="flex justify-between">
            <span>{t('cart.itemTotal')}</span>
            <span className="font-semibold text-gray-900">₹{Number(order.itemTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>{t('cart.deliveryFee')}</span>
            <span className="font-semibold text-gray-900">₹{Number(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between font-bold text-gray-900 pt-1 border-t">
            <span>{t('cart.totalPaid')} ({order.paymentMethod})</span>
            <span className="text-brand-600 text-sm font-black">₹{Number(order.totalAmount)}</span>
          </div>
        </div>
      </section>
    </div>
  );
};
