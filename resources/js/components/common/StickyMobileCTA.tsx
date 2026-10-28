import { useState, useEffect } from 'react';
import { PhoneCall, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../contexts/SettingsContext';
import { trackWhatsAppClick, trackPhoneCallClick } from '../../lib/analytics';

export default function StickyMobileCTA() {
  const { i18n } = useTranslation();
  const { settings } = useSettings();
  const isAr = i18n.language === 'ar';
  
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // 1. Hide when Request form (or any modal) is open
    // We observe body class or style changes
    const observer = new MutationObserver(() => {
      // We will handle intersection observer for hero CTA as well
    });
    
    observer.observe(document.body, { attributes: true, attributeFilter: ['style'] });

    // 2. Hide when Hero CTA is visible in viewport
    const handleScroll = () => {
      const isModalOpen = document.body.style.overflow === 'hidden';
      if (isModalOpen) {
        setIsVisible(false);
        return;
      }

      const heroCtaElements = document.querySelectorAll('.hero-cta-marker');
      let isHeroVisible = false;

      heroCtaElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (
          rect.top >= 0 &&
          rect.left >= 0 &&
          rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
          rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        ) {
          isHeroVisible = true;
        }
      });

      setIsVisible(!isHeroVisible);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    
    // Initial check
    handleScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  const defaultPhone = '+966506396004';
  const defaultWhatsApp = '966506396004';

  const phone = settings?.contactPhone || defaultPhone;
  const whatsappNumber = (settings?.whatsappNumber || defaultWhatsApp).replace('+', '');
  
  const whatsappMessage = encodeURIComponent(
    isAr ? 'مرحباً، أود الاستفسار وطلب الخدمة من أبو راما.' : 'Hello, I would like to request a service from Abu Rama Electric.'
  );
  
  const waLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;
  const telLink = `tel:${phone}`;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[40] flex md:hidden bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shadow-[0_-4px_15px_rgba(0,0,0,0.05)] pb-[env(safe-area-inset-bottom)] animate-fade-in-up [animation-duration:300ms]">
      <a 
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWhatsAppClick('sticky_mobile_bar')}
        aria-label={isAr ? 'تواصل معنا عبر واتساب' : 'Contact us on WhatsApp'}
        className="flex-1 flex items-center justify-center gap-2 py-4 bg-[#25D366] hover:bg-[#20b858] active:bg-[#1da851] text-white font-bold text-base transition-colors"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        <span>{isAr ? 'واتساب الآن' : 'WhatsApp'}</span>
      </a>
      <a 
        href={telLink}
        onClick={() => trackPhoneCallClick('sticky_mobile_bar')}
        aria-label={isAr ? 'اتصل بنا هاتفياً' : 'Call us'}
        className="flex-1 flex items-center justify-center gap-2 py-4 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-gray-900 font-bold text-base transition-colors"
      >
        <PhoneCall className="w-5 h-5" aria-hidden="true" />
        <span>{isAr ? 'اتصل الآن' : 'Call Now'}</span>
      </a>
    </div>
  );
}
