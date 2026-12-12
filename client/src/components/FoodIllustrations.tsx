import React from 'react';

export const ThaliIllustration: React.FC<{ className?: string }> = ({ className = "w-full h-full" }) => {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Outer Plate Shadow */}
      <circle cx="100" cy="104" r="88" fill="#E2E8F0" opacity="0.6" />
      
      {/* Main Metal Thali Platter */}
      <circle cx="100" cy="100" r="88" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
      <circle cx="100" cy="100" r="82" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1.5" />
      <circle cx="100" cy="100" r="76" fill="#FFFFFF" />

      {/* Subtle Banana Leaf Accent under food */}
      <path
        d="M50 100 C 50 65, 80 50, 120 50 C 145 50, 155 70, 150 105 C 145 140, 115 152, 80 150 C 58 148, 50 125, 50 100 Z"
        fill="#DCFCE7"
        opacity="0.85"
      />
      <path
        d="M60 100 Q 100 96 140 102"
        stroke="#86EFAC"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="2 3"
      />

      {/* Katori 1: Golden Tadka Dal (Top Left) */}
      <g>
        <circle cx="68" cy="72" r="23" fill="#E2E8F0" />
        <circle cx="68" cy="71" r="21" fill="#FEF08A" stroke="#EAB308" strokeWidth="2" />
        <circle cx="68" cy="71" r="17" fill="#FACC15" />
        {/* Tadka spice & tadka mustard seeds */}
        <circle cx="65" cy="68" r="1.5" fill="#78350F" />
        <circle cx="72" cy="72" r="1.2" fill="#78350F" />
        <circle cx="67" cy="75" r="1.5" fill="#DC2626" />
        {/* Coriander leaf */}
        <path d="M68 67 C 66 64, 70 63, 71 66 C 73 63, 75 66, 72 68 Z" fill="#16A34A" />
      </g>

      {/* Katori 2: Paneer / Veg Curry (Top Right) */}
      <g>
        <circle cx="132" cy="72" r="23" fill="#E2E8F0" />
        <circle cx="132" cy="71" r="21" fill="#FFEDD5" stroke="#F97316" strokeWidth="2" />
        <circle cx="132" cy="71" r="17" fill="#EA580C" />
        {/* Paneer Cubes */}
        <rect x="124" y="66" width="6.5" height="6.5" rx="1.5" fill="#FEF3C7" stroke="#FDE68A" strokeWidth="0.8" />
        <rect x="133" y="70" width="7" height="7" rx="1.5" fill="#FEF3C7" stroke="#FDE68A" strokeWidth="0.8" />
        {/* Cream swirl */}
        <path d="M127 75 C 131 77, 137 73, 135 77" stroke="#FFFBEB" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Katori 3: Fresh Mint Chutney (Right Middle) */}
      <g>
        <circle cx="145" cy="115" r="15" fill="#E2E8F0" />
        <circle cx="145" cy="114" r="13.5" fill="#DCFCE7" stroke="#22C55E" strokeWidth="1.5" />
        <circle cx="145" cy="114" r="10.5" fill="#16A34A" />
        <circle cx="145" cy="114" r="3.5" fill="#15803D" />
      </g>

      {/* Steaming Basmati Rice Mound (Bottom Center) */}
      <g>
        <ellipse cx="100" cy="118" rx="26" ry="18" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
        <ellipse cx="100" cy="116" rx="23" ry="15" fill="#FFFFFF" />
        {/* Rice grains texture */}
        <ellipse cx="94" cy="113" rx="2" ry="4" transform="rotate(30 94 113)" fill="#E2E8F0" />
        <ellipse cx="104" cy="112" rx="2" ry="4" transform="rotate(-25 104 112)" fill="#E2E8F0" />
        <ellipse cx="99" cy="118" rx="2" ry="4" transform="rotate(60 99 118)" fill="#E2E8F0" />
        <ellipse cx="108" cy="119" rx="2" ry="4" transform="rotate(-40 108 119)" fill="#E2E8F0" />
        {/* Clove / garnish */}
        <circle cx="100" cy="114" r="2" fill="#78350F" />
        <path d="M100 114 L 100 110" stroke="#78350F" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Soft Phulka / Roti (Bottom Left) */}
      <g>
        {/* Roti 1 (Bottom layer) */}
        <ellipse cx="64" cy="122" rx="22" ry="18" fill="#D97706" opacity="0.4" />
        <ellipse cx="64" cy="120" rx="22" ry="17" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
        
        {/* Roti 2 (Top folded phulka) */}
        <ellipse cx="60" cy="115" rx="20" ry="16" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
        {/* Brown roasted spots on roti */}
        <ellipse cx="54" cy="112" rx="2.5" ry="1.5" fill="#92400E" opacity="0.75" />
        <ellipse cx="63" cy="110" rx="2" ry="1.2" fill="#92400E" opacity="0.7" />
        <ellipse cx="68" cy="116" rx="3" ry="1.8" fill="#92400E" opacity="0.65" />
        <ellipse cx="58" cy="119" rx="2" ry="1" fill="#92400E" opacity="0.6" />
        {/* Ghee shine */}
        <path d="M52 110 Q 60 114 66 112" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
      </g>

      {/* Fresh Green Chilli & Lemon Slice Garnish */}
      <g>
        {/* Green Chilli */}
        <path
          d="M102 82 C 108 81, 114 84, 116 89 C 117 92, 114 94, 110 92 C 105 89, 102 85, 102 82 Z"
          fill="#16A34A"
          stroke="#15803D"
          strokeWidth="1"
        />
        <path d="M102 82 L 99 80" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" />
        {/* Lemon slice */}
        <circle cx="88" cy="85" r="7" fill="#FACC15" stroke="#CA8A04" strokeWidth="1" />
        <circle cx="88" cy="85" r="5" fill="#FEF08A" />
        <path d="M88 80 L 88 90 M 83 85 L 93 85" stroke="#CA8A04" strokeWidth="0.75" />
      </g>

      {/* Gentle Appetizing Steam Swirls */}
      <g stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" opacity="0.4">
        <path d="M96 52 C 94 45, 100 42, 98 35" />
        <path d="M104 50 C 102 43, 108 40, 106 32" />
        <path d="M132 50 C 130 45, 134 40, 132 35" />
      </g>
    </svg>
  );
};

