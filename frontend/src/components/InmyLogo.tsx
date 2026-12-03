import React from 'react';

interface InmyLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  className?: string;
}

export const InmyLogo: React.FC<InmyLogoProps> = ({
  variant = 'light',
  size = 'md',
  className = '',
}) => {
  const isLight = variant === 'light';
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconSize}
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          fill={isLight ? '#0B0B0D' : '#FFFFFF'}
        />
        <path
          d="M10.5 23.5V12.5M15 23.5V12.5L21 23.5V12.5M25.5 12.5V23.5"
          stroke={isLight ? '#FFFFFF' : '#0B0B0D'}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="25.5" cy="9.5" r="2" fill="#9C2FF1" />
      </svg>
      <span
        className={`font-display font-bold tracking-[0.14em] ${textSize} ${
          isLight ? 'text-[#0B0B0D]' : 'text-white'
        }`}
      >
        INMY
      </span>
    </span>
  );
};
