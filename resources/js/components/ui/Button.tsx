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
  primary: 'bg-primary hover:bg-primary/90 text-white shadow-sm focus:ring-primary border border-transparent',
  secondary: 'bg-accent hover:bg-accent/90 text-primary font-bold shadow-sm focus:ring-accent border border-transparent',
  outline: 'bg-background dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-text dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-gray-500 border shadow-sm',
  ghost: 'bg-transparent text-text dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:ring-gray-500 border border-transparent',
  danger: 'bg-red-500 hover:bg-red-600 text-white shadow-sm focus:ring-red-500 border border-transparent',
  success: 'bg-success hover:bg-success/90 text-white shadow-sm focus:ring-success border border-transparent',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-md',
  md: 'px-4 py-2 text-sm font-semibold rounded-md',
  lg: 'px-6 py-3 text-base font-bold rounded-lg',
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
    
    const baseStyles = 'inline-flex items-center justify-center font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-900 disabled:opacity-70 disabled:pointer-events-none gap-2 whitespace-nowrap';
    const widthClass = fullWidth ? 'w-full flex-1' : '';
    
    // Determine the actual disabled state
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
        {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        {!loading && leftIcon && <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>}
        
        <span className="truncate">{children}</span>

        {!loading && rightIcon && <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';

