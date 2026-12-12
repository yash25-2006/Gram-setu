import React, { useState, useEffect } from 'react';
import { useLocation } from '../context/LocationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useCart } from '../context/CartContext.tsx';
import { Restaurant, MenuItem } from '../types/index.ts';
import { getRestaurantsApi, getRestaurantByIdApi } from '../api/services.ts';
import { useNavigate } from 'react-router-dom';
import { OffersCarousel, OfferItem } from '../components/OffersCarousel.tsx';
import { VegModeModal, VegModeOption } from '../components/VegModeModal.tsx';
import { HungryFoodieCartoon } from '../components/FoodIllustrations.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import {
  CATEGORIES_DATA,
  CategoryData,
  getCategoryName,
  UI_STRINGS,
  getFoodFallbackImage,
} from '../utils/translations.ts';
import {
  Search,
  Star,
  Clock,
  Bike,
  Store,
  MapPin,
  Leaf,
  SlidersHorizontal,
  Plus,
  Check,
  Sparkles,
  ChevronDown,
  User as UserIcon,
  ShoppingBag,
} from 'lucide-react';

interface AggregatedDish extends MenuItem {
  restaurantName: string;
  restaurantId: string;
  restaurantLandmark: string;
  restaurantRating?: number | null;
  restaurantDeliveryMinutes?: number;
  restaurantDeliveryFee?: number;
  restaurantPureVeg?: boolean;
}

