import React from 'react';
import { SearchX, FolderOpen, AlertOctagon, HelpCircle } from 'lucide-react';
import { Button, type ButtonProps } from '../ui/Button';

export type EmptyStateVariant = 'default' | 'search' | 'no-data' | 'error';
export type EmptyStateSize = 'sm' | 'md' | 'lg';

export interface EmptyStateAction extends Omit<ButtonProps, 'children'> {
  label: string;
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  variant?: EmptyStateVariant;
  size?: EmptyStateSize;
  primaryAction?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  className?: string;
  withBackground?: boolean;
}

const variantIcons: Record<EmptyStateVariant, React.ElementType> = {
  default: HelpCircle,
  search: SearchX,
  'no-data': FolderOpen,
  error: AlertOctagon,
};

const variantColors: Record<EmptyStateVariant, { iconBg: string; iconColor: string }> = {
  default: { iconBg: 'bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60', iconColor: 'text-slate-500 dark:text-slate-400' },
  search: { iconBg: 'bg-sky-50 dark:bg-sky-500/10 border border-sky-200/60 dark:border-sky-500/20', iconColor: 'text-sky-600 dark:text-sky-400' },
  'no-data': { iconBg: 'bg-teal-50 dark:bg-teal-500/10 border border-teal-200/60 dark:border-teal-500/20', iconColor: 'text-teal-600 dark:text-teal-400' },
  error: { iconBg: 'bg-rose-50 dark:bg-rose-500/10 border border-rose-200/60 dark:border-rose-500/20', iconColor: 'text-rose-600 dark:text-rose-400' },
};

const sizeStyles: Record<EmptyStateSize, { container: string; iconSize: string; title: string; desc: string }> = {
  sm: {
    container: 'py-8 px-4',
    iconSize: 'w-11 h-11 p-2.5',
    title: 'text-sm font-semibold',
    desc: 'text-xs',
  },
  md: {
    container: 'py-12 px-6',
    iconSize: 'w-13 h-13 p-3.5',
    title: 'text-base sm:text-lg font-bold',
    desc: 'text-xs sm:text-sm',
  },
  lg: {
    container: 'py-16 px-8',
    iconSize: 'w-16 h-16 p-4',
    title: 'text-lg sm:text-xl font-bold',
    desc: 'text-sm sm:text-base',
  },
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  variant = 'default',
  size = 'md',
  primaryAction,
  secondaryAction,
  className = '',
  withBackground = true,
}) => {
  const IconComponent = variantIcons[variant];
  const { iconBg, iconColor } = variantColors[variant];
  const styles = sizeStyles[size];

  const bgClasses = withBackground 
    ? 'bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs' 
    : '';

  return (
    <div 
      className={`flex flex-col items-center justify-center text-center w-full ${styles.container} ${bgClasses} ${className}`.trim()}
      role="region"
      aria-label={title}
    >
      <div className={`rounded-xl mb-4 flex items-center justify-center transition-colors ${iconBg}`}>
        {icon ? (
          icon
        ) : (
          <IconComponent className={`${styles.iconSize} ${iconColor}`} aria-hidden="true" />
        )}
      </div>
      
      <h3 className={`text-slate-900 dark:text-white mb-1.5 tracking-tight ${styles.title}`}>
        {title}
      </h3>
      
      {description && (
        <p className={`text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed ${styles.desc}`}>
          {description}
        </p>
      )}

      {(primaryAction || secondaryAction) && (
        <div className="flex items-center justify-center gap-2.5 mt-6 w-full flex-wrap">
          {secondaryAction && (
            <Button 
              variant="outline" 
              size="sm"
              {...secondaryAction}
            >
              {secondaryAction.label}
            </Button>
          )}
          {primaryAction && (
            <Button 
              variant="primary" 
              size="sm"
              {...primaryAction}
            >
              {primaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

