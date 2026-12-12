import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import { useLanguage } from '../../context/LanguageContext.tsx';
import {
  getDeliveryProfileApi,
  updateDeliveryProfileApi,
  toggleDeliveryOnlineStatusApi,
  getAvailableDeliveriesApi,
  getMyActiveDeliveriesApi,
  acceptDeliveryApi,
  confirmPickupApi,
  setOutForDeliveryApi,
  verifyDeliveryOtpApi,
  getDeliveryHistoryApi,
  getDeliveryEarningsApi,
} from '../../api/services.ts';
import {
  IS_DEMO_OTP_MODE,
  DEMO_ROLE_ACCOUNTS,
} from '../../config/authConfig.ts';
import { DeliveryRiderRoadAnimation } from '../../components/FoodIllustrations.tsx';
import { BackButton } from '../../components/BackButton.tsx';
import {
  Bike,
  Store,
  MapPin,
  Phone,
  Navigation,
  KeyRound,
  CheckCircle2,
  CheckCircle,
  Clock,
  ShieldCheck,
  AlertCircle,
  Package,
  Banknote,
  RefreshCw,
  User as UserIcon,
  Wallet,
  History,
  Sparkles,
  ChevronRight,
  ExternalLink,
  Edit3,
  LogOut,
  X,
  ShieldAlert,
  TrendingUp,
  Layers,
  Check,
} from 'lucide-react';

type DeliveryTab = 'HOME' | 'AVAILABLE' | 'ACTIVE' | 'EARNINGS' | 'HISTORY' | 'PROFILE';

