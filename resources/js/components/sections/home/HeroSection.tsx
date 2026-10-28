import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../../contexts/SettingsContext';
import { Badge } from '../../ui/Badge';

export function HeroSection() {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const isAr = i18n.language === 'ar';

  return (
    <section className="relative py-20 md:pt-36 md:pb-40 overflow-hidden flex items-center justify-center min-h-[90vh] max-w-full">
      {/* Background Layer */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden bg-primary">
        <img 
          src="/images/services/finishing/01.webp" 
          alt="Premium Service"
          role="presentation"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover opacity-30 mix-blend-overlay" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/95 via-primary/80 to-primary/95 z-10"></div>
      </div>

      {/* Content Layer */}
      <div className="container mx-auto px-4 relative z-20 text-center flex flex-col items-center">
        <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <Badge 
            shape="pill" 
            className="!py-2.5 !px-6 !bg-accent/10 !text-accent !text-sm mb-8 !border-accent/20 backdrop-blur-md shadow-lg shadow-accent/5 border"
          >
            {t('home.badge')}
          </Badge>
        </div>
        
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white mb-8 tracking-tight leading-tight drop-shadow-2xl animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          {settings?.siteName || t('home.title')} <br className="hidden md:block" />
          <span className="text-accent drop-shadow-lg">{t('home.titleHighlight')}</span>
        </h1>
        
        <p className="text-xl md:text-2xl text-background/90 mb-12 max-w-3xl mx-auto leading-relaxed drop-shadow-md animate-fade-in-up font-light" style={{ animationDelay: '0.3s' }}>
          {settings?.siteDescription || t('home.subtitle')}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-5 justify-center w-full sm:w-auto animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <Link to="/contact" className="group bg-accent text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-accent/90 transition-all shadow-md hover:-translate-y-1 flex items-center justify-center gap-3 w-full sm:w-auto">
            {t('home.cta')}
            <ArrowLeft className={`w-5 h-5 transition-transform ${isAr ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} aria-hidden="true" />
          </Link>
          <Link to="/services" className="bg-white/5 text-white px-10 py-4 rounded-xl font-bold text-lg border border-white/10 hover:bg-white/10 hover:border-white/20 backdrop-blur-md transition-all flex items-center justify-center shadow-sm w-full sm:w-auto">
            {t('home.explore')}
          </Link>
        </div>
        
        <div className="mt-12 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <div className="inline-flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 transition-colors py-2.5 px-6 rounded-full border border-white/10 backdrop-blur-sm shadow-lg">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-success shadow-[0_0_8px_rgba(22,163,74,0.8)]"></span>
            </span>
            <span className="text-sm text-background/90 font-medium drop-shadow-md">
              {t('trust.response')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
