import React, { useRef, useEffect } from 'react';
import { DEMO_OTP } from '../config/authConfig.ts';

interface OtpInputBoxesProps {
  value: string;
  onChange: (otp: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
}

export const OtpInputBoxes: React.FC<OtpInputBoxesProps> = ({
  value,
  onChange,
  disabled = false,
  hasError = false,
  autoFocus = true,
}) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Keep 6 slots
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus]);

  const handleInputChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, '');
    if (!rawVal) {
      // Clear current digit
      const nextOtp = digits.map((d, i) => (i === index ? '' : d)).join('');
      onChange(nextOtp);
      return;
    }

    if (rawVal.length > 1) {
      // User pasted or typed multiple digits
      const nextArr = [...digits];
      for (let i = 0; i < rawVal.length && index + i < 6; i++) {
        nextArr[index + i] = rawVal[i];
      }
      const combined = nextArr.join('').slice(0, 6);
      onChange(combined);
      const nextFocus = Math.min(index + rawVal.length, 5);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    // Single digit input
    const nextArr = [...digits];
    nextArr[index] = rawVal[rawVal.length - 1]; // take the last entered char
    const combined = nextArr.join('').slice(0, 6);
    onChange(combined);

    // Focus next box if available
    if (index < 5 && rawVal) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        // Current is already empty, move to previous and clear it
        inputRefs.current[index - 1]?.focus();
        const nextArr = [...digits];
        nextArr[index - 1] = '';
        onChange(nextArr.join(''));
        e.preventDefault();
      } else {
        const nextArr = [...digits];
        nextArr[index] = '';
        onChange(nextArr.join(''));
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData) {
      onChange(pastedData);
      const focusIndex = Math.min(pastedData.length, 5);
      inputRefs.current[focusIndex]?.focus();
    }
  };

  return (
    <div className="space-y-3">
      {/* 6 Discrete Digit Boxes */}
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        {Array.from({ length: 6 }).map((_, idx) => {
          const digit = digits[idx] || '';
          const isFilled = digit !== '';

          return (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={2} // Allow 2 to capture fast typing/paste
              value={digit}
              disabled={disabled}
              onChange={(e) => handleInputChange(idx, e)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              onFocus={(e) => e.target.select()}
              aria-label={`Digit ${idx + 1}`}
              className={`w-11 h-13 sm:w-13 sm:h-15 text-center text-xl sm:text-2xl font-black rounded-2xl border transition-all duration-150 focus:outline-none select-none shadow-2xs ${
                hasError
                  ? 'border-red-400 bg-red-50/50 text-red-900 focus:ring-2 focus:ring-red-400'
                  : isFilled
                  ? 'border-emerald-600 bg-emerald-50/30 text-gray-900 font-extrabold focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20'
                  : 'border-gray-200 bg-gray-50/80 text-gray-900 hover:border-gray-300 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />
          );
        })}
      </div>

      {/* Helper Quick Fill Pill */}
      <div className="flex items-center justify-between text-xs pt-0.5 px-1">
        <span className="text-gray-400 font-medium">6-digit verification code</span>
        <button
          type="button"
          onClick={() => {
            onChange(DEMO_OTP);
            inputRefs.current[5]?.focus();
          }}
          className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline transition cursor-pointer"
        >
          Auto-fill {DEMO_OTP}
        </button>
      </div>
    </div>
  );
};
