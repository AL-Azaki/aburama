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
      className={`group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-[0_12px_40px_-24px_rgba(15,23,42,0.35)] transition-all duration-500 hover:-translate-y-2 hover:border-amber-300 hover:shadow-[0_24px_60px_-28px_rgba(15,23,42,0.45)] dark:border-slate-700 dark:bg-slate-900 ${borderMap[index % borderMap.length]}`}
      onMouseEnter={() => setIsActive(true)}
      onMouseLeave={() => setIsActive(false)}
      onFocus={() => setIsActive(true)}
      onBlur={() => setIsActive(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setTouchStart(null)}
    >
      <Link to={`/services/${service.slug}`} className="block">
        <div dir={isAr ? "rtl" : "ltr"} className={`relative aspect-[1.18] w-full overflow-hidden bg-slate-100 transition-all duration-300 group-hover:shadow-lg dark:bg-slate-800`}>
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
                    className="relative z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              {service.icon && iconMap[service.icon] ? iconMap[service.icon] : <PenTool className="w-12 h-12 text-gray-500 dark:text-gray-400" aria-hidden="true" />}
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/45 to-transparent" aria-hidden="true" />
          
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
        <div className="px-6 pt-6 sm:px-7">
          <h3 className="mb-1 text-xl font-extrabold leading-snug tracking-tight text-slate-950 transition-colors group-hover:text-amber-500 dark:text-white sm:text-2xl">{service.title}</h3>
          <p className="text-xs font-semibold text-slate-400">{isAr ? 'حل عملي بجودة موثوقة' : 'Practical solutions, reliable quality'}</p>
        </div>
      </Link>
      <div className="px-6 pt-5 sm:px-7">
        <div className="flex min-h-8 flex-wrap gap-2">
        {service.category && (
          <span className="inline-block rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
            {service.category}
          </span>
        )}
        </div>
      </div>
      <p className="mb-8 flex-grow px-6 pt-4 leading-7 text-slate-600 dark:text-slate-400 sm:px-7">
        {service.description}
      </p>
      <div className="mx-6 mt-auto flex items-center justify-between gap-4 border-t border-slate-100 px-0 pb-6 pt-4 dark:border-slate-800 sm:mx-7 sm:pb-7">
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
    <div className="min-h-screen bg-slate-50 py-20 transition-colors duration-300 dark:bg-slate-950">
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
        <div className="relative mx-auto mb-14 max-w-5xl overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-10 text-center shadow-2xl shadow-slate-900/10 sm:px-12 sm:py-14">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-amber-500/20 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-28 -right-10 h-72 w-72 rounded-full bg-orange-500/15 blur-3xl" aria-hidden="true" />
          <div className="relative">
          <div className="mb-5 inline-flex items-center rounded-full border border-amber-400/25 bg-amber-400/10 px-4 py-2 text-xs font-bold tracking-wide text-amber-300">
            {isAr ? 'خدمات مختارة لاحتياجك' : 'Services selected for your needs'}
          </div>
          <h1 className="mb-5 text-3xl font-black tracking-tight text-white sm:text-5xl md:text-6xl">
            {t('services.title')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-600">{t('services.titleHighlight')}</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            {t('services.subtitle')}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-300 sm:gap-8">
            <span>{isAr ? 'وضوح في التفاصيل' : 'Clear details'}</span>
            <span className="h-1 w-1 rounded-full bg-amber-400" aria-hidden="true" />
            <span>{isAr ? 'تنفيذ احترافي' : 'Professional delivery'}</span>
            <span className="h-1 w-1 rounded-full bg-amber-400" aria-hidden="true" />
            <span>{isAr ? 'دعم من البداية للنهاية' : 'Support from start to finish'}</span>
          </div>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
