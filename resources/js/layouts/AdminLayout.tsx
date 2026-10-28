import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingCart, Briefcase, Wrench, LogOut, 
  Menu, X, User, Moon, Sun, Rocket, Settings, MessageSquare, Loader2, BookOpen,
  LineChart, MousePointerClick, Megaphone, Link2, ChevronDown, ExternalLink
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'react-hot-toast';
import { useSettings, useAuth, useTheme } from '../contexts';

// هنا تم حذف language
export default function AdminLayout() {
  const { settings } = useSettings();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { theme,  toggleTheme, toggleLanguage } = useTheme();
  const { i18n, t } = useTranslation();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isRtl = document.documentElement.dir === 'rtl';
  const isMarketingRoute = location.pathname.startsWith('/admin/marketing');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Body scroll lock when mobile drawer is open
  useEffect(() => {
    if (isSidebarOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isSidebarOpen]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    navigate('/admin/login');
    setIsLoggingOut(false);
  };

  const navItems = [
    { name: t('admin.nav.home'), path: '/admin/dashboard', icon: LayoutDashboard },
    { name: t('admin.nav.orders'), path: '/admin/orders', icon: ShoppingCart },
    { name: t('admin.nav.projects'), path: '/admin/projects', icon: Briefcase },
    { name: t('admin.nav.services'), path: '/admin/services', icon: Wrench },
    { name: t('admin.nav.testimonials', 'آراء العملاء'), path: '/admin/testimonials', icon: MessageSquare },
    { name: t('admin.nav.blog', 'المدونة'), path: '/admin/blog', icon: BookOpen },
    { name: t('admin.nav.settings'), path: '/admin/settings', icon: Settings },
  ];

  const marketingItems = [
    { name: t('admin.marketing.overview', 'نظرة عامة'), path: '/admin/marketing/overview', icon: LayoutDashboard },
    { name: t('admin.marketing.tracking', 'التتبع والتحليلات'), path: '/admin/marketing/tracking', icon: LineChart },
    { name: t('admin.marketing.landingPages', 'صفحات الهبوط'), path: '/admin/marketing/landing-pages', icon: MousePointerClick },
    { name: t('admin.marketing.campaigns', 'قوالب الحملات'), path: '/admin/marketing/campaigns', icon: Megaphone },
    { name: t('admin.marketing.urlBuilder', 'منشئ الروابط'), path: '/admin/marketing/url-builder', icon: Link2 },
    { name: t('admin.marketing.guide', 'دليل الاستخدام'), path: '/admin/marketing/guide', icon: BookOpen },
  ];

  const [prevIsMarketingRoute, setPrevIsMarketingRoute] = useState(isMarketingRoute);
  const [isMarketingOpen, setIsMarketingOpen] = useState(isMarketingRoute);

  // Auto-open marketing section when navigating to a marketing route
  if (isMarketingRoute !== prevIsMarketingRoute) {
    setPrevIsMarketingRoute(isMarketingRoute);
    if (isMarketingRoute) {
      setIsMarketingOpen(true);
    }
  }

  if (isLoading) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex transition-colors duration-200">
      <Toaster position={i18n.language === 'ar' ? 'bottom-left' : 'bottom-right'} toastOptions={{
        className: 'dark:bg-gray-800 dark:text-white border border-gray-100 dark:border-gray-700 shadow-xl rounded-xl',
        duration: 4000,
      }} />
      
      {/* Mobile Sidebar Overlay — always rendered, visibility controlled via opacity */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-200 ${
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsSidebarOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' || e.key === 'Enter') setIsSidebarOpen(false);
        }}
        role="button"
        tabIndex={isSidebarOpen ? 0 : -1}
        aria-label={t('admin.a11y.closeMenu', 'إغلاق القائمة')}
      />

      {/* Sidebar — always dark in both themes */}
      <aside 
        aria-label={t('admin.nav.sidebar', 'القائمة الجانبية')}
        className={`fixed lg:static inset-y-0 start-0 z-50 w-64 bg-gray-900 text-white transition-transform duration-300 ease-in-out ${
          isSidebarOpen 
            ? 'translate-x-0' 
            : isRtl 
              ? 'translate-x-full lg:translate-x-0' 
              : '-translate-x-full lg:translate-x-0'
        } flex flex-col`}
      >
        {/* Sidebar Header */}
        <div className="h-14 flex items-center justify-between px-5 border-b border-gray-800">
          <div className="flex items-center gap-3 text-amber-500 font-bold text-lg">
            <Rocket className="w-5 h-5" aria-hidden="true" />
            <span className="truncate">{settings?.siteName || t('home.title')}</span>
          </div>
          <button 
            className="lg:hidden text-gray-400 hover:text-white p-2.5 rounded-lg hover:bg-gray-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent min-w-[44px] min-h-[44px] flex items-center justify-center" 
            onClick={() => setIsSidebarOpen(false)}
            aria-label={t('admin.a11y.closeMenu', 'إغلاق القائمة')}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* User Info */}
        <div className="px-5 py-3.5 border-b border-gray-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center text-gray-300 shrink-0">
              <User className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-sm text-gray-200 truncate">{user?.name || t('admin.role.admin', 'مدير النظام')}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email || 'admin@aburama.com'}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto" aria-label={t('admin.nav.sidebar', 'القائمة الجانبية')}>
          {/* Main Section Label */}
          <p className="px-3.5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500" aria-hidden="true">
            {t('admin.nav.sectionMain', 'القائمة الرئيسية')}
          </p>
          
          <div className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive 
                      ? 'bg-accent/10 text-accent font-semibold border-s-[3px] border-accent' 
                      : 'text-gray-400 hover:bg-gray-800/60 hover:text-gray-200 font-normal'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-accent' : ''}`} aria-hidden="true" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Marketing Section */}
          <div className="pt-4 mt-4 border-t border-gray-800/80">
            <p className="px-3.5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500" aria-hidden="true">
              {t('admin.nav.sectionMarketing', 'التسويق')}
            </p>
            
            <button
              onClick={() => setIsMarketingOpen(!isMarketingOpen)}
              aria-expanded={isMarketingOpen}
              className={`flex items-center justify-between w-full px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                isMarketingRoute && !isMarketingOpen
                  ? 'text-accent'
                  : 'text-gray-400 hover:bg-gray-800/60 hover:text-gray-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <Rocket className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-medium">{t('admin.marketing.center', 'مركز التسويق')}</span>
              </div>
              <ChevronDown 
                className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                  isMarketingOpen ? 'rotate-0' : (isRtl ? 'rotate-90' : '-rotate-90')
                }`} 
                aria-hidden="true" 
              />
            </button>
            
            <div 
              className={`overflow-hidden transition-all duration-200 ease-in-out ${
                isMarketingOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="mt-1 ms-4 space-y-0.5 border-s border-gray-800 ps-2">
                {marketingItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsSidebarOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2.5 px-3 py-2 text-xs rounded-md transition-colors ${
                        isActive 
                          ? 'bg-accent/15 text-accent font-medium' 
                          : 'text-gray-400 hover:bg-gray-800/60 hover:text-gray-200'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-accent' : ''}`} aria-hidden="true" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-800">
          <button 
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-busy={isLoggingOut}
            className={`flex items-center gap-3 px-3.5 py-2.5 w-full rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors ${isLoggingOut ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoggingOut ? <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" /> : <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span>{isLoggingOut ? t('admin.loggingOut', 'جاري الخروج...') : t('admin.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header — compact and professional */}
        <header className="h-14 bg-white dark:bg-gray-800 border-b border-gray-200/80 dark:border-gray-700/80 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10 shrink-0 transition-colors duration-200">
          <div className="flex items-center">
            <button 
              className="lg:hidden p-2.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent min-w-[44px] min-h-[44px] flex items-center justify-center"
              onClick={() => setIsSidebarOpen(true)}
              aria-expanded={isSidebarOpen}
              aria-label={t('admin.a11y.openMenu', 'فتح القائمة')}
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button 
              onClick={toggleLanguage} 
              className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent min-w-[36px] min-h-[36px] flex items-center justify-center" 
              aria-label={t('admin.a11y.toggleLang', 'تغيير اللغة')}
            >
              <span className="font-semibold text-xs uppercase">{i18n.language === 'ar' ? 'EN' : 'AR'}</span>
            </button>
            <button 
              onClick={toggleTheme} 
              className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent min-w-[36px] min-h-[36px] flex items-center justify-center" 
              aria-label={t('admin.a11y.toggleTheme', 'تبديل المظهر')}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>
            
            <div className="h-5 w-px bg-gray-200 dark:bg-gray-700 hidden sm:block" aria-hidden="true"></div>
            
            {/* View Site — Desktop */}
            <Link 
              to="/" 
              target="_blank" 
              className="text-xs font-semibold text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600/40 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors hidden sm:inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label={t('admin.header.viewSite', 'عرض الموقع')}
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('admin.header.viewSite', 'عرض الموقع')}</span>
            </Link>

            {/* View Site — Mobile (icon-only) */}
            <Link 
              to="/" 
              target="_blank" 
              className="sm:hidden p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent min-w-[36px] min-h-[36px] flex items-center justify-center"
              aria-label={t('admin.header.viewSite', 'عرض الموقع')}
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8 transition-colors duration-200">
          <Outlet />
        </div>
      </main>

    </div>
  );
}
