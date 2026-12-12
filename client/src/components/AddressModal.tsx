import React, { useState } from 'react';
import { useLocation } from '../context/LocationContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { Address, AddressType, Village } from '../types/index.ts';
import { createAddressApi } from '../api/services.ts';
import { X, MapPin, Compass, Home, Briefcase, Store, Sprout, Check } from 'lucide-react';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (newAddress: Address) => void;
}

export const AddressModal: React.FC<AddressModalProps> = ({ isOpen, onClose, onSaved }) => {
  const { villages, selectedVillage } = useLocation();
  const { t, language } = useLanguage();

  const [villageId, setVillageId] = useState<string>(selectedVillage?.id || villages[0]?.id || '');
  const [landmark, setLandmark] = useState('');
  const [directions, setDirections] = useState('');
  const [houseIdentifier, setHouseIdentifier] = useState('');
  const [contactPersonName, setContactPersonName] = useState('');
  const [contactPhoneNumber, setContactPhoneNumber] = useState('');
  const [addressType, setAddressType] = useState<AddressType>('HOME');
  const [isDefault, setIsDefault] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!villageId) {
      setError(language === 'MR' ? 'कृपया गाव निवडा' : language === 'HI' ? 'कृपया गाँव चुनें' : 'Please select a village');
      return;
    }
    if (landmark.trim().length < 3) {
      setError(language === 'MR' ? 'कृपया मुख्य खूण प्रविष्ट करा (उदा. मारुती मंदिराजवळ)' : language === 'HI' ? 'कृपया मुख्य लैंडमार्क दर्ज करें' : 'Please provide a prominent landmark (e.g. Near Maruti Mandir)');
      return;
    }
    if (directions.trim().length < 5) {
      setError(language === 'MR' ? 'कृपया घराची सविस्तर दिशा प्रविष्ट करा' : language === 'HI' ? 'कृपया विस्तृत दिशा-निर्देश दर्ज करें' : 'Please provide descriptive directions for rural delivery');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await createAddressApi({
        villageId,
        landmark,
        directions,
        houseIdentifier: houseIdentifier || undefined,
        contactPersonName: contactPersonName || undefined,
        contactPhoneNumber: contactPhoneNumber || undefined,
        addressType,
        isDefault,
      });

      if (res.success && res.data) {
        onSaved(res.data);
        onClose();
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setError((err as any).message || 'Failed to save address');
    } finally {
      setLoading(false);
    }
  };

  const addressTypes: { type: AddressType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { type: 'HOME', label: t('profile.home'), icon: Home },
    { type: 'SHOP', label: t('profile.shop'), icon: Store },
    { type: 'FARM', label: t('profile.farm'), icon: Sprout },
    { type: 'WORK', label: t('profile.work'), icon: Briefcase },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-orange-50 to-white">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-brand-100 text-brand-700 rounded-lg">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm">{t('profile.addAddress')}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 font-medium">
              {error}
            </div>
          )}

          {/* Village Select */}
          <div>
            <label className="block font-bold text-gray-700 mb-1">{t('common.village')} *</label>
            <select
              value={villageId}
              onChange={(e) => setVillageId(e.target.value)}
              className="w-full font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              {villages.map((v: Village) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.localName || v.name}) - Taluka {v.taluka}, {v.pincode}
                </option>
              ))}
            </select>
          </div>

          {/* Prominent Landmark */}
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              {t('common.landmark')} *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-brand-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Near Hanuman Temple / Gram Panchayat"
                className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none font-medium"
                required
              />
            </div>
          </div>

          {/* Descriptive Directions */}
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              {t('common.directions')} *
            </label>
            <textarea
              rows={2}
              value={directions}
              onChange={(e) => setDirections(e.target.value)}
              placeholder="e.g. Blue gate house behind primary school, take left at banyan tree"
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none font-medium"
              required
            />
          </div>

          {/* House / Wada Name */}
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              {language === 'MR' ? 'घर / वाडा / मळा नाव (ऐच्छिक)' : language === 'HI' ? 'घर / बाड़ा / खेत का नाम (वैकल्पिक)' : 'House / Wada / Farm Name (Optional)'}
            </label>
            <input
              type="text"
              value={houseIdentifier}
              onChange={(e) => setHouseIdentifier(e.target.value)}
              placeholder="e.g. Sawant Niwas / Wada #2"
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none font-medium"
            />
          </div>

          {/* Contact Person & Phone */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {language === 'MR' ? 'संपर्क व्यक्ती' : language === 'HI' ? 'संपर्क व्यक्ति' : 'Contact Person'}
              </label>
              <input
                type="text"
                value={contactPersonName}
                onChange={(e) => setContactPersonName(e.target.value)}
                placeholder={t('auth.name')}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {language === 'MR' ? 'फोन नंबर (ऐच्छिक)' : language === 'HI' ? 'फोन (वैकल्पिक)' : 'Phone (Optional)'}
              </label>
              <input
                type="tel"
                value={contactPhoneNumber}
                onChange={(e) => setContactPhoneNumber(e.target.value)}
                placeholder={t('auth.mobile')}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none font-medium"
              />
            </div>
          </div>

          {/* Address Type Chips */}
          <div>
            <label className="block font-bold text-gray-700 mb-1.5">
              {language === 'MR' ? 'पत्ता प्रकार' : language === 'HI' ? 'पता प्रकार' : 'Save As'}
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {addressTypes.map((at) => {
                const Icon = at.icon;
                const isSelected = addressType === at.type;
                return (
                  <button
                    type="button"
                    key={at.type}
                    onClick={() => setAddressType(at.type)}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center space-y-1 transition cursor-pointer ${
                      isSelected
                        ? 'bg-orange-50 border-brand-500 text-brand-700 font-bold'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] text-center">{at.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Default Toggle */}
          <label className="flex items-center space-x-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded text-brand-600 focus:ring-brand-500 h-4 w-4"
            />
            <span className="font-semibold text-gray-700">
              {language === 'MR' ? 'हा पत्ता डीफॉल्ट म्हणून ठेवा' : language === 'HI' ? 'इसे डिफ़ॉल्ट डिलीवरी पता बनाएं' : 'Set as default delivery address'}
            </span>
          </label>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-sm shadow-brand-500/30 pt-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{loading ? t('common.loading') : t('common.save')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