export const KitchenIllustration: React.FC<{ className?: string }> = ({ className = "w-full h-full" }) => {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Background Stove Burner / Base */}
      <ellipse cx="100" cy="155" rx="65" ry="18" fill="#E2E8F0" opacity="0.7" />
      
      {/* Golden Cooking Flame under Kadai */}
      <g>
        {/* Outer Flame Glow */}
        <path
          d="M80 148 C 80 135, 88 128, 92 135 C 95 125, 105 125, 108 135 C 112 128, 120 135, 120 148 C 120 156, 80 156, 80 148 Z"
          fill="#FB923C"
          opacity="0.8"
        />
        {/* Inner Bright Flame */}
        <path
          d="M86 148 C 86 138, 92 132, 96 138 C 98 130, 104 130, 106 138 C 109 132, 114 138, 114 148 C 114 153, 86 153, 86 148 Z"
          fill="#FDE047"
        />
      </g>

      {/* Traditional Indian Kadai / Wok */}
      <g>
        {/* Kadai Handles */}
        <path
          d="M32 94 C 24 94, 24 108, 36 108"
          stroke="#475569"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M168 94 C 176 94, 176 108, 164 108"
          stroke="#475569"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Kadai Outer Body */}
        <path
          d="M36 96 C 42 144, 158 144, 164 96 Z"
          fill="#1E293B"
          stroke="#334155"
          strokeWidth="3"
        />
        {/* Kadai Metallic Rim & Inner Depth */}
        <ellipse cx="100" cy="96" rx="64" ry="18" fill="#0F172A" stroke="#475569" strokeWidth="2.5" />
        
        {/* Sizzling Gravy / Food in Kadai */}
        <ellipse cx="100" cy="98" rx="56" ry="14" fill="#EA580C" />
        <ellipse cx="100" cy="99" rx="48" ry="11" fill="#F97316" />
        
        {/* Simmering vegetables & spices in gravy */}
        <circle cx="82" cy="98" r="4.5" fill="#16A34A" /> {/* Green Peas */}
        <circle cx="94" cy="102" r="3.5" fill="#16A34A" />
        <circle cx="118" cy="98" r="4" fill="#16A34A" />
        <rect x="102" y="94" width="7" height="6" rx="1.5" fill="#FEF3C7" /> {/* Paneer / Veg cube */}
        <rect x="88" y="94" width="6" height="5" rx="1" fill="#FEF3C7" />
        {/* Red chili slice */}
        <path d="M109 101 Q 114 103 113 105" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Chef Wooden Spatula / Ladle */}
      <g transform="rotate(-25 100 100)">
        <path
          d="M85 35 L 85 85 C 85 92, 105 92, 105 85 L 105 35 C 105 30, 85 30, 85 35 Z"
          fill="#B45309"
          stroke="#78350F"
          strokeWidth="1.5"
        />
        {/* Wooden Grain Lines */}
        <path d="M92 40 L 92 80 M 98 45 L 98 75" stroke="#92400E" strokeWidth="1" strokeLinecap="round" />
        <circle cx="95" cy="84" r="2" fill="#EA580C" /> {/* Sauce drip */}
      </g>

      {/* Fresh Herb Garnish & Garlic Cloves on side */}
      <g>
        {/* Fresh Coriander Sprig floating */}
        <path
          d="M58 72 C 54 68, 52 62, 57 60 C 62 58, 65 64, 60 68 C 65 68, 68 64, 70 60"
          stroke="#16A34A"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Fresh Star Anise / Whole spice */}
        <path
          d="M148 64 L 152 70 L 158 70 L 154 74 L 156 80 L 150 76 L 144 80 L 146 74 L 142 70 L 148 70 Z"
          fill="#78350F"
          opacity="0.85"
        />
      </g>

      {/* Delicious Rising Cooking Aroma Swirls */}
      <g stroke="#F97316" strokeWidth="2" strokeLinecap="round" opacity="0.65">
        <path d="M85 70 C 80 58, 90 52, 85 40" />
        <path d="M115 68 C 120 56, 110 50, 118 36" />
        <path d="M100 62 C 95 50, 105 44, 102 32" />
      </g>
    </svg>
  );
};

export const DeliveryIllustration: React.FC<{ className?: string }> = ({ className = "w-full h-full" }) => {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Ground Shadow & Speed Track */}
      <ellipse cx="100" cy="162" rx="75" ry="12" fill="#E2E8F0" opacity="0.6" />
      <path d="M30 162 L 170 162" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" strokeDasharray="12 8" />
      
      {/* Speed Wind / Motion Lines */}
      <g stroke="#10B981" strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <path d="M22 110 L 45 110" />
        <path d="M15 125 L 35 125" />
        <path d="M28 140 L 48 140" />
      </g>

      {/* Delivery Scooter / Bike */}
      <g>
        {/* Rear Wheel */}
        <circle cx="60" cy="144" r="22" fill="#1E293B" stroke="#475569" strokeWidth="3" />
        <circle cx="60" cy="144" r="14" fill="#94A3B8" />
        <circle cx="60" cy="144" r="6" fill="#F1F5F9" />
        
        {/* Front Wheel */}
        <circle cx="145" cy="144" r="22" fill="#1E293B" stroke="#475569" strokeWidth="3" />
        <circle cx="145" cy="144" r="14" fill="#94A3B8" />
        <circle cx="145" cy="144" r="6" fill="#F1F5F9" />

        {/* Scooter Chassis Frame */}
        <path
          d="M60 144 L 88 144 L 108 124 L 132 124 L 145 144"
          stroke="#059669"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Scooter Body Fairing (Fresh Emerald / Green) */}
        <path
          d="M75 136 L 105 136 C 112 136, 118 130, 118 122 L 126 95 C 127 90, 134 88, 138 90 L 146 95 L 140 136 L 120 142 L 75 142 Z"
          fill="#10B981"
        />
        {/* Mudguards */}
        <path d="M42 134 C 45 120, 75 120, 78 134" stroke="#047857" strokeWidth="4" fill="none" />
        <path d="M128 134 C 132 120, 158 120, 162 134" stroke="#047857" strokeWidth="4" fill="none" />

        {/* Handlebar & Headlight */}
        <path d="M126 95 L 136 72" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        <path d="M130 72 L 142 72" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        {/* Bright Headlight Beam */}
        <path d="M142 85 L 152 87 L 142 91 Z" fill="#FEF08A" />
        <path d="M152 87 L 180 82 L 180 96 Z" fill="#FEF08A" opacity="0.35" />

        {/* Scooter Seat */}
        <path d="M78 118 C 78 114, 106 114, 108 120 L 78 122 Z" fill="#1E293B" />
      </g>

      {/* GramSetu Hot Food Delivery Box (Mounted on Rear) */}
      <g>
        {/* Box Drop Shadow */}
        <rect x="42" y="70" width="46" height="46" rx="6" fill="#B45309" opacity="0.3" />
        {/* Insulated Delivery Bag (Warm Saffron / Orange) */}
        <rect x="40" y="68" width="46" height="46" rx="6" fill="#F97316" stroke="#EA580C" strokeWidth="2" />
        {/* Bag Flap & Fastener */}
        <path d="M40 78 L 86 78" stroke="#C2410C" strokeWidth="3" />
        <rect x="58" y="76" width="10" height="7" rx="2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />

        {/* GramSetu Wheat Icon on Delivery Box */}
        <circle cx="63" cy="96" r="10" fill="#FFFFFF" />
        <text x="63" y="100" fontSize="11" textAnchor="middle" fill="#047857" fontWeight="bold">🌾</text>
        
        {/* Thermal Hot Food Indicator / Steam from Delivery Box */}
        <g stroke="#FB923C" strokeWidth="2" strokeLinecap="round" opacity="0.85">
          <path d="M54 58 C 52 52, 56 48, 54 42" />
          <path d="M64 56 C 62 50, 66 46, 64 40" />
          <path d="M74 58 C 72 52, 76 48, 74 42" />
        </g>
      </g>

      {/* Delivery Rider Helmet / Shield Icon Badge */}
      <g>
        <circle cx="112" cy="62" r="14" fill="#065F46" stroke="#10B981" strokeWidth="2" />
        <path d="M104 62 C 104 54, 120 54, 120 62 L 104 62 Z" fill="#047857" />
        {/* Visor Glint */}
        <path d="M114 60 L 124 64" stroke="#6EE7B7" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
};

