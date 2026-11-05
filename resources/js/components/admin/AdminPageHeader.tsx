import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  to?: string;
}

export interface AdminPageHeaderProps {
  title: string | React.ReactNode;
  description?: string | React.ReactNode;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  icon?: React.ReactNode;
  className?: string;
}

export const AdminPageHeader: React.FC<AdminPageHeaderProps> = ({
  title,
  description,
  actions,
  badge,
  breadcrumbs,
  icon,
  className = '',
}) => {
  return (
    <div className={`mb-6 sm:mb-7 pb-5 border-b border-slate-200/80 dark:border-slate-800/80 ${className}`}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav
          className="flex flex-wrap mb-2.5 text-xs text-slate-500 dark:text-slate-400 gap-1.5 items-center"
          aria-label="مسار التنقل"
        >
          {breadcrumbs.map((crumb, idx) => {
            const target = crumb.to || crumb.href;
            return (
              <React.Fragment key={idx}>
                {idx > 0 && (
                  <ChevronRight
                    className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 rtl:rotate-180 shrink-0"
                    aria-hidden="true"
                  />
                )}
                {target ? (
                  <Link
                    to={target}
                    className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-medium"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-slate-700 dark:text-slate-200 font-semibold">{crumb.label}</span>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          {icon && (
            <div className="hidden sm:flex w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200/60 dark:border-teal-500/20 text-teal-600 dark:text-teal-400 items-center justify-center shrink-0 mt-0.5">
              {icon}
            </div>
          )}
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                {title}
              </h1>
              {badge && <div className="shrink-0">{badge}</div>}
            </div>
            {description && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0">{actions}</div>
        )}
      </div>
    </div>
  );
};

export default AdminPageHeader;
