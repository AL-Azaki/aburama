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
        <span className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">
          {t('serviceDetailPage.pricingPolicy', 'The price is discussed after reviewing the work and its details.')}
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
