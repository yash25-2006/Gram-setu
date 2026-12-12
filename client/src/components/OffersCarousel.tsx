import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Tag, Sparkles, Flame, Star, Utensils, Award } from 'lucide-react';
import { Language } from '../types/index.ts';

export interface OfferItem {
  id: string;
  badgeEn: string;
  badgeMr: string;
  badgeHi: string;
  badgeType: 'star' | 'flame' | 'utensils' | 'sparkles';
  headlineEn: string;
  headlineMr: string;
  headlineHi: string;
  subtitleEn: string;
  subtitleMr: string;
  subtitleHi: string;
  discountEn: string;
  discountMr: string;
  discountHi: string;
  couponCode: string;
  ctaEn: string;
  ctaMr: string;
  ctaHi: string;
  imageUrl: string;
  bgGradient: string;
  cardTheme: string;
  accentBadge: string;
  glowColor: string;
}

export const DEMO_OFFERS: OfferItem[] = [
  {
    id: 'offer-1',
    badgeEn: 'LOCAL FAVOURITE',
    badgeMr: 'गावरान पसंती',
    badgeHi: 'स्थानीय पसंदीदा',
    badgeType: 'star',
    headlineEn: 'A FEAST FROM AROUND THE CORNER',
    headlineMr: 'तुमच्या गावातील अस्सल चवदार जेवण',
    headlineHi: 'आपके गांव का असली स्वादिष्ट खाना',
    subtitleEn: 'Authentic village thalis & biryanis made with local spices and pure ghee',
    subtitleMr: 'शुद्ध तूप आणि अस्सल मसाल्यांनी बनवलेली गावरान थाळी व बिर्याणी',
    subtitleHi: 'शुद्ध देसी घी और स्थानीय मसालों से तैयार लाजवाब भोजन व बिरयानी',
    discountEn: 'SAVE UP TO 20%',
    discountMr: '२०% पर्यंत सूट',
    discountHi: '२०% तक बचत',
    couponCode: 'GRAMFEAST',
    ctaEn: 'Explore Deals',
    ctaMr: 'ऑफर पहा',
    ctaHi: 'ऑफ़र देखें',
    imageUrl: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80',
    bgGradient: 'from-amber-950 via-orange-900 to-amber-900',
    cardTheme: 'border-amber-500/30 shadow-amber-900/20',
    accentBadge: 'bg-amber-400/90 text-amber-950 border-amber-300',
    glowColor: 'bg-amber-500/20',
  },
  {
    id: 'offer-2',
    badgeEn: 'EVENING SPECIAL',
    badgeMr: 'संध्याकाळ विशेष',
    badgeHi: 'शाम की स्पेशल',
    badgeType: 'flame',
    headlineEn: 'YOUR EVENING JUST GOT TASTIER',
    headlineMr: 'संध्याकाळचा चवदार चहा-नाश्ता',
    headlineHi: 'शाम का गर्मागर्म नाश्ता',
    subtitleEn: 'Hot crispy samosas, spicy vada pav, and steaming kulhad chai',
    subtitleMr: 'कुरकुरीत समोसा, गरमागरम वडापाव आणि खास कडक वाफाळलेला चहा',
    subtitleHi: 'कुरकुरा समोसा, तीखा वड़ा पाव और कुल्हड़ वाली कड़क चाय',
    discountEn: 'HOT SNACK DEALS',
    discountMr: 'गरम नाश्ता ऑफर',
    discountHi: 'गरम नाश्ता ऑफ़र',
    couponCode: 'TASTYDAY',
    ctaEn: 'Order Snacks',
    ctaMr: 'नाश्ता मागवा',
    ctaHi: 'नाश्ता मंगाएं',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
    bgGradient: 'from-orange-950 via-red-950 to-stone-900',
    cardTheme: 'border-orange-500/30 shadow-red-950/20',
    accentBadge: 'bg-orange-400/90 text-orange-950 border-orange-300',
    glowColor: 'bg-orange-500/20',
  },
  {
    id: 'offer-3',
    badgeEn: 'FAMILY FAVOURITE',
    badgeMr: 'कुटुंब स्पेशल',
    badgeHi: 'फैमिली स्पेशल',
    badgeType: 'utensils',
    headlineEn: 'MORE FOOD. MORE TO SHARE.',
    headlineMr: 'मोठी मेजवानी, संपूर्ण कुटुंबासाठी!',
    headlineHi: 'बड़ा स्वाद, पूरे परिवार के लिए!',
    subtitleEn: 'Generous combo platters and thalis perfect for the whole family',
    subtitleMr: 'संपूर्ण कुटुंबासाठी खास तयार केलेले चवदार कॉम्बो व जेवणाचे ताट',
    subtitleHi: 'पूरे परिवार के लिए भरपूर भोजन थालियां और स्पेशल कॉम्बो',
    discountEn: 'FAMILY PACK SAVINGS',
    discountMr: 'फॅमिली कॉम्बो बचत',
    discountHi: 'फैमिली पैक बचत',
    couponCode: 'FAMILY10',
    ctaEn: 'View Feasts',
    ctaMr: 'थाळी निवडा',
    ctaHi: 'थाली चुनें',
    imageUrl: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=80',
    bgGradient: 'from-emerald-950 via-teal-950 to-slate-950',
    cardTheme: 'border-emerald-500/30 shadow-emerald-950/20',
    accentBadge: 'bg-emerald-400/90 text-emerald-950 border-emerald-300',
    glowColor: 'bg-emerald-500/20',
  },
  {
    id: 'offer-4',
    badgeEn: 'SWEET PICK',
    badgeMr: 'गोडधोड विशेष',
    badgeHi: 'मीठी दावत',
    badgeType: 'sparkles',
    headlineEn: 'SAVE ROOM FOR SOMETHING SWEET',
    headlineMr: 'गोड पदार्थांची खास मेजवानी',
    headlineHi: 'मीठे व्यंजनों का असली मज़ा',
    subtitleEn: 'Warm gulab jamuns, fresh jalebi, and handcrafted village sweets',
    subtitleMr: 'रसरशीत गुलाबजाम, कुरकुरीत जिलेबी आणि शुद्ध खव्याचे पेढे',
    subtitleHi: 'रसीले गुलाब जामुन, गरम जलेबी और शुद्ध मावे की देसी मिठाइयां',
    discountEn: 'SWEET CRAVINGS',
    discountMr: 'गोडधोड भेट',
    discountHi: 'मीठा तोहफ़ा',
    couponCode: 'SWEETDAY',
    ctaEn: 'Treat Yourself',
    ctaMr: 'मिठाई मागवा',
    ctaHi: 'मिठाई मंगाएं',
    imageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&auto=format&fit=crop&q=80',
    bgGradient: 'from-rose-950 via-pink-950 to-purple-950',
    cardTheme: 'border-pink-500/30 shadow-pink-950/20',
    accentBadge: 'bg-pink-300/90 text-pink-950 border-pink-200',
    glowColor: 'bg-pink-500/20',
  },
];

