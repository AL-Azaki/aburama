import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, ChevronLeft } from 'lucide-react';
import { ApiClient, getImageUrl } from '../../../lib/api';

interface ServiceImage {
  id: number;
  image_path: string;
  url?: string;
  sort_order: number;
  is_primary: boolean;
}

interface Service {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
  starting_price: number | null;
  images: ServiceImage[];
}

interface ServiceCardProps {
  service: Service;
  isAr: boolean;
  t: any;
  activeGalleryId: number | null;
  setActiveGalleryId: (id: number | null) => void;
}

function ServiceCard({ service, isAr, t, activeGalleryId, setActiveGalleryId }: ServiceCardProps) {
  const navigate = useNavigate();
  const sortedImages = [...(service.images || [])].sort((a, b) => a.sort_order - b.sort_order);
  const totalImages = sortedImages.length;
  const primaryIndex = sortedImages.findIndex(img => img.is_primary);
  
  const [currentImageIndex, setCurrentImageIndex] = useState(primaryIndex >= 0 ? primaryIndex : 0);
  
  const isActive = activeGalleryId === service.id;
  const title = service.title;
  const description = service.description;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches || totalImages <= 1) return;

    let interval: ReturnType<typeof setInterval> | null = null;
    
    // Only one autoplay timer per active gallery
    if (isActive) {
      interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % totalImages);
      }, 6000);
    }

    // Strictly clean up intervals on unmount or when losing active state
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, totalImages]);

  const handleInteraction = () => {
    if (activeGalleryId !== service.id) {
      setActiveGalleryId(service.id);
    }
  };

  const nextImage = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleInteraction();
    if (totalImages > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % totalImages);
    }
  };

  const prevImage = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleInteraction();
    if (totalImages > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + totalImages) % totalImages);
    }
  };

  const setIndex = (e: React.MouseEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    handleInteraction();
    setCurrentImageIndex(index);
  };

  const handleCardClick = () => {
    if (service.slug) {
      navigate(`/services/${service.slug}`);
    }
  };

  // Touch handlers for swipe
  const [touchStart, setTouchStart] = useState<number | null>(null);
  
  const handleTouchStart = (e: React.TouchEvent) => {
    handleInteraction();
    setTouchStart(e.targetTouches[0].clientX);
  };
  
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart || totalImages <= 1) return;
    const touchEnd = e.targetTouches[0].clientX;
    const diff = touchStart - touchEnd;
    
    // Swipe threshold 50px
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        isAr ? prevImage(e) : nextImage(e);
      } else {
        isAr ? nextImage(e) : prevImage(e);
      }
      setTouchStart(null);
    }
  };

  return (
    <div 
      className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-[0_12px_40px_-24px_rgba(15,23,42,0.35)] transition-all duration-500 hover:-translate-y-2 hover:border-amber-300 hover:shadow-[0_24px_60px_-28px_rgba(15,23,42,0.45)] dark:border-slate-700 dark:bg-slate-900"
      onMouseEnter={handleInteraction}
      onMouseLeave={() => setActiveGalleryId(null)}
      onFocus={handleInteraction}
      onBlur={() => setActiveGalleryId(null)}
    >
      
      {/* Image Gallery Header - Clickable area */}
      <div 
        dir={isAr ? "rtl" : "ltr"} 
        className="relative aspect-[1.18] w-full cursor-pointer overflow-hidden bg-slate-100 dark:bg-slate-800"
        onClick={handleCardClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={() => setTouchStart(null)}
      >
        {totalImages > 0 ? (
          <div 
            className="flex w-full h-full transition-transform duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)]"
            style={{ transform: `translateX(${isAr ? currentImageIndex * 100 : -(currentImageIndex * 100)}%)` }}
          >
            {sortedImages.map((img, i) => (
              <div key={i} className="min-w-full w-full h-full flex-shrink-0 relative overflow-hidden flex items-center justify-center">
                {/* Premium Background Layer (Blurred, Scaled, Subtly Darkened) */}
                <div 
                  className="absolute inset-0 w-full h-full bg-cover bg-center blur-xl scale-125 opacity-80"
                  style={{ backgroundImage: `url(${img.url || getImageUrl(img.image_path)})` }}
                />
                <div className="absolute inset-0 bg-black/20 dark:bg-black/40" />

                {/* Clear Foreground Image */}
                <img 
                  src={img.url || getImageUrl(img.image_path)}
                  alt={`${title} - صورة ${i + 1}`}
                  loading={i === primaryIndex ? "eager" : "lazy"}
                  className="relative z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-200 dark:bg-gray-800">
            لا توجد صور
          </div>
        )}
        
        {/* Navigation Arrows */}
        {totalImages > 1 && (
          <div className="absolute inset-0 flex items-center justify-between p-3 opacity-70 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20">
            <button 
              onClick={(e) => isAr ? nextImage(e) : prevImage(e)} 
              className="w-12 h-12 rounded-full bg-black/50 text-white flex items-center justify-center pointer-events-auto hover:bg-black/80 backdrop-blur-md transition-colors focus:outline-none focus:ring-2 focus:ring-accent" 
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={(e) => isAr ? prevImage(e) : nextImage(e)} 
              className="w-12 h-12 rounded-full bg-black/50 text-white flex items-center justify-center pointer-events-auto hover:bg-black/80 backdrop-blur-md transition-colors focus:outline-none focus:ring-2 focus:ring-accent" 
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        )}

        {/* Counter Overlay with Explicit RTL Fix */}
        {totalImages > 1 && (
          <div dir="ltr" className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-md pointer-events-none z-20">
            {String(currentImageIndex + 1).padStart(2, '0')} / {String(totalImages).padStart(2, '0')}
          </div>
        )}
        
        {/* Dot Indicators */}
        {totalImages > 1 && (
          <div className="absolute bottom-4 left-0 w-full flex justify-center gap-2 z-20 pointer-events-none">
            {sortedImages.map((_, i) => (
              <button
                key={i}
                onClick={(e) => setIndex(e, i)}
                className={`h-2 rounded-full transition-all duration-500 pointer-events-auto ${i === currentImageIndex ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/90'}`}
                aria-label={`View image ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-7">
        <h3 className="mb-3 text-xl font-extrabold tracking-tight md:text-2xl">
          <Link 
            to={`/services/${service.slug}`} 
            className="text-primary dark:text-white hover:text-accent transition-colors"
          >
            {title}
          </Link>
        </h3>
        
        <p className="mb-6 line-clamp-3 flex-1 text-sm leading-7 text-slate-500 dark:text-slate-400 md:text-base">
          {description}
        </p>
        
        {service.slug && (
          <Link
            to={`/services/${service.slug}`}
            className="group/link mt-auto flex items-center justify-between border-t border-slate-100 pt-4 font-bold text-slate-900 transition-colors duration-300 hover:text-amber-600 dark:border-slate-800 dark:text-white dark:hover:text-amber-400"
          >
            <span className="text-sm md:text-base">{t('serviceDetailPage.heroBadge', 'تصفح التفاصيل الفنية')}</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600 transition-all duration-300 group-hover/link:bg-amber-500 group-hover/link:text-white dark:bg-amber-500/10">
              <ArrowLeft className={`w-5 h-5 transition-transform duration-300 ${isAr ? 'group-hover/link:-translate-x-1' : 'rotate-180 group-hover/link:translate-x-1'}`} />
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}

export function ServicesSection() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [services, setServices] = useState<Service[]>([]);
  const [activeGalleryId, setActiveGalleryId] = useState<number | null>(null);

  useEffect(() => {
    ApiClient.get<Service[]>('/services?all=true')
      .then(res => setServices(res.data))
      .catch(err => console.error('Failed to load services:', err));
  }, []);

  // Strict scroll cleanup for mobile
  useEffect(() => {
    const handleScroll = () => {
      if (activeGalleryId !== null) {
        setActiveGalleryId(null);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeGalleryId]);

  return (
    <section className="relative max-w-full overflow-hidden bg-slate-50 py-20 transition-colors duration-300 dark:bg-slate-950 md:py-28">
      <div className="container mx-auto px-4 relative z-10">
        <div className="mb-12 max-w-3xl md:mb-16">
          <span className="mb-4 block text-sm font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400">{t('home.detailedServices.eyebrow', 'حلول مصممة لاحتياجك')}</span>
          <h2 className="mb-5 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white md:text-5xl">
            {t('home.detailedServices.title')} <span className="text-accent">{t('home.detailedServices.titleHighlight')}</span>
          </h2>
          <p className="max-w-3xl text-base leading-8 text-slate-500 dark:text-slate-400 md:text-lg">
            {t('home.detailedServices.desc')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {services.map((service) => (
            <ServiceCard 
              key={service.id} 
              service={service} 
              isAr={isAr} 
              t={t} 
              activeGalleryId={activeGalleryId}
              setActiveGalleryId={setActiveGalleryId}
            />
          ))}
        </div>
        
        {services.length === 0 && (
          <div className="text-center text-gray-500 py-10">
            جاري تحميل الخدمات...
          </div>
        )}
      </div>
    </section>
  );
}
