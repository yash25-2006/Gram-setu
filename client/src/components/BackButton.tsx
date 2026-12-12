import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.tsx';

export interface BackButtonProps {
  fallbackPath?: string;
  onClick?: () => void;
  label?: string;
  className?: string;
  title?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({
  fallbackPath = '/',
  onClick,
  label,
  className = '',
  title,
}) => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onClick) {
      onClick();
      return;
    }

    // If there is in-app history, go back; otherwise fallback to safe parent page
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(fallbackPath);
    }
  };

  const displayLabel = label || t('nav.back') || 'Back';

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={title || displayLabel}
      title={title || displayLabel}
      className={`inline-flex items-center space-x-1.5 text-xs font-bold text-gray-700 hover:text-brand-600 bg-white border border-gray-200 hover:border-gray-300 px-3 py-1.5 rounded-full transition shadow-2xs hover:shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/20 active:scale-95 select-none ${className}`}
    >
      <ArrowLeft className="w-4 h-4 flex-shrink-0" />
      <span>{displayLabel}</span>
    </button>
  );
};