export const AdminIllustration: React.FC<{ className?: string }> = ({ className = "w-full h-full" }) => {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Base Operational Platter / Board */}
      <rect x="25" y="45" width="150" height="120" rx="16" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
      
      {/* Top Header Bar on Dashboard Platter */}
      <rect x="25" y="45" width="150" height="24" rx="16" fill="#0F172A" />
      <rect x="25" y="57" width="150" height="12" fill="#0F172A" />
      {/* Status dots */}
      <circle cx="40" cy="57" r="3" fill="#EF4444" />
      <circle cx="49" cy="57" r="3" fill="#F59E0B" />
      <circle cx="58" cy="57" r="3" fill="#10B981" />
      {/* Title bar line */}
      <rect x="75" y="55" width="50" height="4" rx="2" fill="#334155" />

      {/* Central Food Operations Cloche (Silver Dome) */}
      <g>
        {/* Cloche Base Tray */}
        <ellipse cx="100" cy="116" rx="42" ry="10" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
        <ellipse cx="100" cy="114" rx="38" ry="8" fill="#F1F5F9" />

        {/* Cloche Dome */}
        <path
          d="M66 114 C 66 84, 134 84, 134 114 Z"
          fill="#334155"
          stroke="#1E293B"
          strokeWidth="2"
        />
        {/* Dome Metallic Highlight */}
        <path
          d="M74 110 C 76 92, 105 88, 114 88"
          stroke="#94A3B8"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Dome Handle Knob */}
        <circle cx="100" cy="82" r="4.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
        <path d="M100 86 L 100 89" stroke="#64748B" strokeWidth="2" />
      </g>

      {/* Live Order Ticket / POS Receipt (Left Side) */}
      <g>
        <rect x="36" y="80" width="34" height="64" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
        {/* Receipt Header & Item Lines */}
        <rect x="41" y="86" width="24" height="3" rx="1" fill="#047857" />
        <rect x="41" y="93" width="18" height="2" rx="1" fill="#94A3B8" />
        <rect x="41" y="98" width="22" height="2" rx="1" fill="#94A3B8" />
        <rect x="41" y="103" width="15" height="2" rx="1" fill="#94A3B8" />
        {/* Green Checkmark for Order Confirmed */}
        <circle cx="53" cy="118" r="6" fill="#DCFCE7" />
        <path d="M50 118 L 52 120 L 56 116" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Jagged paper bottom */}
        <path d="M36 144 L 40 141 L 44 144 L 48 141 L 52 144 L 56 141 L 60 144 L 64 141 L 68 144 L 70 144" stroke="#CBD5E1" strokeWidth="1" fill="none" />
      </g>

      {/* Live Metrics & Analytics Gauges (Right Side) */}
      <g>
        {/* Metrics Card */}
        <rect x="130" y="80" width="34" height="64" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
        
        {/* Mini Bar Chart for Village Order Activity */}
        <rect x="135" y="112" width="4" height="16" rx="1" fill="#10B981" />
        <rect x="142" y="102" width="4" height="26" rx="1" fill="#F97316" />
        <rect x="149" y="96" width="4" height="32" rx="1" fill="#059669" />
        <rect x="156" y="106" width="4" height="22" rx="1" fill="#0EA5E9" />
        
        {/* Live Pulse Dot */}
        <circle cx="157" cy="87" r="3" fill="#10B981" />
        <circle cx="157" cy="87" r="5" fill="#10B981" opacity="0.3" className="animate-ping" />
        <rect x="135" y="86" width="16" height="3" rx="1" fill="#475569" />
      </g>

      {/* Operational Sparkle / Control Badge */}
      <g>
        <circle cx="100" cy="144" r="12" fill="#047857" stroke="#10B981" strokeWidth="1.5" />
        <text x="100" y="148" fontSize="10" textAnchor="middle" fill="#FFFFFF" fontWeight="bold">⚙️</text>
      </g>
    </svg>
  );
};

export const FoodieHeroIllustration: React.FC<{ className?: string }> = ({ className = "w-full h-full" }) => {
  return (
    <svg viewBox="0 0 320 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="biryaniPotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="50%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id="saffronRiceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
        <linearGradient id="samosaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="70%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>

      {/* Warm Ambient Glow in Background */}
      <ellipse cx="160" cy="120" rx="140" ry="90" fill="url(#glowGrad)" />

      {/* Decorative Food Doodles / Stars in Background */}
      <g fill="#FDE68A" opacity="0.6">
        <path d="M45 40 L48 48 L56 50 L50 55 L52 63 L45 58 L38 63 L40 55 L34 50 L42 48 Z" transform="scale(0.5)" />
        <path d="M280 30 L283 38 L291 40 L285 45 L287 53 L280 48 L273 53 L275 45 L269 40 L277 38 Z" transform="scale(0.6)" />
        <circle cx="290" cy="90" r="2.5" />
        <circle cx="28" cy="130" r="3" />
        <circle cx="70" cy="30" r="2" />
        <circle cx="240" cy="25" r="2.5" />
      </g>

      {/* Ground Shadow for all dishes */}
      <ellipse cx="160" cy="188" rx="130" ry="18" fill="#022C22" opacity="0.6" />

      {/* 1. CENTRAL ATTRACTION: TRADITIONAL HANDI / DUM BIRYANI POT */}
      <g>
        {/* Pot Base Body */}
        <ellipse cx="155" cy="180" rx="45" ry="12" fill="#78350F" opacity="0.8" />
        <path
          d="M110 120 C 105 160, 130 180, 155 180 C 180 180, 205 160, 200 120 Z"
          fill="url(#biryaniPotGrad)"
          stroke="#451A03"
          strokeWidth="2.5"
        />
        {/* Pot Clay Rim */}
        <ellipse cx="155" cy="120" rx="46" ry="13" fill="#92400E" stroke="#78350F" strokeWidth="2" />
        <ellipse cx="155" cy="119" rx="42" ry="10" fill="#78350F" />

        {/* Steaming Saffron Basmati Rice Mound */}
        <ellipse cx="155" cy="114" rx="38" ry="12" fill="url(#saffronRiceGrad)" />
        
        {/* Fried Onions (Birista) & Spices on Rice */}
        <ellipse cx="140" cy="112" rx="4" ry="1.5" fill="#78350F" />
        <ellipse cx="162" cy="110" rx="5" ry="1.8" fill="#78350F" />
        <ellipse cx="152" cy="116" rx="6" ry="2" fill="#9A3412" />
        <ellipse cx="170" cy="114" rx="4" ry="1.5" fill="#78350F" />
        
        {/* Fresh Green Mint / Coriander Leaves */}
        <path d="M153 104 C 148 100, 150 96, 155 98 C 158 96, 162 100, 156 106 Z" fill="#22C55E" />
        <path d="M147 107 C 144 105, 146 102, 150 104 Z" fill="#16A34A" />

        {/* Juicy Tender Kebab / Paneer piece */}
        <rect x="132" y="108" width="10" height="8" rx="2" fill="#EA580C" stroke="#C2410C" strokeWidth="0.8" />
      </g>

      {/* 2. LEFT SIDE: AUTHENTIC MAHARASHTRIAN THALI PLATTER */}
      <g transform="translate(-15, 10)">
        {/* Metal Plate Base */}
        <ellipse cx="75" cy="165" rx="50" ry="22" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
        <ellipse cx="75" cy="163" rx="45" ry="19" fill="#F8FAFC" />

        {/* Katori 1: Golden Tadka Dal */}
        <circle cx="55" cy="155" r="14" fill="#FEF08A" stroke="#EAB308" strokeWidth="1.5" />
        <circle cx="55" cy="155" r="11" fill="#FACC15" />
        <circle cx="53" cy="153" r="1.5" fill="#78350F" />
        <circle cx="57" cy="156" r="1.2" fill="#DC2626" />

        {/* Katori 2: Paneer Masala Gravy */}
        <circle cx="85" cy="152" r="14" fill="#FFEDD5" stroke="#F97316" strokeWidth="1.5" />
        <circle cx="85" cy="152" r="11" fill="#EA580C" />
        <rect x="81" y="148" width="5" height="5" rx="1" fill="#FEF3C7" />

        {/* Soft Folded Wheat Phulka / Roti */}
        <ellipse cx="68" cy="172" rx="18" ry="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
        <ellipse cx="64" cy="170" rx="2" ry="1" fill="#92400E" opacity="0.7" />
        <ellipse cx="73" cy="173" rx="2.5" ry="1" fill="#92400E" opacity="0.6" />
      </g>

      {/* 3. RIGHT SIDE: CRISPY GOLDEN SAMOSAS & CHUTNEY */}
      <g transform="translate(15, 10)">
        {/* Serving Leaf / Dish */}
        <ellipse cx="235" cy="168" rx="46" ry="18" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="1.2" />

        {/* Samosa 1 (Crispy Golden Triangular Treat) */}
        <path
          d="M210 170 L230 132 C233 128, 239 128, 242 132 L260 170 C262 174, 258 178, 252 176 L216 176 C211 176, 208 172, 210 170 Z"
          fill="url(#samosaGrad)"
          stroke="#78350F"
          strokeWidth="1.5"
        />
        {/* Crispy golden crust fold marks */}
        <path d="M236 136 L236 172" stroke="#92400E" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
        <ellipse cx="225" cy="158" rx="2" ry="1.2" fill="#78350F" opacity="0.5" />
        <ellipse cx="248" cy="162" rx="2.5" ry="1.5" fill="#78350F" opacity="0.5" />

        {/* Samosa 2 (Peeking behind) */}
        <path
          d="M245 168 L262 138 C264 135, 269 135, 271 138 L285 168 Z"
          fill="#D97706"
          stroke="#92400E"
          strokeWidth="1.2"
          opacity="0.9"
        />

        {/* Mint Chutney Bowl */}
        <circle cx="212" cy="172" r="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
        <circle cx="212" cy="172" r="8" fill="#16A34A" />
        <circle cx="212" cy="172" r="3" fill="#15803D" />
      </g>

      {/* 4. STEAMING KULHAD CHAI / LASSI (Top Right Corner) */}
      <g transform="translate(195, 25)">
        {/* Terracotta Clay Kulhad */}
        <path
          d="M35 55 L38 85 C39 90, 51 90, 52 85 L55 55 Z"
          fill="#9A3412"
          stroke="#7C2D12"
          strokeWidth="1.5"
        />
        <ellipse cx="45" cy="55" rx="10" ry="3.5" fill="#EA580C" stroke="#7C2D12" strokeWidth="1" />
        <ellipse cx="45" cy="55" rx="8" ry="2.5" fill="#FED7AA" /> {/* Spiced Karak Chai / Malai */}

        {/* Cardamom / Saffron strand */}
        <circle cx="44" cy="55" r="1" fill="#78350F" />
        <circle cx="47" cy="54" r="0.8" fill="#DC2626" />
      </g>

      {/* 5. APPETIZING STEAM AROMA SWIRLS (Rising elegantly from hot food) */}
      <g stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
        <path d="M142 95 C 138 80, 148 70, 142 55 C 138 45, 145 35, 140 25" />
        <path d="M158 92 C 164 78, 154 68, 160 52 C 164 42, 156 32, 162 20" />
        <path d="M172 96 C 178 82, 170 72, 176 58 C 180 48, 172 38, 178 28" />
        <path d="M240 50 C 238 42, 244 36, 240 28" strokeWidth="1.8" />
      </g>
    </svg>
  );
};

