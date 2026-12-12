import React, { useState } from 'react';
import { X, Check, Leaf, ChevronDown, ChevronUp, ShieldCheck, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.tsx';
import { Language } from '../types/index.ts';

export type VegModeOption = 'ALL_VEG_DISHES' | 'PURE_VEG_RESTAURANTS_ONLY';

interface VegModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMode: VegModeOption;
  onApply: (mode: VegModeOption) => void;
  language?: Language;
}

export const VegModeModal: React.FC<VegModeModalProps> = ({
  isOpen,
  onClose,
  currentMode,
  onApply,
  language: propLanguage,
}) => {
  const { language: contextLanguage } = useLanguage();
  const language = propLanguage || contextLanguage || 'MR';
  const [selectedOption, setSelectedOption] = useState<VegModeOption>(currentMode);
  const [isMoreSettingsOpen, setIsMoreSettingsOpen] = useState(false);

  // More dietary preferences
  const [jainMode, setJainMode] = useState(false);
  const [eggFree, setEggFree] = useState(true);

  if (!isOpen) return null;

  const handleSave = () => {
    onApply(selectedOption);
    onClose();
  };

  const strings = {
    EN: {
      title: 'Veg Mode',
      subtitle: 'Choose how you want GramSetu to show vegetarian food.',
      opt1Title: 'Veg dishes from all restaurants',
      opt1Desc: 'Show vegetarian dishes from all restaurants and local kitchens.',
      opt2Title: 'Pure vegetarian restaurants only',
      opt2Desc: 'Show only 100% vegetarian certified kitchens and dining places.',
      moreSettings: 'More dietary settings',
      eggFreeTitle: 'Strict Egg-Free (100% Veg)',
      eggFreeDesc: 'Hide any menu items containing egg ingredients',
      jainTitle: 'Jain Food Preference (No onion/garlic)',
      jainDesc: 'Prioritize meals prepared without root vegetables',
      note: 'Dietary preferences are saved to your session.',
      apply: 'Apply Preferences',
    },
    MR: {
      title: 'शाकाहारी मोड',
      subtitle: 'ग्रामसेतूवर शाकाहारी पदार्थ कसे दाखवायचे ते निवडा.',
      opt1Title: 'सर्व भोजनालयांमधील शाकाहारी पदार्थ',
      opt1Desc: 'सर्व भोजनालये व घरगुती मेस मधील शाकाहारी मेनू दाखवा.',
      opt2Title: 'केवळ १००% शुद्ध शाकाहारी भोजनालये',
      opt2Desc: 'केवळ पूर्णपणे शुद्ध शाकाहारी भोजनालये दाखवा.',
      moreSettings: 'अधिक आहार पर्याय',
      eggFreeTitle: 'अंडे विरहित (१००% शाकाहारी)',
      eggFreeDesc: 'अंड्याचा समावेश असलेले पदार्थ लपवा',
      jainTitle: 'जैन पद्धतीचे जेवण (कांदा/लसूण विरहित)',
      jainDesc: 'कांदा आणि लसूण नसलेले पदार्थ प्राधान्याने दाखवा',
      note: 'तुमचे पर्याय सेव्ह केले जातील.',
      apply: 'पर्याय लागू करा',
    },
    HI: {
      title: 'शाकाहारी मोड',
      subtitle: 'चुनें कि ग्रामसेतु पर शाकाहारी भोजन कैसे देखना चाहते हैं।',
      opt1Title: 'सभी रेस्तरां के शाकाहारी व्यंजन',
      opt1Desc: 'सभी रसोई और रेस्तरां के शाकाहारी व्यंजन दिखाएं।',
      opt2Title: 'केवल १००% शुद्ध शाकाहारी रेस्तरां',
      opt2Desc: 'केवल पूर्णतः शुद्ध शाकाहारी भोजनालय ही दिखाएं।',
      moreSettings: 'अतिरिक्त आहार विकल्प',
      eggFreeTitle: 'अंडा-मुक्त (१००% शाकाहारी)',
      eggFreeDesc: 'अंडे वाले किसी भी व्यंजन को छिपाएं',
      jainTitle: 'जैन भोजन (बिना प्याज/लहसुन)',
      jainDesc: 'कंदमूल रहित सात्विक भोजन को प्राथमिकता दें',
      note: 'आपकी प्राथमिकताएं सहेजी जाएंगी।',
      apply: 'प्राथमिकताएं लागू करें',
    },
  }[language] || {
    title: 'Veg Mode',
    subtitle: 'Choose how you want GramSetu to show vegetarian food.',
    opt1Title: 'Veg dishes from all restaurants',
    opt1Desc: 'Show vegetarian dishes from all restaurants and local kitchens.',
    opt2Title: 'Pure vegetarian restaurants only',
    opt2Desc: 'Show only 100% vegetarian certified kitchens and dining places.',
    moreSettings: 'More dietary settings',
    eggFreeTitle: 'Strict Egg-Free (100% Veg)',
    eggFreeDesc: 'Hide any menu items containing egg ingredients',
    jainTitle: 'Jain Food Preference (No onion/garlic)',
    jainDesc: 'Prioritize meals prepared without root vegetables',
    note: 'Dietary preferences are saved to your session.',
    apply: 'Apply Preferences',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-6 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-green-50/50">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-green-600 text-white flex items-center justify-center shadow-xs">
              <Leaf className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-gray-900 tracking-tight">
                {strings.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          <p className="text-xs text-gray-600 leading-relaxed font-medium">
            {strings.subtitle}
          </p>

          {/* Option 1: Veg dishes from all restaurants */}
          <button
            type="button"
            onClick={() => setSelectedOption('ALL_VEG_DISHES')}
            className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 flex items-start space-x-3.5 cursor-pointer ${
              selectedOption === 'ALL_VEG_DISHES'
                ? 'bg-green-50/80 border-green-600 ring-2 ring-green-600/20 shadow-xs'
                : 'bg-white border-gray-200 hover:border-green-300 hover:bg-gray-50'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center mt-0.5 flex-shrink-0 transition ${
                selectedOption === 'ALL_VEG_DISHES'
                  ? 'border-green-600 bg-green-600 text-white'
                  : 'border-gray-300 bg-white'
              }`}
            >
              {selectedOption === 'ALL_VEG_DISHES' && <Check className="w-3 h-3 stroke-[3]" />}
            </div>

            <div className="flex-1 space-y-0.5">
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-sm text-gray-900">
                  {strings.opt1Title}
                </span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                {strings.opt1Desc}
              </p>
            </div>
          </button>

          {/* Option 2: Pure vegetarian restaurants only */}
          <button
            type="button"
            onClick={() => setSelectedOption('PURE_VEG_RESTAURANTS_ONLY')}
            className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 flex items-start space-x-3.5 cursor-pointer ${
              selectedOption === 'PURE_VEG_RESTAURANTS_ONLY'
                ? 'bg-green-50/80 border-green-600 ring-2 ring-green-600/20 shadow-xs'
                : 'bg-white border-gray-200 hover:border-green-300 hover:bg-gray-50'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center mt-0.5 flex-shrink-0 transition ${
                selectedOption === 'PURE_VEG_RESTAURANTS_ONLY'
                  ? 'border-green-600 bg-green-600 text-white'
                  : 'border-gray-300 bg-white'
              }`}
            >
              {selectedOption === 'PURE_VEG_RESTAURANTS_ONLY' && (
                <Check className="w-3 h-3 stroke-[3]" />
              )}
            </div>

            <div className="flex-1 space-y-0.5">
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-sm text-gray-900">
                  {strings.opt2Title}
                </span>
                <span className="w-2 h-2 rounded-full bg-green-600" />
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                {strings.opt2Desc}
              </p>
            </div>
          </button>

          {/* More Settings Accordion */}
          <div className="pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setIsMoreSettingsOpen(!isMoreSettingsOpen)}
              className="w-full flex items-center justify-between text-xs font-bold text-gray-700 hover:text-green-700 py-2 cursor-pointer transition"
            >
              <span className="flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
                <span>{strings.moreSettings}</span>
              </span>
              {isMoreSettingsOpen ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </button>

            {isMoreSettingsOpen && (
              <div className="mt-2 space-y-2.5 p-3.5 bg-gray-50 rounded-2xl border border-gray-200/70 animate-in fade-in">
                {/* Egg-free preference */}
                <label className="flex items-center justify-between text-xs text-gray-800 cursor-pointer">
                  <div className="pr-2">
                    <span className="font-bold block">{strings.eggFreeTitle}</span>
                    <span className="text-[11px] text-gray-500 block">
                      {strings.eggFreeDesc}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={eggFree}
                    onChange={(e) => setEggFree(e.target.checked)}
                    className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500 cursor-pointer"
                  />
                </label>

                {/* Jain preference */}
                <label className="flex items-center justify-between text-xs text-gray-800 cursor-pointer pt-2 border-t border-gray-200/50">
                  <div className="pr-2">
                    <span className="font-bold block">{strings.jainTitle}</span>
                    <span className="text-[11px] text-gray-500 block">
                      {strings.jainDesc}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={jainMode}
                    onChange={(e) => setJainMode(e.target.checked)}
                    className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500 cursor-pointer"
                  />
                </label>

                <p className="text-[10px] text-gray-400 font-medium pt-1 flex items-center space-x-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>{strings.note}</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end space-x-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 rounded-xl transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-xs font-black rounded-xl shadow-xs transition cursor-pointer"
          >
            {strings.apply}
          </button>
        </div>
      </div>
    </div>
  );
};
