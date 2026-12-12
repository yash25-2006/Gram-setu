import React from 'react';
import { useCart } from '../context/CartContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { AlertCircle } from 'lucide-react';

export const RestaurantConflictModal: React.FC = () => {
  const { conflictInfo, resolveConflict } = useCart();
  const { t } = useLanguage();

  if (!conflictInfo) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-gray-100">
        <div className="flex items-center space-x-3 text-amber-600">
          <div className="p-2 bg-amber-100 rounded-full">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">{t('cart.conflictTitle')}</h3>
          </div>
        </div>

        <p className="text-xs text-gray-600 leading-relaxed">
          {t('cart.conflictDesc', {
            existingRestaurant: conflictInfo.existingRestaurant.name,
            newRestaurant: conflictInfo.newRestaurant.name,
          })}
        </p>

        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            onClick={() => resolveConflict(false)}
            className="w-full py-2 px-3 border border-gray-200 text-gray-700 font-bold rounded-xl text-xs hover:bg-gray-100 transition cursor-pointer"
          >
            {t('cart.keepExisting')}
          </button>
          <button
            onClick={() => resolveConflict(true)}
            className="w-full py-2 px-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs shadow-xs transition cursor-pointer"
          >
            {t('cart.clearAndAdd')}
          </button>
        </div>
      </div>
    </div>
  );
};
