import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'brand' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  target?: string;
  rel?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  ariaLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  href,
  target,
  rel,
  onClick,
  type = 'button',
  className = '',
  ariaLabel,
}) => {
  const sizeStyles =
    size === 'sm'
      ? 'px-4 py-2 text-xs'
      : size === 'lg'
        ? 'px-6 py-3 text-sm sm:text-[15px]'
        : 'px-5 py-2.5 text-sm';

  const variantStyles =
    variant === 'primary'
      ? 'bg-[#0B0B0D] text-white hover:bg-[#9C2FF1] shadow-sm'
      : variant === 'brand'
        ? 'bg-[#9C2FF1] text-white hover:bg-[#8722d9] shadow-sm'
        : variant === 'outline'
          ? 'bg-white text-[#0B0B0D] border border-[#D6D6DA] hover:border-[#0B0B0D] hover:bg-[#F7F7F9]'
          : 'bg-transparent text-[#6B6870] hover:text-[#0B0B0D] hover:bg-[#F4F4F6]';

  const classes = `inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9C2FF1] focus-visible:ring-offset-2 ${sizeStyles} ${variantStyles} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        aria-label={ariaLabel}
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      className={classes}
    >
      {children}
    </button>
  );
};
