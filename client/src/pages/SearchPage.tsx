import React, { useState, useEffect } from 'react';
import { useLocation } from '../context/LocationContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { Restaurant } from '../types/index.ts';
import { getRestaurantsApi } from '../api/services.ts';
import { useNavigate } from 'react-router-dom';
import { Search, Star } from 'lucide-react';
import { BackButton } from '../components/BackButton.tsx';

export const SearchPage: React.FC = () => {
  const { selectedVillage } = useLocation();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await getRestaurantsApi({
          villageId: selectedVillage?.id,
          search: query.trim(),
        });
        if (res.success) {
          setResults(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, selectedVillage]);

  return (
    <div className="space-y-4 pb-24 sm:pb-8 max-w-lg mx-auto">
      <div className="flex items-center space-x-2">
        <BackButton fallbackPath="/" />
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('customer.searchPlaceholder')}
          className="w-full text-xs font-medium pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-2xl shadow-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
          autoFocus
        />
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-gray-400 animate-pulse">
          {t('customer.searchingKitchens')}
        </div>
      ) : results.length > 0 ? (
        <div className="space-y-3">
          {results.map((r) => (
            <div
              key={r.id}
              onClick={() => navigate(`/restaurants/${r.id}`)}
              className="bg-white p-4 rounded-2xl border border-gray-200 hover:border-brand-400 transition cursor-pointer flex items-center justify-between"
            >
              <div className="space-y-1">
                <h4 className="font-bold text-gray-900 text-sm">{r.name}</h4>
                <p className="text-xs text-gray-500">
                  {r.landmarkAddress} • {r.estimatedDeliveryMinutes}m
                </p>
              </div>
              <div className="flex items-center space-x-1 bg-green-50 text-green-800 px-2 py-0.5 rounded-lg text-xs font-bold">
                <Star className="w-3 h-3 fill-green-600 text-green-600" />
                <span>{r.rating || '4.8'}</span>
              </div>
            </div>
          ))}
        </div>
      ) : query.trim() ? (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 text-center text-xs text-gray-500">
          {t('customer.noKitchensFound', { query })}
        </div>
      ) : (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 text-center text-xs text-gray-400">
          {t('customer.typeToSearch', { village: selectedVillage?.name || t('common.village') })}
        </div>
      )}
    </div>
  );
};

