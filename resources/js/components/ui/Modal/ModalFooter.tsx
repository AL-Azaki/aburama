import React from 'react';

export interface ModalFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalFooter: React.FC<ModalFooterProps> = ({ children, className = '' }) => {
  return (
    <div className={`px-5 sm:px-6 py-3.5 sm:py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 flex items-center justify-end gap-2.5 flex-wrap shrink-0 ${className}`}>
      {children}
    </div>
  );
};