interface OffersCarouselProps {
  language?: Language;
  onOfferClick?: (offer: OfferItem) => void;
}

export const OffersCarousel: React.FC<OffersCarouselProps> = ({
  language = 'EN',
  onOfferClick,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Automatically advance every 2 seconds unless paused
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % DEMO_OFFERS.length);
    }, 2000);

    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? DEMO_OFFERS.length - 1 : prev - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % DEMO_OFFERS.length);
  };

  // Touch gesture handling for smooth mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 40;

    if (distance > minSwipeDistance) {
      handleNext();
    } else if (distance < -minSwipeDistance) {
      handlePrev();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  const getLocalizedContent = (offer: OfferItem) => {
    if (language === 'MR') {
      return {
        badge: offer.badgeMr,
        headline: offer.headlineMr,
        subtitle: offer.subtitleMr,
        discount: offer.discountMr,
        cta: offer.ctaMr,
        useCode: 'कोड वापरा',
      };
    }
    if (language === 'HI') {
      return {
        badge: offer.badgeHi,
        headline: offer.headlineHi,
        subtitle: offer.subtitleHi,
        discount: offer.discountHi,
        cta: offer.ctaHi,
        useCode: 'कोड प्रयोग करें',
      };
    }
    return {
      badge: offer.badgeEn,
      headline: offer.headlineEn,
      subtitle: offer.subtitleEn,
      discount: offer.discountEn,
      cta: offer.ctaEn,
      useCode: 'USE CODE',
    };
  };

  const renderBadgeIcon = (type: OfferItem['badgeType']) => {
    switch (type) {
      case 'star':
        return <Star className="w-3 h-3 fill-amber-950 text-amber-950" />;
      case 'flame':
        return <Flame className="w-3 h-3 fill-orange-950 text-orange-950" />;
      case 'utensils':
        return <Utensils className="w-3 h-3 text-emerald-950" />;
      case 'sparkles':
        return <Sparkles className="w-3 h-3 text-pink-950" />;
      default:
        return <Award className="w-3 h-3" />;
    }
  };

  return (
    <div
      className="relative group w-full overflow-hidden rounded-2xl sm:rounded-3xl shadow-md border border-black/10 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        setIsPaused(true);
        handleTouchStart(e);
      }}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => {
        setIsPaused(false);
        handleTouchEnd();
      }}
    >
      {/* Slider Track */}
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {DEMO_OFFERS.map((offer) => {
          const loc = getLocalizedContent(offer);

          return (
            <div
              key={offer.id}
              className="w-full flex-shrink-0 cursor-pointer"
              onClick={() => onOfferClick?.(offer)}
            >
              {/* Fixed Height Container to prevent layout jumps on all screen sizes */}
              <div
                className={`bg-gradient-to-r ${offer.bgGradient} text-white p-4 sm:p-6 h-[250px] sm:h-[220px] md:h-[228px] flex items-center justify-between relative overflow-hidden`}
              >
                {/* Decorative Layered Backdrops */}
                <div
                  className={`absolute -right-16 -top-16 w-64 h-64 rounded-full ${offer.glowColor} blur-3xl pointer-events-none`}
                />
                <div
                  className={`absolute -left-12 -bottom-12 w-48 h-48 rounded-full ${offer.glowColor} blur-2xl pointer-events-none`}
                />
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

                {/* Left Content Column */}
                <div className="relative z-10 space-y-2 max-w-[62%] sm:max-w-[64%] flex flex-col justify-center h-full">
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase border shadow-xs ${offer.accentBadge}`}
                    >
                      {renderBadgeIcon(offer.badgeType)}
                      <span>{loc.badge}</span>
                    </span>

                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-white/15 backdrop-blur-md text-white border border-white/20">
                      {loc.discount}
                    </span>
                  </div>

                  {/* Headline */}
                  <h3 className="text-sm sm:text-xl md:text-2xl font-black text-white tracking-tight leading-tight drop-shadow-md line-clamp-2">
                    {loc.headline}
                  </h3>

                  {/* Subtitle */}
                  <p className="text-[11px] sm:text-xs text-white/80 font-medium line-clamp-1 sm:line-clamp-2 leading-relaxed">
                    {loc.subtitle}
                  </p>

                  {/* Bottom Coupon & CTA Row */}
                  <div className="pt-1 flex flex-wrap items-center gap-2 sm:gap-3">
                    {/* Ticket Styled Coupon Chip */}
                    <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-black/30 backdrop-blur-md border border-dashed border-white/40 text-[11px] font-mono shadow-inner group/code">
                      <Tag className="w-3 h-3 text-amber-300" />
                      <span className="text-[9px] sm:text-[10px] text-white/70 font-sans uppercase font-bold tracking-tight">
                        {loc.useCode}:
                      </span>
                      <span className="font-black text-yellow-300 tracking-wider">
                        {offer.couponCode}
                      </span>
                    </div>

                    {/* CTA Button */}
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-white hover:bg-orange-50 text-gray-950 rounded-xl text-xs font-black shadow-sm transition-transform duration-200 group-hover:scale-105">
                      <span>{loc.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-brand-600" />
                    </span>
                  </div>
                </div>

                {/* Right Food Visual Composition */}
                <div className="relative z-10 flex-shrink-0 w-28 h-28 sm:w-44 sm:h-44 ml-2 flex items-center justify-center">
                  {/* Decorative Food Shape Glow Background */}
                  <div className="absolute inset-0 rounded-full bg-white/10 blur-md transform scale-95" />

                  {/* Curved/Circular Food Platter Container */}
                  <div className="w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-2 border-white/50 ring-4 ring-black/20 transform sm:rotate-2 group-hover:scale-105 group-hover:rotate-0 transition-all duration-300">
                    <img
                      src={offer.imageUrl}
                      alt={loc.headline}
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Left/Right Navigation Arrows */}
      <button
        type="button"
        onClick={handlePrev}
        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-900 items-center justify-center shadow-lg backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-all cursor-pointer z-20 hover:scale-110"
        aria-label="Previous Offer"
      >
        <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
      </button>

      <button
        type="button"
        onClick={handleNext}
        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-900 items-center justify-center shadow-lg backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-all cursor-pointer z-20 hover:scale-110"
        aria-label="Next Offer"
      >
        <ChevronRight className="w-4 h-4 stroke-[2.5]" />
      </button>

      {/* Pagination Pill Indicators */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center space-x-1.5 z-20 bg-black/20 backdrop-blur-xs px-2 py-0.5 rounded-full">
        {DEMO_OFFERS.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex(idx);
            }}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              idx === currentIndex
                ? 'w-5 bg-white shadow-xs'
                : 'w-1.5 bg-white/50 hover:bg-white/80'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
