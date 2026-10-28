import React from 'react';
import { Sparkles } from 'lucide-react';
import type { Benefit } from '../../types/service';

interface ServiceBenefitsProps {
  benefits?: Benefit[];
  className?: string;
}

export const ServiceBenefits: React.FC<ServiceBenefitsProps> = ({ benefits, className = '' }) => {
  if (!benefits || benefits.length === 0) {
    return null;
  }

  return (
    <section className={`py-12 md:py-20 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 ${className}`}>
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            لماذا تختار هذه الخدمة؟
          </h2>
          <div className="w-16 h-1.5 bg-primary rounded-full mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {benefits.map((benefit, idx) => (
            <div 
              key={idx}
              className="bg-gray-50 dark:bg-gray-800/80 rounded-2xl p-6 md:p-8 border border-gray-100 dark:border-gray-700 transition-all hover:shadow-lg hover:border-primary/20 hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 leading-snug">
                {benefit.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm md:text-base">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
