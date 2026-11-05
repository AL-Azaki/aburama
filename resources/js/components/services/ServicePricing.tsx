import React from 'react';
import { useTranslation } from 'react-i18next';
import type { Pricing } from '../../types/service';

interface ServicePricingProps {
  pricing?: Pricing;
  className?: string;
}

export const ServicePricing: React.FC<ServicePricingProps> = ({ className = '' }) => {
  const { t } = useTranslation();

  const renderContent = () => {
    // In this phase, we do NOT show any numeric prices to the customer.
    // All pricing types revert to a standardized consultation message.
    return (
      <div className="flex items-center">
        <span className="text-sm font-bold leading-7 text-slate-700 dark:text-slate-200">
          {t('serviceDetailPage.pricingPolicy', 'نحدد نطاق العمل والتفاصيل المناسبة بعد معاينة احتياجك.')}
        </span>
      </div>
    );
  };

  return (
    <div className={`service-pricing ${className}`}>
      {renderContent()}
    </div>
  );
};
