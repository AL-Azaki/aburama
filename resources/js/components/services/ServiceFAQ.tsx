import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, HelpCircle } from 'lucide-react';
import type { FAQ } from '../../types/service';

interface ServiceFAQProps {
  faqs?: FAQ[];
  className?: string;
  serviceTitle?: string;
}

export const ServiceFAQ: React.FC<ServiceFAQProps> = ({ faqs, className = '', serviceTitle }) => {
  const { t } = useTranslation();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  if (!faqs || faqs.length === 0) {
    return null;
  }

  const toggleFAQ = (idx: number) => {
    setOpenIdx((prev) => (prev === idx ? null : idx));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = (idx + 1) % faqs.length;
      document.getElementById(`service-faq-btn-${nextIdx}`)?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx = (idx - 1 + faqs.length) % faqs.length;
      document.getElementById(`service-faq-btn-${prevIdx}`)?.focus();
    }
  };

  return (
    <section 
      aria-labelledby="service-faq-title"
      className={`py-16 md:py-24 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800 transition-colors duration-300 ${className}`}
    >
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-sm font-semibold mb-4 shadow-sm">
            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('serviceComponents.faqTitle', 'الأسئلة الشائعة')}</span>
          </div>
          <h2 
            id="service-faq-title"
            className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-6"
          >
            {t('serviceComponents.faqSubtitle', 'أسئلة متكررة حول')} {serviceTitle ? <span className="text-primary">{serviceTitle}</span> : t('serviceComponents.faqServicePlaceholder', 'الخدمة')}
          </h2>
        </div>

        <div className="space-y-4" role="region" aria-label="الأسئلة الشائعة">
          {faqs.map((faq, index) => {
            const isOpen = openIdx === index;

            return (
              <div
                key={index}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? 'bg-white dark:bg-gray-800 border-primary/50 shadow-md'
                    : 'bg-white/50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:border-primary/30'
                }`}
              >
                <h3>
                  <button
                    id={`service-faq-btn-${index}`}
                    type="button"
                    onClick={() => toggleFAQ(index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    aria-expanded={isOpen}
                    aria-controls={`service-faq-panel-${index}`}
                    className="w-full py-5 px-6 flex items-center justify-between gap-4 text-right focus:outline-none focus:ring-2 focus:ring-primary focus:ring-inset transition-colors"
                  >
                    <span className="font-bold text-base md:text-lg text-gray-900 dark:text-white flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true"></span>
                      <span>{faq.question}</span>
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen
                          ? 'bg-primary text-white rotate-180'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 group-hover:text-primary'
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown className="w-5 h-5" />
                    </div>
                  </button>
                </h3>

                <div
                  id={`service-faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`service-faq-btn-${index}`}
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 pb-6 pt-1 text-gray-600 dark:text-gray-300 text-sm md:text-base leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