export const HungryFoodieCartoon: React.FC<{ className?: string }> = ({ className = "w-full h-full" }) => {
  return (
    <svg viewBox="0 0 340 260" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <radialGradient id="cartoonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#D97706" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFEDD5" />
          <stop offset="100%" stopColor="#FED7AA" />
        </linearGradient>
        <linearGradient id="cheeksGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="hatGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
        <linearGradient id="bibGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#FACC15" />
        </linearGradient>
        <linearGradient id="forkSpoonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>

      {/* Warm Ambient Food Glow behind character */}
      <circle cx="170" cy="130" r="120" fill="url(#cartoonGlow)" />

      {/* Floating Snack Doodles in background (Decorative with low opacity) */}
      <g opacity="0.7">
        {/* Floating Mini Pizza Slice (Top Left) */}
        <g transform="translate(20, 30) rotate(-15)">
          <path d="M10 35 L30 10 L45 35 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          <path d="M9 35 C20 40, 35 40, 46 35" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          <circle cx="28" cy="22" r="3" fill="#DC2626" />
          <circle cx="20" cy="30" r="2.5" fill="#16A34A" />
          <circle cx="34" cy="31" r="2.8" fill="#DC2626" />
        </g>

        {/* Floating Mini Burger (Top Right) */}
        <g transform="translate(275, 45) rotate(15)">
          {/* Top Bun */}
          <path d="M5 20 C5 10, 35 10, 35 20 Z" fill="#D97706" stroke="#92400E" strokeWidth="1.2" />
          {/* Sesame seeds */}
          <ellipse cx="14" cy="14" rx="1.2" ry="0.6" fill="#FEF3C7" />
          <ellipse cx="24" cy="13" rx="1.2" ry="0.6" fill="#FEF3C7" />
          <ellipse cx="20" cy="17" rx="1.2" ry="0.6" fill="#FEF3C7" />
          {/* Lettuce */}
          <path d="M3 21 Q10 23 20 21 Q30 23 37 21" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" />
          {/* Patty */}
          <rect x="5" y="23" width="30" height="4" rx="1.5" fill="#78350F" />
          {/* Bottom Bun */}
          <path d="M6 28 C6 32, 34 32, 34 28 Z" fill="#D97706" />
        </g>

        {/* Floating Sweet Samosa (Left Middle) */}
        <g transform="translate(15, 120) rotate(25)">
          <path d="M10 28 L24 5 L38 28 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="24" cy="18" r="1.5" fill="#92400E" />
        </g>

        {/* Twinkling Appetite Stars */}
        <g fill="#FDE68A">
          <path d="M75 25 L77 31 L83 33 L78 37 L80 43 L75 39 L70 43 L72 37 L67 33 L73 31 Z" transform="scale(0.6)" />
          <path d="M290 125 L292 131 L298 133 L293 137 L295 143 L290 139 L285 143 L287 137 L282 133 L288 131 Z" transform="scale(0.55)" />
          <circle cx="105" cy="20" r="3" />
          <circle cx="245" cy="25" r="2.5" />
          <circle cx="315" cy="95" r="2.8" />
        </g>
      </g>

      {/* Ground Platter Shadow */}
      <ellipse cx="170" cy="235" rx="120" ry="16" fill="#022C22" opacity="0.7" />

      {/* ========================================================================= */}
      {/* 1. HUNGRY FOODIE CHARACTER (HEAD, EXPRESSION, CHEF HAT, ARMS & BIB) */}
      {/* ========================================================================= */}
      <g>
        {/* Character Body / Shoulders */}
        <path
          d="M105 210 C105 160, 235 160, 235 210 Z"
          fill="#047857"
          stroke="#064E3B"
          strokeWidth="2.5"
        />

        {/* Yellow Foodie Bib */}
        <path
          d="M130 160 C130 195, 210 195, 210 160 Z"
          fill="url(#bibGrad)"
          stroke="#D97706"
          strokeWidth="2"
        />
        {/* Bib pattern / fork & spoon motif */}
        <path d="M165 170 L165 186 M162 170 L168 170" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="175" cy="174" rx="3" ry="4" fill="#B45309" />
        <path d="M175 178 L175 186" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />

        {/* Character Head */}
        <circle cx="170" cy="115" r="48" fill="url(#skinGrad)" stroke="#FDBA74" strokeWidth="2.5" />

        {/* Cute Ears */}
        <ellipse cx="120" cy="115" rx="8" ry="11" fill="url(#skinGrad)" stroke="#FDBA74" strokeWidth="2" />
        <ellipse cx="220" cy="115" rx="8" ry="11" fill="url(#skinGrad)" stroke="#FDBA74" strokeWidth="2" />

        {/* Rosy Blush Cheeks */}
        <circle cx="140" cy="122" r="10" fill="url(#cheeksGrad)" />
        <circle cx="200" cy="122" r="10" fill="url(#cheeksGrad)" />

        {/* Big Joyful Expressive Eyes (Looking down at the food excitedly) */}
        <g>
          {/* Left Eye */}
          <ellipse cx="150" cy="104" rx="10" ry="13" fill="#1E293B" />
          <circle cx="147" cy="100" r="4" fill="#FFFFFF" /> {/* Catchlight 1 */}
          <circle cx="153" cy="107" r="1.8" fill="#FFFFFF" /> {/* Catchlight 2 */}
          {/* Left Eyebrow (Excited raised curve) */}
          <path d="M140 88 C144 82, 156 82, 160 88" stroke="#78350F" strokeWidth="3" strokeLinecap="round" fill="none" />

          {/* Right Eye */}
          <ellipse cx="190" cy="104" rx="10" ry="13" fill="#1E293B" />
          <circle cx="187" cy="100" r="4" fill="#FFFFFF" />
          <circle cx="193" cy="107" r="1.8" fill="#FFFFFF" />
          {/* Right Eyebrow */}
          <path d="M180 88 C184 82, 196 82, 200 88" stroke="#78350F" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>

        {/* Cute Hungry Mouth (Big Happy Smile + Licking Lips Tongue) */}
        <g>
          <path
            d="M152 124 C152 142, 188 142, 188 124 Z"
            fill="#881337"
            stroke="#4C0519"
            strokeWidth="2"
          />
          {/* Playful Pink Tongue */}
          <path
            d="M162 132 C162 144, 182 144, 180 132 Z"
            fill="#FB7185"
          />
          {/* Upper teeth glint */}
          <path d="M158 124 Q170 128 182 124" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* Fluffy White Chef Hat (Toque) */}
        <g>
          <path
            d="M128 78 C115 50, 140 30, 155 42 C165 25, 185 25, 195 40 C210 32, 230 52, 212 78 Z"
            fill="url(#hatGrad)"
            stroke="#CBD5E1"
            strokeWidth="2.5"
          />
          {/* Hat band */}
          <rect x="130" y="70" width="80" height="14" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="132" y="72" width="76" height="4" rx="1" fill="#10B981" />
        </g>

        {/* Excited Raised Hands holding Fork & Spoon */}
        {/* Left Hand with Shiny Fork */}
        <g transform="translate(68, 120)">
          <circle cx="28" cy="45" r="12" fill="url(#skinGrad)" stroke="#FDBA74" strokeWidth="2" />
          {/* Shiny Fork */}
          <path d="M28 45 L15 15 M10 15 L20 15 M10 5 L10 15 M15 5 L15 15 M20 5 L20 15" stroke="url(#forkSpoonGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="15" cy="15" r="1.5" fill="#FFFFFF" />
        </g>

        {/* Right Hand with Golden Spoon */}
        <g transform="translate(232, 120)">
          <circle cx="12" cy="45" r="12" fill="url(#skinGrad)" stroke="#FDBA74" strokeWidth="2" />
          {/* Shiny Spoon */}
          <path d="M12 45 L25 15" stroke="url(#forkSpoonGrad)" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="28" cy="10" rx="8" ry="11" transform="rotate(25 28 10)" fill="url(#forkSpoonGrad)" stroke="#94A3B8" strokeWidth="1.5" />
          <ellipse cx="28" cy="10" rx="5" ry="7" transform="rotate(25 28 10)" fill="#FFFFFF" opacity="0.6" />
        </g>
      </g>

      {/* ========================================================================= */}
      {/* 2. DELICIOUS STEAMING FOOD PLATTER IN FRONT OF CHARACTER */}
      {/* ========================================================================= */}
      <g>
        {/* Platter Plate */}
        <ellipse cx="170" cy="210" rx="85" ry="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <ellipse cx="170" cy="208" rx="76" ry="19" fill="#FEF3C7" stroke="#FDE68A" strokeWidth="1.5" />

        {/* Steaming Saffron Dum Biryani Bowl */}
        <g transform="translate(130, 182)">
          <ellipse cx="40" cy="22" rx="36" ry="14" fill="#EA580C" stroke="#C2410C" strokeWidth="1.5" />
          <ellipse cx="40" cy="18" rx="32" ry="11" fill="#F59E0B" />
          {/* Saffron & Spices */}
          <ellipse cx="32" cy="17" rx="3" ry="1.2" fill="#78350F" />
          <ellipse cx="48" cy="16" rx="4" ry="1.5" fill="#78350F" />
          <circle cx="42" cy="14" r="2.5" fill="#22C55E" /> {/* Mint leaf */}
          <circle cx="38" cy="15" r="2" fill="#16A34A" />
        </g>

        {/* Golden Crispy Samosa (Left of Platter) */}
        <g transform="translate(100, 185) rotate(-10)">
          <path d="M10 24 L25 2 L38 24 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          <path d="M25 4 L25 22" stroke="#D97706" strokeWidth="1.2" />
        </g>

        {/* Fresh Green Mint Chutney Cup */}
        <circle cx="95" cy="212" r="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
        <circle cx="95" cy="212" r="8" fill="#16A34A" />
        <circle cx="95" cy="212" r="3" fill="#15803D" />

        {/* Paneer Tikka / Kebab Skewer (Right of Platter) */}
        <g transform="translate(205, 188) rotate(15)">
          <line x1="0" y1="12" x2="35" y2="12" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
          <rect x="6" y="7" width="8" height="10" rx="2" fill="#EA580C" />
          <rect x="16" y="7" width="8" height="10" rx="2" fill="#16A34A" />
          <rect x="26" y="7" width="8" height="10" rx="2" fill="#EA580C" />
        </g>

        {/* Enticing Rising Steam Swirls (Food Aroma) */}
        <g stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" opacity="0.8">
          <path d="M145 175 C140 160, 150 150, 145 138" />
          <path d="M170 172 C175 158, 165 148, 172 135" />
          <path d="M192 176 C198 162, 190 152, 196 140" />
        </g>
      </g>
    </svg>
  );
};

