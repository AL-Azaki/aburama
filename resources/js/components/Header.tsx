import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ShieldUser, Moon, Sun, Globe, MessageCircle, ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import BrandIdentity from './common/BrandIdentity';
import { useLocation } from 'react-router-dom';

export default function Header() {
  const { t, i18n } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  
  // Use centralized theme and language toggles to ensure persistence
  const { theme, toggleTheme, toggleLanguage } = useTheme();
  const isAr = i18n.language === 'ar';
  const closeMenu = () => setIsMenuOpen(false);
  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  return (
    <header className="bg-background dark:bg-gray-900 shadow-sm sticky top-0 z-50 transition-colors duration-300 border-b border-gray-200/50 dark:border-gray-800">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        
        {/* Left: Logo */}
        <Link to="/" className="flex items-center z-50 group transition-transform duration-300 hover:opacity-90">
          <BrandIdentity 
            imageClassName="max-h-12 md:max-h-14 group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Center: Desktop Navigation */}
        <nav className="hidden md:flex gap-8 font-semibold text-text dark:text-gray-300">
          <Link to="/" className="hover:text-accent transition-colors">{t('nav.home')}</Link>
          <Link to="/services" className="hover:text-accent transition-colors">{t('nav.services')}</Link>
          <Link to="/portfolio" className="hover:text-accent transition-colors">{t('nav.portfolio')}</Link>
          <Link to="/about" className="hover:text-accent transition-colors">{t('nav.about')}</Link>
          <Link to="/blog" className="hover:text-accent transition-colors">{i18n.language === 'ar' ? 'المدونة' : 'Blog'}</Link>
          <Link to="/contact" className="hover:text-accent transition-colors">{t('nav.contact')}</Link>
        </nav>

        {/* Right: Actions & Mobile Menu Toggle */}
        <div className="flex items-center gap-3 z-50">

          {/* Secondary Actions */}
          <div className="hidden sm:flex items-center gap-1">
            <button 
              onClick={toggleLanguage} 
              className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors" 
              aria-label={i18n.language === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
            >
              <Globe className="w-5 h-5" />
            </button>

            <button onClick={toggleTheme} className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors" aria-label="Toggle Theme">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            
            <Link to="/admin/dashboard" title="Admin Dashboard" className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
              <ShieldUser className="w-5 h-5" />
            </Link>
          </div>

          {/* Primary CTA */}
          <Link to="/contact" className="hidden md:inline-flex bg-accent text-white px-6 py-2.5 rounded-lg font-bold hover:bg-accent/90 transition-colors shadow-sm">
            {t('nav.requestService')}
          </Link>

          {/* Hamburger Menu Icon */}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm transition hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white" aria-label={isMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMenuOpen}>
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      <div className={`fixed inset-0 z-40 md:hidden ${isMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'}`} aria-hidden={!isMenuOpen}>
        <button type="button" onClick={closeMenu} className={`absolute inset-0 h-full w-full bg-slate-950/45 backdrop-blur-sm transition-opacity duration-300 ${isMenuOpen ? 'opacity-100' : 'opacity-0'}`} aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'} />
        <aside className={`absolute bottom-0 top-0 ${isAr ? 'right-0' : 'left-0'} flex w-[min(88vw,390px)] flex-col bg-white shadow-2xl transition-transform duration-300 dark:bg-slate-950 ${isMenuOpen ? 'translate-x-0' : (isAr ? 'translate-x-full' : '-translate-x-full')}`} aria-label={isAr ? 'القائمة الرئيسية' : 'Main navigation'}>
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5 dark:border-slate-800">
            <BrandIdentity />
            <button type="button" onClick={closeMenu} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-amber-50 hover:text-amber-600 dark:bg-slate-900 dark:text-slate-300" aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4 text-text dark:text-gray-300 font-semibold">
            {[
              ['/', t('nav.home')],
              ['/services', t('nav.services')],
              ['/portfolio', t('nav.portfolio')],
              ['/about', t('nav.about')],
              ['/blog', isAr ? 'المدونة' : 'Blog'],
              ['/contact', t('nav.contact')],
            ].map(([path, label]) => (
              <Link key={path} to={path} onClick={closeMenu} className={`flex items-center justify-between rounded-2xl px-4 py-4 transition ${isActive(path) ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' : 'hover:bg-slate-50 dark:hover:bg-slate-900'}`}>
                <span>{label}</span>
                <ChevronLeft className={`h-5 w-5 ${isAr ? '' : 'rotate-180'}`} />
              </Link>
            ))}
          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button 
              onClick={() => { toggleLanguage(); closeMenu(); }} 
              className="flex w-full items-center justify-between rounded-2xl px-4 py-4 text-sm font-bold text-gray-700 transition hover:bg-slate-50 hover:text-amber-600 dark:text-gray-200 dark:hover:bg-slate-900"
            >
              <Globe className="w-5 h-5" />
              <span className="uppercase">{i18n.language === 'ar' ? 'English' : 'عربي'}</span>
            </button>
            <button onClick={() => { toggleTheme(); closeMenu(); }} className="flex w-full items-center justify-between rounded-2xl px-4 py-4 text-text transition hover:bg-slate-50 hover:text-accent dark:text-gray-300 dark:hover:bg-slate-900">
              {theme === 'dark' ? <span className="flex items-center gap-2"><Sun className="w-5 h-5" /> {i18n.language === 'ar' ? 'وضع نهاري' : 'Light Mode'}</span> : <span className="flex items-center gap-2"><Moon className="w-5 h-5" /> {i18n.language === 'ar' ? 'وضع ليلي' : 'Dark Mode'}</span>}
            </button>
          </div>
          <Link to="/admin/dashboard" onClick={closeMenu} className="mt-2 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm text-text transition hover:bg-slate-50 hover:text-accent dark:text-gray-300 dark:hover:bg-slate-900">
            <ShieldUser className="w-5 h-5" />
            <span>{i18n.language === 'ar' ? 'لوحة التحكم (Admin)' : 'Admin Dashboard'}</span>
          </Link>
          <Link to="/contact" onClick={closeMenu} className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-4 text-center font-bold text-white shadow-xl transition hover:bg-amber-500 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400">
            <MessageCircle className="h-5 w-5" />
            {isAr ? 'تحدث معنا عبر واتساب' : 'Chat with us on WhatsApp'}
          </Link>
          </nav>
        </aside>
      </div>
    </header>
  );
}
