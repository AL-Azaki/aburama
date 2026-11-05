import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

export type LoaderVariant = 'spinner' | 'dots' | 'pulse';
export type LoaderSize = 'sm' | 'md' | 'lg';
export type LoaderColor = 'default' | 'primary' | 'white';
export type LoaderUsage = 'inline' | 'centered' | 'fullscreen';

export interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: LoaderVariant;
  size?: LoaderSize;
  color?: LoaderColor;
  usage?: LoaderUsage;
}

const sizeStyles: Record<LoaderSize, string> = {
  sm: 'w-4 h-4',
  md: 'w-7 h-7',
  lg: 'w-10 h-10',
};

const dotsSizeStyles: Record<LoaderSize, string> = {
  sm: 'w-1.5 h-1.5',
  md: 'w-2.5 h-2.5',
  lg: 'w-3.5 h-3.5',
};

const colorStyles: Record<LoaderColor, string> = {
  default: 'text-slate-500 dark:text-slate-400',
  primary: 'text-teal-600 dark:text-teal-400',
  white: 'text-white',
};

const bgStyles: Record<LoaderColor, string> = {
  default: 'bg-slate-500 dark:bg-slate-400',
  primary: 'bg-teal-600 dark:bg-teal-400',
  white: 'bg-white',
};

export const Loader = forwardRef<HTMLDivElement, LoaderProps>(
  (
    {
      variant = 'spinner',
      size = 'md',
      color = 'default',
      usage = 'inline',
      className = '',
      ...props
    },
    ref
  ) => {
    const wrapperStyles =
      usage === 'centered'
        ? 'flex items-center justify-center w-full p-8'
        : usage === 'fullscreen'
          ? 'fixed inset-0 z-[100] flex items-center justify-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-xs'
          : 'inline-flex items-center justify-center';

    const renderContent = () => {
      if (variant === 'pulse') {
        return <div className={`rounded-full animate-pulse ${sizeStyles[size]} ${bgStyles[color]}`} />;
      }

      if (variant === 'dots') {
        const dotClass = `rounded-full animate-bounce ${dotsSizeStyles[size]} ${bgStyles[color]}`;
        return (
          <div className="flex items-center justify-center gap-1.5" dir="ltr">
            <div className={dotClass} style={{ animationDelay: '0ms' }} />
            <div className={dotClass} style={{ animationDelay: '150ms' }} />
            <div className={dotClass} style={{ animationDelay: '300ms' }} />
          </div>
        );
      }

      return <Loader2 className={`animate-spin ${sizeStyles[size]} ${colorStyles[color]}`} />;
    };

    return (
      <div
        ref={ref}
        className={`${wrapperStyles} ${className}`.trim()}
        role="status"
        aria-live="polite"
        aria-busy="true"
        {...props}
      >
        {renderContent()}
        <span className="sr-only">جاري التحميل...</span>
      </div>
    );
  }
);

Loader.displayName = 'Loader';