export const CookingHeroAnimation: React.FC<{ className?: string }> = ({ className = "w-full h-full" }) => {
  return (
    <svg viewBox="0 0 320 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <style>{`
        @keyframes panTossMotion {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          30% { transform: translate(0, -6px) rotate(-3deg); }
          45% { transform: translate(0, 3px) rotate(2deg); }
          75% { transform: translate(0, -2px) rotate(-1deg); }
        }
        @keyframes flameFlickerA {
          0%, 100% { transform: scale(1, 1) translateY(0); opacity: 0.9; }
          35% { transform: scale(1.08, 1.15) translateY(-3px); opacity: 1; }
          70% { transform: scale(0.95, 0.92) translateY(1px); opacity: 0.85; }
        }
        @keyframes flameFlickerB {
          0%, 100% { transform: scale(1, 1) translateY(0); opacity: 0.85; }
          45% { transform: scale(1.12, 1.22) translateY(-4px); opacity: 1; }
          80% { transform: scale(0.92, 0.9) translateY(2px); opacity: 0.8; }
        }
        @keyframes tossTomatoPiece {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          38% { transform: translate(-10px, -46px) rotate(48deg); }
          75% { transform: translate(-3px, -12px) rotate(16deg); }
        }
        @keyframes tossCapsicumPiece {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          42% { transform: translate(14px, -52px) rotate(-65deg); }
          80% { transform: translate(5px, -15px) rotate(-22deg); }
        }
        @keyframes tossOnionRing {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          35% { transform: translate(-20px, -40px) rotate(-45deg); }
          72% { transform: translate(-7px, -9px) rotate(-12deg); }
        }
        @keyframes tossCarrotPiece {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          45% { transform: translate(8px, -48px) rotate(70deg); }
          82% { transform: translate(2px, -14px) rotate(24deg); }
        }
        @keyframes tossHerbLeaf {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          40% { transform: translate(18px, -36px) rotate(90deg); }
          78% { transform: translate(6px, -8px) rotate(30deg); }
        }
        @keyframes steamFloat {
          0% { transform: translateY(0) scale(0.85); opacity: 0; }
          30% { opacity: 0.7; }
          100% { transform: translateY(-28px) scale(1.2); opacity: 0; }
        }
        @keyframes oilSparkle {
          0%, 100% { transform: scale(0); opacity: 0; }
          35% { transform: scale(1.2); opacity: 1; }
          70% { transform: scale(0.5); opacity: 0.4; }
        }

        .anim-pan {
          animation: panTossMotion 2.4s ease-in-out infinite;
          transform-origin: 140px 165px;
        }
        .anim-flame-a {
          animation: flameFlickerA 1.6s ease-in-out infinite;
          transform-origin: 140px 190px;
        }
        .anim-flame-b {
          animation: flameFlickerB 1.3s ease-in-out infinite;
          transform-origin: 140px 190px;
        }
        .anim-tomato {
          animation: tossTomatoPiece 2.4s cubic-bezier(0.25, 1, 0.5, 1) infinite;
          transform-origin: 110px 135px;
        }
        .anim-capsicum {
          animation: tossCapsicumPiece 2.4s cubic-bezier(0.25, 1, 0.5, 1) infinite;
          transform-origin: 165px 130px;
        }
        .anim-onion {
          animation: tossOnionRing 2.4s cubic-bezier(0.25, 1, 0.5, 1) infinite;
          transform-origin: 95px 145px;
        }
        .anim-carrot {
          animation: tossCarrotPiece 2.4s cubic-bezier(0.25, 1, 0.5, 1) infinite;
          transform-origin: 140px 135px;
        }
        .anim-herb {
          animation: tossHerbLeaf 2.4s cubic-bezier(0.25, 1, 0.5, 1) infinite;
          transform-origin: 175px 140px;
        }
        .anim-steam-1 {
          animation: steamFloat 2s ease-out infinite;
          transform-origin: 120px 120px;
        }
        .anim-steam-2 {
          animation: steamFloat 2.3s ease-out 0.8s infinite;
          transform-origin: 155px 120px;
        }
        .anim-sparkle {
          animation: oilSparkle 1.8s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .anim-pan,
          .anim-flame-a,
          .anim-flame-b,
          .anim-tomato,
          .anim-capsicum,
          .anim-onion,
          .anim-carrot,
          .anim-herb,
          .anim-steam-1,
          .anim-steam-2,
          .anim-sparkle {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      <defs>
        <radialGradient id="cookGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#EA580C" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="panMetal" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="60%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="panHandleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="50%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
        <linearGradient id="fireOuter" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="50%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="fireInner" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="70%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id="tomatoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id="capsicumGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
        <linearGradient id="onionGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E879F9" />
          <stop offset="50%" stopColor="#C026D3" />
          <stop offset="100%" stopColor="#701A75" />
        </linearGradient>
        <linearGradient id="carrotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
      </defs>

      {/* Warm Ambient Glow behind frying pan */}
      <ellipse cx="140" cy="145" rx="110" ry="75" fill="url(#cookGlow)" />

      {/* Ground Shadow */}
      <ellipse cx="140" cy="205" rx="90" ry="12" fill="#064E3B" opacity="0.6" />

      {/* ========================================================================= */}
      {/* 1. VIBRANT SIZZLING FLAMES BENEATH THE PAN */}
      {/* ========================================================================= */}
      <g className="anim-flame-a">
        {/* Outer Orange/Red Licking Flame Base */}
        <path
          d="M85 188 C85 170, 95 160, 102 170 C108 152, 122 150, 128 165 C135 145, 150 148, 156 168 C164 154, 178 160, 182 174 C188 166, 198 172, 195 188 C192 196, 85 196, 85 188 Z"
          fill="url(#fireOuter)"
          opacity="0.9"
        />
      </g>
      <g className="anim-flame-b">
        {/* Inner Intense Golden / White Flame Cores */}
        <path
          d="M98 188 C98 176, 106 168, 112 176 C116 162, 128 162, 134 172 C140 158, 150 160, 154 174 C160 165, 170 170, 172 180 C176 174, 184 178, 182 188 Z"
          fill="url(#fireInner)"
        />
        <circle cx="120" cy="180" r="3" fill="#FFFFFF" opacity="0.8" />
        <circle cx="148" cy="176" r="3.5" fill="#FFFFFF" opacity="0.8" />
      </g>

      {/* ========================================================================= */}
      {/* 2. CHEF'S FRYING PAN / WOK (BOWL, RIM, INNER GRAVY BASE & HANDLE) */}
      {/* ========================================================================= */}
      <g className="anim-pan">
        {/* Sleek Wooden Pan Handle (Extending to the left) */}
        <g>
          {/* Handle shadow / depth */}
          <path
            d="M82 156 L26 138 C21 136, 18 142, 22 146 L76 168 Z"
            fill="#451A03"
          />
          {/* Handle main grip */}
          <path
            d="M80 154 L24 136 C20 135, 18 140, 21 144 L74 165 Z"
            fill="url(#panHandleGrad)"
            stroke="#292524"
            strokeWidth="1.2"
          />
          {/* Handle metal ferrule / rivets */}
          <ellipse cx="74" cy="158" rx="4" ry="7" transform="rotate(-20 74 158)" fill="#94A3B8" stroke="#475569" strokeWidth="1" />
          <circle cx="36" cy="142" r="2.5" fill="#D97706" />
          <circle cx="50" cy="148" r="2.5" fill="#D97706" />
        </g>

        {/* Pan Outer Body (Deep Curved Wok Bottom) */}
        <path
          d="M75 152 C78 190, 202 190, 205 152 Z"
          fill="url(#panMetal)"
          stroke="#0F172A"
          strokeWidth="2.5"
        />

        {/* Pan Metallic Rim & Depth */}
        <ellipse cx="140" cy="152" rx="65" ry="18" fill="#1E293B" stroke="#475569" strokeWidth="2.5" />
        <ellipse cx="140" cy="153" rx="60" ry="15" fill="#0F172A" />

        {/* Sizzling Hot Butter / Curry Base in Pan */}
        <ellipse cx="140" cy="155" rx="52" ry="12" fill="#D97706" opacity="0.9" />
        <ellipse cx="140" cy="156" rx="45" ry="9" fill="#F59E0B" />

        {/* Sizzling in-pan spices & peas */}
        <circle cx="120" cy="156" r="3" fill="#16A34A" />
        <circle cx="155" cy="157" r="2.5" fill="#16A34A" />
        <circle cx="138" cy="158" r="2.8" fill="#DC2626" />
        <rect x="145" y="154" width="5" height="4" rx="1" fill="#FEF3C7" />
        <circle cx="128" cy="154" r="1.5" fill="#78350F" />
        <circle cx="162" cy="155" r="1.5" fill="#78350F" />

        {/* Pan Rim Glint / Highlight */}
        <path
          d="M85 155 C100 162, 175 162, 195 155"
          stroke="#64748B"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* ========================================================================= */}
      {/* 3. DYNAMIC TOSSING VEGETABLES (FLYING IN THE AIR) */}
      {/* ========================================================================= */}

      {/* 🍅 Fresh Tomato Slice / Wedge (Top Left Flight) */}
      <g className="anim-tomato">
        <g transform="translate(102, 120)">
          {/* Outer red tomato skin arc */}
          <path
            d="M0 16 C0 6, 14 -2, 22 2 C30 6, 32 20, 24 24 C16 28, 0 24, 0 16 Z"
            fill="url(#tomatoGrad)"
            stroke="#991B1B"
            strokeWidth="1.2"
          />
          {/* Inner juicy seed pulp */}
          <path
            d="M4 15 C4 8, 14 3, 20 6 C24 8, 25 18, 20 20 C14 22, 4 20, 4 15 Z"
            fill="#FEF2F2"
            opacity="0.95"
          />
          <path
            d="M6 14 C6 9, 13 6, 17 8 C20 10, 20 16, 17 18 C13 19, 6 18, 6 14 Z"
            fill="#EF4444"
          />
          {/* Golden seeds */}
          <ellipse cx="10" cy="12" rx="2" ry="1.2" transform="rotate(-20 10 12)" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.5" />
          <ellipse cx="15" cy="14" rx="2" ry="1.2" transform="rotate(25 15 14)" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.5" />
        </g>
      </g>

      {/* 🫑 Crisp Green Bell Pepper / Capsicum Strip (Top Right Flight) */}
      <g className="anim-capsicum">
        <g transform="translate(155, 115)">
          {/* Curved crunchy capsicum baton */}
          <path
            d="M0 18 C4 8, 18 2, 26 8 C22 14, 12 16, 6 24 C2 24, -2 22, 0 18 Z"
            fill="url(#capsicumGrad)"
            stroke="#166534"
            strokeWidth="1.2"
          />
          {/* Shiny green highlight */}
          <path
            d="M3 16 C7 9, 17 5, 23 9"
            stroke="#86EFAC"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Inner pale flesh */}
          <path
            d="M6 21 C10 16, 18 13, 22 10"
            stroke="#DCFCE7"
            strokeWidth="1"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </g>

      {/* 🧅 Sliced Purple / Red Onion Ring (Left Mid Flight) */}
      <g className="anim-onion">
        <g transform="translate(85, 130)">
          {/* Outer purple onion ring layer */}
          <ellipse cx="16" cy="14" rx="15" ry="10" transform="rotate(-25 16 14)" fill="none" stroke="url(#onionGrad)" strokeWidth="3" />
          {/* Inner crisp white ring layer */}
          <ellipse cx="16" cy="14" rx="12" ry="7.5" transform="rotate(-25 16 14)" fill="none" stroke="#FDF4FF" strokeWidth="1.8" />
          {/* Central hollow core */}
          <ellipse cx="16" cy="14" rx="8" ry="4.5" transform="rotate(-25 16 14)" fill="#FAF5FF" opacity="0.4" />
        </g>
      </g>

      {/* 🥕 Vibrant Orange Carrot Baton / Slices (Right Mid Flight) */}
      <g className="anim-carrot">
        <g transform="translate(132, 118)">
          {/* Carrot Slice 1 */}
          <ellipse cx="12" cy="12" rx="9" ry="6" transform="rotate(35 12 12)" fill="url(#carrotGrad)" stroke="#9A3412" strokeWidth="1.2" />
          <ellipse cx="12" cy="12" rx="5" ry="3" transform="rotate(35 12 12)" fill="#FED7AA" stroke="#EA580C" strokeWidth="0.8" />
          {/* Carrot Stick 2 */}
          <rect x="2" y="2" width="14" height="4.5" rx="2" transform="rotate(-15 2 2)" fill="#EA580C" stroke="#7C2D12" strokeWidth="0.8" />
        </g>
      </g>

      {/* 🌿 Fresh Coriander / Herb Sprig (Top Right Flight) */}
      <g className="anim-herb">
        <g transform="translate(168, 128)">
          <path d="M0 12 Q8 6 16 2" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <circle cx="16" cy="2" r="3" fill="#22C55E" />
          <circle cx="11" cy="4" r="2.5" fill="#16A34A" />
          <circle cx="8" cy="8" r="2.5" fill="#22C55E" />
        </g>
      </g>

      {/* ========================================================================= */}
      {/* 4. SIZZLING HEAT PARTICLES, OIL DROPS & AROMA STEAM */}
      {/* ========================================================================= */}
      {/* Steam Ribbon 1 */}
      <g className="anim-steam-1">
        <path
          d="M115 130 C110 115, 125 105, 118 90 C114 80, 122 70, 116 55"
          stroke="#FDE68A"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.75"
        />
      </g>
      {/* Steam Ribbon 2 */}
      <g className="anim-steam-2">
        <path
          d="M150 128 C156 112, 142 102, 150 88 C155 78, 146 68, 152 52"
          stroke="#FEF08A"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />
      </g>

      {/* Sizzling golden sparkles */}
      <g className="anim-sparkle">
        <circle cx="108" cy="115" r="2" fill="#FEF08A" />
        <circle cx="178" cy="120" r="1.8" fill="#FEF08A" />
        <circle cx="140" cy="98" r="2.2" fill="#FDE047" />
        <circle cx="125" cy="132" r="1.5" fill="#FFFFFF" />
        <circle cx="160" cy="136" r="1.5" fill="#FFFFFF" />
      </g>
    </svg>
  );
};

