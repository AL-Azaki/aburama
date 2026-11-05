import React from 'react';

export interface ModalBodyProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalBody: React.FC<ModalBodyProps> = ({ children, className = '' }) => {
  return (
    <div className={`p-5 sm:p-6 overflow-y-auto flex-1 bg-white dark:bg-slate-900 admin-scroll ${className}`}>
      {children}
    </div>
  );
};