export const HomePage: React.FC = () => {
  const { language: currentLang, isMarathi, isHindi } = useLanguage();
  const { selectedVillage, openVillageModal } = useLocation();
  const { user, isAuthenticated, openLoginModal } = useAuth();
  const { addItem, cart } = useCart();
  const navigate = useNavigate();

  const userDisplayName = user?.fullName?.trim()
    ? user.fullName.trim().split(' ')[0]
    : user?.phoneNumber
    ? user.phoneNumber.slice(-4)
    : isMarathi ? 'ग्राहक' : 'Customer';

  const strings = UI_STRINGS[currentLang] || UI_STRINGS.EN;

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [aggregatedDishes, setAggregatedDishes] = useState<AggregatedDish[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  // Veg Mode state
  const [isVegModeActive, setIsVegModeActive] = useState<boolean>(false);
  const [vegOption, setVegOption] = useState<VegModeOption>('ALL_VEG_DISHES');
  const [isVegModalOpen, setIsVegModalOpen] = useState<boolean>(false);

  const [addingDishId, setAddingDishId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch restaurants from backend API
  useEffect(() => {
    let isMounted = true;

    const fetchRestaurantsAndDishes = async () => {
      setLoading(true);
      setError(null);
      try {
        const isVegFilter = isVegModeActive ? true : undefined;
        const res = await getRestaurantsApi({
          villageId: selectedVillage?.id,
          search: search.trim() || undefined,
          category: activeCategory !== 'ALL' ? activeCategory : undefined,
          isVeg: isVegFilter,
        });

        if (res.success && res.data && isMounted) {
          let list = res.data;
          // If pure veg restaurants option selected, filter for 100% pure veg restaurants
          if (isVegModeActive && vegOption === 'PURE_VEG_RESTAURANTS_ONLY') {
            list = list.filter((r) => r.pureVeg);
          }
          setRestaurants(list);

          // Fetch dishes from top available restaurants to build the multi-restaurant food pool
          const topRestaurants = list.slice(0, 8);
          const dishPromises = topRestaurants.map(async (rest) => {
            try {
              const detailRes = await getRestaurantByIdApi(rest.id);
              if (detailRes.success && detailRes.data?.categories) {
                const restaurantDishes: AggregatedDish[] = [];
                for (const cat of detailRes.data.categories) {
                  if (cat.items) {
                    for (const item of cat.items) {
                      if (item.isAvailable) {
                        restaurantDishes.push({
                          ...item,
                          restaurantName: rest.name,
                          restaurantId: rest.id,
                          restaurantLandmark: rest.landmarkAddress || rest.village?.name || '',
                          restaurantRating: rest.rating,
                          restaurantDeliveryMinutes: rest.estimatedDeliveryMinutes,
                          restaurantDeliveryFee: rest.deliveryFee,
                          restaurantPureVeg: rest.pureVeg,
                        });
                      }
                    }
                  }
                }
                return restaurantDishes;
              }
              return [];
            } catch {
              return [];
            }
          });

          const dishesResults = await Promise.all(dishPromises);
          if (isMounted) {
            setAggregatedDishes(dishesResults.flat());
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setError((err as any).message || 'Unable to load village restaurants.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRestaurantsAndDishes();

    return () => {
      isMounted = false;
    };
  }, [selectedVillage, search, activeCategory, isVegModeActive, vegOption]);

  const handleVegToggle = () => {
    if (!isVegModeActive) {
      setIsVegModalOpen(true);
    } else {
      setIsVegModeActive(false);
    }
  };

  const handleApplyVegMode = (option: VegModeOption) => {
    setVegOption(option);
    setIsVegModeActive(true);
  };

  const handleOfferClick = (_offer: OfferItem) => {
    const element = document.getElementById('popular-dishes-section');
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddDish = async (dish: AggregatedDish, e: React.MouseEvent) => {
    e.stopPropagation();
    setAddingDishId(dish.id);
    try {
      await addItem(dish.id, 1);
    } catch (err) {
      console.error('Failed to add dish to cart:', err);
    } finally {
      setTimeout(() => setAddingDishId(null), 800);
    }
  };

  // Filter aggregated dishes based on selected category & search & veg mode
  const filteredDishes = aggregatedDishes.filter((dish) => {
    if (isVegModeActive && !dish.isVeg) return false;
    if (isVegModeActive && vegOption === 'PURE_VEG_RESTAURANTS_ONLY' && !dish.restaurantPureVeg) {
      return false;
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const matchName = dish.name.toLowerCase().includes(q);
      const matchDesc = dish.description?.toLowerCase().includes(q) || false;
      const matchRest = dish.restaurantName.toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchRest) return false;
    }

    if (activeCategory !== 'ALL') {
      const catObj = CATEGORIES_DATA.find((c) => c.id === activeCategory);
      if (catObj) {
        const dName = (dish.name + ' ' + (dish.description || '')).toLowerCase();
        const matchesKeyword = catObj.keywords.some((kw) => dName.includes(kw));
        if (!matchesKeyword) return false;
      }
    }

    return true;
  });

  const selectedCategoryObj = CATEGORIES_DATA.find((c) => c.id === activeCategory);

  return (
    <div className="w-full pb-24 sm:pb-12">
      {/* ========================================================================= */}
      {/* 1. FULL-WIDTH INTEGRATED FOOD HERO HEADER (TOUCHING TOP EDGE & FULL WIDTH) */}
      {/* ========================================================================= */}
      <header className="w-full relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-amber-950 text-white shadow-xl shadow-emerald-950/20 rounded-b-[2rem] sm:rounded-b-[2.5rem] border-b border-emerald-800/50">
        {/* Ambient Warm Foodie Atmosphere Glows */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Max Container for Responsive Balanced Spacing */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-6 sm:pb-8 lg:pb-9 relative z-10 space-y-5 sm:space-y-6">
          
          {/* Top Integrated Row: GramSetu Branding + Add Location + Cart + Restored Customer Profile */}
          <div className="flex items-center justify-between gap-3 border-b border-emerald-800/60 pb-3.5">
            {/* Left Side: GramSetu Brand Logo & "Add Location" Pill */}
            <div className="flex items-center space-x-2.5 sm:space-x-4 min-w-0">
              {/* Brand Logo & Title */}
              <div className="flex items-center space-x-2 flex-shrink-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-stone-950 flex items-center justify-center font-black text-xl shadow-md shadow-amber-500/20 flex-shrink-0">
                  🌾
                </div>
                <div className="min-w-0">
                  <span className="font-black text-lg sm:text-xl tracking-tight text-white block leading-tight">
                    Gram<span className="text-amber-400">Setu</span>
                  </span>
                  <span className="text-[10px] uppercase font-extrabold tracking-wider text-emerald-200 bg-emerald-800/80 px-1.5 py-0.2 rounded border border-emerald-700/60 hidden xs:inline-block">
                    {isMarathi ? 'गावरान खाद्य' : isHindi ? 'ग्रामीण भोजन' : 'Rural Food'}
                  </span>
                </div>
              </div>

              {/* "Add Location" / Active Locality Selection Pill */}
              <button
                type="button"
                onClick={openVillageModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-900/90 hover:bg-emerald-800/90 border border-emerald-700/80 hover:border-amber-400/60 text-white rounded-full text-xs font-black transition cursor-pointer shadow-xs group"
                title={strings.selectVillage}
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0" />
                <span className="truncate max-w-[120px] sm:max-w-[200px]">
                  {selectedVillage ? `${selectedVillage.name}, ${selectedVillage.taluka}` : (isMarathi ? 'गाव जोडा' : isHindi ? 'गांव जोड़ें' : 'Add Location')}
                </span>
                <ChevronDown className="w-3 h-3 text-emerald-300 flex-shrink-0" />
              </button>
            </div>

            {/* Right Side: Cart Badge + Restored Customer Profile */}
            <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
              {/* Cart link */}
              {cart && cart.itemCount > 0 && (
                <button
                  type="button"
                  onClick={() => navigate('/cart')}
                  className="relative p-2 sm:px-3 sm:py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-2xl flex items-center space-x-1.5 transition cursor-pointer border border-amber-400/40 shadow-xs"
                  title={strings.cart}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span className="text-xs font-black hidden sm:inline">{strings.cart}</span>
                  <span className="bg-amber-400 text-stone-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center ml-0.5">
                    {cart.itemCount}
                  </span>
                </button>
              )}

              {/* Customer Profile Button */}
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => navigate('/profile')}
                  className="inline-flex items-center space-x-2 py-1.5 px-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition shadow-xs cursor-pointer group"
                  title={strings.profile}
                >
                  <div className="w-7 h-7 rounded-xl bg-amber-400 text-stone-950 flex items-center justify-center text-xs font-black shadow-xs">
                    {userDisplayName[0]?.toUpperCase() || <UserIcon className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-black text-white leading-tight group-hover:text-amber-300 transition-colors">
                      {userDisplayName}
                    </p>
                    <p className="text-[10px] text-emerald-200/80 font-semibold leading-none">
                      {strings.profile}
                    </p>
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="inline-flex items-center space-x-1.5 py-1.5 px-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-black shadow-xs transition cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>{isMarathi ? 'लॉगिन' : isHindi ? 'लॉग इन' : 'Sign In'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Hero Main Content Row: Welcoming Text + Hungry Foodie Cartoon Illustration */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6 pt-1 sm:pt-2">
            {/* Left Column: Welcoming Headline & Supporting Copy */}
            <div className="space-y-3.5 max-w-xl text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-800/60 border border-emerald-600/40 text-amber-300 text-xs font-black tracking-wide shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {isMarathi ? 'गावरान चव. मनसोक्त मेजवानी.' : isHindi ? 'देसी स्वाद. दिल खोलकर भोजन.' : 'Local flavours. Big cravings.'}
                </span>
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
                  {isMarathi ? (
                    <>भुकेची वेळ झाली? <span className="text-amber-400">आता घरपोच मागवा!</span></>
                  ) : isHindi ? (
                    <>भूख लगी है? <span className="text-amber-400">अभी गरमागरम मंगवाएं!</span></>
                  ) : (
                    <>Feeling hungry? <span className="text-amber-400">Let's fix that!</span></>
                  )}
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100/90 font-medium leading-relaxed">
                  {isMarathi
                    ? 'गावरान थाळी, गरमागरम नाश्ता, बिर्याणी आणि गोडधोड पदार्थ थेट तुमच्या जवळच्या खानावळींमधून मिळवा.'
                    : isHindi
                    ? 'देसी थाली, गरमागरम नाश्ता, बिरयानी और मिठाइयां सीधे आपके नजदीकी ग्रामीण रेस्तरां से प्राप्त करें।'
                    : 'Discover delicious local favourites, authentic rural thalis, hot snacks & sweet treats delivered fresh from your neighbourhood.'}
                </p>
              </div>

              {/* Appetite Badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1 text-xs">
                <span className="px-3 py-1 bg-emerald-900/80 border border-emerald-700/60 rounded-xl text-emerald-200 font-bold flex items-center space-x-1.5 shadow-2xs">
                  <span>🍲</span>
                  <span>{isMarathi ? 'गावरान थाळी आणि बिर्याणी' : isHindi ? 'देसी थाली और बिरयानी' : 'Authentic Thalis & Biryanis'}</span>
                </span>
                <span className="px-3 py-1 bg-emerald-900/80 border border-emerald-700/60 rounded-xl text-emerald-200 font-bold flex items-center space-x-1.5 shadow-2xs">
                  <span>⚡</span>
                  <span>{isMarathi ? 'जलद ग्रामीण डिलिव्हरी' : isHindi ? 'तेज़ ग्रामीण डिलीवरी' : 'Fast Village Delivery'}</span>
                </span>
                <span className="px-3 py-1 bg-emerald-900/80 border border-emerald-700/60 rounded-xl text-emerald-200 font-bold flex items-center space-x-1.5 shadow-2xs">
                  <span>🌿</span>
                  <span>{isMarathi ? 'ताजे आणि चवदार अन्न' : isHindi ? 'ताज़ा और स्वादिष्ट खाना' : 'Fresh Local Food'}</span>
                </span>
              </div>
            </div>

            {/* Right Column: Custom Hungry Foodie Cartoon Illustration */}
            <div className="w-full lg:w-auto flex-shrink-0 flex items-center justify-center relative">
              <div className="w-60 sm:w-72 lg:w-88 relative select-none">
                <HungryFoodieCartoon className="w-full h-auto drop-shadow-2xl pointer-events-none" />

                {/* Floating Badges */}
                <div className="absolute -top-1 left-1 sm:-left-2 bg-white/95 backdrop-blur-md text-stone-900 px-2.5 py-1 rounded-xl shadow-lg border border-amber-200 text-[10px] sm:text-[11px] font-black flex items-center space-x-1.5">
                  <span>🔥</span>
                  <span>{isMarathi ? 'गरमागरम आणि ताजे' : isHindi ? 'गरमागरम और ताज़ा' : 'Hot & Fresh'}</span>
                </div>

                <div className="absolute -bottom-1 right-1 sm:-right-2 bg-emerald-900/95 backdrop-blur-md text-emerald-200 px-2.5 py-1 rounded-xl shadow-lg border border-emerald-700 text-[10px] sm:text-[11px] font-black flex items-center space-x-1.5">
                  <span>⭐</span>
                  <span>{isMarathi ? '४.९★ गावरान चव' : isHindi ? '४.९★ देसी स्वाद' : '4.9★ Local Taste'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. CUSTOMER DISCOVERY CONTENT CONTAINER (CONSISTENT, RESPONSIVE, FULL) */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* 2. SEARCH BAR & VEG MODE TOGGLE */}
        <section className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Prominent Search Bar */}
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={strings.searchPlaceholder}
              className="w-full text-sm font-semibold pl-12 pr-10 py-3.5 bg-white border border-gray-200 rounded-2xl shadow-xs focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:outline-none placeholder:text-gray-400 transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold bg-gray-100 rounded-full w-5 h-5 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Veg Mode Toggle Button */}
          <div className="flex items-center space-x-2 self-start sm:self-auto flex-shrink-0">
            <button
              type="button"
              onClick={handleVegToggle}
              className={`flex items-center space-x-2 px-4 py-3 rounded-2xl text-xs font-black border transition-all duration-200 shadow-2xs cursor-pointer ${
                isVegModeActive
                  ? 'bg-green-600 text-white border-green-600 shadow-green-600/20'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-green-300 hover:bg-green-50/40'
              }`}
              title="Toggle Vegetarian Mode"
            >
              <Leaf
                className={`w-4 h-4 ${isVegModeActive ? 'text-white' : 'text-green-600'}`}
              />
              <span className="tracking-tight">{strings.vegMode}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  isVegModeActive ? 'bg-white text-green-700' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {isVegModeActive ? 'ON' : 'OFF'}
              </span>
            </button>

            {isVegModeActive && (
              <button
                type="button"
                onClick={() => setIsVegModalOpen(true)}
                className="p-3 bg-green-50 hover:bg-green-100 text-green-800 border border-green-200 rounded-2xl transition cursor-pointer"
                title={strings.customVegMode}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Active Veg Filter Banner */}
        {isVegModeActive && (
          <div className="flex items-center justify-between px-3.5 py-2 bg-green-50/90 border border-green-200 rounded-xl text-xs text-green-900 font-bold animate-in fade-in">
            <div className="flex items-center space-x-2 truncate">
              <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse flex-shrink-0" />
              <span className="truncate">
                {vegOption === 'PURE_VEG_RESTAURANTS_ONLY'
                  ? currentLang === 'MR'
                    ? 'केवळ १००% शुद्ध शाकाहारी भोजनालये दाखवत आहोत'
                    : currentLang === 'HI'
                    ? 'केवल १००% शुद्ध शाकाहारी रेस्तरां दिखाए जा रहे हैं'
                    : 'Showing 100% Pure Vegetarian Restaurants Only'
                  : currentLang === 'MR'
                  ? 'सर्व भोजनालयांमधील शाकाहारी पदार्थ दाखवत आहोत'
                  : currentLang === 'HI'
                  ? 'सभी रेस्तरां के शाकाहारी व्यंजन दिखाए जा रहे हैं'
                  : 'Showing Vegetarian Dishes Across Local Kitchens'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsVegModalOpen(true)}
              className="text-[11px] underline text-green-800 hover:text-green-950 font-extrabold flex-shrink-0 ml-2 cursor-pointer"
            >
              {currentLang === 'MR' ? 'बदला' : currentLang === 'HI' ? 'बदलें' : 'Change'}
            </button>
          </div>
        )}
      </section>

      {/* 3. OFFERS PROMOTIONAL CAROUSEL (BELOW SEARCH & ABOVE CATEGORIES) */}
      <section className="space-y-2">
        <OffersCarousel language={currentLang} onOfferClick={handleOfferClick} />
      </section>

      {/* 4. CATEGORIES SECTION (REALISTIC FOOD PHOTOGRAPHY DISCS) */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="text-base sm:text-xl font-black text-gray-900 tracking-tight">
              {strings.exploreCategories}
            </h2>
          </div>

          {activeCategory !== 'ALL' && (
            <button
              type="button"
              onClick={() => setActiveCategory('ALL')}
              className="text-xs font-bold text-brand-600 hover:text-brand-700 hover:underline cursor-pointer"
            >
              {strings.viewAll}
            </button>
          )}
        </div>

        {/* Scrollable Categories Strip with strict uniform sizing */}
        <div className="flex items-start space-x-3 sm:space-x-5 overflow-x-auto pb-3 pt-1 no-scrollbar select-none">
          {CATEGORIES_DATA.map((cat: CategoryData) => {
            const isSelected = activeCategory === cat.id;
            const categoryName = getCategoryName(cat, currentLang);

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className="w-[76px] sm:w-[88px] flex-shrink-0 flex flex-col items-center group cursor-pointer focus:outline-none transition-transform"
              >
                {/* Fixed-Dimension Image Container (Aspect-Square & Uniform Width/Height) */}
                <div
                  className={`w-[68px] h-[68px] sm:w-[80px] sm:h-[80px] rounded-full p-1 transition-all duration-200 relative flex-shrink-0 ${
                    isSelected
                      ? 'ring-3 ring-brand-500 shadow-md scale-105 bg-white'
                      : 'ring-1 ring-gray-200/90 group-hover:ring-2 group-hover:ring-brand-400 shadow-2xs group-hover:scale-105 bg-white'
                  }`}
                >
                  <div className="w-full h-full rounded-full overflow-hidden bg-gray-100 relative">
                    <img
                      src={cat.imageUrl}
                      alt={categoryName}
                      className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  {isSelected && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-brand-500 rounded-full border-2 border-white shadow-xs" />
                  )}
                </div>

                {/* Fixed-Height Text Container for Exact Vertical Alignment Across All Cards */}
                <div className="mt-2 w-full h-8 flex items-center justify-center text-center px-0.5">
                  <span
                    className={`block text-[11px] sm:text-xs leading-tight transition-colors line-clamp-2 ${
                      isSelected
                        ? 'text-brand-600 font-black'
                        : 'text-gray-800 font-bold group-hover:text-brand-600'
                    }`}
                    title={categoryName}
                  >
                    {categoryName}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. POPULAR / NEARBY FOOD ITEMS (FROM DIFFERENT RESTAURANTS) */}
      <section id="popular-dishes-section" className="space-y-4 pt-1">
        <div className="flex items-center justify-between border-b border-gray-200/60 pb-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight flex items-center space-x-2">
              <span>
                {activeCategory === 'ALL'
                  ? strings.popularFoodHeading
                  : `${strings.dishesInCategoryHeading} ${
                      selectedCategoryObj ? getCategoryName(selectedCategoryObj, currentLang) : ''
                    }`}
              </span>
            </h2>
          </div>

          <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
            {strings.dishesCount(filteredDishes.length)}
          </span>
        </div>

        {/* Dishes Cards Grid */}
        {filteredDishes.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-gray-200 text-center space-y-2 max-w-sm mx-auto">
            <p className="text-xs font-bold text-gray-600">{strings.noDishesFound}</p>
            {activeCategory !== 'ALL' && (
              <button
                type="button"
                onClick={() => setActiveCategory('ALL')}
                className="text-xs font-black text-brand-600 hover:underline"
              >
                {strings.viewAll}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredDishes.slice(0, 12).map((dish) => {
              const dishImage =
                dish.imageUrl || getFoodFallbackImage(dish.name, selectedCategoryObj?.nameEn);
              const inCart = cart?.items.some((i) => i.menuItemId === dish.id);
              const isAdding = addingDishId === dish.id;

              return (
                <div
                  key={dish.id}
                  onClick={() => navigate(`/restaurants/${dish.restaurantId}`)}
                  className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 hover:border-brand-400 hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden group"
                >
                  {/* Dish Image */}
                  <div className="relative h-28 sm:h-36 w-full bg-gray-100 overflow-hidden">
                    <img
                      src={dishImage}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />

                    {/* Veg / Non-Veg Indicator Badge */}
                    <div className="absolute top-2 left-2 bg-white/95 p-1 rounded-md shadow-2xs backdrop-blur-xs">
                      <div
                        className={`w-3.5 h-3.5 border-2 flex items-center justify-center ${
                          dish.isVeg ? 'border-green-600' : 'border-red-600'
                        }`}
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${
                            dish.isVeg ? 'bg-green-600' : 'bg-red-600'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Price Tag Badge */}
                    <div className="absolute bottom-2 right-2 bg-gray-900/90 backdrop-blur-xs text-white px-2 py-0.5 rounded-lg text-xs font-black shadow-xs">
                      ₹{dish.price}
                    </div>
                  </div>

                  {/* Dish Info & Action */}
                  <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-xs sm:text-sm text-gray-900 leading-snug line-clamp-1 group-hover:text-brand-600 transition-colors">
                        {dish.name}
                      </h4>

                      {/* Restaurant info */}
                      <p className="text-[11px] text-gray-500 font-semibold truncate flex items-center space-x-1">
                        <Store className="w-3 h-3 text-brand-500 flex-shrink-0" />
                        <span className="truncate">{dish.restaurantName}</span>
                      </p>
                    </div>

                    {/* Action button */}
                    <div className="pt-1.5 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[11px] text-gray-400 font-medium truncate max-w-[55%]">
                        {dish.restaurantLandmark}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => handleAddDish(dish, e)}
                        disabled={isAdding}
                        className={`px-3 py-1 rounded-xl text-xs font-black shadow-2xs transition-all cursor-pointer flex items-center space-x-1 ${
                          inCart
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-brand-50 text-brand-700 hover:bg-brand-500 hover:text-white'
                        }`}
                      >
                        {isAdding ? (
                          <div className="w-3 h-3 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                        ) : inCart ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>{strings.added}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" />
                            <span>{strings.add}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. RESTAURANTS / KITCHEN DISCOVERY SECTION (REAL DATABASE DATA) */}
      <section id="restaurant-listings" className="space-y-4 pt-3">
        <div className="flex items-center justify-between border-b border-gray-200/60 pb-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight flex items-center space-x-2">
              <Store className="w-5 h-5 text-brand-500" />
              <span>
                {selectedVillage
                  ? `${strings.allKitchensHeading} ${selectedVillage.name}`
                  : strings.nearbyKitchensHeading}
              </span>
            </h2>
          </div>

          <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
            {strings.kitchensCount(restaurants.length)}
          </span>
        </div>

        {/* Listings State Handling */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-3xl border border-gray-100 p-4 shadow-2xs animate-pulse space-y-3"
              >
                <div className="h-40 bg-gray-200 rounded-2xl w-full" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-8 bg-gray-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 p-8 rounded-3xl border border-red-200 text-center space-y-3 max-w-lg mx-auto">
            <p className="text-sm font-bold text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-brand-500 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-brand-600 transition"
            >
              {strings.retry}
            </button>
          </div>
        ) : restaurants.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl border border-gray-200 text-center space-y-3 max-w-md mx-auto my-4 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-orange-100 text-brand-600 flex items-center justify-center mx-auto text-3xl">
              🏘️
            </div>
            <h4 className="font-black text-gray-900 text-base">{strings.noKitchensFound}</h4>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
              {isVegModeActive && (
                <button
                  type="button"
                  onClick={() => setIsVegModeActive(false)}
                  className="w-full sm:w-auto px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  {strings.turnOffVegMode}
                </button>
              )}
              <button
                type="button"
                onClick={openVillageModal}
                className="w-full sm:w-auto px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-xs transition inline-flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{strings.changeVillage}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Polished Modern Restaurant Cards Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {restaurants.map((restaurant) => {
              const businessTypeLabel =
                restaurant.businessType === 'HOME_KITCHEN'
                  ? strings.homeKitchen
                  : restaurant.businessType === 'TIFFIN_SERVICE'
                  ? strings.tiffinService
                  : strings.restaurant;

              return (
                <div
                  key={restaurant.id}
                  onClick={() => navigate(`/restaurants/${restaurant.id}`)}
                  className="bg-white rounded-3xl border border-gray-200/80 hover:border-brand-400 hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden group"
                >
                  {/* Card Top: Banner Image / Food Graphic */}
                  <div className="relative h-44 sm:h-48 w-full bg-gradient-to-br from-amber-100 via-orange-100 to-emerald-100 overflow-hidden">
                    {restaurant.imageBannerUrl ? (
                      <img
                        src={restaurant.imageBannerUrl}
                        alt={restaurant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl group-hover:scale-110 transition-transform duration-300 select-none">
                        <img
                          src={getFoodFallbackImage(restaurant.name, 'thali')}
                          alt={restaurant.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                    )}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

                    {/* Top Floating Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/95 text-gray-900 shadow-2xs backdrop-blur-xs">
                        <span>{businessTypeLabel}</span>
                      </span>

                      {restaurant.pureVeg && (
                        <span className="inline-flex items-center space-x-1 px-2 py-1 rounded-full text-[10px] font-black bg-green-600 text-white shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          <span>{strings.pureVegBadge}</span>
                        </span>
                      )}
                    </div>

                    {/* Bottom Floating Card Header Details */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                      <div className="space-y-0.5 max-w-[70%]">
                        <h3 className="font-black text-lg sm:text-xl text-white tracking-tight drop-shadow-md truncate">
                          {restaurant.name}
                        </h3>
                        <p className="text-[11px] text-orange-100 truncate font-medium flex items-center space-x-1">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{restaurant.landmarkAddress}</span>
                        </p>
                      </div>

                      {/* Rating Badge */}
                      <div className="flex items-center space-x-1 bg-green-600 text-white px-2 py-1 rounded-xl text-xs font-black shadow-sm">
                        <Star className="w-3 h-3 fill-white text-white" />
                        <span>{restaurant.rating || '4.8'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Content & Details */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    {restaurant.description && (
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed font-medium">
                        {restaurant.description}
                      </p>
                    )}

                    {/* Operational Metrics: Delivery time & fee */}
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                      <div className="flex items-center space-x-3">
                        <span className="flex items-center space-x-1 font-bold text-gray-800">
                          <Clock className="w-3.5 h-3.5 text-brand-500" />
                          <span>
                            {restaurant.estimatedDeliveryMinutes || 25} {strings.mins}
                          </span>
                        </span>
                        <span className="flex items-center space-x-1 font-bold text-gray-800">
                          <Bike className="w-3.5 h-3.5 text-brand-500" />
                          <span>
                            ₹{restaurant.deliveryFee || 25} {strings.delivery}
                          </span>
                        </span>
                      </div>

                      <span
                        className={`font-black px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider ${
                          restaurant.isOpen
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {restaurant.isOpen ? strings.openNow : strings.closed}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      </div>

      {/* Veg Mode Settings Modal */}
      <VegModeModal
        isOpen={isVegModalOpen}
        onClose={() => setIsVegModalOpen(false)}
        currentMode={vegOption}
        onApply={handleApplyVegMode}
        language={currentLang}
      />
    </div>
  );
};
