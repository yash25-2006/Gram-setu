import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { Address } from '../types/index.ts';
import { getAddressesApi, createOrderApi } from '../api/services.ts';
import { useNavigate } from 'react-router-dom';
import { AddressModal } from '../components/AddressModal.tsx';
import { BackButton } from '../components/BackButton.tsx';
import {
  MapPin,
  Plus,
  CheckCircle,
  CreditCard,
  Banknote,
  AlertCircle,
  QrCode,
  ArrowRight,
} from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const { cart, refreshCart } = useCart();
  const { isAuthenticated, openLoginModal } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CASH_ON_DELIVERY' | 'UPI'>('CASH_ON_DELIVERY');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      openLoginModal();
      return;
    }

    const loadAddresses = async () => {
      setLoadingAddresses(true);
      try {
        const res = await getAddressesApi();
        if (res.success && res.data) {
          setAddresses(res.data);
          const defaultAddr = res.data.find((a) => a.isDefault) || res.data[0];
          if (defaultAddr) {
            setSelectedAddressId(defaultAddr.id);
          }
        }
      } catch (err) {
        console.error('Failed to load addresses:', err);
      } finally {
        setLoadingAddresses(false);
      }
    };

    loadAddresses();
  }, [isAuthenticated, openLoginModal]);

  const handleAddressSaved = (newAddress: Address) => {
    setAddresses((prev) => [newAddress, ...prev]);
    setSelectedAddressId(newAddress.id);
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setError('Please select or add a delivery landmark address.');
      return;
    }

    setPlacingOrder(true);
    setError(null);
    try {
      const res = await createOrderApi({
        deliveryAddressId: selectedAddressId,
        paymentMethod,
        customerNotes: customerNotes.trim() || undefined,
      });

      if (res.success && res.data) {
        await refreshCart();
        navigate(`/orders/${res.data.id}`);
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setError((err as any).message || 'Failed to place order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center space-y-3 max-w-md mx-auto my-8">
        <p className="text-xs font-semibold text-gray-500">Your cart is empty.</p>
        <button
          onClick={() => navigate('/')}
          className="bg-brand-500 text-white font-bold text-xs px-4 py-2 rounded-xl"
        >
          Explore Kitchens
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-24 sm:pb-8 max-w-lg mx-auto">
      {/* Top Header */}
      <div className="flex items-center space-x-2">
        <BackButton fallbackPath="/cart" label={t('cart.backToCart')} />
        <h2 className="text-base font-bold text-gray-900 ml-1">{t('cart.checkout')}</h2>
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 font-medium flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Rural Delivery Address Selection */}
      <section className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-orange-50 text-brand-600 rounded-xl">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm">{t('cart.deliveryAddress')}</h3>
            </div>
          </div>

          <button
            onClick={() => setIsAddressModalOpen(true)}
            className="inline-flex items-center space-x-1 text-xs font-bold text-brand-600 hover:text-brand-700 bg-orange-50 px-2.5 py-1 rounded-xl border border-orange-200 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('cart.addNewAddress')}</span>
          </button>
        </div>

        {loadingAddresses ? (
          <div className="py-4 text-xs text-gray-400 text-center animate-pulse">
            {t('cart.loadingAddresses')}
          </div>
        ) : addresses.length === 0 ? (
          <div className="p-4 bg-orange-50/50 rounded-xl border border-dashed border-brand-300 text-center space-y-2">
            <p className="text-xs text-gray-600 font-medium">
              {t('cart.noAddressFound')}
            </p>
            <button
              onClick={() => setIsAddressModalOpen(true)}
              className="bg-brand-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs"
            >
              {t('cart.addAddressNow')}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {addresses.map((addr) => {
              const isSelected = selectedAddressId === addr.id;
              return (
                <div
                  key={addr.id}
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer flex items-start justify-between ${
                    isSelected
                      ? 'bg-orange-50/70 border-brand-400 ring-1 ring-brand-400'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-gray-900">
                        {addr.addressType} • {addr.village.name} ({addr.village.taluka})
                      </span>
                      {addr.isDefault && (
                        <span className="text-[9px] font-bold bg-green-100 text-green-800 px-1.5 py-0.2 rounded-full">
                          {t('common.default')}
                        </span>
                      )}
                    </div>

                    <div className="text-gray-700 font-medium">
                      <span className="text-gray-500 font-normal">{t('common.landmark')}: </span>
                      {addr.landmark}
                    </div>

                    <div className="text-gray-600 text-[11px]">
                      <span className="text-gray-500 font-normal">{t('common.directions')}: </span>
                      {addr.directions}
                    </div>

                    {addr.houseIdentifier && (
                      <div className="text-gray-500 text-[11px]">
                        {addr.houseIdentifier}
                      </div>
                    )}
                  </div>

                  <div className="pt-0.5">
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        isSelected
                          ? 'border-brand-500 bg-brand-500 text-white'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {isSelected && <CheckCircle className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Payment Method Selection */}
      <section className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-green-50 text-green-700 rounded-xl">
            <CreditCard className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">{t('cart.paymentMethod')}</h3>
            <p className="text-[11px] text-gray-500">{t('cart.selectPaymentMode')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 text-xs">
          {/* Cash on Delivery (COD) */}
          <div
            onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
            className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between ${
              paymentMethod === 'CASH_ON_DELIVERY'
                ? 'bg-green-50/70 border-green-500 ring-1 ring-green-500'
                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
            }`}
          >
            <div className="flex items-center space-x-3">
              <Banknote className="w-5 h-5 text-green-700 flex-shrink-0" />
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-gray-900">{t('cart.cod')}</span>
                  <span className="text-[10px] font-bold bg-green-200 text-green-900 px-1.5 py-0.2 rounded-full">
                    {t('cart.recommended')}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500">
                  {t('cart.codSubtitle')}
                </p>
              </div>
            </div>
            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                paymentMethod === 'CASH_ON_DELIVERY'
                  ? 'border-green-600 bg-green-600 text-white'
                  : 'border-gray-300 bg-white'
              }`}
            >
              {paymentMethod === 'CASH_ON_DELIVERY' && <CheckCircle className="w-3.5 h-3.5" />}
            </div>
          </div>

          {/* UPI Online */}
          <div
            onClick={() => setPaymentMethod('UPI')}
            className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between ${
              paymentMethod === 'UPI'
                ? 'bg-purple-50/70 border-purple-500 ring-1 ring-purple-500'
                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
            }`}
          >
            <div className="flex items-center space-x-3">
              <QrCode className="w-5 h-5 text-purple-700 flex-shrink-0" />
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-gray-900">{t('cart.upiPayment')}</span>
                  <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-1.5 py-0.2 rounded-full">
                    {t('cart.devMode')}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500">
                  {t('cart.upiSubtitle')}
                </p>
              </div>
            </div>
            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                paymentMethod === 'UPI'
                  ? 'border-purple-600 bg-purple-600 text-white'
                  : 'border-gray-300 bg-white'
              }`}
            >
              {paymentMethod === 'UPI' && <CheckCircle className="w-3.5 h-3.5" />}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Delivery Instructions */}
      <section className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-2">
        <label className="block text-xs font-bold text-gray-800">
          {t('cart.deliveryNotes')}
        </label>
        <textarea
          rows={2}
          value={customerNotes}
          onChange={(e) => setCustomerNotes(e.target.value)}
          placeholder={t('cart.deliveryNotesPlaceholder')}
          className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
        />
      </section>

      {/* 4. Final Order Summary & Action */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-3">
        <div className="flex justify-between items-center text-xs text-gray-600">
          <span>{t('cart.itemsTotal')} ({cart.itemCount} {cart.itemCount === 1 ? t('cart.item') : t('cart.items')})</span>
          <span className="font-semibold text-gray-900">₹{cart.itemTotal}</span>
        </div>
        <div className="flex justify-between items-center text-xs text-gray-600">
          <span>{t('cart.deliveryFee')}</span>
          <span className="font-semibold text-gray-900">₹{cart.deliveryFee}</span>
        </div>
        <div className="pt-2 border-t border-gray-200 flex justify-between items-center">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-500 block">{t('cart.grandTotal')}</span>
            <span className="text-lg font-black text-brand-600">₹{cart.totalAmount}</span>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={placingOrder || !selectedAddressId}
            className="bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-black py-3 px-6 rounded-xl text-xs transition flex items-center space-x-2 shadow-md shadow-brand-500/30 cursor-pointer"
          >
            <span>{placingOrder ? t('cart.confirmingOrder') : t('cart.placeOrderNow')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Address Modal */}
      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onSaved={handleAddressSaved}
      />
    </div>
  );
};
