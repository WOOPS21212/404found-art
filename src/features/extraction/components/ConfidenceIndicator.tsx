'use client';

import { getConfidenceLevel, ConfidenceLevel } from '../types';

interface ConfidenceIndicatorProps {
  score: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ConfidenceIndicator({ 
  score, 
  showLabel = true, 
  size = 'sm' 
}: ConfidenceIndicatorProps) {
  const level = getConfidenceLevel(score);
  const percentage = Math.round(score * 100);

  const getColor = (level: ConfidenceLevel) => {
    switch (level) {
      case 'high':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20';
      case 'medium':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20';
      case 'low':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20';
    }
  };

  const getSize = () => {
    switch (size) {
      case 'sm':
        return 'text-xs px-2 py-0.5';
      case 'md':
        return 'text-sm px-3 py-1';
      case 'lg':
        return 'text-base px-4 py-1.5';
    }
  };

  return (
    <div className={`inline-flex items-center gap-2 ${getSize()} ${getColor(level)} rounded-full font-medium`}>
      <div className="flex items-center gap-1">
        <svg
          className={`${size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-4 h-4' : 'w-5 h-5'}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <circle cx="10" cy="10" r="8" opacity="0.3" />
          <path
            d={`M 10 2 A 8 8 0 ${score > 0.5 ? '1' : '0'} 1 ${
              10 + 8 * Math.sin(2 * Math.PI * score)
            } ${10 - 8 * Math.cos(2 * Math.PI * score)} L 10 10`}
            fill="currentColor"
          />
        </svg>
        <span>{percentage}%</span>
      </div>
      {showLabel && (
        <span className="capitalize">{level}</span>
      )}
    </div>
  );
}