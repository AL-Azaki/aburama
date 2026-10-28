import { useState, useEffect, useRef } from 'react';
import { Zap, Wifi, Video, Droplet, Lightbulb, PenTool, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ApiClient } from '../lib/api';
import { useSettings } from '../contexts/SettingsContext';
import { FAQSection } from '../components/sections/home/FAQSection';

const iconMap: Record<string, React.ReactNode> = {
  'Zap': <Zap className="w-10 h-10 text-amber-500" aria-hidden="true" />,
  'Wifi': <Wifi className="w-10 h-10 text-blue-500" aria-hidden="true" />,
  'Video': <Video className="w-10 h-10 text-red-500" aria-hidden="true" />,
  'Droplet': <Droplet className="w-10 h-10 text-cyan-500" aria-hidden="true" />,
  'Lightbulb': <Lightbulb className="w-10 h-10 text-purple-500" aria-hidden="true" />,
  'PenTool': <PenTool className="w-10 h-10 text-emerald-500" aria-hidden="true" />
};

const colorMap = ['bg-amber-50 dark:bg-amber-900/30', 'bg-blue-50 dark:bg-blue-900/30', 'bg-red-50 dark:bg-red-900/30', 'bg-cyan-50 dark:bg-cyan-900/30', 'bg-purple-50 dark:bg-purple-900/30', 'bg-emerald-50 dark:bg-emerald-900/30'];
const borderMap = ['group-hover:border-amber-500', 'group-hover:border-blue-500', 'group-hover:border-red-500', 'group-hover:border-cyan-500', 'group-hover:border-purple-500', 'group-hover:border-emerald-500'];

interface ServiceType {
  id: number;
  title: string;
  slug?: string;
  category?: string;
  description: string;
  icon: string | null;
  starting_price: number | null;
  images?: { url?: string; image_path: string; is_primary: boolean; sort_order: number }[];
}

