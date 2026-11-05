import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: React.ReactNode;
  helperText?: React.ReactNode;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  error?: string | boolean;
  success?: boolean;
  fullWidth?: boolean;
  inputSize?: InputSize;
}

const sizeStyles: Record<InputSize, string> = {
  sm: 'min-h-[34px] py-1.5 px-3 text-xs rounded-lg',
  md: 'min-h-[40px] py-2 px-3.5 text-sm rounded-lg',
  lg: 'min-h-[46px] py-2.5 px-4 text-base rounded-xl',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type = 'text',
      label,
      helperText,
      leftIcon,
      rightIcon,
      error,
      success,
      fullWidth = true,
      inputSize = 'md',
      className = '',
      disabled,
      required,
      id,
      dir,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

    const baseClasses =
      'bg-white dark:bg-slate-900 border text-slate-900 dark:text-slate-100 outline-none transition-all duration-150 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-2xs';

    let stateClasses =
      'border-slate-200/90 dark:border-slate-700/90 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-500';
    if (error) {
      stateClasses =
        'border-rose-500 dark:border-rose-500/80 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 text-rose-900 dark:text-rose-100 placeholder:text-rose-300';
    } else if (success) {
      stateClasses =
        'border-emerald-500 dark:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600';
    }

    if (disabled) {
      stateClasses += ' opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/60';
    }

    const widthClass = fullWidth ? 'w-full' : '';
    const sizeClass = sizeStyles[inputSize];

    const hasRightIcon = !!rightIcon || isPassword || !!error || success;
    const isExplicitLtr = dir === 'ltr';

    const startPaddingClass = leftIcon ? (isExplicitLtr ? 'pl-10' : 'ps-10') : '';
    const endPaddingClass = hasRightIcon ? (isExplicitLtr ? 'pr-10' : 'pe-10') : '';

    const inputClasses = [
      baseClasses,
      stateClasses,
      sizeClass,
      widthClass,
      startPaddingClass,
      endPaddingClass,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={`relative ${fullWidth ? 'w-full flex flex-col' : 'inline-flex flex-col'}`}>
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            {label}
            {required && <span className="text-rose-500 ms-0.5">*</span>}
          </label>
        )}

        <div className="relative w-full flex items-center" dir={dir}>
          {leftIcon && (
            <div
              className={`absolute ${
                isExplicitLtr ? 'left-0 pl-3.5' : 'start-0 ps-3.5'
              } flex items-center pointer-events-none text-slate-400 dark:text-slate-500 z-10`}
            >
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={id}
            type={inputType}
            disabled={disabled}
            required={required}
            dir={dir}
            className={inputClasses}
            aria-invalid={!!error}
            {...props}
          />

          {hasRightIcon && (
            <div
              className={`absolute ${
                isExplicitLtr ? 'right-0 pr-3.5' : 'end-0 pe-3.5'
              } flex items-center text-slate-400 dark:text-slate-500 z-10`}
            >
              {isPassword ? (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="hover:text-slate-600 dark:hover:text-slate-300 focus:outline-none focus-visible:text-teal-600 transition-colors pointer-events-auto cursor-pointer p-0.5 rounded"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              ) : error ? (
                <AlertCircle className="w-4 h-4 text-rose-500 pointer-events-none" />
              ) : success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 pointer-events-none" />
              ) : (
                <div className="pointer-events-auto flex items-center">{rightIcon}</div>
              )}
            </div>
          )}
        </div>

        {typeof error === 'string' && error.length > 0 && (
          <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
            {error}
          </p>
        )}

        {helperText && !error && (
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
