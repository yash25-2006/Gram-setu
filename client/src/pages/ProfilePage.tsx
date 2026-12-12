import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useLocation } from '../context/LocationContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { Address, Language, Order, Restaurant } from '../types/index.ts';
import {
  getAddressesApi,
  deleteAddressApi,
  getMyOrdersApi,
  getRestaurantsApi,
} from '../api/services.ts';
import { AddressModal } from '../components/AddressModal.tsx';
import { BackButton } from '../components/BackButton.tsx';
import { Link, useNavigate } from 'react-router-dom';
import {
  Phone,
  Languages,
  MapPin,
  Plus,
  Trash2,
  LogOut,
  Check,
  ShoppingBag,
  Heart,
  Star,
  HelpCircle,
  ChevronRight,
  Bell,
  Leaf,
  Edit2,
  Save,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, openLoginModal, updateProfile, logout } = useAuth();
  const { selectedVillage, openVillageModal } = useLocation();
  const { setLanguage, t, isMarathi } = useLanguage();
  const navigate = useNavigate();

  // Tab navigation for modern Zomato-like IA
  const [activeTab, setActiveTab] = useState<
    'ACTIVITY' | 'ADDRESSES' | 'PREFERENCES' | 'SUPPORT'
  >('ACTIVITY');

  // Address state
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Favorites state
  const [favoriteRestaurants, setFavoriteRestaurants] = useState<Restaurant[]>([]);

  // Name edit state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  // Preferences state
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setEmail(user.email || '');
    }
  }, [user]);

  // Load addresses & recent orders
  useEffect(() => {
    if (!isAuthenticated) return;

    const loadData = async () => {
      setLoadingAddresses(true);
      setLoadingOrders(true);
      try {
        const [addrRes, orderRes, restRes] = await Promise.all([
          getAddressesApi(),
          getMyOrdersApi(),
          getRestaurantsApi({ villageId: selectedVillage?.id }),
        ]);

        if (addrRes.success && addrRes.data) {
          setAddresses(addrRes.data);
        }
        if (orderRes.success && orderRes.data) {
          setOrders(orderRes.data);
        }
        if (restRes.success && restRes.data) {
          // Take first 2 restaurants as favorite demo/samples
          setFavoriteRestaurants(restRes.data.slice(0, 2));
        }
      } catch (err) {
        console.error('Failed to load profile data:', err);
      } finally {
        setLoadingAddresses(false);
        setLoadingOrders(false);
      }
    };

    loadData();
  }, [isAuthenticated, selectedVillage]);

  const handleLanguageChange = async (newLang: Language) => {
    setLanguage(newLang);
    await updateProfile({ preferredLanguage: newLang });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim()) {
      await updateProfile({ fullName: fullName.trim(), email: email.trim() || undefined });
      setIsEditingProfile(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (confirm(isMarathi ? 'हा पत्ता हटवायचा आहे का?' : 'Delete this landmark address?')) {
      try {
        await deleteAddressApi(id);
        setAddresses((prev) => prev.filter((a) => a.id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedbackText.trim()) {
      setFeedbackSent(true);
      setFeedbackText('');
      setTimeout(() => setFeedbackSent(false), 4000);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-gray-200 text-center space-y-4 max-w-md mx-auto my-8 shadow-sm">
        <div className="w-16 h-16 rounded-full bg-orange-100 text-brand-600 flex items-center justify-center mx-auto text-3xl">
          👤
        </div>
        <div className="space-y-1">
          <h3 className="font-black text-gray-900 text-lg">{t('profile.title')}</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            {isMarathi ? 'पत्ते, ऑर्डर्स आणि भाषा सेटिंग्ज व्यवस्थापित करण्यासाठी लॉगिन करा.' : 'Log in to manage your rural addresses, order history, and preferences.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openLoginModal}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white font-black text-xs py-3 px-6 rounded-2xl shadow-xs transition cursor-pointer"
        >
          {isMarathi ? 'मोबाईल + ओटीपी सह लॉगिन करा' : 'Login with Mobile + OTP'}
        </button>
      </div>
    );
  }

  const profileTabs = [
    { id: 'ACTIVITY' as const, label: t('profile.tabActivity'), icon: ShoppingBag },
    { id: 'ADDRESSES' as const, label: t('profile.tabAddresses'), icon: MapPin },
    { id: 'PREFERENCES' as const, label: t('profile.tabPreferences'), icon: Leaf },
    { id: 'SUPPORT' as const, label: t('profile.tabSupport'), icon: HelpCircle },
  ];

  const userInitial = user?.fullName?.trim() ? user.fullName.trim()[0].toUpperCase() : 'U';

  return (
    <div className="space-y-6 pb-24 sm:pb-12 max-w-5xl mx-auto">
      {/* Top Back Navigation */}
      <div className="flex items-center space-x-2">
        <BackButton fallbackPath="/" />
      </div>

      {/* 1. TOP CUSTOMER PROFILE CARD */}
      <section className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm relative overflow-hidden">
        {/* Decorative background accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-orange-50 to-transparent rounded-full -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-500 to-amber-500 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-brand-500/20 flex-shrink-0">
              {userInitial}
            </div>

            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                  {user?.fullName || 'Gram Customer'}
                </h2>
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                  <Check className="w-3 h-3" />
                  <span>Verified</span>
                </span>
              </div>

              <p className="text-xs text-gray-500 font-bold flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-gray-400" />
                <span>+91 {user?.phoneNumber}</span>
              </p>

              {user?.email && (
                <p className="text-[11px] text-gray-400 font-medium">{user.email}</p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsEditingProfile(!isEditingProfile)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5 text-gray-600" />
              <span>{isEditingProfile ? 'Cancel' : 'Edit Profile'}</span>
            </button>
          </div>
        </div>

        {/* Edit Profile Form */}
        {isEditingProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 pt-5 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in"
          >
            <div className="space-y-1">
              <label className="block text-xs font-bold text-gray-700">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3.5 py-2 text-xs font-bold rounded-xl border border-gray-300 focus:border-brand-500 focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-gray-700">
                Email Address <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full px-3.5 py-2 text-xs font-medium rounded-xl border border-gray-300 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center space-x-1.5 px-4 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* 2. TABBED INFORMATION ARCHITECTURE (ZOMATO STYLE WITH GRAMSETU IDENTITY) */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar border-b border-gray-200">
        {profileTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-2xl text-xs font-black transition-all border-b-2 whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-brand-500 text-brand-600 bg-brand-50/50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: YOUR ACTIVITY (ORDERS & SAVED KITCHENS) */}
      {activeTab === 'ACTIVITY' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Recent Orders Section */}
          <section className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-brand-600 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-base text-gray-900">Recent Orders</h3>
                  <p className="text-xs text-gray-500 font-medium">
                    Track live deliveries or view past order receipts
                  </p>
                </div>
              </div>

              <Link
                to="/orders"
                className="text-xs font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center space-x-1"
              >
                <span>View All Orders</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loadingOrders ? (
              <div className="py-8 text-center text-xs text-gray-400 animate-pulse">
                Loading orders...
              </div>
            ) : orders.length === 0 ? (
              <div className="p-6 bg-gray-50 rounded-2xl text-center space-y-2">
                <p className="text-xs font-bold text-gray-600">No orders placed yet</p>
                <p className="text-xs text-gray-400">
                  Explore village restaurants to order delicious local food.
                </p>
                <Link
                  to="/"
                  className="inline-block mt-2 px-4 py-2 bg-brand-500 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-brand-600 transition"
                >
                  Order Food Now
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 3).map((order) => (
                  <div
                    key={order.id}
                    onClick={() => navigate(`/orders/${order.id}`)}
                    className="p-4 bg-gray-50/80 hover:bg-orange-50/50 rounded-2xl border border-gray-200/80 hover:border-brand-300 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-sm text-gray-900 group-hover:text-brand-600 transition">
                          {order.restaurant?.name || 'Village Kitchen'}
                        </span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            order.status === 'DELIVERED'
                              ? 'bg-green-100 text-green-800'
                              : order.status === 'CANCELLED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 font-medium">
                        Order #{order.orderNumber} • ₹{order.totalAmount}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2 text-xs font-bold text-brand-600">
                      <span>Track Order</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Favorite / Saved Kitchens */}
          <section className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center">
                <Heart className="w-4 h-4 fill-pink-600" />
              </div>
              <div>
                <h3 className="font-black text-base text-gray-900">Favorite Kitchens</h3>
                <p className="text-xs text-gray-500 font-medium">
                  Your saved village restaurants and home kitchens
                </p>
              </div>
            </div>

            {favoriteRestaurants.length === 0 ? (
              <p className="text-xs text-gray-400 p-4 bg-gray-50 rounded-2xl text-center">
                No favorite kitchens saved yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {favoriteRestaurants.map((restaurant) => (
                  <div
                    key={restaurant.id}
                    onClick={() => navigate(`/restaurants/${restaurant.id}`)}
                    className="p-4 bg-gray-50 hover:bg-orange-50/50 rounded-2xl border border-gray-200 hover:border-brand-300 transition cursor-pointer flex items-center justify-between"
                  >
                    <div className="space-y-0.5">
                      <h4 className="font-extrabold text-sm text-gray-900">{restaurant.name}</h4>
                      <p className="text-[11px] text-gray-500">{restaurant.landmarkAddress}</p>
                    </div>
                    <div className="flex items-center space-x-1 text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-lg">
                      <Star className="w-3 h-3 fill-green-600 text-green-600" />
                      <span>{restaurant.rating || '4.8'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: SAVED RURAL ADDRESSES */}
      {activeTab === 'ADDRESSES' && (
        <section className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-5 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-brand-600 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-base text-gray-900">
                  Saved Landmark Addresses
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  Rural delivery directions & village landmarks
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsAddressModalOpen(true)}
              className="inline-flex items-center space-x-1.5 text-xs font-black text-brand-700 bg-brand-50 hover:bg-brand-100 px-3.5 py-2 rounded-xl border border-brand-200 transition cursor-pointer shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Address</span>
            </button>
          </div>

          {loadingAddresses ? (
            <div className="py-8 text-xs text-gray-400 text-center animate-pulse">
              Loading saved addresses...
            </div>
          ) : addresses.length === 0 ? (
            <div className="p-6 bg-gray-50 rounded-2xl text-center space-y-2">
              <p className="text-xs font-bold text-gray-700">No saved addresses</p>
              <p className="text-xs text-gray-400">
                Add your village landmark address to get hot meals delivered directly to your doorstep.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 bg-gray-50/80 rounded-2xl border border-gray-200 space-y-2 text-xs relative group hover:border-brand-300 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm text-gray-900 flex items-center space-x-1.5">
                      <span className="bg-brand-100 text-brand-800 text-[10px] px-2 py-0.5 rounded-md uppercase font-black">
                        {addr.addressType}
                      </span>
                      <span>{addr.village?.name}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-gray-400 hover:text-red-600 p-1 transition cursor-pointer"
                      title="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-gray-700">
                    <span className="font-bold text-gray-900">Landmark: </span>
                    <span>{addr.landmark}</span>
                  </div>

                  <div className="text-gray-500 text-[11px]">
                    <span className="font-semibold text-gray-700">Directions: </span>
                    <span>{addr.directions}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: PREFERENCES & SETTINGS */}
      {activeTab === 'PREFERENCES' && (
        <section className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-6 animate-in fade-in duration-150">
          {/* App Language */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center">
                <Languages className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-base text-gray-900">
                  App Language
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  Select your preferred language for menus and order updates
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              {(['MR', 'HI', 'EN'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => handleLanguageChange(lang)}
                  className={`py-3 px-4 rounded-2xl border text-xs font-black transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                    user?.preferredLanguage === lang
                      ? 'bg-brand-500 text-white border-brand-500 shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <span>{lang === 'MR' ? 'मराठी' : lang === 'HI' ? 'हिन्दी' : 'English'}</span>
                  {user?.preferredLanguage === lang && <Check className="w-4 h-4 stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Active Delivery Village */}
          <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-black text-sm text-gray-900">Current Service Village</h4>
                <p className="text-xs text-gray-500">
                  {selectedVillage
                    ? `${selectedVillage.name} (${selectedVillage.taluka}, ${selectedVillage.district})`
                    : 'No village selected'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openVillageModal}
              className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold transition self-start sm:self-auto cursor-pointer"
            >
              Change Village
            </button>
          </div>

          {/* Notifications Toggle */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-black text-sm text-gray-900">Order Alerts & SMS</h4>
                <p className="text-xs text-gray-500">Receive delivery updates via SMS and alerts</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition cursor-pointer ${
                notificationsEnabled ? 'bg-brand-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                  notificationsEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>
      )}

      {/* TAB 4: HELP & SUPPORT */}
      {activeTab === 'SUPPORT' && (
        <section className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-brand-600 flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-base text-gray-900">GramSetu Help Center</h3>
              <p className="text-xs text-gray-500 font-medium">
                Assistance for rural deliveries, order questions, and village coordinators
              </p>
            </div>
          </div>

          {/* Quick FAQs */}
          <div className="space-y-3 text-xs">
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 space-y-1">
              <span className="font-bold text-gray-900 block">
                How does rural delivery work?
              </span>
              <p className="text-gray-600 leading-relaxed">
                Orders are prepared by verified local village kitchens and delivered by dedicated GramSetu delivery partners directly to your nearest landmark.
              </p>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 space-y-1">
              <span className="font-bold text-gray-900 block">
                What payment methods are supported?
              </span>
              <p className="text-gray-600 leading-relaxed">
                GramSetu supports Cash on Delivery (COD) as well as UPI (Google Pay, PhonePe, Paytm).
              </p>
            </div>
          </div>

          {/* Feedback & Complaints Form */}
          <form onSubmit={handleSendFeedback} className="space-y-3 pt-2 border-t border-gray-100">
            <label className="block text-xs font-bold text-gray-800">
              Send Feedback or Complaint
            </label>
            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Describe your question, issue, or feedback for the GramSetu team..."
              rows={3}
              className="w-full p-3 text-xs rounded-2xl border border-gray-300 focus:border-brand-500 focus:outline-none"
              required
            />

            {feedbackSent && (
              <div className="p-3 bg-green-50 text-green-800 rounded-xl text-xs font-bold flex items-center space-x-2">
                <Check className="w-4 h-4 text-green-600" />
                <span>Thank you! Your feedback has been received.</span>
              </div>
            )}

            <button
              type="submit"
              className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-black shadow-xs transition cursor-pointer"
            >
              Submit Feedback
            </button>
          </form>
        </section>
      )}

      {/* 3. LOGOUT BUTTON */}
      <button
        type="button"
        onClick={logout}
        className="w-full bg-white hover:bg-red-50 text-red-600 hover:text-red-700 font-black py-3.5 px-4 rounded-2xl text-xs border border-red-200 transition flex items-center justify-center space-x-2 shadow-2xs cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Log Out of GramSetu</span>
      </button>

      {/* Address Modal */}
      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onSaved={() => {
          getAddressesApi().then((res) => {
            if (res.success && res.data) setAddresses(res.data);
          });
        }}
      />
    </div>
  );
};
