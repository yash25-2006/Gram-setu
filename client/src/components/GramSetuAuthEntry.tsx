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
import { FoodBackgroundPattern } from './FoodBackgroundPattern.tsx';
import { OtpInputBoxes } from './OtpInputBoxes.tsx';
import {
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

interface RoleCardData {
  id: LoginRoleType;
  title: string;
  description: string;
  cta: string;
  badgeLabel: string;
  icon: React.ElementType;
  illustration: React.ComponentType<{ className?: string }>;
  accentColor: string;
  borderHoverColor: string;
  route: string;
}

export const GramSetuAuthEntry: React.FC = () => {
  const { requestOtp, verifyOtp } = useAuth();
  const { language, setLanguage, t, isMarathi } = useLanguage();
  const navigate = useNavigate();

  const [step, setStep] = useState<'PORTAL' | 'PHONE' | 'OTP'>('PORTAL');
  const [selectedRole, setSelectedRole] = useState<LoginRoleType>('CUSTOMER');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const foodRoleCards: RoleCardData[] = [
    {
      id: 'CUSTOMER',
      title: t('auth.customerTitle'),
      description: t('auth.customerDesc'),
      cta: t('auth.customerCta'),
      badgeLabel: t('auth.customerTitle'),
      icon: Utensils,
      illustration: ThaliIllustration,
      accentColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      borderHoverColor: 'hover:border-emerald-500 hover:shadow-emerald-500/10',
      route: '/',
    },
    {
      id: 'RESTAURANT_OWNER',
      title: t('auth.kitchenTitle'),
      description: t('auth.kitchenDesc'),
      cta: t('auth.kitchenCta'),
      badgeLabel: t('auth.kitchenTitle'),
      icon: ChefHat,
      illustration: KitchenIllustration,
      accentColor: 'text-amber-800 bg-amber-50 border-amber-200',
      borderHoverColor: 'hover:border-amber-500 hover:shadow-amber-500/10',
      route: '/restaurant',
    },
    {
      id: 'DELIVERY_PARTNER',
      title: t('auth.deliveryTitle'),
      description: t('auth.deliveryDesc'),
      cta: t('auth.deliveryCta'),
      badgeLabel: t('auth.deliveryTitle'),
      icon: Bike,
      illustration: DeliveryIllustration,
      accentColor: 'text-orange-800 bg-orange-50 border-orange-200',
      borderHoverColor: 'hover:border-orange-500 hover:shadow-orange-500/10',
      route: '/delivery',
    },
    {
      id: 'ADMIN',
      title: t('auth.adminTitle'),
      description: t('auth.adminDesc'),
      cta: t('auth.adminCta'),
      badgeLabel: t('auth.adminTitle'),
      icon: ShieldCheck,
      illustration: AdminIllustration,
      accentColor: 'text-slate-800 bg-slate-100 border-slate-300',
      borderHoverColor: 'hover:border-slate-500 hover:shadow-slate-500/10',
      route: '/admin',
    },
  ];

  const handleRoleCardClick = (roleId: LoginRoleType) => {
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
        const targetCard = foodRoleCards.find((r) => r.id === selectedRole);
        navigate(targetCard ? targetCard.route : '/');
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

  const currentRoleCard = foodRoleCards.find((r) => r.id === selectedRole);

  const renderLanguagePills = () => (
    <div className="flex items-center justify-center space-x-1.5 bg-amber-50/80 p-1 rounded-2xl border border-amber-200/80 shadow-2xs">
      {(['MR', 'HI', 'EN'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLanguage(l)}
          className={`px-3 py-1 text-xs font-black rounded-xl transition cursor-pointer ${
            language === l
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-gray-700 hover:text-gray-900 hover:bg-amber-100/60'
          }`}
        >
          {l === 'MR' ? 'मराठी' : l === 'HI' ? 'हिन्दी' : 'English'}
        </button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen relative flex flex-col justify-center items-center px-4 py-8 sm:py-12 bg-[#faf7f2] font-['Plus_Jakarta_Sans',sans-serif] overflow-x-hidden">
      {/* Subtle Food Background Patterns */}
      <FoodBackgroundPattern />

      {/* ========================================================================= */}
      {/* SCREEN 1: CREATIVE FOOD-THEMED 4 PORTAL CARDS */}
      {/* ========================================================================= */}
      {step === 'PORTAL' && (
        <div className="relative z-10 w-full max-w-6xl mx-auto space-y-8 sm:space-y-10 animate-in fade-in duration-200">
          {/* Top Brand & Tagline Header */}
          <div className="text-center space-y-3 max-w-2xl mx-auto px-2">
            {/* GramSetu Logo & Language Switcher Header */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <div className="inline-flex items-center space-x-2.5 bg-emerald-50/90 border border-emerald-200/90 px-4 py-1.5 rounded-full shadow-2xs backdrop-blur-xs">
                <span className="text-base">🌾</span>
                <span className="font-black text-sm text-emerald-950 tracking-tight">
                  Gram<span className="text-emerald-600">Setu</span>
                </span>
                <span className="text-[10px] uppercase font-extrabold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-md">
                  {isMarathi ? 'गावरान डिलिव्हरी' : 'Rural Delivery'}
                </span>
              </div>

              {renderLanguagePills()}
            </div>

            {/* Tagline */}
            <p className="text-xs sm:text-sm font-bold text-amber-900/80 tracking-wide uppercase">
              {t('auth.tagline')}
            </p>

            {/* Main Heading */}
            <h1 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight leading-tight">
              {t('auth.chooseRole')}
            </h1>

            {/* Supporting Text */}
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium max-w-xl mx-auto">
              {isMarathi
                ? 'जेवण मागवा, किचन चालवा, गावागावात डिलिव्हरी करा किंवा संपूर्ण ग्रामसेतूचे व्यवस्थापन करा.'
                : 'Order food, manage your kitchen, deliver across villages, or oversee platform operations.'}
            </p>
          </div>

          {/* Four Food-Themed Cards: 4 across on desktop, 2x2 on tablet, 1 col on mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 max-w-6xl mx-auto">
            {foodRoleCards.map((role) => {
              const Icon = role.icon;
              const Illustration = role.illustration;

              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleCardClick(role.id)}
                  className={`group relative bg-white/95 backdrop-blur-xs rounded-3xl p-6 border border-amber-100/90 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.98] flex flex-col items-center text-center justify-between min-h-[360px] sm:min-h-[390px] cursor-pointer text-left ${role.borderHoverColor}`}
                >
                  {/* Card Top: Role Badge & Icon */}
                  <div className="w-full flex items-center justify-between pb-1">
                    <span
                      className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${role.accentColor}`}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{role.badgeLabel}</span>
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500/80 group-hover:scale-125 transition-transform" />
                  </div>

                  {/* Card Middle: Rich Food Illustration */}
                  <div className="my-auto py-2 w-full flex items-center justify-center">
                    <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-2xl p-2 group-hover:scale-105 transition-transform duration-300 flex items-center justify-center">
                      <Illustration className="w-full h-full drop-shadow-xs" />
                    </div>
                  </div>

                  {/* Card Content: Title & Food-Themed Description */}
                  <div className="space-y-1.5 w-full text-center py-1">
                    <h3 className="font-black text-lg text-gray-900 group-hover:text-emerald-700 transition-colors">
                      {role.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed font-medium px-1 line-clamp-2">
                      {role.description}
                    </p>
                  </div>

                  {/* Card Bottom CTA Hint */}
                  <div className="w-full pt-3">
                    <div className="w-full py-2.5 px-3 rounded-2xl bg-amber-50/60 group-hover:bg-emerald-600 text-amber-900 group-hover:text-white font-black text-xs transition-colors duration-200 flex items-center justify-center space-x-1.5 border border-amber-200/60 group-hover:border-emerald-600 shadow-2xs">
                      <span>{role.cta}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SCREEN 2: ENTER NAME & MOBILE NUMBER */}
      {/* ========================================================================= */}
      {step === 'PHONE' && (
        <div className="relative z-10 w-full max-w-md mx-auto animate-in fade-in duration-200">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-2xl border border-amber-100/90 space-y-6">
            {/* Top Navigation & Selected Role Badge */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep('PORTAL');
                }}
                className="inline-flex items-center space-x-1.5 text-xs font-extrabold text-gray-600 hover:text-gray-900 transition py-1.5 px-2.5 -ml-2 rounded-xl hover:bg-gray-100 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('nav.back')}</span>
              </button>

              <div
                className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-black border ${
                  currentRoleCard?.accentColor || 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                {currentRoleCard && <currentRoleCard.icon className="w-3.5 h-3.5" />}
                <span>{currentRoleCard?.badgeLabel}</span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 font-medium flex items-start space-x-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Demo Accounts Quick-Select Pill Bar (Dev / Demo Mode) */}
            {IS_DEMO_OTP_MODE && DEMO_ROLE_ACCOUNTS[selectedRole]?.length > 0 && (
              <div className="p-3.5 bg-amber-50/90 border border-amber-300/80 rounded-2xl space-y-2 text-xs shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    <span>{t('auth.demoAccount', { role: currentRoleCard?.badgeLabel || '' })}</span>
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

            {/* Heading & Subtitle */}
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                {t('auth.enterDetails')}
              </h2>
              <p className="text-xs text-gray-500 leading-relaxed font-medium">
                {t('auth.enterDetailsSub')}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleRequestOtp} className="space-y-4">
              {/* 1. Name Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {t('auth.nameLabel')}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={handleNameChange}
                  placeholder={t('auth.namePlaceholder')}
                  className="w-full px-4 py-3 text-sm font-bold text-gray-900 placeholder:text-gray-400 placeholder:font-normal rounded-2xl border border-gray-300 bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition shadow-2xs"
                  autoFocus
                />
                {fullName.length > 0 && trimmedName.length < 2 && (
                  <p className="text-[11px] text-amber-700 px-1 font-medium">
                    {t('auth.nameMinError')}
                  </p>
                )}
              </div>

              {/* 2. Mobile Number Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {t('auth.mobileLabel')}
                </label>
                <div className="flex items-center rounded-2xl border border-gray-300 bg-white focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-500/20 transition overflow-hidden shadow-2xs">
                  <div className="flex items-center space-x-1 px-3.5 py-3 bg-amber-50/60 border-r border-gray-200 text-gray-800 font-black text-sm select-none">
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
                    className="w-full px-3.5 py-3.5 text-sm font-bold text-gray-900 placeholder:text-gray-400 placeholder:font-normal focus:outline-none bg-transparent"
                  />
                </div>
                {phoneNumber.length > 0 && !isPhoneValid && (
                  <p className="text-[11px] text-red-600 px-1 font-medium">
                    {t('auth.mobileInvalid')}
                  </p>
                )}
              </div>

              {/* Preferred Language */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-xs font-semibold text-gray-600">
                  {t('auth.preferredLanguage')}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['MR', 'HI', 'EN'] as const).map((l) => (
                    <button
                      type="button"
                      key={l}
                      onClick={() => setLanguage(l)}
                      className={`py-1.5 px-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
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

              {/* Send OTP Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || !isFormValid}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-black py-3.5 px-4 rounded-2xl text-sm transition flex items-center justify-center space-x-2 shadow-xs active:scale-[0.99] cursor-pointer"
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
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SCREEN 3: VERIFY OTP SCREEN (DEMO OTP 123456) */}
      {/* ========================================================================= */}
      {step === 'OTP' && (
        <div className="relative z-10 w-full max-w-md mx-auto animate-in fade-in duration-200">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-2xl border border-amber-100/90 space-y-6">
            {/* Top Navigation & Selected Role Badge */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setOtp('');
                  setStep('PHONE');
                }}
                className="inline-flex items-center space-x-1.5 text-xs font-extrabold text-gray-600 hover:text-gray-900 transition py-1.5 px-2.5 -ml-2 rounded-xl hover:bg-gray-100 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('auth.changeNumber')}</span>
              </button>

              <div
                className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-black border ${
                  currentRoleCard?.accentColor || 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                {currentRoleCard && <currentRoleCard.icon className="w-3.5 h-3.5" />}
                <span>{currentRoleCard?.badgeLabel}</span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 font-medium flex items-start space-x-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Dev Mode Banner with Fill Demo OTP Action */}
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
                className="px-2.5 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs rounded-xl shadow-2xs transition cursor-pointer"
              >
                {t('auth.useCode')}
              </button>
            </div>

            {/* Heading & Subtitle */}
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                {t('auth.verifyNumber')}
              </h2>
              <p className="text-xs text-gray-500 leading-relaxed font-medium">
                {isMarathi
                  ? `+91 ${cleanPhone} या नंबरवर पाठवलेला कोड प्रविष्ट करा.`
                  : `Enter the code sent to +91 ${cleanPhone}.`}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              {/* OTP 6 Box Input Component */}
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

              {/* Verify Button */}
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-black py-3.5 px-4 rounded-2xl text-sm transition flex items-center justify-center space-x-2 shadow-xs active:scale-[0.99] cursor-pointer"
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
          </div>
        </div>
      )}
    </div>
  );
};
