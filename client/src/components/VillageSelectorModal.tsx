import React, { useState } from 'react';
import { useLocation } from '../context/LocationContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { Village } from '../types/index.ts';
import {
  X,
  Search,
  Check,
  Building2,
  Navigation,
  Loader2,
  AlertCircle,
  Sparkles,
  Compass,
} from 'lucide-react';

// Fallback coordinates for known rural clusters if not present in DB
const VILLAGE_COORDS: Record<string, { lat: number; lng: number }> = {
  Bhugaon: { lat: 18.5089, lng: 73.7438 },
  Pirangut: { lat: 18.512, lng: 73.68 },
  Lavale: { lat: 18.5375, lng: 73.7196 },
  Paud: { lat: 18.5342, lng: 73.6121 },
  Kothrud: { lat: 18.5074, lng: 73.8077 },
  Bavdhan: { lat: 18.5158, lng: 73.7707 },
  Hinjawadi: { lat: 18.5913, lng: 73.7389 },
  Wakad: { lat: 18.5987, lng: 73.7663 },
};

// Haversine formula to calculate distance between two coordinates in kilometers
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export const VillageSelectorModal: React.FC = () => {
  const {
    villages,
    selectedVillage,
    setSelectedVillage,
    isVillageModalOpen,
    closeVillageModal,
    isLoadingVillages,
  } = useLocation();
  const { language } = useLanguage();

  const [search, setSearch] = useState('');
  const [selectedTaluka, setSelectedTaluka] = useState<string>('ALL');

  // GPS Live Location States
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [detectedResult, setDetectedResult] = useState<{
    coords: { lat: number; lng: number };
    nearestVillage: Village;
    distanceKm: number;
  } | null>(null);

  if (!isVillageModalOpen) return null;

  // Extract unique talukas
  const talukas = ['ALL', ...Array.from(new Set(villages.map((v) => v.taluka)))];

  const filteredVillages = villages.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      (v.localName && v.localName.includes(search)) ||
      v.pincode.includes(search);

    const matchesTaluka = selectedTaluka === 'ALL' || v.taluka === selectedTaluka;

    return matchesSearch && matchesTaluka;
  });

  // Handle GPS Current Location detection
  const handleUseCurrentLocation = () => {
    setLocationError(null);
    setDetectedResult(null);

    if (!navigator.geolocation) {
      setLocationError(
        language === 'MR'
          ? 'तुमच्या ब्राउझरमध्ये लोकेशन सपोर्ट उपलब्ध नाही. कृपया खालील यादीतून गाव निवडा.'
          : language === 'HI'
          ? 'आपके ब्राउज़र में स्थान सेवा समर्थित नहीं है। कृपया नीचे से गाँव चुनें।'
          : 'Geolocation is not supported by your browser. Please select your village manually below.'
      );
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        if (villages.length === 0) {
          setLocationError(
            language === 'MR'
              ? 'सध्या गावांची माहिती उपलब्ध नाही. कृपया थोड्या वेळाने प्रयत्न करा.'
              : language === 'HI'
              ? 'गाँवों की सूची उपलब्ध नहीं है। कृपया थोड़ी देर बाद प्रयास करें।'
              : 'No service villages configured yet. Please try again shortly.'
          );
          return;
        }

        // Find closest village using coordinates
        let closestVillage = villages[0];
        let minDistance = Infinity;

        for (const v of villages) {
          const coords =
            v.latitude && v.longitude
              ? { lat: v.latitude, lng: v.longitude }
              : VILLAGE_COORDS[v.name] || VILLAGE_COORDS[v.name.split(' ')[0]];

          if (coords) {
            const dist = calculateDistanceKm(lat, lng, coords.lat, coords.lng);
            if (dist < minDistance) {
              minDistance = dist;
              closestVillage = v;
            }
          }
        }

        setDetectedResult({
          coords: { lat, lng },
          nearestVillage: closestVillage,
          distanceKm: minDistance === Infinity ? 0 : minDistance,
        });
      },
      (error) => {
        setIsLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError(
              language === 'MR'
                ? 'स्थान परवानगी नाकारली गेली आहे. कृपया ब्राऊझर सेटिंग्जमध्ये स्थान प्रवेशास अनुमती द्या किंवा स्वतः गाव निवडा.'
                : language === 'HI'
                ? 'स्थान अनुमति अस्वीकृत। कृपया ब्राउज़र में स्थान अनुमति दें या नीचे से चुनें।'
                : 'Location permission denied. Please allow location access in your browser or select your village manually below.'
            );
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError(
              language === 'MR'
                ? 'जीपीएस स्थान उपलब्ध नाही. कृपया खालील यादीतून गाव निवडा.'
                : language === 'HI'
                ? 'जीपीएस स्थान अनुपलब्ध है। कृपया नीचे से गाँव चुनें।'
                : 'GPS location unavailable. Please select your village manually from the list below.'
            );
            break;
          case error.TIMEOUT:
            setLocationError(
              language === 'MR'
                ? 'स्थान शोधण्याची वेळ संपली. कृपया पुन्हा प्रयत्न करा.'
                : language === 'HI'
                ? 'स्थान पहचान समय समाप्त। कृपया पुनः प्रयास करें।'
                : 'Location detection timed out. Please try again or select your village manually.'
            );
            break;
          default:
            setLocationError(
              language === 'MR'
                ? 'स्थान ओळखता आले नाही. कृपया खालील यादीतून गाव निवडा.'
                : language === 'HI'
                ? 'स्थान का पता नहीं चल सका। कृपया नीचे से चुनें।'
                : 'Could not detect device location. Please select your village manually.'
            );
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const handleConfirmDetectedVillage = () => {
    if (detectedResult?.nearestVillage) {
      setSelectedVillage(detectedResult.nearestVillage);
      closeVillageModal();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50/70 via-orange-50/50 to-white">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-emerald-700/20">
              📍
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-base sm:text-lg tracking-tight">
                {language === 'MR' ? 'डिलिव्हरी स्थान निवडा' : language === 'HI' ? 'डिलीवरी स्थान चुनें' : 'Add Delivery Location'}
              </h3>
              <p className="text-xs text-emerald-800 font-semibold">
                {language === 'MR' ? 'थेट जीपीएस किंवा यादीतून गाव निवडा' : language === 'HI' ? 'लाइव जीपीएस या सूची से गाँव चुनें' : 'Live GPS or select village'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeVillageModal}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-2xl transition cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4 no-scrollbar">
          {/* OPTION A: USE CURRENT LIVE GPS LOCATION */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-emerald-100/30 to-amber-50/50 border border-emerald-200/80 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full inline-flex items-center space-x-1">
                  <Sparkles className="w-3 h-3 text-emerald-700" />
                  <span>{language === 'MR' ? 'पर्याय १ • थेट जीपीएस' : language === 'HI' ? 'विकल्प १ • लाइव जीपीएस' : 'Option A • Instant GPS'}</span>
                </span>
                <h4 className="text-sm font-black text-gray-900">
                  {language === 'MR' ? 'सध्याचे स्थान वापरा' : language === 'HI' ? 'वर्तमान स्थान का उपयोग करें' : 'Use Current Location'}
                </h4>
                <p className="text-xs text-gray-600 font-medium">
                  {language === 'MR'
                    ? 'आपल्या डिव्हाइसचे अक्षांश-रेखांश तपासून जवळचे गाव व भोजनालये शोधली जातील.'
                    : language === 'HI'
                    ? 'आपके उपकरण का जीपीएस पहचानकर नजदीकी गाँव और रसोई से जोड़ेगा।'
                    : 'Automatically detects your device coordinates and pairs with the nearest village kitchen cluster.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={isLocating}
              className="w-full py-3 px-4 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-600 text-white rounded-xl text-xs font-black shadow-xs hover:shadow-md transition flex items-center justify-center space-x-2 cursor-pointer"
            >
              {isLocating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{language === 'MR' ? 'स्थान ओळखत आहे...' : language === 'HI' ? 'स्थान पहचान रहा है...' : 'Detecting GPS Coordinates...'}</span>
                </>
              ) : (
                <>
                  <Navigation className="w-4 h-4 text-amber-300" />
                  <span>{language === 'MR' ? 'माझे स्थान शोधा' : language === 'HI' ? 'मेरा स्थान पहचानें' : 'Detect My Current Location'}</span>
                </>
              )}
            </button>

            {/* Error Feedback */}
            {locationError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start space-x-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <span className="font-medium">{locationError}</span>
              </div>
            )}

            {/* Detected Result Confirmation Card */}
            {detectedResult && (
              <div className="p-3.5 bg-white border border-emerald-300 rounded-xl shadow-xs space-y-2.5 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-emerald-800 uppercase tracking-wider flex items-center space-x-1">
                    <Compass className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{language === 'MR' ? 'स्थान सापडले' : language === 'HI' ? 'स्थान मिल गया' : 'Location Detected'}</span>
                  </span>
                  <span className="text-[11px] font-bold text-gray-500">
                    {detectedResult.coords.lat.toFixed(4)}° N, {detectedResult.coords.lng.toFixed(4)}° E
                  </span>
                </div>

                <div className="bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-100 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black text-gray-900">
                      {language === 'MR' ? 'जवळचे गाव' : language === 'HI' ? 'निकटतम गाँव' : 'Nearest Cluster'}: {detectedResult.nearestVillage.name}
                    </p>
                    <p className="text-[11px] text-gray-600">
                      Taluka {detectedResult.nearestVillage.taluka} • ~{detectedResult.distanceKm} km away
                    </p>
                  </div>
                  <span className="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {detectedResult.distanceKm <= 20
                      ? language === 'MR' ? 'डिलिव्हरी क्षेत्रामध्ये' : language === 'HI' ? 'डिलीवरी क्षेत्र में' : 'In Delivery Zone'
                      : language === 'MR' ? 'जवळचे गाव' : language === 'HI' ? 'नजदीकी क्षेत्र' : 'Delivery Nearby'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmDetectedVillage}
                  className="w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black rounded-lg transition shadow-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {language === 'MR'
                      ? `डिलिव्हरी स्थान म्हणून निवडा (${detectedResult.nearestVillage.name})`
                      : language === 'HI'
                      ? `डिलीवरी स्थान बनाएं (${detectedResult.nearestVillage.name})`
                      : `Set as Delivery Location (${detectedResult.nearestVillage.name})`}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-gray-200 w-full" />
            <span className="bg-white px-3 text-[11px] font-extrabold text-gray-400 uppercase tracking-wider absolute">
              {language === 'MR' ? 'किंवा यादीतून गाव निवडा' : language === 'HI' ? 'या सूची से गाँव चुनें' : 'Or Choose Village Manually'}
            </span>
          </div>

          {/* OPTION B: MANUAL VILLAGE SELECTION & SEARCH */}
          <div className="space-y-3">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full inline-block">
                {language === 'MR' ? 'पर्याय २ • गावे ब्राउझ करा' : language === 'HI' ? 'विकल्प २ • गाँव ब्राउज़ करें' : 'Option B • Browse Rural Hubs'}
              </span>
              <h4 className="text-sm font-black text-gray-900">
                {language === 'MR' ? 'गाव निवडा किंवा शोधा' : language === 'HI' ? 'गाँव चुनें या खोजें' : 'Select Village or Enter Address'}
              </h4>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  language === 'MR'
                    ? 'गावाचे नाव किंवा पिनकोड शोधा...'
                    : language === 'HI'
                    ? 'गाँव का नाम या पिनकोड खोजें...'
                    : 'Search village name, local name or pincode...'
                }
                className="w-full text-xs font-semibold pl-10 pr-4 py-3 bg-gray-50/80 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 focus:bg-white focus:outline-none transition"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Taluka Quick Filter Chips */}
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              <span className="text-[11px] text-gray-400 font-bold flex items-center mr-1">
                <Building2 className="w-3.5 h-3.5 mr-1 text-gray-400" /> {language === 'MR' ? 'तालुका:' : language === 'HI' ? 'तहसील:' : 'Taluka:'}
              </span>
              {talukas.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTaluka(t)}
                  className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    selectedTaluka === t
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {t === 'ALL' ? (language === 'MR' ? 'सर्व तालुके' : language === 'HI' ? 'सभी तहसीलें' : 'All Clusters') : t}
                </button>
              ))}
            </div>

            {/* Village List Cards */}
            <div className="space-y-2 pt-1 max-h-60 overflow-y-auto pr-1">
              {isLoadingVillages ? (
                <div className="py-8 text-center text-xs text-gray-400 animate-pulse">
                  {language === 'MR' ? 'गावांची माहिती लोड होत आहे...' : language === 'HI' ? 'गाँव लोड हो रहे हैं...' : 'Loading verified rural hubs...'}
                </div>
              ) : filteredVillages.length === 0 ? (
                <div className="py-8 text-center space-y-2 bg-gray-50 rounded-2xl p-4">
                  <p className="text-xs font-bold text-gray-700">
                    {language === 'MR' ? `"${search}" शी जुळणारे गाव सापडले नाही` : language === 'HI' ? `"${search}" से मेल खाता गाँव नहीं मिला` : `No villages match "${search}"`}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {language === 'MR' ? 'आम्ही महाराष्ट्रातील अधिक ग्रामीण भागांमध्ये सेवा सुरू करत आहोत.' : language === 'HI' ? 'हम अधिक ग्रामीण क्षेत्रों में विस्तार कर रहे हैं।' : 'We are expanding to more rural clusters across Maharashtra.'}
                  </p>
                </div>
              ) : (
                filteredVillages.map((village: Village) => {
                  const isSelected = selectedVillage?.id === village.id;
                  return (
                    <button
                      key={village.id}
                      type="button"
                      onClick={() => setSelectedVillage(village)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50/80 border-emerald-500 ring-1 ring-emerald-500 shadow-2xs'
                          : 'bg-white border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/30'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-extrabold text-gray-900 text-xs sm:text-sm">
                            {village.name}
                          </span>
                          {village.localName && (
                            <span className="text-xs text-emerald-800 font-bold">
                              ({village.localName})
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-gray-500 font-medium">
                          Taluka {village.taluka}, District {village.district} • PIN {village.pincode}
                        </div>
                      </div>
                      {isSelected ? (
                        <div className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center shadow-xs flex-shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="text-[11px] font-bold text-emerald-700 hover:underline flex-shrink-0">
                          {language === 'MR' ? 'निवडा' : language === 'HI' ? 'चुनें' : 'Select'}
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
