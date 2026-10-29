import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Image as ImageIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '../../ui/Badge';
import { OptimizedImage } from '../../common/OptimizedImage';

export interface ProjectType {
  id: number;
  title: string;
  category: string;
  image_path: string | null;
  raw_image_path?: string | null;
  video_path?: string | null;
  raw_video_path?: string | null;
  video_url?: string | null;
  description: string;
  updated_at?: string;
  images?: { url: string; is_primary: boolean; sort_order?: number; raw_path?: string }[];
}

interface ProjectsSectionProps {
  projects: ProjectType[];
  loading: boolean;
}

export function ProjectsSection({ projects, loading }: ProjectsSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="max-w-full overflow-hidden bg-white py-20 transition-colors duration-300 dark:bg-slate-900 md:py-28">
      <div className="container mx-auto mb-12 flex items-end justify-between gap-6 px-4 md:mb-14">
        <div>
          <span className="mb-4 block text-sm font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400">{t('home.projects.eyebrow', 'أعمال تُرى وتُحكى')}</span>
          <h2 className="mb-3 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white md:text-5xl">{t('home.projects.title')}</h2>
          <p className="max-w-xl text-slate-500 dark:text-slate-400">{t('home.projects.subtitle')}</p>
        </div>
        <Link to="/portfolio" className="hidden shrink-0 rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-amber-400 hover:text-amber-600 md:inline-flex dark:border-slate-700 dark:text-slate-200">
          {t('home.projects.viewAll', 'عرض كل المشاريع')}
        </Link>
      </div>
      
      <div className="w-full px-4">
        <div className="mx-auto flex w-full max-w-7xl snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-8 [touch-action:pan-y] no-scrollbar md:gap-7">
          {loading && projects.length === 0 ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="relative w-72 sm:w-80 h-56 rounded-xl overflow-hidden shadow-sm shrink-0 snap-center border border-gray-200 dark:border-gray-700 animate-pulse bg-gray-300 dark:bg-gray-700">
                <div className="absolute bottom-5 right-5 w-1/3 h-6 bg-gray-400/50 dark:bg-gray-600 rounded-full mb-3"></div>
                <div className="absolute bottom-5 right-5 w-2/3 h-8 bg-gray-400/50 dark:bg-gray-600 rounded mt-10"></div>
              </div>
            ))
          ) : projects.length === 0 && !loading ? (
            <div className="w-full text-center text-gray-500 dark:text-gray-400 py-10 font-bold">{t('home.projects.empty')}</div>
          ) : (
            projects.map((project, i) => {
              return <HomeProjectCard key={project.id || i} project={project} />;
            })
          )}
        </div>
      </div>
    </section>
  );
}

function HomeProjectCard({ project }: { project: ProjectType }) {
  const [activeIdx, setActiveIdx] = useState(0);
  
  const getImageUrl = (path: string | null) => {
    if (!path) return null;
    const cacheBuster = typeof project.updated_at === 'string' ? new Date(project.updated_at).getTime() : project.id;
    
    if (path.startsWith('http')) {
      if (path.includes('/storage/')) {
        return path.includes('?') ? `${path}&v=${cacheBuster}` : `${path}?v=${cacheBuster}`;
      }
      return path;
    }
    
    if (path.startsWith('/storage')) {
      const baseUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace('/api', '');
      return `${baseUrl}${path}?v=${cacheBuster}`;
    }
    
    return path;
  };

  const mediaItems: { type: 'image' | 'video'; url: string }[] = [];
  
  if (project.images && project.images.length > 0) {
    const sortedImages = [...project.images].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    sortedImages.forEach(img => {
      const url = getImageUrl(img.url);
      if (url) mediaItems.push({ type: 'image', url });
    });
  } else if (project.image_path) {
    const url = getImageUrl(project.image_path);
    if (url) mediaItems.push({ type: 'image', url });
  }

  const videoUrlRaw = project.video_path || project.video_url;
  if (videoUrlRaw) {
    const url = getImageUrl(videoUrlRaw);
    if (url) mediaItems.push({ type: 'video', url });
  }
  
  const validMedia = mediaItems.filter(m => m.url);
  const activeMedia = validMedia[activeIdx];

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveIdx(prev => (prev === validMedia.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveIdx(prev => (prev === 0 ? validMedia.length - 1 : prev - 1));
  };

  return (
    <Link to="/portfolio" className="group/card relative block h-72 w-[82vw] shrink-0 snap-center overflow-hidden rounded-[1.5rem] border border-slate-200 shadow-[0_18px_50px_-25px_rgba(15,23,42,0.5)] sm:w-[26rem] md:h-80 dark:border-slate-700">
      <div className="w-full h-full relative">
        {activeMedia ? (
          <OptimizedImage
            src={activeMedia.url}
            isVideo={activeMedia.type === 'video'}
            alt={`${project.title} - ${project.category}`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105 pointer-events-none"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-gray-400">
            <ImageIcon className="w-10 h-10" aria-hidden="true" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent opacity-90 pointer-events-none"></div>
        
        {validMedia.length > 1 && (
          <>
            <button type="button" onClick={handlePrev} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-amber-500 z-20 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
            <button type="button" onClick={handleNext} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-amber-500 z-20 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div className="absolute top-3 right-3 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded-md z-10 tracking-widest pointer-events-none">
              {String(activeIdx + 1).padStart(2, '0')} / {String(validMedia.length).padStart(2, '0')}
            </div>
            
            <div className="absolute bottom-20 left-0 right-0 flex justify-center gap-1.5 z-20 pointer-events-none">
              {validMedia.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveIdx(i);
                  }}
                  className={`pointer-events-auto w-2 h-2 rounded-full transition-all ${i === activeIdx ? 'bg-amber-500 w-4' : 'bg-white/60 hover:bg-white'}`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-5 text-right pointer-events-none">
          <Badge shape="rounded" className="!px-3 !py-1 !bg-black/60 backdrop-blur-md !border-transparent !text-white !text-xs mb-3 border">
            {project.category}
          </Badge>
          <h3 className="text-white font-bold text-lg leading-snug line-clamp-2">{project.title}</h3>
        </div>
      </div>
    </Link>
  );
}
