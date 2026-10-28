import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';

interface StickyMobileCTAProps {
  serviceTitle: string;
  whatsappNumber?: string;
  onRequestClick?: () => void;
  className?: string;
}

export const StickyMobileCTA: React.FC<StickyMobileCTAProps> = ({
  serviceTitle,
  whatsappNumber = '966506396004',
  onRequestClick,
  className = '',
}) => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const heroCtaMarker = document.querySelector('.hero-cta-marker');
    
    if (!heroCtaMarker) {
      // Fallback: Show after scrolling 500px if no marker is found
      const handleScroll = () => {
        setIsVisible(window.scrollY > 500);
      };
      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
      return () => window.removeEventListener('scroll', handleScroll);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // If the marker is intersecting (visible), CTA is hidden.
        // If it's not intersecting and it is *above* the viewport (boundingClientRect.top < 0), CTA is shown.
        // We use boundingClientRect.top < 0 to ensure we only show it when scrolled *past* the hero,
        // not when we are above it (though realistically we start at top of page).
        if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
          setIsVisible(true);
        } else {
          setIsVisible(false);
        }
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: 0,
      }
    );

    observer.observe(heroCtaMarker);

    return () => {
      observer.disconnect();
    };
  }, []);

  const whatsappMessage = encodeURIComponent(`مرحباً، أريد الاستفسار عن خدمة ${serviceTitle}`);
  const cleanWhatsappNumber = whatsappNumber.replace('+', '');
  const waLink = `https://wa.me/${cleanWhatsappNumber}?text=${whatsappMessage}`;

  if (!isVisible) return null;

  return (
    <div 
      className={`fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 p-4 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] md:hidden ${className}`}
      style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center gap-3 w-full max-w-sm mx-auto">
        <Button 
          variant="primary" 
          fullWidth 
          onClick={onRequestClick}
          className="flex-1 min-h-[48px]"
          leftIcon={isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
        >
          {t('serviceDetailPage.orderServiceBtn', 'طلب هذه الخدمة الآن')}
        </Button>
        <a 
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center min-w-[48px] min-h-[48px] rounded-xl bg-[#25D366] hover:bg-[#20b858] text-white shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#25D366] transition-all"
          aria-label={t('serviceDetailPage.whatsappInquireBtn', 'استشارة فنية عبر الواتساب')}
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      </div>
    </div>
  );
};