export const DeliveryRiderRoadAnimation: React.FC<{ className?: string }> = ({ className = "w-full h-full" }) => {
  return (
    <svg viewBox="0 0 380 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <style>{`
        @keyframes roadDashMove {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -48; }
        }
        @keyframes riderBobbing {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-3.5px) rotate(0.8deg); }
        }
        @keyframes wheelRotating {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes speedLineFlow {
          0% { transform: translateX(0); opacity: 0; }
          40% { opacity: 0.75; }
          100% { transform: translateX(-40px); opacity: 0; }
        }
        @keyframes headlightGlint {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 0.55; }
        }

        .anim-road-dash {
          animation: roadDashMove 0.7s linear infinite;
        }
        .anim-rider-body {
          animation: riderBobbing 1.2s ease-in-out infinite;
          transform-origin: 200px 145px;
        }
        .anim-wheel-front {
          animation: wheelRotating 0.6s linear infinite;
          transform-origin: 250px 145px;
        }
        .anim-wheel-back {
          animation: wheelRotating 0.6s linear infinite;
          transform-origin: 155px 158px;
        }
        .anim-speedline {
          animation: speedLineFlow 1s ease-out infinite;
        }
        .anim-headlight {
          animation: headlightGlint 1.5s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .anim-road-dash,
          .anim-rider-body,
          .anim-wheel-front,
          .anim-wheel-back,
          .anim-speedline,
          .anim-headlight {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      <defs>
        <radialGradient id="riderGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#10B981" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="curvedRoadFill" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="60%" stopColor="#334155" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="bikeBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="60%" stopColor="#059669" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="deliveryBoxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="50%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="helmetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="70%" stopColor="#065F46" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
      </defs>

      {/* Warm Ambient Glow behind the scene */}
      <ellipse cx="210" cy="120" rx="140" ry="85" fill="url(#riderGlow)" />

      {/* ========================================================================= */}
      {/* 1. SCENERY: ROLLING RURAL HILLS & SUBTLE ROADSIDE GREENERY */}
      {/* ========================================================================= */}
      {/* Distant Hills Silhouette */}
      <path
        d="M0 165 C60 145, 120 150, 180 135 C240 120, 300 110, 380 95 L380 220 L0 220 Z"
        fill="#022C22"
        opacity="0.5"
      />
      <path
        d="M0 180 C80 160, 160 155, 230 140 C290 125, 340 115, 380 108 L380 220 L0 220 Z"
        fill="#064E3B"
        opacity="0.65"
      />

      {/* Roadside Trees & Bushes */}
      <g>
        {/* Tree 1 (Left background) */}
        <path d="M48 165 L48 180" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        <circle cx="48" cy="155" r="14" fill="#047857" />
        <circle cx="42" cy="152" r="10" fill="#059669" />

        {/* Tree 2 (Top-Right roadside) */}
        <path d="M345 105 L345 120" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="345" cy="96" r="12" fill="#047857" />
        <circle cx="350" cy="94" r="8" fill="#10B981" />

        {/* Milestone Marker beside curve */}
        <g transform="translate(68, 178)">
          <path d="M0 18 C0 10, 4 4, 12 4 C20 4, 24 10, 24 18 L24 24 L0 24 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
          <path d="M0 10 C0 4, 4 0, 12 0 C20 0, 24 4, 24 10 Z" fill="#F59E0B" />
          <rect x="5" y="14" width="14" height="2" rx="1" fill="#0F172A" />
          <rect x="7" y="18" width="10" height="2" rx="1" fill="#475569" />
        </g>
      </g>

      {/* ========================================================================= */}
      {/* 2. SMOOTH CURVED ROADWAY EXTENDING ACROSS HERO */}
      {/* ========================================================================= */}
      {/* Road Curbs / Shoulder */}
      <path
        d="M-10 225 C80 225, 140 195, 210 185 C280 175, 330 148, 390 135"
        stroke="#64748B"
        strokeWidth="48"
        strokeLinecap="round"
        fill="none"
      />
      {/* Main Asphalt Roadbed */}
      <path
        d="M-10 225 C80 225, 140 195, 210 185 C280 175, 330 148, 390 135"
        stroke="url(#curvedRoadFill)"
        strokeWidth="42"
        strokeLinecap="round"
        fill="none"
      />
      {/* Outer White Edge Guideline */}
      <path
        d="M-10 205 C80 205, 140 175, 210 165 C280 155, 330 128, 390 115"
        stroke="#94A3B8"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
      {/* Moving Golden Dashed Centerline */}
      <path
        className="anim-road-dash"
        d="M-10 225 C80 225, 140 195, 210 185 C280 175, 330 148, 390 135"
        stroke="#FBBF24"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="18 14"
        fill="none"
      />

      {/* ========================================================================= */}
      {/* 3. SPEED LINES & HEADLIGHT PROJECTION */}
      {/* ========================================================================= */}
      {/* Headlight Beam on the road ahead */}
      <g className="anim-headlight">
        <path
          d="M260 125 L360 100 L375 140 L260 135 Z"
          fill="#FEF08A"
          opacity="0.3"
        />
      </g>

      {/* Motion Speed Lines */}
      <g stroke="#34D399" strokeWidth="2" strokeLinecap="round" className="anim-speedline">
        <path d="M125 125 L95 130" opacity="0.8" />
        <path d="M110 142 L80 148" opacity="0.7" />
        <path d="M135 158 L105 164" opacity="0.6" />
      </g>

      {/* ========================================================================= */}
      {/* 4. ANIMATED DELIVERY RIDER & MOTORCYCLE / SCOOTER */}
      {/* ========================================================================= */}
      <g className="anim-rider-body" transform="rotate(-6 200 150)">
        {/* Rear Wheel (with Spoke Hub) */}
        <g className="anim-wheel-back">
          <circle cx="155" cy="158" r="19" fill="#0F172A" stroke="#334155" strokeWidth="3" />
          <circle cx="155" cy="158" r="12" fill="#64748B" />
          <circle cx="155" cy="158" r="5" fill="#CBD5E1" />
          <line x1="155" y1="139" x2="155" y2="177" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="136" y1="158" x2="174" y2="158" stroke="#CBD5E1" strokeWidth="1.5" />
        </g>

        {/* Front Wheel (with Spoke Hub) */}
        <g className="anim-wheel-front">
          <circle cx="250" cy="145" r="19" fill="#0F172A" stroke="#334155" strokeWidth="3" />
          <circle cx="250" cy="145" r="12" fill="#64748B" />
          <circle cx="250" cy="145" r="5" fill="#CBD5E1" />
          <line x1="250" y1="126" x2="250" y2="164" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="231" y1="145" x2="269" y2="145" stroke="#CBD5E1" strokeWidth="1.5" />
        </g>

        {/* Motorcycle / Scooter Frame & Exhaust */}
        <path
          d="M155 158 L185 158 L208 140 L238 140 L250 145"
          stroke="#064E3B"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Exhaust Pipe & Chrome Muffler */}
        <path d="M175 162 L142 168" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="140" cy="168" rx="7" ry="3" fill="#94A3B8" />

        {/* Scooter Emerald Body Fairing */}
        <path
          d="M170 152 L205 152 C212 152, 218 145, 220 136 L232 110 C234 105, 240 104, 244 106 L252 110 L245 148 L225 156 L170 156 Z"
          fill="url(#bikeBodyGrad)"
          stroke="#064E3B"
          strokeWidth="1.5"
        />

        {/* Mudguards */}
        <path d="M140 148 C144 136, 168 136, 172 148" stroke="#047857" strokeWidth="4" fill="none" />
        <path d="M235 135 C240 122, 262 122, 267 135" stroke="#047857" strokeWidth="4" fill="none" />

        {/* Front Headlight Assembly */}
        <path d="M246 110 L256 112 L246 116 Z" fill="#FEF08A" />
        <circle cx="248" cy="113" r="3" fill="#FEF08A" stroke="#EAB308" strokeWidth="1" />

        {/* Handlebars */}
        <path d="M232 110 L228 92" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M224 92 L236 92" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />

        {/* Rider Seat Cushion */}
        <path d="M172 134 C172 130, 202 130, 204 136 L172 138 Z" fill="#1E293B" />

        {/* GramSetu Insulated Food Delivery Box (Mounted on Rear) */}
        <g>
          {/* Drop shadow */}
          <rect x="135" y="96" width="38" height="38" rx="5" fill="#78350F" opacity="0.35" />
          {/* Main Saffron Delivery Box */}
          <rect x="133" y="94" width="38" height="38" rx="5" fill="url(#deliveryBoxGrad)" stroke="#C2410C" strokeWidth="1.5" />
          {/* Reflective Band */}
          <rect x="133" y="112" width="38" height="6" fill="#FEF3C7" opacity="0.9" />
          {/* GramSetu 🌾 Emblem Badge */}
          <circle cx="152" cy="104" r="7.5" fill="#FFFFFF" shadow-sm="true" />
          <text x="152" y="107.5" fontSize="8" textAnchor="middle" fill="#047857" fontWeight="bold">🌾</text>
        </g>

        {/* ========================================================================= */}
        {/* 5. DELIVERY PARTNER CHARACTER (RIDER JACKET, ARMS, HELMET & VISOR) */}
        {/* ========================================================================= */}
        {/* Rider Body / Emerald Delivery Jacket */}
        <path
          d="M178 136 L188 112 C190 108, 196 106, 202 108 L214 112 L206 136 Z"
          fill="#059669"
          stroke="#047857"
          strokeWidth="1.5"
        />
        {/* Yellow Safety Harness / Vest Stripe */}
        <path d="M190 114 L204 136 M204 114 L190 136" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />

        {/* Rider Arms holding handlebar */}
        <path
          d="M198 112 L216 102 L228 94"
          stroke="#047857"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Riding Gloves */}
        <circle cx="228" cy="94" r="3.5" fill="#1E293B" />

        {/* Rider Helmet (GramSetu Emerald with Shiny Visor) */}
        <g>
          {/* Helmet Dome */}
          <circle cx="196" cy="85" r="14" fill="url(#helmetGrad)" stroke="#10B981" strokeWidth="1.5" />
          <path d="M188 85 C188 74, 208 74, 208 85 Z" fill="#047857" />
          
          {/* Shiny Helmet Visor with Speed Glint */}
          <path
            d="M198 83 C205 83, 210 87, 208 93 C202 95, 196 93, 196 87 Z"
            fill="#0F172A"
            stroke="#334155"
            strokeWidth="1"
          />
          <path d="M200 86 L206 88" stroke="#6EE7B7" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
};




