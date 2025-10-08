import React from 'react';
import { useTranslation } from 'react-i18next';

interface CharacterCounterProps {
  currentLength: number;
  maxLength: number;
  className?: string;
}

export const CharacterCounter: React.FC<CharacterCounterProps> = ({
  currentLength,
  maxLength,
  className = ''
}) => {
  const { t } = useTranslation('productForm');
  
  const remaining = maxLength - currentLength;
  const isExceeded = remaining < 0;
  
  const counterClass = `text-sm ${
    isExceeded 
      ? 'text-red-500 font-medium' 
      : remaining <= 20 
        ? 'text-yellow-600' 
        : 'text-gray-500'
  } ${className}`;

  return (
    <div className={counterClass}>
      {isExceeded 
        ? t('charactersExceeded', { count: Math.abs(remaining) })
        : t('charactersRemaining', { count: remaining })
      }
    </div>
  );
};