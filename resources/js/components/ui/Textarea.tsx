import React, { forwardRef } from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  helperText?: React.ReactNode;
  error?: string | boolean;
  success?: boolean;
  fullWidth?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      helperText,
      error,
      success,
      fullWidth = true,
      className = '',
      disabled,
      required,
      id,
      ...props
    },
    ref
  ) => {
    const baseClasses =
      'py-2.5 px-3.5 text-sm rounded-lg bg-white dark:bg-slate-900 border text-slate-900 dark:text-slate-100 outline-none transition-all duration-150 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-2xs min-h-[100px] resize-y leading-relaxed';

    let stateClasses =
      'border-slate-200/90 dark:border-slate-700/90 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-500';
    if (error) {
      stateClasses =
        'border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 text-rose-900 dark:text-rose-100 placeholder:text-rose-300';
    } else if (success) {
      stateClasses = 'border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600';
    }

    if (disabled) {
      stateClasses += ' opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/60';
    }

    const widthClass = fullWidth ? 'w-full' : '';

    const textareaClasses = [baseClasses, stateClasses, widthClass, className].filter(Boolean).join(' ');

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

        <textarea
          ref={ref}
          id={id}
          disabled={disabled}
          required={required}
          className={textareaClasses}
          aria-invalid={!!error}
          {...props}
        />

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

Textarea.displayName = 'Textarea';
