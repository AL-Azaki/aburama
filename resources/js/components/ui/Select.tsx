import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: React.ReactNode;
  helperText?: React.ReactNode;
  options?: SelectOption[];
  error?: string | boolean;
  success?: boolean;
  fullWidth?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      helperText,
      options,
      error,
      success,
      fullWidth = true,
      className = '',
      disabled,
      required,
      id,
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses =
      'appearance-none min-h-[40px] py-2 ps-3.5 pe-10 text-sm rounded-lg bg-white dark:bg-slate-900 border text-slate-900 dark:text-slate-100 outline-none transition-all duration-150 shadow-2xs cursor-pointer';

    let stateClasses =
      'border-slate-200/90 dark:border-slate-700/90 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-500';
    if (error) {
      stateClasses =
        'border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 text-rose-900 dark:text-rose-100';
    } else if (success) {
      stateClasses = 'border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600';
    }

    if (disabled) {
      stateClasses += ' opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/60';
    }

    const widthClass = fullWidth ? 'w-full' : '';

    const selectClasses = [baseClasses, stateClasses, widthClass, className].filter(Boolean).join(' ');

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

        <div className="relative w-full flex items-center">
          <select
            ref={ref}
            id={id}
            disabled={disabled}
            required={required}
            className={selectClasses}
            aria-invalid={!!error}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))
              : children}
          </select>

          <div className="absolute top-1/2 -translate-y-1/2 end-3 pointer-events-none flex items-center text-slate-400 dark:text-slate-500">
            <ChevronDown className="w-4 h-4" />
          </div>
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

Select.displayName = 'Select';
