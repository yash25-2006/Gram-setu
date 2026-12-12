import React from 'react';

export const FoodBackgroundPattern: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none z-0 ${className}`}
      aria-hidden="true"
    >
      {/* Subtle Warm Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-amber-50/40 via-orange-50/20 to-emerald-50/30" />

      {/* Subtle floating food icons across corners and borders */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.045] text-gray-900"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="food-pattern"
            x="0"
            y="0"
            width="160"
            height="160"
            patternUnits="userSpaceOnUse"
          >
            {/* Thali Plate & Spoon */}
            <circle cx="30" cy="30" r="14" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="30" cy="30" r="10" fill="none" stroke="currentColor" strokeWidth="0.8" />
            <path d="M50 20 L58 36" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            
            {/* Chili Pepper */}
            <path
              d="M110 25 C118 25, 126 31, 128 38 C129 42, 125 45, 120 42 C113 38, 109 32, 110 25 Z"
              fill="currentColor"
            />
            
            {/* Wheat Stalk / Grain */}
            <g transform="translate(130, 95) rotate(35)">
              <path d="M0 0 L0 30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <ellipse cx="-4" cy="8" rx="2" ry="4" transform="rotate(-30 -4 8)" fill="currentColor" />
              <ellipse cx="4" cy="14" rx="2" ry="4" transform="rotate(30 4 14)" fill="currentColor" />
              <ellipse cx="-4" cy="20" rx="2" ry="4" transform="rotate(-30 -4 20)" fill="currentColor" />
            </g>

            {/* Chai Glass */}
            <path
              d="M25 105 L35 105 L33 125 L27 125 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path d="M24 112 L36 112" stroke="currentColor" strokeWidth="1" />

            {/* Samosa / Triangular snack */}
            <path
              d="M80 125 L98 125 L89 108 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Delivery Box */}
            <rect
              x="80"
              y="40"
              width="18"
              height="16"
              rx="2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path d="M80 46 L98 46" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#food-pattern)" />
      </svg>
    </div>
  );
};
