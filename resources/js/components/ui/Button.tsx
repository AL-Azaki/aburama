import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white shadow-xs focus-visible:ring-teal-500/40 border border-teal-700/20 dark:bg-teal-600 dark:hover:bg-teal-500 dark:border-teal-500/30',
  secondary: 'bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-semibold shadow-xs focus-visible:ring-slate-500/40 border border-slate-950/10 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white',
  outline: 'bg-white dark:bg-slate-800/90 border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white focus-visible:ring-slate-400/30 border shadow-2xs',
  ghost: 'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white focus-visible:ring-slate-400/30 border border-transparent',
  danger: 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-xs focus-visible:ring-rose-500/40 border border-rose-700/20',
  success: 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-xs focus-visible:ring-emerald-500/40 border border-emerald-700/20',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'min-h-[34px] px-3 py-1.5 text-xs font-semibold rounded-lg gap-1.5',
  md: 'min-h-[40px] px-4 py-2 text-sm font-semibold rounded-lg gap-2',
  lg: 'min-h-[46px] px-5 py-2.5 text-sm sm:text-base font-semibold rounded-xl gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    children, 
    variant = 'primary', 
    size = 'md', 
    loading = false, 
    disabled, 
    leftIcon, 
    rightIcon, 
    fullWidth = false, 
    className = '', 
    type = 'button',
    ...props 
  }, ref) => {
    
    const baseStyles = 'inline-flex items-center justify-center transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900 disabled:opacity-55 disabled:pointer-events-none whitespace-nowrap cursor-pointer select-none';
    const widthClass = fullWidth ? 'w-full' : '';
    
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={[
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          widthClass,
          className
        ].filter(Boolean).join(' ')}
        aria-busy={loading}
        aria-disabled={isDisabled}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
        {!loading && leftIcon && <span className="flex-shrink-0 inline-flex items-center" aria-hidden="true">{leftIcon}</span>}
        
        <span className="inline-flex items-center gap-1.5 truncate">{children}</span>

        {!loading && rightIcon && <span className="flex-shrink-0 inline-flex items-center" aria-hidden="true">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
