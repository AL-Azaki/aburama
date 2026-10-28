import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { trackWhatsAppClick } from '../../lib/analytics';

interface ServiceFinalCTAProps {
  serviceTitle: string;
  whatsappNumber?: string;
  onRequestClick?: () => void;
  className?: string;
}

export const ServiceFinalCTA: React.FC<ServiceFinalCTAProps> = ({ 
  serviceTitle, 
  whatsappNumber = '966506396004', 
  onRequestClick, 
  className = '' 
}) => {
  const { t } = useTranslation();
  const whatsappMessage = encodeURIComponent(`مرحباً، أريد الاستفسار عن خدمة ${serviceTitle}`);
  const cleanWhatsappNumber = whatsappNumber.replace('+', '');
  const waLink = `https://wa.me/${cleanWhatsappNumber}?text=${whatsappMessage}`;

  return (
    <section className={`py-16 md:py-24 bg-gradient-to-br from-gray-900 to-gray-800 dark:from-black dark:to-gray-900 relative overflow-hidden ${className}`}>
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl" aria-hidden="true" />
      <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-accent/20 rounded-full blur-3xl" aria-hidden="true" />

      <div className="container mx-auto px-4 max-w-4xl relative z-10 text-center">
        <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
          {t('serviceComponents.finalCtaReady', 'هل أنت مستعد لتنفيذ')} <span className="text-primary">{serviceTitle}</span>؟
        </h2>
        <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
          {t('serviceComponents.finalCtaDesc', 'فريقنا الهندسي جاهز لتقديم الخدمة بأعلى معايير الجودة والاحترافية. احجز موعدك الآن.')}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 hero-cta-marker">
          <Button 
            variant="primary" 
            size="lg" 
            className="w-full sm:w-auto px-8 py-4 text-lg font-bold shadow-xl shadow-primary/20"
            onClick={onRequestClick}
            leftIcon={<ArrowLeft className="w-5 h-5" />}
          >
            {t('serviceComponents.finalCtaOrder', 'اطلب الخدمة الآن')}
          </Button>

          <a 
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick('service_detail')}
            className="inline-flex w-full sm:w-auto items-center justify-center font-bold px-8 py-4 text-lg rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95 gap-2 whitespace-nowrap bg-[#25D366] hover:bg-[#20b858] text-white shadow-xl shadow-[#25D366]/20"
          >
            <MessageCircle className="w-5 h-5 flex-shrink-0" />
            <span>{t('serviceComponents.finalCtaWhatsapp', 'تحدث مع فني عبر واتساب')}</span>
          </a>
        </div>
      </div>
    </section>
  );
};
