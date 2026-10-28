import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X, ChevronDown, ChevronUp } from 'lucide-react';

interface ServiceScopeProps {
  includedItems?: string[];
  excludedItems?: string[];
  className?: string;
}

export const ServiceScope: React.FC<ServiceScopeProps> = ({ 
  includedItems = [], 
  excludedItems = [], 
  className = '' 
}) => {
  const { t } = useTranslation();
  const [showAllIncluded, setShowAllIncluded] = useState(false);
  const [showAllExcluded, setShowAllExcluded] = useState(false);

  const hasIncluded = includedItems.length > 0;
  const hasExcluded = excludedItems.length > 0;

  if (!hasIncluded && !hasExcluded) {
    return null;
  }

  const initialLimit = 5;

  const renderList = (
    items: string[], 
    isIncluded: boolean, 
    showAll: boolean, 
    setShowAll: (val: boolean) => void
  ) => {
    const displayItems = showAll ? items : items.slice(0, initialLimit);

    return (
      <div className="flex flex-col gap-4 w-full">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <span>{isIncluded ? t('serviceComponents.scopeIncluded', 'ما تشمله الخدمة') : t('serviceComponents.scopeExcluded', 'ما لا تشمله الخدمة')}</span>
        </h3>
        
        <ul className="space-y-4">
          {displayItems.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <div className={`mt-1 shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${isIncluded ? 'bg-primary/20 text-primary' : 'bg-red-100 text-red-500 dark:bg-red-900/40 dark:text-red-400'}`}>
                {isIncluded ? <Check className="w-3 h-3" strokeWidth={3} /> : <X className="w-3 h-3" strokeWidth={3} />}
              </div>
              <span className="text-gray-700 dark:text-gray-300 font-medium leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>

        {items.length > initialLimit && (
          <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 text-center">
            <button
              onClick={() => setShowAll(!showAll)}
              className={`inline-flex items-center gap-2 text-sm font-bold transition-colors ${isIncluded ? 'text-primary hover:text-amber-600' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
            >
              {showAll ? (
                <>{t('serviceComponents.showLess', 'عرض أقل')} <ChevronUp className="w-4 h-4" /></>
              ) : (
                <>{t('serviceComponents.showAllDetails', 'عرض كل التفاصيل')} ({items.length}) <ChevronDown className="w-4 h-4" /></>
              )}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className={`py-12 md:py-16 bg-gray-50 dark:bg-gray-800/50 ${className}`}>
      <div className="container mx-auto px-4 max-w-5xl">
        <div className={`grid gap-8 md:gap-12 ${hasIncluded && hasExcluded ? 'md:grid-cols-2' : 'grid-cols-1 max-w-2xl mx-auto'}`}>
          {hasIncluded && renderList(includedItems, true, showAllIncluded, setShowAllIncluded)}
          {hasExcluded && renderList(excludedItems, false, showAllExcluded, setShowAllExcluded)}
        </div>
      </div>
    </section>
  );
};
