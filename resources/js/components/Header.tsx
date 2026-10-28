import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ShieldUser, Moon, Sun, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import BrandIdentity from './common/BrandIdentity';

export default function Header() {
  const { t, i18n } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Use centralized theme and language toggles to ensure persistence
  const { theme, toggleTheme, toggleLanguage } = useTheme();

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
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-gray-600 dark:text-gray-300" aria-label="Toggle Menu">
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      <div className={`md:hidden absolute top-full left-0 w-full bg-background dark:bg-gray-900 shadow-xl transition-all duration-300 origin-top overflow-hidden ${isMenuOpen ? 'max-h-[550px] border-t dark:border-gray-800' : 'max-h-0'}`}>
        <nav className="flex flex-col p-4 gap-2 text-text dark:text-gray-300 font-semibold">
          <Link to="/" onClick={() => setIsMenuOpen(false)} className="hover:text-accent p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">{t('nav.home')}</Link>
          <Link to="/services" onClick={() => setIsMenuOpen(false)} className="hover:text-accent p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">{t('nav.services')}</Link>
          <Link to="/portfolio" onClick={() => setIsMenuOpen(false)} className="hover:text-accent p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">{t('nav.portfolio')}</Link>
          <Link to="/about" onClick={() => setIsMenuOpen(false)} className="hover:text-accent p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">{t('nav.about')}</Link>
          <Link to="/blog" onClick={() => setIsMenuOpen(false)} className="hover:text-accent p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">{i18n.language === 'ar' ? 'المدونة' : 'Blog'}</Link>
          <Link to="/contact" onClick={() => setIsMenuOpen(false)} className="hover:text-accent p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">{t('nav.contact')}</Link>
          
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-800">
            <button 
              onClick={() => { toggleLanguage(); setIsMenuOpen(false); }} 
              className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-amber-600 dark:hover:text-amber-500 rounded-full transition-all duration-300"
            >
              <Globe className="w-5 h-5" />
              <span className="uppercase">{i18n.language === 'ar' ? 'English' : 'عربي'}</span>
            </button>
            <button onClick={() => { toggleTheme(); setIsMenuOpen(false); }} className="flex items-center gap-2 p-2 text-text dark:text-gray-300 hover:text-accent transition-colors">
              {theme === 'dark' ? <span className="flex items-center gap-2"><Sun className="w-5 h-5" /> {i18n.language === 'ar' ? 'وضع نهاري' : 'Light Mode'}</span> : <span className="flex items-center gap-2"><Moon className="w-5 h-5" /> {i18n.language === 'ar' ? 'وضع ليلي' : 'Dark Mode'}</span>}
            </button>
          </div>

          <Link to="/admin/dashboard" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-2 text-text dark:text-gray-300 hover:text-accent p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors mt-2">
            <ShieldUser className="w-5 h-5" />
            <span>{i18n.language === 'ar' ? 'لوحة التحكم (Admin)' : 'Admin Dashboard'}</span>
          </Link>
          
          <Link to="/contact" onClick={() => setIsMenuOpen(false)} className="bg-accent text-primary px-5 py-3.5 rounded-xl font-bold text-center mt-4 hover:bg-accent/90 transition-all shadow-lg hover:shadow-accent/30 border border-transparent flex items-center justify-center gap-2">
            {t('nav.requestService')}
          </Link>
        </nav>
      </div>
    </header>
  );
}