export const DeliveryDashboardPage: React.FC = () => {
  const { user, isAuthenticated, logout, openLoginModal } = useAuth();
  const { isMarathi, isHindi } = useLanguage();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<DeliveryTab>('HOME');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [profile, setProfile] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [availableDeliveries, setAvailableDeliveries] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [activeDeliveries, setActiveDeliveries] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [history, setHistory] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [earningsData, setEarningsData] = useState<any>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isTogglingOnline, setIsTogglingOnline] = useState<boolean>(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState<boolean>(false);

  // OTP Verification Modal State
  const [otpModalDeliveryId, setOtpModalDeliveryId] = useState<string | null>(null);
  const [enteredOtp, setEnteredOtp] = useState<string>('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [completionSuccess, setCompletionSuccess] = useState<string | null>(null);

  // Profile Edit Modal State
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [editFullName, setEditFullName] = useState<string>('');
  const [editVehicleType, setEditVehicleType] = useState<string>('MOTORCYCLE');
  const [editVehicleNumber, setEditVehicleNumber] = useState<string>('');
  const [editDrivingLicense, setEditDrivingLicense] = useState<string>('');
  const [profileSaveLoading, setProfileSaveLoading] = useState<boolean>(false);
  const [profileSaveError, setProfileSaveError] = useState<string | null>(null);

  const isAuthorizedRole = user && ['DELIVERY_PARTNER', 'ADMIN'].includes(user.role);

  const fetchDeliveryData = useCallback(async (manual = false) => {
    if (!isAuthenticated) return;
    if (!isAuthorizedRole) {
      setIsForbidden(true);
      setLoading(false);
      return;
    }

    if (manual) setRefreshing(true);
    try {
      const [profRes, availRes, actRes, histRes, earnRes] = await Promise.all([
        getDeliveryProfileApi(),
        getAvailableDeliveriesApi(),
        getMyActiveDeliveriesApi(),
        getDeliveryHistoryApi(),
        getDeliveryEarningsApi().catch(() => ({ success: false, data: null })),
      ]);

      if (profRes.success) {
        setProfile(profRes.data);
      }
      if (availRes.success) {
        setAvailableDeliveries(availRes.data || []);
      }
      if (actRes.success) {
        setActiveDeliveries(actRes.data || []);
      }
      if (histRes.success) {
        setHistory(histRes.data || []);
      }
      if (earnRes.success && earnRes.data) {
        setEarningsData(earnRes.data);
      }

      setError(null);
      setIsForbidden(false);
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const status = (err as any).response?.status;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const msg = (err as any).response?.data?.message || (err as any).message;

      if (status === 403 || msg?.toLowerCase().includes('forbidden') || msg?.toLowerCase().includes('restricted to roles')) {
        setIsForbidden(true);
      } else {
        setError(msg || 'Failed to load delivery partner portal data');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated, isAuthorizedRole]);

  useEffect(() => {
    fetchDeliveryData();
    const interval = setInterval(() => {
      if (isAuthorizedRole && !isForbidden) {
        fetchDeliveryData();
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [fetchDeliveryData, isAuthorizedRole, isForbidden]);

  // Online / Offline Availability Toggle
  const handleToggleOnline = async () => {
    setIsTogglingOnline(true);
    try {
      const res = await toggleDeliveryOnlineStatusApi();
      if (res.success && profile) {
        setProfile({ ...profile, isOnline: res.data.isOnline });
        await fetchDeliveryData();
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).response?.data?.message || (err as any).message || 'Failed to update online availability');
    } finally {
      setIsTogglingOnline(false);
    }
  };

  // Accept Delivery Action
  const handleAcceptDelivery = async (deliveryId: string) => {
    setActionLoadingId(deliveryId);
    try {
      await acceptDeliveryApi(deliveryId);
      await fetchDeliveryData();
      setActiveTab('ACTIVE');
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).response?.data?.message || (err as any).message || 'Failed to accept delivery request');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Confirm Pickup Action
  const handleConfirmPickup = async (deliveryId: string) => {
    setActionLoadingId(deliveryId);
    try {
      await confirmPickupApi(deliveryId);
      await fetchDeliveryData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).response?.data?.message || (err as any).message || 'Failed to confirm kitchen pickup');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Start Out for Delivery Action
  const handleSetOutForDelivery = async (deliveryId: string) => {
    setActionLoadingId(deliveryId);
    try {
      await setOutForDeliveryApi(deliveryId);
      await fetchDeliveryData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).response?.data?.message || (err as any).message || 'Failed to start delivery trip');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Verify OTP & Complete Delivery
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpModalDeliveryId || !enteredOtp) return;
    setIsVerifyingOtp(true);
    setOtpError(null);
    try {
      const res = await verifyDeliveryOtpApi(otpModalDeliveryId, enteredOtp.trim());
      setCompletionSuccess(res.message || 'Delivery successfully completed!');
      setTimeout(async () => {
        setOtpModalDeliveryId(null);
        setEnteredOtp('');
        setCompletionSuccess(null);
        await fetchDeliveryData();
        setActiveTab('EARNINGS');
      }, 1200);
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setOtpError((err as any).response?.data?.message || (err as any).message || 'Invalid delivery verification OTP. Ask customer for 4-digit code.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Open Profile Edit Modal
  const handleStartEditProfile = () => {
    setEditFullName(profile?.fullName || user?.fullName || '');
    setEditVehicleType(profile?.vehicleType || 'MOTORCYCLE');
    setEditVehicleNumber(profile?.vehicleNumber || '');
    setEditDrivingLicense(profile?.drivingLicenseNumber || '');
    setProfileSaveError(null);
    setIsEditingProfile(true);
  };

  // Save Profile Edit
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaveLoading(true);
    setProfileSaveError(null);
    try {
      const res = await updateDeliveryProfileApi({
        fullName: editFullName.trim(),
        vehicleType: editVehicleType,
        vehicleNumber: editVehicleNumber.trim(),
        drivingLicenseNumber: editDrivingLicense.trim(),
      });
      if (res.success) {
        setProfile(res.data);
        setIsEditingProfile(false);
        await fetchDeliveryData();
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setProfileSaveError((err as any).response?.data?.message || (err as any).message || 'Failed to update profile details');
    } finally {
      setProfileSaveLoading(false);
    }
  };

  // 1. Unauthenticated View
  if (!isAuthenticated) {
    return (
      <div className="w-full max-w-lg mx-auto my-12 bg-[#FDFBF7] p-8 sm:p-10 rounded-3xl border border-stone-200 shadow-xl text-center space-y-6 animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto border border-emerald-200 shadow-xs">
          <Bike className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-stone-900 tracking-tight">Delivery Partner Login</h2>
          <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
            Please log in with your registered GramSetu delivery partner account to access assigned orders, navigation, and live payouts.
          </p>
        </div>
        <button
          onClick={openLoginModal}
          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm py-3.5 px-6 rounded-2xl shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer"
        >
          <span>Sign In as Delivery Partner</span>
        </button>
      </div>
    );
  }

  // 2. Forbidden / Unauthorized Role View
  if (isForbidden || (user && !isAuthorizedRole)) {
    return (
      <div className="w-full max-w-xl mx-auto my-8 sm:my-12 bg-[#FDFBF7] p-7 sm:p-10 rounded-3xl border border-stone-200 shadow-xl text-center space-y-6 animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto border border-amber-200 shadow-xs">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-200">
            <span>Restricted Portal Access</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            You don&apos;t have access to the Delivery Partner Portal with this account.
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed max-w-md mx-auto">
            This dashboard is dedicated to authorized delivery riders. You are currently signed in as{' '}
            <strong className="text-stone-900 font-bold">{user?.fullName || 'User'}</strong> with role{' '}
            <strong className="text-stone-900 font-bold font-mono">{user?.role}</strong> (+91 {user?.phoneNumber}).
          </p>
        </div>

        {/* Demo Mode Quick Sign-in Helpers */}
        {IS_DEMO_OTP_MODE && DEMO_ROLE_ACCOUNTS.DELIVERY_PARTNER.length > 0 && (
          <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl text-left space-y-2 shadow-2xs">
            <div className="flex items-center space-x-2 text-emerald-950 font-black text-xs">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>Authorized Demo Delivery Partner Accounts:</span>
            </div>
            <p className="text-[11px] text-stone-600 font-medium">
              Switch account to sign in with an authorized rider profile:
            </p>
            <div className="flex flex-col gap-1.5 pt-1">
              {DEMO_ROLE_ACCOUNTS.DELIVERY_PARTNER.map((acc) => (
                <div
                  key={acc.phone}
                  className="px-3 py-2 bg-white rounded-xl border border-stone-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-black text-stone-900">{acc.label}</span>
                    <span className="text-stone-500 text-[10px] block">{acc.subLabel}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-800 text-[11px] bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                    +91 {acc.phone}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/?role=DELIVERY_PARTNER');
            }}
            className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs py-3 px-4 rounded-2xl shadow-sm transition cursor-pointer"
          >
            Switch to Rider Account
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-black text-xs py-3 px-4 rounded-2xl border border-stone-200 transition cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // 3. Loading View
  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4 text-center">
        <div className="w-12 h-12 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-black text-stone-800">Connecting to GramSetu Delivery Logistics...</p>
      </div>
    );
  }

  const currentRiderName = profile?.fullName || user?.fullName || 'Delivery Partner';
  const isOnline = Boolean(profile?.isOnline);
  const activeCount = activeDeliveries.length;
  const availableCount = availableDeliveries.length;
  const todayEarnings = earningsData?.todayEarnings ?? profile?.metrics?.todayEarnings ?? 0;
  const todayTrips = earningsData?.todayDeliveriesCount ?? profile?.metrics?.todayDeliveriesCount ?? 0;

  const navItems = [
    { id: 'HOME' as DeliveryTab, label: isMarathi ? 'मुख्यपृष्ठ' : isHindi ? 'होम' : 'Home', icon: Bike, badge: null },
    { id: 'AVAILABLE' as DeliveryTab, label: isMarathi ? 'उपलब्ध ऑर्डर्स' : isHindi ? 'उपलब्ध ऑर्डर' : 'Available Orders', icon: Layers, badge: availableCount > 0 ? availableCount : null, badgeColor: 'bg-amber-600 text-white' },
    { id: 'ACTIVE' as DeliveryTab, label: isMarathi ? 'चालू डिलिव्हरी' : isHindi ? 'सक्रिय डिलीवरी' : 'My Deliveries', icon: Navigation, badge: activeCount > 0 ? activeCount : null, badgeColor: 'bg-emerald-700 text-white' },
    { id: 'EARNINGS' as DeliveryTab, label: isMarathi ? 'कमाई' : isHindi ? 'कमाई' : 'Earnings', icon: Wallet, badge: null },
    { id: 'HISTORY' as DeliveryTab, label: isMarathi ? 'फेऱ्यांचा इतिहास' : isHindi ? 'ट्रिप इतिहास' : 'Trip History', icon: History, badge: null },
    { id: 'PROFILE' as DeliveryTab, label: isMarathi ? 'प्रोफाइल' : isHindi ? 'प्रोफ़ाइल' : 'Profile', icon: UserIcon, badge: null },
  ];

  return (
    <div className="w-full min-h-screen flex flex-col lg:flex-row relative text-stone-900 bg-stone-50/40">
      {/* ========================================================================= */}
      {/* 1. FIXED DESKTOP LEFT SIDEBAR NAVIGATION */}
      {/* ========================================================================= */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:fixed lg:top-0 lg:bottom-0 lg:left-0 lg:w-72 lg:z-30 lg:overflow-y-auto bg-[#FDFBF7] border-r border-stone-200/90 p-5 space-y-5">
        <div className="space-y-5">
          {/* Brand & Partner Header */}
          <div className="pb-4 border-b border-stone-200/70 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-black text-lg shadow-sm shadow-emerald-700/20">
                🏍️
              </div>
              <div>
                <div className="font-black text-base tracking-tight text-stone-900 leading-tight">
                  Gram<span className="text-emerald-700">Setu</span>
                </div>
                <div className="text-[10px] uppercase font-extrabold text-stone-500 tracking-wider">
                  {isMarathi ? 'डिलिव्हरी पार्टनर' : isHindi ? 'डिलीवरी पार्टनर' : 'Delivery Partner'}
                </div>
              </div>
            </div>

            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isOnline ? 'bg-emerald-500 shadow-xs shadow-emerald-500/50' : 'bg-stone-400'
              }`}
              title={isOnline ? 'Rider Online' : 'Rider Offline'}
            />
          </div>

          {/* Availability Control Card */}
          <div className={`p-3.5 rounded-2xl border transition-all space-y-2.5 ${
            isOnline
              ? 'bg-emerald-50/80 border-emerald-200 shadow-2xs'
              : 'bg-stone-100/80 border-stone-200'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-black tracking-wider text-stone-500">
                {isMarathi ? 'ड्युटी स्थिती' : isHindi ? 'ड्यूटी स्थिति' : 'Duty Status'}
              </span>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                isOnline ? 'bg-emerald-700 text-white' : 'bg-stone-300 text-stone-700'
              }`}>
                {isOnline ? (isMarathi ? 'ऑनलाईन' : isHindi ? 'ऑनलाइन' : 'ONLINE') : (isMarathi ? 'ऑफलाईन' : isHindi ? 'ऑफलाइन' : 'OFFLINE')}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleOnline}
              disabled={isTogglingOnline}
              className={`w-full py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center space-x-2 cursor-pointer shadow-xs ${
                isOnline
                  ? 'bg-stone-900 hover:bg-stone-800 text-white'
                  : 'bg-emerald-700 hover:bg-emerald-800 text-white'
              }`}
            >
              {isTogglingOnline ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-red-400' : 'bg-emerald-400'}`} />
              )}
              <span>
                {isOnline
                  ? (isMarathi ? 'ऑफलाईन व्हा' : isHindi ? 'ऑफलाइन जाएं' : 'Go Offline')
                  : (isMarathi ? 'ऑनलाईन व्हा आणि ऑर्डर्स मिळवा' : isHindi ? 'ऑनलाइन जाएं और ऑर्डर प्राप्त करें' : 'Go Online & Receive Orders')}
              </span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer text-left ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200/80 shadow-2xs font-black'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/80 border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-700 stroke-[2.5]' : 'text-stone-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== null && item.badge !== undefined && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${item.badgeColor || 'bg-stone-200 text-stone-700'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Account & Actions Footer */}
        <div className="pt-4 border-t border-stone-200/70 space-y-2 text-xs">
          <div className="px-2 py-1 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="font-bold text-stone-900 truncate">{currentRiderName}</div>
              <div className="text-[10px] text-stone-500 font-mono">+91 {user?.phoneNumber}</div>
            </div>
            <span className="text-[9px] uppercase font-extrabold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
              {isMarathi ? 'रायडर' : 'Rider'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/?role=DELIVERY_PARTNER');
            }}
            className="w-full py-2 px-3 bg-white hover:bg-stone-100 text-stone-700 rounded-xl border border-stone-200 text-[11px] font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-2xs"
          >
            <LogOut className="w-3.5 h-3.5 text-stone-500" />
            <span>{isMarathi ? 'खाते बदला / बाहेर पडा' : isHindi ? 'खाता बदलें / बाहर निकलें' : 'Switch Account / Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MOBILE TOP BAR & BOTTOM APP NAVIGATION */}
      {/* ========================================================================= */}
      {/* Mobile Top Status Bar */}
      <div className="lg:hidden w-full bg-[#FDFBF7] border-b border-stone-200/90 px-4 py-3 flex items-center justify-between sticky top-0 z-20 shadow-xs">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center text-sm font-black shadow-xs">
            🏍️
          </div>
          <div>
            <span className="text-xs font-black text-stone-900 block leading-tight">{currentRiderName}</span>
            <span className="text-[10px] text-stone-500 font-medium">{profile?.vehicleType || 'Two Wheeler'}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => fetchDeliveryData(true)}
            disabled={refreshing}
            className="p-2 bg-white text-stone-600 rounded-xl border border-stone-200 hover:bg-stone-100 transition"
            title={isMarathi ? 'ताजे करा' : 'Refresh'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleToggleOnline}
            disabled={isTogglingOnline}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 shadow-2xs ${
              isOnline ? 'bg-emerald-700 text-white' : 'bg-stone-800 text-white'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-300 animate-pulse' : 'bg-red-400'}`} />
            <span>{isOnline ? (isMarathi ? 'ऑनलाईन' : 'Online') : (isMarathi ? 'ऑफलाईन' : 'Offline')}</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (Zomato/Swiggy Delivery Partner style) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FDFBF7]/95 backdrop-blur-md border-t border-stone-200/90 px-1 py-1.5 flex items-center justify-around shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[10px] transition relative cursor-pointer ${
                isActive ? 'text-emerald-800 font-black' : 'text-stone-500 hover:text-stone-800 font-bold'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.5] text-emerald-700' : 'text-stone-500'}`} />
                {item.badge !== null && item.badge !== undefined && (
                  <span className={`absolute -top-1 -right-2 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center ${item.badgeColor || 'bg-emerald-700'}`}>
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ========================================================================= */}
      {/* 3. MAIN CONTENT AREA */}
      {/* ========================================================================= */}
      <div className="flex-1 lg:ml-72 w-full min-w-0 p-4 sm:p-6 lg:p-7 space-y-6 pb-24 sm:pb-12">
        {/* ======================================================================= */}
        {/* 1. COLORFUL NAMASTE HERO CARD WITH ANIMATED DELIVERY RIDER & CURVED ROAD */}
        {/* ======================================================================= */}
        <header className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-amber-950 text-white rounded-3xl p-6 sm:p-7 lg:p-8 border border-emerald-800/60 shadow-xl shadow-emerald-950/15 relative overflow-hidden">
          {/* Ambient Warm Atmosphere Glows */}
          <div className="absolute right-0 top-0 w-88 h-88 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Left Column: Namaste Greeting, Duty Controls & Cluster Badges */}
            <div className="space-y-4 max-w-xl text-center lg:text-left w-full">
              {/* Top Fleet Chip & Duty Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-emerald-800/80 text-amber-300 backdrop-blur-xs border border-emerald-600/40 shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isMarathi ? 'ग्रामसेतू एक्सप्रेस डिलिव्हरी फ्लीट' : isHindi ? 'ग्रामसेतु एक्सप्रेस डिलीवरी बेड़ा' : 'GramSetu Express Delivery Fleet'}</span>
                </span>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => fetchDeliveryData(true)}
                    disabled={refreshing}
                    className="p-2 bg-emerald-900/90 hover:bg-emerald-800 text-emerald-200 rounded-xl border border-emerald-700/80 transition cursor-pointer flex items-center space-x-1 text-xs font-bold shadow-xs"
                    title={isMarathi ? 'ऑर्डर्स रिफ्रेश करा' : 'Refresh Live Orders'}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-amber-300' : ''}`} />
                    <span className="hidden sm:inline text-[11px]">{isMarathi ? 'रिफ्रेश' : 'Refresh'}</span>
                  </button>

                  {/* Duty Online / Offline Toggle */}
                  <button
                    type="button"
                    onClick={handleToggleOnline}
                    disabled={isTogglingOnline}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center space-x-2 cursor-pointer shadow-xs ${
                      isOnline
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/50 shadow-emerald-900/40'
                        : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-600/50'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-200 animate-pulse' : 'bg-red-400'}`} />
                    <span>{isOnline ? (isMarathi ? 'ड्युटी ऑनलाईन' : isHindi ? 'ड्यूटी ऑनलाइन' : 'Duty Online') : (isMarathi ? 'ड्युटी ऑफलाईन' : isHindi ? 'ड्यूटी ऑफलाइन' : 'Duty Offline')}</span>
                  </button>
                </div>
              </div>

              {/* Main Namaste Greeting & Supporting Copy */}
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white flex flex-wrap items-center justify-center lg:justify-start gap-2 leading-tight">
                  <span>{isMarathi ? 'नमस्कार' : isHindi ? 'नमस्ते' : 'Namaste'}, <span className="text-amber-400">{currentRiderName.split(' ')[0]}</span>!</span>
                  {profile?.isApproved && (
                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-800/90 border border-emerald-600/60 text-emerald-200 text-xs font-bold shadow-2xs" title="KYC Verified Delivery Partner">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                      <span className="text-[11px]">{isMarathi ? 'प्रमाणित रायडर' : isHindi ? 'सत्यापित राइडर' : 'Verified Rider'}</span>
                    </span>
                  )}
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100/90 font-medium leading-relaxed">
                  {isOnline
                    ? (isMarathi
                      ? '🟢 तुम्ही ऑनलाईन आहात आणि तुमच्या सेवा परिसरातील डिलिव्हरी स्वीकारण्यासाठी पात्र आहात.'
                      : isHindi
                      ? '🟢 आप ऑनलाइन हैं और अपने सेवा क्षेत्र में लाइव डिलीवरी स्वीकार करने के लिए पात्र हैं।'
                      : '🟢 You are ONLINE and eligible for live rural food delivery assignments across your village cluster.')
                    : (isMarathi
                      ? '⚪ तुम्ही ऑफलाईन आहात. नवीन ऑर्डर्स स्वीकारण्यासाठी वरून ऑनलाईन व्हा.'
                      : isHindi
                      ? '⚪ आप ऑफ़लाइन हैं। नए ऑर्डर स्वीकार करने के लिए ऊपर से ऑनलाइन हों।'
                      : '⚪ You are OFFLINE. Switch status to Online whenever you are ready to accept hot food orders.')}
                </p>
              </div>

              {/* Delivery Badges: Cluster & Vehicle */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1 text-xs font-bold">
                <div className="bg-emerald-900/80 px-3 py-1.5 rounded-xl border border-emerald-700/60 text-emerald-200 flex items-center space-x-1.5 shadow-2xs">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isMarathi ? 'परिसर: ' : isHindi ? 'क्षेत्र: ' : 'Cluster: '}{profile?.serviceVillage?.name || 'Local Hub'}</span>
                </div>

                <div className="bg-emerald-900/80 px-3 py-1.5 rounded-xl border border-emerald-700/60 text-emerald-200 flex items-center space-x-1.5 shadow-2xs">
                  <Bike className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isMarathi ? 'वाहन: ' : isHindi ? 'वाहन: ' : 'Vehicle: '}{profile?.vehicleType || 'Motorcycle'} ({profile?.vehicleNumber || 'Standard'})</span>
                </div>
              </div>
            </div>

            {/* Right Column: Animated Delivery Rider on Curved Road */}
            <div className="w-full lg:w-auto flex-shrink-0 flex items-center justify-center relative">
              <div className="w-72 sm:w-80 lg:w-96 relative select-none">
                <DeliveryRiderRoadAnimation className="w-full h-auto drop-shadow-2xl" />

                {/* Floating Fast Delivery Badge */}
                <div className="absolute -top-1 left-3 bg-white/95 backdrop-blur-md text-stone-900 px-2.5 py-1 rounded-xl shadow-lg border border-amber-200 text-[10px] sm:text-[11px] font-black flex items-center space-x-1.5 animate-bounce duration-1000">
                  <span>⚡</span>
                  <span>{isMarathi ? 'ग्रामीण एक्सप्रेस' : isHindi ? 'ग्रामीण एक्सप्रेस' : 'Rural Express'}</span>
                </div>

                <div className="absolute -bottom-1 right-3 bg-emerald-900/95 backdrop-blur-md text-emerald-200 px-2.5 py-1 rounded-xl shadow-lg border border-emerald-700 text-[10px] sm:text-[11px] font-black flex items-center space-x-1.5">
                  <span>⭐</span>
                  <span>{isMarathi ? '४.९★ पार्टनर' : isHindi ? '४.९★ पार्टनर' : '4.9★ Partner'}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Offline Warning Banner */}
        {!isOnline && (
          <div className="p-4 bg-amber-50 border border-amber-200 text-xs text-amber-900 rounded-2xl flex items-center justify-between gap-3 shadow-2xs animate-in fade-in">
            <div className="flex items-center space-x-2.5">
              <AlertCircle className="w-5 h-5 text-amber-700 flex-shrink-0" />
              <span>
                {isMarathi
                  ? <>तुम्ही सध्या <strong>ऑफलाईन</strong> आहात. जोपर्यंत तुम्ही <strong>ऑनलाईन</strong> होत नाही, तोपर्यंत नवीन ऑर्डर्स मिळणार नाहीत.</>
                  : isHindi
                  ? <>आप वर्तमान में <strong>ऑफ़लाइन</strong> हैं। जब तक आप <strong>ऑनलाइन</strong> नहीं होते, आपको नए डिलीवरी ऑर्डर नहीं मिलेंगे।</>
                  : <>You are currently <strong>OFFLINE</strong>. You won&apos;t receive any new delivery orders until you switch to <strong>Online</strong>.</>}
              </span>
            </div>
            <button
              type="button"
              onClick={handleToggleOnline}
              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-xs transition flex-shrink-0 cursor-pointer"
            >
              {isMarathi ? 'ऑनलाईन व्हा' : isHindi ? 'ऑनलाइन जाएं' : 'Go Online'}
            </button>
          </div>
        )}

        {/* Global Error Banner */}
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-800 font-bold rounded-2xl flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ======================================================================= */}
        {/* TAB 1: HOME DASHBOARD */}
        {/* ======================================================================= */}
        {activeTab === 'HOME' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-sm space-y-1">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 block">Today&apos;s Payout</span>
                <span className="text-2xl sm:text-3xl font-black text-emerald-800 block">₹{todayEarnings}</span>
                <span className="text-[11px] text-stone-500 font-medium">✓ Settled to registered bank</span>
              </div>

              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-sm space-y-1">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 block">Today&apos;s Trips</span>
                <span className="text-2xl sm:text-3xl font-black text-stone-900 block">{todayTrips}</span>
                <span className="text-[11px] text-stone-500 font-medium">Completed drops</span>
              </div>

              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-sm space-y-1">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 block">Active Tasks</span>
                <span className="text-2xl sm:text-3xl font-black text-amber-700 block">{activeCount}</span>
                <span className="text-[11px] text-stone-500 font-medium">{activeCount > 0 ? 'In progress' : 'No pending orders'}</span>
              </div>

              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-sm space-y-1">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 block">Available in Pool</span>
                <span className="text-2xl sm:text-3xl font-black text-blue-700 block">{availableCount}</span>
                <span className="text-[11px] text-stone-500 font-medium">Ready for pickup</span>
              </div>
            </div>

            {/* Live Active Delivery Banner (If rider has active task) */}
            {activeCount > 0 ? (
              <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-3xl p-6 sm:p-7 shadow-lg space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-xs font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                      Active Delivery in Progress
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ACTIVE')}
                    className="text-xs font-black bg-white text-emerald-950 px-4 py-2 rounded-xl hover:bg-emerald-50 transition flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Open Navigation</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg sm:text-xl font-black">
                    Order #{activeDeliveries[0]?.order?.orderNumber}
                  </h3>
                  <p className="text-xs text-emerald-100 font-medium">
                    Pickup: {activeDeliveries[0]?.order?.restaurant?.name} ➔ Drop: {activeDeliveries[0]?.order?.deliveryAddress?.village?.name}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-white/20">
                  <span>Current Step: <strong className="font-black text-emerald-300">{activeDeliveries[0]?.order?.status?.replace(/_/g, ' ')}</strong></span>
                  <span className="font-extrabold text-white">Earning: ₹{Number(activeDeliveries[0]?.order?.deliveryPartnerEarning || 40)}</span>
                </div>
              </div>
            ) : (
              <div className="bg-[#FDFBF7] rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-base font-black text-stone-900">
                    {isOnline ? 'Ready for New Orders' : 'You are currently offline'}
                  </h3>
                  <p className="text-xs text-stone-600 font-medium">
                    {availableCount > 0
                      ? `There are ${availableCount} orders waiting in the pool nearby.`
                      : 'No active delivery tasks. Orders will appear here as soon as village restaurants prepare food.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('AVAILABLE')}
                  className="px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black rounded-2xl shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer flex-shrink-0"
                >
                  <Layers className="w-4 h-4" />
                  <span>Check Available Orders ({availableCount})</span>
                </button>
              </div>
            )}

            {/* Service Cluster Card */}
            <div className="bg-[#FDFBF7] rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  <span className="font-black text-stone-900 text-sm">
                    {profile?.serviceArea?.name || 'Mulshi Rural Cluster'}
                  </span>
                </div>
                <span className="text-[10px] uppercase font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                  Assigned Cluster
                </span>
              </div>
              <p className="text-stone-600 font-medium">
                Covered Village Hubs:{' '}
                {profile?.serviceArea?.villages?.map((v: any) => v.village?.name).filter(Boolean).join(', ') || 'Bhugaon, Pirangut, Lavale, Paud'}
              </p>
            </div>
          </div>
        )}

        {/* ======================================================================= */}
        {/* TAB 2: AVAILABLE DELIVERY POOL */}
        {/* ======================================================================= */}
        {activeTab === 'AVAILABLE' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <BackButton onClick={() => setActiveTab('HOME')} label={isMarathi ? 'डॅशबोर्ड' : 'Dashboard'} />
                  <h2 className="text-lg font-black text-stone-900 ml-1">Available Orders Pool</h2>
                </div>
                <p className="text-xs text-stone-500 font-medium">
                  {isOnline
                    ? 'Orders prepared by local village kitchens ready for rider pickup.'
                    : 'Turn your status ONLINE to claim delivery assignments.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => fetchDeliveryData(true)}
                disabled={refreshing}
                className="p-2.5 bg-white hover:bg-stone-100 text-stone-700 rounded-xl border border-stone-200 transition cursor-pointer shadow-2xs"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {availableDeliveries.length === 0 ? (
              <div className="bg-[#FDFBF7] p-10 rounded-3xl border border-stone-200 text-center space-y-3 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-black text-stone-800 text-base">No Orders Available Right Now</h4>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    When village kitchens finish preparing customer orders, they will instantly appear here for claiming.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availableDeliveries.map((delivery) => {
                  const order = delivery.order;
                  const isLoadingThis = actionLoadingId === delivery.id;

                  return (
                    <div
                      key={delivery.id}
                      className="bg-[#FDFBF7] rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-sm space-y-4 hover:border-emerald-300 transition"
                    >
                      <div className="flex items-start justify-between border-b border-stone-200/70 pb-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-2">
                            <span className="font-black text-stone-900 text-sm">
                              Order #{order?.orderNumber}
                            </span>
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                              {order?.status?.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <span className="text-[11px] text-stone-500">
                            Placed: {new Date(order?.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold text-stone-500 block">Rider Payout</span>
                          <span className="text-lg font-black text-emerald-800">
                            ₹{Number(order?.deliveryPartnerEarning || 40)}
                          </span>
                        </div>
                      </div>

                      {/* Route Details */}
                      <div className="space-y-2 text-xs">
                        <div className="p-3 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                          <div className="flex items-center space-x-1.5 text-stone-500 font-bold text-[10px] uppercase">
                            <Store className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Pickup From Kitchen</span>
                          </div>
                          <p className="font-black text-stone-900">{order?.restaurant?.name}</p>
                          <p className="text-stone-600 text-[11px]">
                            📍 {order?.restaurant?.landmarkAddress} ({order?.restaurant?.village?.name})
                          </p>
                        </div>

                        <div className="p-3 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                          <div className="flex items-center space-x-1.5 text-stone-500 font-bold text-[10px] uppercase">
                            <MapPin className="w-3.5 h-3.5 text-blue-700" />
                            <span>Deliver To Customer</span>
                          </div>
                          <p className="font-black text-stone-900">
                            {order?.deliveryAddress?.village?.name} ({order?.deliveryAddress?.village?.taluka})
                          </p>
                          <p className="text-stone-600 text-[11px]">
                            Landmark: {order?.deliveryAddress?.landmark}
                          </p>
                        </div>
                      </div>

                      {/* Summary & Accept Action */}
                      <div className="flex items-center justify-between pt-2 border-t border-stone-200/70">
                        <div className="text-xs">
                          <span className="text-stone-500">
                            {order?.orderItems?.length || 0} items • ₹{Number(order?.totalAmount)} ({order?.paymentMethod === 'CASH_ON_DELIVERY' ? 'COD' : 'UPI Paid'})
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAcceptDelivery(delivery.id)}
                          disabled={!isOnline || isLoadingThis}
                          className={`px-5 py-2.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 shadow-xs cursor-pointer ${
                            isOnline
                              ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                          }`}
                        >
                          {isLoadingThis ? (
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          <span>Accept Delivery</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================================= */}
        {/* TAB 3: ACTIVE DELIVERIES (MAIN EXECUTION WORKFLOW) */}
        {/* ======================================================================= */}
        {activeTab === 'ACTIVE' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <BackButton onClick={() => setActiveTab('HOME')} label={isMarathi ? 'डॅशबोर्ड' : 'Dashboard'} />
                  <h2 className="text-lg font-black text-stone-900 ml-1">My Active Deliveries</h2>
                </div>
                <p className="text-xs text-stone-500 font-medium">Follow step-by-step pickup and customer landmark delivery.</p>
              </div>

              <button
                type="button"
                onClick={() => fetchDeliveryData(true)}
                disabled={refreshing}
                className="p-2.5 bg-white hover:bg-stone-100 text-stone-700 rounded-xl border border-stone-200 transition cursor-pointer shadow-2xs"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {activeDeliveries.length === 0 ? (
              <div className="bg-[#FDFBF7] p-10 rounded-3xl border border-stone-200 text-center space-y-3 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
                  <Package className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-black text-stone-800 text-base">No Active Deliveries Assigned</h4>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    You don&apos;t have any orders in progress. Go to the Available Orders tab to claim an order.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('AVAILABLE')}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-xs transition cursor-pointer"
                >
                  View Available Pool ({availableCount})
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {activeDeliveries.map((delivery) => {
                  const order = delivery.order;
                  const restaurant = order?.restaurant;
                  const address = order?.deliveryAddress;
                  const currentStatus = order?.status;
                  const isLoadingThis = actionLoadingId === delivery.id;

                  // Map queries for external navigation
                  const kitchenMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${restaurant?.name}, ${restaurant?.landmarkAddress}, ${restaurant?.village?.name || ''}`
                  )}`;
                  const customerMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${address?.landmark}, ${address?.village?.name || ''}, ${address?.village?.taluka || ''}`
                  )}`;

                  return (
                    <div
                      key={delivery.id}
                      className="bg-[#FDFBF7] rounded-3xl p-6 sm:p-7 border-2 border-emerald-300 shadow-md space-y-6"
                    >
                      {/* Delivery Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-200/70 pb-4 gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-2">
                            <span className="font-black text-stone-900 text-base">
                              Order #{order?.orderNumber}
                            </span>
                            <span className="px-3 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-200">
                              {currentStatus?.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-stone-500 font-medium">
                            Assigned At: {new Date(delivery.assignedAt || delivery.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold text-stone-500 block">Your Earning</span>
                          <span className="text-xl font-black text-emerald-800">
                            +₹{Number(order?.deliveryPartnerEarning || 40)}
                          </span>
                        </div>
                      </div>

                      {/* Delivery Journey Step Indicator */}
                      <div className="grid grid-cols-3 gap-2 text-xs font-bold text-center">
                        <div className={`p-2.5 rounded-2xl border ${
                          ['ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP'].includes(currentStatus)
                            ? 'bg-amber-100 border-amber-300 text-amber-900'
                            : 'bg-white border-stone-200 text-stone-400'
                        }`}>
                          <span className="block text-[10px] font-black uppercase">1. Go to Kitchen</span>
                          <span className="text-[11px] truncate block">Pickup Food</span>
                        </div>

                        <div className={`p-2.5 rounded-2xl border ${
                          currentStatus === 'PICKED_UP'
                            ? 'bg-blue-100 border-blue-300 text-blue-900'
                            : 'bg-white border-stone-200 text-stone-400'
                        }`}>
                          <span className="block text-[10px] font-black uppercase">2. Food Picked</span>
                          <span className="text-[11px] truncate block">Ready to Ride</span>
                        </div>

                        <div className={`p-2.5 rounded-2xl border ${
                          currentStatus === 'OUT_FOR_DELIVERY'
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-900 animate-pulse'
                            : 'bg-white border-stone-200 text-stone-400'
                        }`}>
                          <span className="block text-[10px] font-black uppercase">3. Customer Drop</span>
                          <span className="text-[11px] truncate block">OTP Handover</span>
                        </div>
                      </div>

                      {/* Step 1: Restaurant Pickup Box */}
                      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-black text-stone-900 flex items-center space-x-1.5">
                            <Store className="w-4 h-4 text-emerald-700" />
                            <span>1. Kitchen Pickup Location</span>
                          </span>

                          <div className="flex items-center space-x-2">
                            {restaurant?.phone && (
                              <a
                                href={`tel:${restaurant.phone}`}
                                className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-lg font-bold flex items-center space-x-1 hover:bg-emerald-100 border border-emerald-200"
                              >
                                <Phone className="w-3 h-3" />
                                <span>Call Kitchen</span>
                              </a>
                            )}
                            <a
                              href={kitchenMapUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1 bg-stone-100 text-stone-800 rounded-lg font-bold flex items-center space-x-1 hover:bg-stone-200 border border-stone-200"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Map</span>
                            </a>
                          </div>
                        </div>

                        <div className="text-xs space-y-0.5">
                          <p className="font-black text-stone-900 text-sm">{restaurant?.name}</p>
                          <p className="text-stone-600 font-medium">📍 {restaurant?.landmarkAddress}</p>
                          <p className="text-stone-500 font-semibold">{restaurant?.village?.name} ({restaurant?.village?.taluka})</p>
                        </div>
                      </div>

                      {/* Step 2: Customer Delivery Landmark Box */}
                      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-black text-stone-900 flex items-center space-x-1.5">
                            <MapPin className="w-4 h-4 text-blue-700" />
                            <span>2. Customer Drop-off Location</span>
                          </span>

                          <div className="flex items-center space-x-2">
                            {address?.contactPhoneNumber && (
                              <a
                                href={`tel:${address.contactPhoneNumber}`}
                                className="px-3 py-1 bg-blue-50 text-blue-800 rounded-lg font-bold flex items-center space-x-1 hover:bg-blue-100 border border-blue-200"
                              >
                                <Phone className="w-3 h-3" />
                                <span>Call Customer</span>
                              </a>
                            )}
                            <a
                              href={customerMapUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1 bg-stone-100 text-stone-800 rounded-lg font-bold flex items-center space-x-1 hover:bg-stone-200 border border-stone-200"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Map</span>
                            </a>
                          </div>
                        </div>

                        <div className="text-xs space-y-1">
                          <p className="font-black text-stone-900 text-sm">
                            Recipient: {address?.contactPersonName || 'Customer'}
                          </p>
                          <p className="text-stone-800 font-bold">
                            Village: <span className="text-emerald-800">{address?.village?.name}</span> ({address?.village?.taluka})
                          </p>
                          <p className="text-stone-700">
                            <strong>Landmark:</strong> {address?.landmark}
                          </p>
                          {address?.houseIdentifier && (
                            <p className="text-stone-700">
                              <strong>House / Wada:</strong> {address.houseIdentifier}
                            </p>
                          )}
                          {address?.directions && (
                            <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-stone-700 text-xs italic">
                              <strong className="not-italic">Directions: </strong>
                              {address.directions}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Food Items & Payment Collect Box */}
                      <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-2 text-xs">
                        <div className="flex items-center justify-between font-black text-stone-900 border-b border-stone-100 pb-1.5">
                          <span>Items in this Order ({order?.orderItems?.length || 0})</span>
                          <span>
                            {order?.paymentMethod === 'CASH_ON_DELIVERY' ? '💵 Cash on Delivery' : '💳 Online Paid (UPI)'}
                          </span>
                        </div>
                        <div className="space-y-1 text-stone-600">
                          {order?.orderItems?.map((item: any) => (
                            <div key={item.id} className="flex items-center justify-between">
                              <span>{item.quantity}x {item.itemName}</span>
                              <span className="font-bold">₹{Number(item.subtotal)}</span>
                            </div>
                          ))}
                        </div>

                        {order?.paymentMethod === 'CASH_ON_DELIVERY' && (
                          <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between text-xs font-black text-amber-950">
                            <span className="flex items-center space-x-1.5">
                              <Banknote className="w-4 h-4 text-amber-700" />
                              <span>Collect Cash from Customer:</span>
                            </span>
                            <span className="text-base text-amber-900">₹{Number(order.totalAmount)}</span>
                          </div>
                        )}
                      </div>

                      {/* Primary Step-by-Step Action Button */}
                      <div className="pt-2">
                        {['ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP'].includes(currentStatus) && (
                          <button
                            type="button"
                            onClick={() => handleConfirmPickup(delivery.id)}
                            disabled={isLoadingThis}
                            className="w-full py-3.5 px-6 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-black text-sm rounded-2xl shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer"
                          >
                            {isLoadingThis ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Package className="w-4 h-4" />
                            )}
                            <span>Confirm Food Picked Up from Kitchen</span>
                          </button>
                        )}

                        {currentStatus === 'PICKED_UP' && (
                          <button
                            type="button"
                            onClick={() => handleSetOutForDelivery(delivery.id)}
                            disabled={isLoadingThis}
                            className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black text-sm rounded-2xl shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer"
                          >
                            {isLoadingThis ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Navigation className="w-4 h-4" />
                            )}
                            <span>Start Ride to Customer (Out for Delivery)</span>
                          </button>
                        )}

                        {currentStatus === 'OUT_FOR_DELIVERY' && (
                          <button
                            type="button"
                            onClick={() => {
                              setOtpModalDeliveryId(delivery.id);
                              setEnteredOtp('');
                              setOtpError(null);
                            }}
                            className="w-full py-4 px-6 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm sm:text-base rounded-2xl shadow-md transition flex items-center justify-center space-x-2 cursor-pointer"
                          >
                            <KeyRound className="w-5 h-5" />
                            <span>Enter Customer OTP & Complete Delivery</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================================= */}
        {/* TAB 4: EARNINGS DASHBOARD */}
        {/* ======================================================================= */}
        {activeTab === 'EARNINGS' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <BackButton onClick={() => setActiveTab('HOME')} label={isMarathi ? 'डॅशबोर्ड' : 'Dashboard'} />
                  <h2 className="text-lg font-black text-stone-900 ml-1">Rider Earnings & Payouts</h2>
                </div>
                <p className="text-xs text-stone-500 font-medium">Genuine earnings calculated from your completed delivery records.</p>
              </div>

              <button
                type="button"
                onClick={() => fetchDeliveryData(true)}
                disabled={refreshing}
                className="p-2.5 bg-white hover:bg-stone-100 text-stone-700 rounded-xl border border-stone-200 transition cursor-pointer shadow-2xs"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* 4 Key Earnings Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-[#FDFBF7] p-5 rounded-3xl border border-stone-200/90 shadow-sm space-y-1">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 block">Today&apos;s Earnings</span>
                <span className="text-2xl sm:text-3xl font-black text-emerald-800 block">₹{earningsData?.todayEarnings ?? todayEarnings}</span>
                <span className="text-[11px] text-stone-500">{earningsData?.todayDeliveriesCount ?? todayTrips} trips today</span>
              </div>

              <div className="bg-[#FDFBF7] p-5 rounded-3xl border border-stone-200/90 shadow-sm space-y-1">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 block">This Week</span>
                <span className="text-2xl sm:text-3xl font-black text-stone-900 block">₹{earningsData?.weeklyEarnings ?? todayEarnings}</span>
                <span className="text-[11px] text-stone-500">{earningsData?.weeklyDeliveriesCount ?? todayTrips} trips this week</span>
              </div>

              <div className="bg-[#FDFBF7] p-5 rounded-3xl border border-stone-200/90 shadow-sm space-y-1">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 block">This Month</span>
                <span className="text-2xl sm:text-3xl font-black text-stone-900 block">₹{earningsData?.monthlyEarnings ?? todayEarnings}</span>
                <span className="text-[11px] text-stone-500">{earningsData?.monthlyDeliveriesCount ?? todayTrips} trips this month</span>
              </div>

              <div className="bg-[#FDFBF7] p-5 rounded-3xl border border-stone-200/90 shadow-sm space-y-1">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 block">All-Time Total</span>
                <span className="text-2xl sm:text-3xl font-black text-emerald-800 block">₹{earningsData?.totalEarnings ?? profile?.metrics?.totalEarnings ?? 0}</span>
                <span className="text-[11px] text-stone-500">{earningsData?.totalDeliveriesCount ?? profile?.metrics?.totalDeliveriesCount ?? 0} total trips</span>
              </div>
            </div>

            {/* Payout & Settlement Information Card */}
            <div className="bg-[#FDFBF7] p-5 sm:p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-2 text-xs">
              <div className="flex items-center space-x-2 text-emerald-950 font-black text-sm">
                <Banknote className="w-4 h-4 text-emerald-700" />
                <span>Bank Settlement & COD Balancing</span>
              </div>
              <p className="text-stone-600 leading-relaxed font-medium">
                GramSetu settles net delivery partner payouts directly into your registered bank account on a standard settlement cycle. Cash-on-delivery payments collected on behalf of restaurants are automatically balanced with your earned fees.
              </p>
            </div>

            {/* Per-Trip Earnings Log */}
            <div className="bg-[#FDFBF7] p-5 sm:p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-4">
              <h3 className="text-base font-black text-stone-900 flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <span>Recent Delivery Payouts Breakdown</span>
              </h3>

              {history.length === 0 ? (
                <p className="text-xs text-stone-500 font-medium py-4 text-center">
                  No completed delivery payouts recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-stone-200/70 text-xs">
                  {history.map((h: any) => (
                    <div key={h.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-black text-stone-900">Order #{h.order?.orderNumber}</span>
                          <span className="text-[9px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-900">
                            PAID OUT
                          </span>
                        </div>
                        <p className="text-stone-600 text-[11px]">
                          {h.order?.restaurant?.name} ➔ {h.order?.deliveryAddress?.village?.name}
                        </p>
                        <p className="text-stone-400 text-[10px]">
                          {new Date(h.deliveredAt || h.updatedAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-black text-emerald-800">
                          +₹{Number(h.order?.deliveryPartnerEarning || 40)}
                        </span>
                        <span className="text-[10px] text-stone-500 block font-medium">
                          {h.order?.paymentMethod === 'CASH_ON_DELIVERY' ? 'COD Collected' : 'UPI Online'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================================= */}
        {/* TAB 5: TRIP HISTORY */}
        {/* ======================================================================= */}
        {activeTab === 'HISTORY' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <BackButton onClick={() => setActiveTab('HOME')} label={isMarathi ? 'डॅशबोर्ड' : 'Dashboard'} />
                  <h2 className="text-lg font-black text-stone-900 ml-1">Completed Delivery History</h2>
                </div>
                <p className="text-xs text-stone-500 font-medium">Log of your past completed delivery trips.</p>
              </div>

              <button
                type="button"
                onClick={() => fetchDeliveryData(true)}
                disabled={refreshing}
                className="p-2.5 bg-white hover:bg-stone-100 text-stone-700 rounded-xl border border-stone-200 transition cursor-pointer shadow-2xs"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {history.length === 0 ? (
              <div className="bg-[#FDFBF7] p-10 rounded-3xl border border-stone-200 text-center space-y-3 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-black text-stone-800 text-base">No Completed Deliveries Yet</h4>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    Your completed delivery logs and fees will be automatically recorded here.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((h: any) => (
                  <div
                    key={h.id}
                    className="bg-[#FDFBF7] p-5 rounded-3xl border border-stone-200/90 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-black text-stone-900 text-sm">Order #{h.order?.orderNumber}</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-900 font-black px-2.5 py-0.5 rounded-full border border-emerald-200">
                          DELIVERED
                        </span>
                      </div>
                      <p className="text-stone-700 font-bold">
                        {h.order?.restaurant?.name} ➔ {h.order?.deliveryAddress?.village?.name} ({h.order?.deliveryAddress?.landmark})
                      </p>
                      <p className="text-[11px] text-stone-400">
                        Delivered on: {new Date(h.deliveredAt || h.updatedAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="sm:text-right flex items-center sm:flex-col justify-between">
                      <span className="text-[10px] text-stone-500 uppercase font-bold">Fee Earned</span>
                      <span className="text-base font-black text-emerald-800">
                        +₹{Number(h.order?.deliveryPartnerEarning || 40)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================================= */}
        {/* TAB 6: RIDER PROFILE */}
        {/* ======================================================================= */}
        {activeTab === 'PROFILE' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center space-x-2">
              <BackButton onClick={() => setActiveTab('HOME')} label={isMarathi ? 'डॅशबोर्ड' : 'Dashboard'} />
            </div>
            <div className="bg-[#FDFBF7] p-6 sm:p-7 rounded-3xl border border-stone-200/90 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-200/70 pb-5 gap-4">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-700 text-white flex items-center justify-center text-xl font-black shadow-sm shadow-emerald-700/20">
                    🏍️
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-xl font-black text-stone-900">{currentRiderName}</h2>
                      {profile?.isApproved && (
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-extrabold text-[10px] rounded-full">
                          KYC Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-500 font-mono">+91 {user?.phoneNumber}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleStartEditProfile}
                  className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black rounded-xl transition flex items-center space-x-2 shadow-xs cursor-pointer self-start sm:self-auto"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              </div>

              {/* Profile Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-stone-500">Vehicle Type</span>
                  <div className="font-black text-stone-900 text-sm">{profile?.vehicleType?.replace(/_/g, ' ') || 'Motorcycle'}</div>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-stone-500">Vehicle Number</span>
                  <div className="font-black text-stone-900 text-sm font-mono">{profile?.vehicleNumber || 'MH-12-AB-1234'}</div>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-stone-500">Rider Rating</span>
                  <div className="font-black text-emerald-800 text-sm flex items-center space-x-1">
                    <span>★ {Number(profile?.rating || 5.0).toFixed(2)}</span>
                    <span className="text-stone-400 text-xs font-normal">(Top Rated)</span>
                  </div>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-stone-500">Driving License</span>
                  <div className="font-bold text-stone-900 text-xs font-mono">{profile?.drivingLicenseNumber || 'DL-Verified / On File'}</div>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-stone-500">Assigned Cluster</span>
                  <div className="font-bold text-stone-900 text-xs">{profile?.serviceArea?.name || 'Mulshi Valley Cluster'}</div>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-stone-500">Total Trips Completed</span>
                  <div className="font-black text-stone-900 text-sm">{profile?.metrics?.totalDeliveriesCount || profile?.totalDeliveries || 0}</div>
                </div>
              </div>

              {/* Sign Out / Account Switcher */}
              <div className="pt-4 border-t border-stone-200/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <span className="text-stone-500 font-medium">Logged in via GramSetu Delivery Partner Auth</span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/?role=DELIVERY_PARTNER');
                  }}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl border border-stone-200 transition cursor-pointer"
                >
                  Switch Account / Sign Out
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 4. MODALS */}
      {/* ========================================================================= */}

      {/* Customer 4-Digit Delivery Verification OTP Modal */}
      {otpModalDeliveryId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#FDFBF7] rounded-3xl max-w-sm w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-stone-200">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto border border-emerald-200 shadow-xs">
              <KeyRound className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h4 className="font-black text-stone-900 text-lg">Customer Delivery OTP</h4>
              <p className="text-xs text-stone-600 font-medium">
                Ask the customer for the <strong>4-digit delivery verification code</strong> displayed on their GramSetu order tracking screen:
              </p>
            </div>

            {completionSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto animate-bounce" />
                <p className="text-xs font-black text-emerald-900">{completionSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="e.g. 4829"
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value)}
                    className="w-full text-center tracking-widest text-3xl font-black p-3.5 bg-white border-2 border-emerald-300 rounded-2xl focus:border-emerald-700 focus:outline-none transition shadow-2xs font-mono"
                    autoFocus
                    required
                  />
                </div>

                {otpError && (
                  <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs text-center font-bold">
                    {otpError}
                  </div>
                )}

                <div className="flex space-x-2.5">
                  <button
                    type="button"
                    onClick={() => setOtpModalDeliveryId(null)}
                    disabled={isVerifyingOtp}
                    className="flex-1 py-3 border border-stone-300 text-stone-700 font-bold rounded-xl text-xs hover:bg-stone-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isVerifyingOtp || enteredOtp.trim().length < 4}
                    className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-black rounded-xl text-xs transition shadow-sm flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    {isVerifyingOtp ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm Delivery</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Rider Profile Edit Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleSaveProfile}
            className="bg-[#FDFBF7] rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-stone-200"
          >
            <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
              <h4 className="font-black text-stone-900 text-base flex items-center space-x-2">
                <Edit3 className="w-4 h-4 text-emerald-700" />
                <span>Edit Rider Profile</span>
              </h4>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {profileSaveError && (
              <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs font-bold">
                {profileSaveError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">Vehicle Type</label>
                <select
                  value={editVehicleType}
                  onChange={(e) => setEditVehicleType(e.target.value)}
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                >
                  <option value="MOTORCYCLE">Motorcycle / Bike</option>
                  <option value="SCOOTER">Scooter / Moped</option>
                  <option value="BICYCLE">Bicycle</option>
                  <option value="ELECTRIC_TWO_WHEELER">Electric 2-Wheeler (EV)</option>
                  <option value="AUTO_RICKSHAW">Auto Rickshaw</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">Vehicle Registration Number</label>
                <input
                  type="text"
                  value={editVehicleNumber}
                  onChange={(e) => setEditVehicleNumber(e.target.value)}
                  placeholder="e.g. MH-12-AB-1234"
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">Driving License Number</label>
                <input
                  type="text"
                  value={editDrivingLicense}
                  onChange={(e) => setEditDrivingLicense(e.target.value)}
                  placeholder="e.g. MH1220200012345"
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="flex space-x-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                disabled={profileSaveLoading}
                className="flex-1 py-2.5 border border-stone-300 text-stone-700 font-bold rounded-xl text-xs hover:bg-stone-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={profileSaveLoading}
                className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-black rounded-xl text-xs transition shadow-xs flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                {profileSaveLoading ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
