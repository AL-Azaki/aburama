import React from 'react';
import { useTranslation } from 'react-i18next';

interface ServiceGalleryProps {
  gallery?: string[];
  className?: string;
}

export const ServiceGallery: React.FC<ServiceGalleryProps> = ({ gallery, className = '' }) => {
  const { t } = useTranslation();

  if (!gallery || gallery.length === 0) {
    return null;
  }

  return (
    <section className={`py-12 md:py-20 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 ${className}`}>
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            {t('serviceComponents.galleryTitle', 'معرض الأعمال')}
          </h2>
          <div className="w-16 h-1.5 bg-primary rounded-full mx-auto" />
        </div>

        {/* Mobile: Swipeable horizontal scroll */}
        <div className="flex md:hidden overflow-x-auto gap-4 pb-6 snap-x snap-mandatory hide-scrollbar">
          {gallery.map((image, idx) => (
            <div key={idx} className="flex-none w-[80vw] snap-center">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-gray-100 bg-slate-50 p-2 shadow-md dark:border-gray-800 dark:bg-slate-800">
                <img 
                  src={image} 
                  alt={`صورة ${idx + 1}`} 
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: Grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-6">
          {gallery.map((image, idx) => (
            <div key={idx} className="group relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-gray-100 bg-slate-50 p-2 shadow-md dark:border-gray-800 dark:bg-slate-800">
              <img 
                src={image} 
                alt={`صورة ${idx + 1}`} 
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