function ServiceCard({ service, index, isAr, t }: { service: ServiceType; index: number; isAr: boolean; t: any }) {
  const sortedImages = [...(service.images || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const totalImages = sortedImages.length;
  const primaryIndex = sortedImages.findIndex(img => img.is_primary);
  
  const [currentImageIndex, setCurrentImageIndex] = useState(primaryIndex >= 0 ? primaryIndex : 0);
  const [isActive, setIsActive] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const interactionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleInteraction = () => {
    setIsInteracting(true);
    if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
    interactionTimeoutRef.current = setTimeout(() => {
      setIsInteracting(false);
    }, 3000);
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches || totalImages <= 1) return;
    if (!isActive || isInteracting) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % totalImages);
    }, 6000); 
    return () => clearInterval(interval);
  }, [isActive, isInteracting, totalImages]);

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    handleInteraction();
    if (totalImages > 0) setCurrentImageIndex((prev) => (prev + 1) % totalImages);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    handleInteraction();
    if (totalImages > 0) setCurrentImageIndex((prev) => (prev - 1 + totalImages) % totalImages);
  };

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsActive(true); handleInteraction();
    setTouchStart(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart || totalImages <= 1) return;
    const diff = touchStart - e.targetTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) isAr ? prevImage(e as any) : nextImage(e as any);
      else isAr ? nextImage(e as any) : prevImage(e as any);
      setTouchStart(null);
    }
  };

  return (
    <div 
      className={`group bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-transparent ${borderMap[index % borderMap.length]} flex flex-col h-full`}
      onMouseEnter={() => setIsActive(true)}
      onMouseLeave={() => setIsActive(false)}
      onFocus={() => setIsActive(true)}
      onBlur={() => setIsActive(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setTouchStart(null)}
    >
      <Link to={`/services/${service.slug}`} className="block">
        <div dir={isAr ? "rtl" : "ltr"} className={`w-full h-48 rounded-2xl overflow-hidden mb-6 group-hover:shadow-lg transition-all duration-300 relative ${colorMap[index % colorMap.length]}`}>
          {totalImages > 0 ? (
            <div 
              className="flex w-full h-full transition-transform duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{ transform: `translateX(${isAr ? currentImageIndex * 100 : -(currentImageIndex * 100)}%)` }}
            >
              {sortedImages.map((img, i) => (
                <div key={i} className="min-w-full w-full h-full flex-shrink-0 relative flex items-center justify-center">
                  <img 
                    src={img.url || img.image_path}
                    alt={`${service.title} - صورة ${i + 1}`}
                    className="w-full h-full object-contain"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              {service.icon && iconMap[service.icon] ? iconMap[service.icon] : <PenTool className="w-12 h-12 text-gray-500 dark:text-gray-400" aria-hidden="true" />}
            </div>
          )}
          
          {/* Navigation Controls */}
          {totalImages > 1 && (
            <>
              <div className="absolute inset-0 flex items-center justify-between p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20">
                <button onClick={isAr ? nextImage : prevImage} className="w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center pointer-events-auto hover:bg-black/70 backdrop-blur-md transition-colors" aria-label="Previous image">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button onClick={isAr ? prevImage : nextImage} className="w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center pointer-events-auto hover:bg-black/70 backdrop-blur-md transition-colors" aria-label="Next image">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
              <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md pointer-events-none z-20">
                {String(currentImageIndex + 1).padStart(2, '0')} / {String(totalImages).padStart(2, '0')}
              </div>
            </>
          )}
        </div>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-amber-500 transition-colors">{service.title}</h3>
      </Link>
      <div className="flex flex-wrap gap-2 mb-4">
        {service.category && (
          <span className="inline-block bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 text-sm font-semibold px-3 py-1 rounded-full w-fit">
            {service.category}
          </span>
        )}
      </div>
      <p className="text-gray-600 dark:text-gray-400 mb-8 flex-grow leading-relaxed">
        {service.description}
      </p>
      <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between gap-4">
        <Link 
          to={`/services/${service.slug}`}
          className="inline-flex items-center text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
        >
          <span>{t('serviceDetailPage.heroBadge', 'تصفح التفاصيل')}</span>
        </Link>
        <Link 
          to={`/contact?service=${encodeURIComponent(service.title)}`}
          className="inline-flex items-center text-amber-600 dark:text-amber-500 font-bold hover:text-amber-700 dark:hover:text-amber-400 transition-colors"
        >
          <span>{t('services.orderNow')}</span>
          <ArrowLeft className={`w-5 h-5 mx-2 ${isAr ? '' : 'rotate-180'}`} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export default function Services() {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const isAr = i18n.language === 'ar';
  
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    ApiClient.get<ServiceType[]>('/services', { all: true })
      .then(response => {
        setServices(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error("Error fetching services", error);
        setLoading(false);
      });
  }, []);

  return (
    <div className="bg-gray-50 dark:bg-gray-900 py-16 min-h-screen transition-colors duration-300">
      <Helmet>
        <title>{t('nav.services')} | {settings?.siteName || t('home.title')}</title>
        <meta name="description" content={settings?.siteDescription || t('home.subtitle')} />
        <meta name="keywords" content={t('home.keywords', "الخدمات الكهربائية, كاميرات مراقبة, شبكات, ديكور")} />
        <link rel="canonical" href={`${window.location.origin}/services`} />
        <meta property="og:title" content={`${t('nav.services')} | ${settings?.siteName || t('home.title')}`} />
        <meta property="og:description" content={settings?.siteDescription || t('home.subtitle')} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${window.location.origin}/services`} />
      </Helmet>
      <div className="container mx-auto px-4">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 tracking-tight">
            {t('services.title')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-600">{t('services.titleHighlight')}</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
            {t('services.subtitle')}
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            // Skeleton State
            [...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-8 h-80 animate-pulse border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
                <div className="w-20 h-20 rounded-2xl bg-gray-200 dark:bg-gray-700 mb-6"></div>
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
              </div>
            ))
          ) : services.length === 0 ? (
            // Empty State
            <div className="col-span-full w-full text-center text-gray-500 dark:text-gray-400 py-20 font-bold text-lg bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm">
              لم يتم إضافة خدمات بعد.
            </div>
          ) : (
            services.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} isAr={isAr} t={t} />
            ))
          )}
        </div>

        {/* FAQ Section */}
        <div className="mt-20">
          <FAQSection />
        </div>

        {/* CTA Section */}
        <div className="mt-20 bg-gradient-to-r from-gray-900 to-gray-800 dark:from-black dark:to-gray-900 rounded-3xl p-10 md:p-16 text-center text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-amber-500 rounded-full opacity-20 blur-3xl" aria-hidden="true"></div>
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-blue-500 rounded-full opacity-20 blur-3xl" aria-hidden="true"></div>
          
          <h2 className="text-3xl md:text-4xl font-bold mb-6 relative z-10">{t('services.ctaTitle')}</h2>
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto relative z-10">
            {t('services.ctaDesc')}
          </p>
          <Link to="/contact" className="inline-block bg-amber-500 hover:bg-amber-600 text-white font-bold py-4 px-10 rounded-full transition-all hover:shadow-lg hover:scale-105 relative z-10">
            {t('services.ctaBtn')}
          </Link>
        </div>
      </div>
    </div>
  );
}

