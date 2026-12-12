import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import {
  DEMO_OTP,
  DEMO_ROLE_ACCOUNTS,
  IS_DEMO_OTP_MODE,
} from '../config/authConfig.ts';
import {
  ThaliIllustration,
  KitchenIllustration,
  DeliveryIllustration,
  AdminIllustration,
} from './FoodIllustrations.tsx';
import { OtpInputBoxes } from './OtpInputBoxes.tsx';
import {
  X,
  ArrowLeft,
  ArrowRight,
  Utensils,
  ChefHat,
  Bike,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Info,
} from 'lucide-react';

export type LoginRoleType = 'CUSTOMER' | 'RESTAURANT_OWNER' | 'DELIVERY_PARTNER' | 'ADMIN';

interface RoleOption {
  id: LoginRoleType;
  title: string;
  description: string;
  cta: string;
  icon: React.ElementType;
  illustration: React.ComponentType<{ className?: string }>;
  accentColor: string;
  borderHoverColor: string;
  route: string;
}

export const LoginModal: React.FC = () => {
  const { isLoginModalOpen, closeLoginModal, requestOtp, verifyOtp } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [step, setStep] = useState<'ROLE' | 'PHONE' | 'OTP'>('ROLE');
  const [selectedRole, setSelectedRole] = useState<LoginRoleType>('CUSTOMER');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isLoginModalOpen) return null;

  const foodRoleOptions: RoleOption[] = [
    {
      id: 'CUSTOMER',
      title: t('auth.customerTitle'),
      description: t('auth.customerDesc'),
      cta: t('auth.customerCta'),
      icon: Utensils,
      illustration: ThaliIllustration,
      accentColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      borderHoverColor: 'hover:border-emerald-500',
      route: '/',
    },
    {
      id: 'RESTAURANT_OWNER',
      title: t('auth.kitchenTitle'),
      description: t('auth.kitchenDesc'),
      cta: t('auth.kitchenCta'),
      icon: ChefHat,
      illustration: KitchenIllustration,
      accentColor: 'text-amber-800 bg-amber-50 border-amber-200',
      borderHoverColor: 'hover:border-amber-500',
      route: '/restaurant',
    },
    {
      id: 'DELIVERY_PARTNER',
      title: t('auth.deliveryTitle'),
      description: t('auth.deliveryDesc'),
      cta: t('auth.deliveryCta'),
      icon: Bike,
      illustration: DeliveryIllustration,
      accentColor: 'text-orange-800 bg-orange-50 border-orange-200',
      borderHoverColor: 'hover:border-orange-500',
      route: '/delivery',
    },
    {
      id: 'ADMIN',
      title: t('auth.adminTitle'),
      description: t('auth.adminDesc'),
      cta: t('auth.adminCta'),
      icon: ShieldCheck,
      illustration: AdminIllustration,
      accentColor: 'text-slate-800 bg-slate-100 border-slate-300',
      borderHoverColor: 'hover:border-slate-500',
      route: '/admin',
    },
  ];

  const handleClose = () => {
    setError(null);
    setPhoneNumber('');
    setOtp('');
    setFullName('');
    setStep('ROLE');
    closeLoginModal();
  };

  const handleRoleSelect = (roleId: LoginRoleType) => {
    setSelectedRole(roleId);
    setError(null);
    setOtp('');
    const demoAccounts = DEMO_ROLE_ACCOUNTS[roleId];
    if (IS_DEMO_OTP_MODE && demoAccounts && demoAccounts.length > 0) {
      setPhoneNumber(demoAccounts[0].phone);
      setFullName(demoAccounts[0].name);
    } else {
      setPhoneNumber('');
      setFullName('');
    }
    setStep('PHONE');
  };

  const cleanPhoneNumber = (input: string): string => {
    let digits = input.replace(/\D/g, '');
    if (digits.startsWith('91') && digits.length === 12) {
      digits = digits.slice(2);
    }
    return digits.slice(0, 10);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = cleanPhoneNumber(e.target.value);
    setPhoneNumber(cleaned);
    if (error) setError(null);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFullName(e.target.value);
    if (error) setError(null);
  };

  const cleanPhone = cleanPhoneNumber(phoneNumber);
  const trimmedName = fullName.trim();
  const isNameValid = trimmedName.length >= 2;
  const isPhoneValid = /^\d{10}$/.test(cleanPhone);
  const isFormValid = isNameValid && isPhoneValid;

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isNameValid) {
      setError(t('auth.nameMinError'));
      return;
    }
    if (!isPhoneValid) {
      setError(t('auth.mobileInvalid'));
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await requestOtp(cleanPhone);
      if (res.success) {
        setStep('OTP');
      } else {
        setError(t('auth.somethingWentWrong'));
      }
    } catch (err: unknown) {
      console.error('OTP Request Error:', err);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const msg = (err as any).response?.data?.message || (err as any).message;
      setError(msg || t('auth.somethingWentWrong'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== DEMO_OTP) {
      setError(t('auth.invalidOtp'));
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await verifyOtp(cleanPhone, otp, language, trimmedName || undefined);
      if (res.success) {
        handleClose();
        const targetOption = foodRoleOptions.find((r) => r.id === selectedRole);
        if (targetOption && targetOption.route !== '/') {
          navigate(targetOption.route);
        }
      } else {
        setError(t('auth.invalidOtp'));
      }
    } catch (err: unknown) {
      console.error('OTP Verification Error:', err);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const msg = (err as any).response?.data?.message || (err as any).message;
      setError(msg || t('auth.invalidOtp'));
    } finally {
      setLoading(false);
    }
  };

  const currentRoleOption = foodRoleOptions.find((r) => r.id === selectedRole);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-amber-100 flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-amber-50/40">
          <div className="flex items-center space-x-2">
            {step !== 'ROLE' && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  if (step === 'OTP') setStep('PHONE');
                  else if (step === 'PHONE') setStep('ROLE');
                }}
                className="p-1.5 -ml-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-200/70 rounded-full transition cursor-pointer"
                aria-label="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center space-x-1.5">
              <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-sm shadow-xs font-bold">
                🌾
              </span>
              <span className="font-black text-base tracking-tight text-gray-900">
                Gram<span className="text-emerald-600">Setu</span>
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Language Switcher in Modal Top */}
            <div className="flex items-center space-x-1 bg-amber-100/70 p-0.5 rounded-xl text-[11px] font-black">
              {(['MR', 'HI', 'EN'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLanguage(l)}
                  className={`px-2 py-0.5 rounded-lg transition cursor-pointer ${
                    language === l ? 'bg-emerald-600 text-white shadow-2xs' : 'text-gray-700 hover:text-gray-900'
                  }`}
                >
                  {l === 'MR' ? 'मराठी' : l === 'HI' ? 'हिन्दी' : 'EN'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 font-bold flex items-start space-x-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: ROLE SELECTION */}
          {step === 'ROLE' && (
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-900/80">
                  {t('auth.tagline')}
                </p>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">
                  {t('auth.chooseRole')}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {foodRoleOptions.map((option) => {
                  const Icon = option.icon;
                  const Illustration = option.illustration;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleRoleSelect(option.id)}
                      className="text-left p-4 rounded-2xl border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50/20 transition-all duration-150 flex flex-col justify-between group cursor-pointer"
                    >
                      <div className="flex items-center justify-between pb-2">
                        <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${option.accentColor}`}>
                          <Icon className="w-3 h-3" />
                          <span>{option.title}</span>
                        </span>
                        <div className="w-9 h-9">
                          <Illustration className="w-full h-full" />
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed font-medium line-clamp-2">
                        {option.description}
                      </p>

                      <div className="pt-2 flex items-center justify-between text-xs font-black text-emerald-700">
                        <span>{option.cta}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: ENTER NAME & PHONE */}
          {step === 'PHONE' && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div className="flex items-center justify-between bg-amber-50/70 border border-amber-200/80 px-3.5 py-1.5 rounded-xl text-xs">
                <div className="flex items-center space-x-1.5 text-amber-950 font-black">
                  {currentRoleOption && <currentRoleOption.icon className="w-3.5 h-3.5 text-amber-700" />}
                  <span>{t('auth.continuingAs', { role: currentRoleOption?.title || '' })}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('ROLE')}
                  className="text-[11px] font-bold text-amber-800 hover:underline cursor-pointer"
                >
                  {t('auth.changeRole')}
                </button>
              </div>

              {/* Demo Accounts Quick-Select Pill Bar (Dev / Demo Mode) */}
              {IS_DEMO_OTP_MODE && DEMO_ROLE_ACCOUNTS[selectedRole]?.length > 0 && (
                <div className="p-3.5 bg-amber-50/90 border border-amber-300/80 rounded-2xl space-y-2 text-xs shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center space-x-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                      <span>{t('auth.demoAccount', { role: currentRoleOption?.title || '' })}</span>
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {DEMO_ROLE_ACCOUNTS[selectedRole].map((acc) => (
                      <button
                        key={acc.phone}
                        type="button"
                        onClick={() => {
                          setPhoneNumber(acc.phone);
                          setFullName(acc.name);
                          setError(null);
                        }}
                        className={`px-3 py-2 rounded-xl text-left border transition cursor-pointer flex items-center justify-between ${
                          cleanPhone === acc.phone
                            ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                            : 'bg-white text-amber-950 border-amber-200 hover:bg-amber-100/70'
                        }`}
                      >
                        <div>
                          <div className="font-black text-xs">{acc.label}</div>
                          {acc.subLabel && (
                            <div className={`text-[10px] ${cleanPhone === acc.phone ? 'text-amber-100' : 'text-gray-500'}`}>
                              {acc.subLabel}
                            </div>
                          )}
                        </div>
                        <span className={`text-[11px] font-mono font-bold ${cleanPhone === acc.phone ? 'text-amber-200' : 'text-amber-700'}`}>
                          {acc.phone}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <h3 className="text-lg font-black text-gray-900 tracking-tight">
                  {t('auth.enterDetails')}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed font-medium">
                  {t('auth.enterDetailsSub')}
                </p>
              </div>

              {/* 1. Name (Required) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {t('auth.nameLabel')}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={handleNameChange}
                  placeholder={t('auth.namePlaceholder')}
                  className="w-full px-3.5 py-2.5 text-sm font-bold text-gray-900 placeholder:text-gray-400 placeholder:font-normal rounded-2xl border border-gray-300 bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition shadow-2xs"
                  autoFocus
                />
                {fullName.length > 0 && trimmedName.length < 2 && (
                  <p className="text-[11px] text-amber-700 px-1 font-medium">
                    {t('auth.nameMinError')}
                  </p>
                )}
              </div>

              {/* 2. Mobile number (Required) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {t('auth.mobileLabel')}
                </label>
                <div className="flex items-center rounded-2xl border border-gray-300 bg-white focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-500/20 transition overflow-hidden shadow-2xs">
                  <div className="flex items-center space-x-1.5 px-3 py-2.5 bg-amber-50/60 border-r border-gray-200 text-gray-800 font-black text-sm select-none">
                    <span className="text-base">🇮🇳</span>
                    <span>+91</span>
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    placeholder={t('auth.mobilePlaceholder')}
                    className="w-full px-3.5 py-2.5 text-sm font-bold text-gray-900 placeholder:text-gray-400 placeholder:font-normal focus:outline-none bg-transparent"
                  />
                </div>
                {phoneNumber.length > 0 && !isPhoneValid && (
                  <p className="text-[11px] text-red-600 px-1 font-medium">
                    {t('auth.mobileInvalid')}
                  </p>
                )}
              </div>

              <div className="space-y-1 pt-1">
                <label className="block text-xs font-semibold text-gray-600">
                  {t('auth.preferredLanguage')}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['MR', 'HI', 'EN'] as const).map((l) => (
                    <button
                      type="button"
                      key={l}
                      onClick={() => setLanguage(l)}
                      className={`py-1 px-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                        language === l
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {l === 'MR' ? 'मराठी' : l === 'HI' ? 'हिन्दी' : 'English'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || !isFormValid}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-black py-3 px-4 rounded-2xl text-sm transition flex items-center justify-center space-x-2 shadow-xs active:scale-[0.99] cursor-pointer"
                >
                  {loading ? (
                    <span className="flex items-center space-x-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      <span>{t('auth.sendingOtp')}</span>
                    </span>
                  ) : (
                    <>
                      <span>{t('auth.sendOtp')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: ENTER OTP */}
          {step === 'OTP' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3.5 bg-amber-50/90 border border-amber-300/80 rounded-2xl text-amber-950 flex items-center justify-between shadow-2xs">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-amber-700 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block leading-tight">
                      {t('auth.demoMode')}
                    </span>
                    <span className="text-xs font-black text-amber-950">
                      OTP: 123456
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOtp(DEMO_OTP);
                    setError(null);
                  }}
                  className="px-2 py-0.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs rounded-lg shadow-2xs transition cursor-pointer"
                >
                  {t('auth.useCode')}
                </button>
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-black text-gray-900 tracking-tight">
                  {t('auth.verifyNumber')}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed font-medium">
                  {language === 'MR'
                    ? `+91 ${cleanPhone} या नंबरवर पाठवलेला कोड प्रविष्ट करा.`
                    : `Enter the code sent to +91 ${cleanPhone}.`}
                </p>
              </div>

              <OtpInputBoxes
                value={otp}
                onChange={(val) => {
                  setOtp(val);
                  if (error) setError(null);
                }}
                disabled={loading}
                hasError={!!error}
                autoFocus
              />

              <div className="flex items-start space-x-2 text-[11px] text-gray-500 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <Info className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                <span>
                  {t('auth.demoNotice', { otp: DEMO_OTP })}
                </span>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-black py-3 px-4 rounded-2xl text-sm transition flex items-center justify-center space-x-2 shadow-xs active:scale-[0.99] cursor-pointer"
              >
                {loading ? (
                  <span className="flex items-center space-x-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>{t('auth.verifying')}</span>
                  </span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t('auth.verifyButton')}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
