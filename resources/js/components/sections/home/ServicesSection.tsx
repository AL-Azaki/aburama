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
      className="bg-surface dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300 shadow-sm hover:shadow-md flex flex-col relative overflow-hidden group"
      onMouseEnter={handleInteraction}
      onMouseLeave={() => setActiveGalleryId(null)}
      onFocus={handleInteraction}
      onBlur={() => setActiveGalleryId(null)}
    >
      
      {/* Image Gallery Header - Clickable area */}
      <div 
        dir={isAr ? "rtl" : "ltr"} 
        className="relative w-full aspect-[4/3] bg-gray-100 dark:bg-gray-900 overflow-hidden cursor-pointer"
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
                  className="w-full h-full object-contain relative z-10"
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

      <div className="p-6 md:p-8 flex flex-col flex-1">
        <h3 className="text-xl md:text-2xl font-bold mb-3 tracking-tight">
          <Link 
            to={`/services/${service.slug}`} 
            className="text-primary dark:text-white hover:text-accent transition-colors"
          >
            {title}
          </Link>
        </h3>
        
        <p className="text-text-secondary dark:text-gray-400 mb-6 text-sm md:text-base leading-relaxed flex-1 line-clamp-3">
          {description}
        </p>
        
        {service.slug && (
          <Link
            to={`/services/${service.slug}`}
            className="pt-4 mt-auto border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-accent font-bold hover:text-primary dark:hover:text-white transition-colors duration-300 group/link"
          >
            <span className="text-sm md:text-base">{t('serviceDetailPage.heroBadge', 'تصفح التفاصيل الفنية')}</span>
            <div className="w-10 h-10 rounded-full bg-accent/10 dark:bg-accent/20 flex items-center justify-center group-hover/link:bg-primary dark:group-hover/link:bg-accent group-hover/link:text-white transition-all duration-300">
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
    <section className="py-20 md:py-28 bg-background dark:bg-gray-900 transition-colors duration-300 relative overflow-hidden max-w-full">
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16 md:mb-20">
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-primary dark:text-white mb-6 tracking-tight transition-colors duration-300">
            {t('home.detailedServices.title')} <span className="text-accent">{t('home.detailedServices.titleHighlight')}</span>
          </h2>
          <p className="text-base md:text-xl text-text-secondary dark:text-gray-400 max-w-3xl mx-auto font-medium leading-relaxed transition-colors duration-300">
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
