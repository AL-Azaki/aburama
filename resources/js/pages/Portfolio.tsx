import { useState, useEffect } from 'react';
import { Maximize2, MapPin, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ApiClient } from '../lib/api';
import { useSettings } from '../contexts/SettingsContext';
import { BeforeAfterSlider } from '../components/common/BeforeAfterSlider';
import { OptimizedImage } from '../components/common/OptimizedImage';
import { PORTFOLIO_CATEGORIES } from '../data/portfolioCaseStudies';

interface ProjectType {
  id: number | string;
  slug?: string;
  title: string;
  category: string;
  location_district?: string;
  image_path: string | null;
  video_path?: string | null;
  video_url?: string | null;
  description: string;
  images?: any[];
}

export default function Portfolio() {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const isAr = i18n.language === 'ar';
  const [activeCategory, setActiveCategory] = useState<string>(PORTFOLIO_CATEGORIES[0].key);
  
  const [projects, setProjects] = useState<ProjectType[]>(() => {
    const cached = localStorage.getItem('portfolio_projects');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [loading, setLoading] = useState(!projects.length);
  const categories = PORTFOLIO_CATEGORIES;

  useEffect(() => {
    ApiClient.get<any[]>('/projects')
      .then(response => {
        const apiData = response.data || [];
        setProjects(apiData);
        localStorage.setItem('portfolio_projects', JSON.stringify(apiData));
        setLoading(false);
      })
      .catch(error => {
        console.error("Error fetching projects from API:", error);
        setLoading(false);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, i18n.language]);

  const filteredProjects = activeCategory === PORTFOLIO_CATEGORIES[0].key || activeCategory === 'all'
    ? projects 
    : projects.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-slate-50 py-10 transition-colors duration-300 dark:bg-slate-950 sm:py-16">
      <Helmet>
        <title>{t('nav.portfolio')} | {settings?.siteName || t('home.title')}</title>
        <meta name="description" content={settings?.siteDescription || t('home.subtitle')} />
        <meta name="keywords" content={t('home.keywords', "معرض أعمال, سابقة أعمال, مشاريع تقنية, مشاريع شبكات, دراسات حالة هندسية, جميع مناطق المملكة, جدة")} />
        <link rel="canonical" href={`${window.location.origin}/portfolio`} />
        <meta property="og:title" content={`${t('nav.portfolio')} | ${settings?.siteName || t('home.title')}`} />
        <meta property="og:description" content={settings?.siteDescription || t('home.subtitle')} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${window.location.origin}/portfolio`} />
      </Helmet>
      <div className="container mx-auto px-4">
        {/* Header Section */}
        <div className="relative mx-auto mb-10 max-w-5xl overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-10 text-center shadow-2xl shadow-slate-900/10 sm:px-12 sm:py-14">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-amber-500/20 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-28 -right-10 h-72 w-72 rounded-full bg-orange-500/15 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <span className="mb-4 inline-flex items-center rounded-full border border-amber-400/25 bg-amber-400/10 px-4 py-1.5 text-xs font-bold tracking-wide text-amber-300">
              {isAr ? 'أبو راما · خبرة تُرى في التفاصيل' : 'Abu Rama · Experience in every detail'}
            </span>
            <h1 className="mb-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
            {t('portfolio.title')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-amber-500">{t('portfolio.titleHighlight')}</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            {t('portfolio.subtitle')}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-300 sm:gap-8">
            <span>{isAr ? 'تنفيذ منظم' : 'Organised delivery'}</span>
            <span className="h-1 w-1 rounded-full bg-amber-400" aria-hidden="true" />
            <span>{isAr ? 'حلول تناسب احتياجك' : 'Solutions made for you'}</span>
            <span className="h-1 w-1 rounded-full bg-amber-400" aria-hidden="true" />
            <span>{isAr ? 'تغطية جدة والمملكة' : 'Jeddah & Saudi coverage'}</span>
          </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="mb-10 flex items-center gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label={isAr ? 'تصفية المشاريع' : 'Filter projects'}>
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              aria-pressed={activeCategory === cat.key}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-bold transition-all duration-300 ${
                activeCategory === cat.key 
                  ? 'border-slate-950 bg-slate-950 text-white shadow-lg shadow-slate-900/15 dark:border-amber-500 dark:bg-amber-500 dark:text-slate-950' 
                  : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-amber-500'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
            {isAr ? `${filteredProjects.length} مشروعًا في معرضنا` : `${filteredProjects.length} projects in our portfolio`}
          </p>
          <div className="hidden h-px flex-1 bg-slate-200 dark:bg-slate-800 sm:block" />
        </div>

        {/* Featured Interactive Before/After Showcase */}
        <div className="mb-16 bg-gray-50 dark:bg-gray-800/50 p-6 md:p-10 rounded-3xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-sm font-semibold mb-3 border border-amber-500/20">
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isAr ? 'التوثيق الميداني الحي' : 'Live Field Verification'}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
              {isAr ? 'شاهد جودة التحول الهندسي (قبل وبعد)' : 'Witness Our Architectural Transformation (Before & After)'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base leading-relaxed">
              {isAr
                ? 'مقارنة حقيقية من مشاريعنا المنفذة في الفلل والمباني التجارية بجدة وجميع مناطق المملكة. اسحب الشريط التفاعلي لرؤية الفرق الميداني.'
                : 'Real comparison from our executed villa and commercial projects in Jeddah and All Saudi Arabia Regions. Drag the slider to experience the difference.'}
            </p>
          </div>
          <BeforeAfterSlider
            beforeImage="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=1200"
            afterImage="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200"
            beforeLabel={isAr ? 'الوضع السابق قبل تدخل أبو راما' : 'Condition Before Abu Rama Electric Intervention'}
            afterLabel={isAr ? 'النتيجة النهائية والتشطيب الهندسي المتقن' : 'Final Engineered & Organized Result'}
          />
        </div>

        {/* Loading State or Projects */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {loading ? (
            // Skeleton State
            [...Array(6)].map((_, i) => (
              <div key={i} className="rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse h-96 w-full border border-gray-200 dark:border-gray-700"></div>
            ))
          ) : filteredProjects.length === 0 ? (
            // Empty State
            <div className="col-span-full w-full text-center text-gray-500 dark:text-gray-400 py-20 font-bold text-lg bg-gray-50 dark:bg-gray-800/50 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm">
              {t('portfolio.empty')}
            </div>
          ) : (
            filteredProjects.map((project) => {
              const images = [...(project.images || [])].sort((a: any, b: any) => a.sort_order - b.sort_order);
              const primaryImage = images.find(i => i.is_primary) || images[0];
              
              const getImageUrl = (path: string | null) => {
                if (!path) return null;
                if (path.startsWith('http')) return path;
                if (path.startsWith('/storage')) {
                  const baseUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace('/api', '');
                  return `${baseUrl}${path}`;
                }
                return path;
              };
              
              const imageUrl = primaryImage ? (primaryImage.url || getImageUrl(primaryImage.image_path)) : getImageUrl(project.image_path);
              const videoUrl = getImageUrl(project.video_path || project.video_url || null);
              const activeMedia = imageUrl || videoUrl;
              const isVideo = (activeMedia && /\.(mp4|webm|ogg|mov)$/i.test(activeMedia.split('?')[0])) || (!imageUrl && !!videoUrl);
              const targetLink = `/portfolio/${project.slug}`;
              
              return (
                <Link
                  to={targetLink}
                  key={project.id} 
                  className="group relative flex h-[28rem] cursor-pointer flex-col justify-end overflow-hidden rounded-[1.75rem] border border-slate-200 bg-gray-100 shadow-lg shadow-slate-900/5 transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl dark:border-slate-800 dark:bg-gray-800"
                >
                  <OptimizedImage
                    src={activeMedia}
                    isVideo={isVideo}
                    alt={`${project.title} - ${project.category} ${project.location_district ? `في ${project.location_district}` : 'في جدة وجميع مناطق المملكة'}`}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    fallback={
                      <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 font-medium">
                        {t('portfolio.comingSoon')}
                      </div>
                    }
                  />
                  
                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-900/60 to-transparent opacity-90 transition-opacity duration-300 pointer-events-none" aria-hidden="true"></div>
                  
                  {/* Content */}
                  <div className="relative z-10 p-6 transition-transform duration-300 group-hover:-translate-y-1 sm:p-7">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className="inline-flex items-center rounded-full border border-amber-300/30 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300 backdrop-blur-sm">
                        {PORTFOLIO_CATEGORIES.find(c => c.key === project.category)?.label || project.category}
                      </span>
                      {project.location_district && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/40 backdrop-blur-sm text-gray-300 text-xs font-medium border border-white/10">
                          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate max-w-[150px] sm:max-w-[180px]">{project.location_district}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="mb-2 text-xl font-extrabold leading-snug text-white transition-colors group-hover:text-amber-300 sm:text-2xl">
                      {project.title}
                    </h3>

                    <p className="text-gray-300 text-sm line-clamp-2 mb-4 opacity-90 group-hover:opacity-100 transition-opacity">
                      {project.description}
                    </p>

                    <div className="flex items-center gap-2 text-amber-400 text-sm font-bold pt-2 border-t border-white/10">
                      <span>{isAr ? 'عرض دراسة الحالة والتفاصيل' : 'View Case Study Details'}</span>
                      {isAr ? <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> : <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
                    </div>
                  </div>

                  {/* View Icon */}
                  <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-md p-2.5 rounded-full text-white opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-110">
                    <Maximize2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
