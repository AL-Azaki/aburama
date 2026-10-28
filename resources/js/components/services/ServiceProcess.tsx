import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ProcessStep as ProcessStepType } from '../../types/service';

interface ServiceProcessProps {
  processSteps?: ProcessStepType[];
  className?: string;
}

export const ServiceProcess: React.FC<ServiceProcessProps> = ({ processSteps, className = '' }) => {
  const { t } = useTranslation();

  if (!processSteps || processSteps.length === 0) {
    return null;
  }

  return (
    <section className={`py-12 md:py-20 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800 ${className}`}>
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-10 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            {t('serviceComponents.processTitle', 'آلية العمل')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
            {t('serviceComponents.processSubtitle', 'خطوات واضحة ومدروسة لضمان تقديم خدمة احترافية تلبي توقعاتك.')}
          </p>
        </div>

        <div className="relative">
          {/* Desktop connecting line */}
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 dark:bg-gray-700 -translate-y-1/2 z-0" />
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-4 relative z-10">
            {processSteps.map((step, idx) => (
              <div key={idx} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-white dark:bg-gray-800 border-4 border-gray-100 dark:border-gray-700 shadow-lg flex items-center justify-center mb-6 relative group transition-colors hover:border-primary/50">
                  <span className="text-2xl font-black text-gray-300 dark:text-gray-600 group-hover:text-primary transition-colors">
                    {idx + 1}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed px-4">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
