import React from 'react';
import { MessageCircle, ArrowLeft, CheckCircle2, ImageOff } from 'lucide-react';
import { Button } from '../ui/Button';
import { ServiceTrustSignals } from './ServiceTrustSignals';
import type { Pricing, ServiceFlags, ServiceMedia } from '../../types/service';

interface Stat {
  label: string;
  value: string;
}

interface ServiceHeroProps {
  title: string;
  shortDescription: string;
  pricing: Pricing;
  flags?: ServiceFlags;
  media?: ServiceMedia;
  stats?: Stat[];
  whatsappNumber?: string;
  onRequestClick?: () => void;
}

export const ServiceHero: React.FC<ServiceHeroProps> = ({
  title,
  shortDescription,
  flags,
  media,
  stats,
  whatsappNumber = '966506396004',
  onRequestClick,
}) => {
  const whatsappMessage = encodeURIComponent(`مرحباً، أريد الاستفسار عن خدمة ${title}`);
  const cleanWhatsappNumber = whatsappNumber.replace('+', '');
  const waLink = `https://wa.me/${cleanWhatsappNumber}?text=${whatsappMessage}`;

  return (
    <section className="relative bg-white dark:bg-gray-900 overflow-hidden pt-6 pb-12 md:py-20 lg:py-24 border-b border-gray-100 dark:border-gray-800">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-16 items-center">
          
          {/* Content Area */}
          <div className="flex-1 w-full order-2 md:order-1 flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight">
                {title}
              </h1>
              <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 leading-relaxed max-w-2xl">
                {shortDescription}
              </p>
            </div>

            <ServiceTrustSignals stats={stats} flags={flags} />

            <div className="flex items-center gap-3 border-y border-gray-100 py-4 dark:border-gray-800">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" aria-hidden="true" />
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                معاينة واضحة وتفاصيل مكتوبة قبل بدء التنفيذ
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-2 hero-cta-marker">
              <Button 
                variant="primary" 
                size="lg" 
                fullWidth 
                className="sm:w-auto sm:flex-none"
                onClick={onRequestClick}
                leftIcon={<ArrowLeft className="w-5 h-5" />}
              >
                اطلب الخدمة الآن
              </Button>
              <a 
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center font-bold px-6 py-3.5 text-lg rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95 gap-2 whitespace-nowrap bg-[#25D366] hover:bg-[#20b858] text-white shadow-lg shadow-[#25D366]/20 focus:ring-[#25D366] border border-transparent"
              >
                <MessageCircle className="w-5 h-5 flex-shrink-0" />
                <span className="truncate">تحدث مع فني عبر واتساب</span>
              </a>
            </div>
          </div>

          {/* Media Area */}
          <div className="flex-1 w-full order-1 md:order-2">
            {media?.heroImage ? (
              <div className="group relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-100 shadow-2xl dark:border-slate-700 dark:bg-slate-800 md:aspect-[4/3] lg:aspect-[4/3]">
                <img 
                  src={media.heroImage} 
                  alt={title} 
                  className="h-full w-full object-contain object-center p-2 transition duration-700 group-hover:scale-[1.02] sm:p-3"
                  loading="eager"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/25 to-transparent" aria-hidden="true" />
                <div className="absolute bottom-4 right-4 rounded-xl border border-white/20 bg-slate-950/70 px-3 py-2 text-xs font-bold text-white backdrop-blur-md">
                  صور من حلول أبو راما
                </div>
              </div>
            ) : (
              /* Typographic Fallback State */
              <div className="relative rounded-2xl overflow-hidden bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 aspect-[4/3] md:aspect-square lg:aspect-[4/3] flex items-center justify-center p-8 text-center">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5" />
                <div className="relative z-10 flex flex-col items-center gap-4">
                  <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <ImageOff className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h3>
                  <div className="w-12 h-1 bg-accent rounded-full mx-auto" />
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
};
