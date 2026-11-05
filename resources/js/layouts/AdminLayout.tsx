import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Briefcase,
  Wrench,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Rocket,
  Settings,
  MessageSquare,
  Loader2,
  BookOpen,
  LineChart,
  MousePointerClick,
  Megaphone,
  Link2,
  ChevronDown,
  ExternalLink,
  Zap,
  Globe,
  ChevronRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'react-hot-toast';
import { useSettings, useAuth, useTheme } from '../contexts';

export default function AdminLayout() {
  const { settings } = useSettings();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { theme, toggleTheme, toggleLanguage } = useTheme();
  const { i18n, t } = useTranslation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isAr = i18n.language === 'ar';
  const isRtl = document.documentElement.dir === 'rtl' || isAr;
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

  const mainNavItems = [
    { name: t('admin.nav.home', isAr ? 'الرئيسية' : 'Overview'), path: '/admin/dashboard', icon: LayoutDashboard },
    { name: t('admin.nav.orders', isAr ? 'الطلبات' : 'Orders'), path: '/admin/orders', icon: ShoppingCart },
    { name: t('admin.nav.projects', isAr ? 'المشاريع' : 'Projects'), path: '/admin/projects', icon: Briefcase },
    { name: t('admin.nav.services', isAr ? 'الخدمات' : 'Services'), path: '/admin/services', icon: Wrench },
  ];

  const contentNavItems = [
    { name: t('admin.nav.testimonials', isAr ? 'آراء العملاء' : 'Testimonials'), path: '/admin/testimonials', icon: MessageSquare },
    { name: t('admin.nav.blog', isAr ? 'المدونة' : 'Blog'), path: '/admin/blog', icon: BookOpen },
  ];

  const marketingItems = [
    { name: t('admin.marketing.overview', isAr ? 'نظرة عامة' : 'Overview'), path: '/admin/marketing/overview', icon: LayoutDashboard },
    { name: t('admin.marketing.tracking', isAr ? 'التتبع والتحليلات' : 'Tracking & Analytics'), path: '/admin/marketing/tracking', icon: LineChart },
    { name: t('admin.marketing.landingPages', isAr ? 'صفحات الهبوط' : 'Landing Pages'), path: '/admin/marketing/landing-pages', icon: MousePointerClick },
    { name: t('admin.marketing.campaigns', isAr ? 'قوالب الحملات' : 'Campaign Templates'), path: '/admin/marketing/campaigns', icon: Megaphone },
    { name: t('admin.marketing.urlBuilder', isAr ? 'منشئ الروابط' : 'URL Builder'), path: '/admin/marketing/url-builder', icon: Link2 },
    { name: t('admin.marketing.guide', isAr ? 'دليل الاستخدام' : 'Usage Guide'), path: '/admin/marketing/guide', icon: BookOpen },
  ];

  const systemNavItems = [
    { name: t('admin.nav.settings', isAr ? 'الإعدادات' : 'Settings'), path: '/admin/settings', icon: Settings },
  ];

  const [prevIsMarketingRoute, setPrevIsMarketingRoute] = useState(isMarketingRoute);
  const [isMarketingOpen, setIsMarketingOpen] = useState(isMarketingRoute);

  if (isMarketingRoute !== prevIsMarketingRoute) {
    setPrevIsMarketingRoute(isMarketingRoute);
    if (isMarketingRoute) {
      setIsMarketingOpen(true);
    }
  }

  // Compute current active page title for top bar context
  const allRoutes = [...mainNavItems, ...contentNavItems, ...marketingItems, ...systemNavItems];
  const currentRouteItem = allRoutes.find((item) => location.pathname === item.path);
  const currentSectionLabel = isMarketingRoute
    ? t('admin.marketing.center', isAr ? 'مركز التسويق' : 'Marketing Center')
    : t('admin.dashboard', isAr ? 'لوحة الإدارة' : 'Admin Console');

  if (isLoading) return null;

  const siteTitle = settings?.siteName || t('home.title', isAr ? 'أبو راما' : 'Abu Rama');
  const userInitial = (user?.name || (isAr ? 'م' : 'A')).charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50/80 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex transition-colors duration-200">
      <Toaster
        position={isAr ? 'bottom-left' : 'bottom-right'}
        toastOptions={{
          className:
            '!bg-white dark:!bg-slate-900 !text-slate-900 dark:!text-slate-100 border border-slate-200/80 dark:border-slate-800 shadow-lg rounded-xl text-sm font-medium',
          duration: 4000,
        }}
      />

      {/* Mobile Sidebar Overlay */}
      <div
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] z-40 lg:hidden transition-opacity duration-200 ${
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsSidebarOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' || e.key === 'Enter') setIsSidebarOpen(false);
        }}
        role="button"
        tabIndex={isSidebarOpen ? 0 : -1}
        aria-label={t('admin.a11y.closeMenu', isAr ? 'إغلاق القائمة' : 'Close menu')}
      />

      {/* Sidebar */}
      <aside
        aria-label={t('admin.nav.sidebar', isAr ? 'القائمة الجانبية' : 'Sidebar Navigation')}
        className={`fixed lg:static inset-y-0 start-0 z-50 w-[264px] bg-[#0B111E] text-slate-200 border-e border-slate-800/80 transition-transform duration-300 ease-out ${
          isSidebarOpen
            ? 'translate-x-0'
            : isRtl
            ? 'translate-x-full lg:translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        } flex flex-col shrink-0 select-none`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-15 flex items-center justify-between px-4 border-b border-slate-800/80 shrink-0">
          <Link
            to="/admin/dashboard"
            onClick={() => setIsSidebarOpen(false)}
            className="flex items-center gap-3 min-w-0 group focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 text-white flex items-center justify-center shadow-xs shadow-teal-500/20 shrink-0">
              <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex flex-col">
              <span className="font-bold text-sm text-white truncate leading-tight">
                {siteTitle}
              </span>
              <span className="text-[10px] font-medium text-teal-400/90 truncate leading-tight mt-0.5">
                {isAr ? 'نظام الإدارة المتكامل' : 'Enterprise Console'}
              </span>
            </div>
          </Link>

          <button
            type="button"
            className="lg:hidden text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
            onClick={() => setIsSidebarOpen(false)}
            aria-label={t('admin.a11y.closeMenu', isAr ? 'إغلاق القائمة' : 'Close menu')}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav
          className="flex-1 px-3 py-4 overflow-y-auto admin-scroll space-y-5"
          aria-label={t('admin.nav.sidebar', isAr ? 'القائمة الجانبية' : 'Sidebar Navigation')}
        >
          {/* Group 1: Operations */}
          <div>
            <p
              className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
              aria-hidden="true"
            >
              {t('admin.nav.sectionMain', isAr ? 'العمليات والخدمات' : 'Operations')}
            </p>
            <div className="space-y-0.5">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs sm:text-[13px] transition-all duration-150 ${
                      isActive
                        ? 'bg-teal-500/15 text-teal-300 font-semibold border border-teal-500/25 shadow-2xs'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 font-medium border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-400' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Group 2: Content & Reputation */}
          <div>
            <p
              className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
              aria-hidden="true"
            >
              {isAr ? 'المحتوى وتجربة العملاء' : 'Content & Reviews'}
            </p>
            <div className="space-y-0.5">
              {contentNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs sm:text-[13px] transition-all duration-150 ${
                      isActive
                        ? 'bg-teal-500/15 text-teal-300 font-semibold border border-teal-500/25 shadow-2xs'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 font-medium border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-400' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Group 3: Marketing Center */}
          <div>
            <p
              className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
              aria-hidden="true"
            >
              {t('admin.nav.sectionMarketing', isAr ? 'النمو والتسويق' : 'Growth & Marketing')}
            </p>

            <button
              type="button"
              onClick={() => setIsMarketingOpen(!isMarketingOpen)}
              aria-expanded={isMarketingOpen}
              className={`flex items-center justify-between w-full px-3 py-2 rounded-lg text-xs sm:text-[13px] transition-all duration-150 cursor-pointer ${
                isMarketingRoute && !isMarketingOpen
                  ? 'bg-teal-500/10 text-teal-300 font-semibold'
                  : 'text-slate-300 hover:bg-white/[0.04] hover:text-white font-medium'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Rocket
                  className={`w-4 h-4 shrink-0 ${isMarketingRoute ? 'text-teal-400' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{t('admin.marketing.center', isAr ? 'مركز التسويق' : 'Marketing Center')}</span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 shrink-0 ${
                  isMarketingOpen ? 'rotate-0' : isRtl ? 'rotate-90' : '-rotate-90'
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              className={`overflow-hidden transition-all duration-200 ease-in-out ${
                isMarketingOpen ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="ms-3.5 ps-2.5 border-s border-slate-800 space-y-0.5">
                {marketingItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsSidebarOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 text-xs rounded-md transition-colors ${
                        isActive
                          ? 'bg-teal-500/15 text-teal-300 font-semibold'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 font-medium'
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-teal-400' : 'text-slate-500'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Group 4: System */}
          <div>
            <p
              className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
              aria-hidden="true"
            >
              {isAr ? 'النظام' : 'System'}
            </p>
            <div className="space-y-0.5">
              {systemNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs sm:text-[13px] transition-all duration-150 ${
                      isActive
                        ? 'bg-teal-500/15 text-teal-300 font-semibold border border-teal-500/25 shadow-2xs'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 font-medium border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-400' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* User Profile & Logout Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-[#080D17] shrink-0 space-y-2">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-300 font-bold text-xs shrink-0">
              {userInitial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-xs text-slate-200 truncate">
                {user?.name || t('admin.role.admin', isAr ? 'مدير النظام' : 'System Admin')}
              </p>
              <p className="text-[11px] text-slate-500 truncate font-mono">
                {user?.email || 'admin@aburama.com'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-busy={isLoggingOut}
            className={`flex items-center justify-center gap-2 px-3 py-2 w-full rounded-lg text-xs font-semibold text-rose-400 bg-rose-500/[0.06] hover:bg-rose-500/15 hover:text-rose-300 border border-rose-500/15 transition-colors cursor-pointer ${
              isLoggingOut ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isLoggingOut ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{isLoggingOut ? t('admin.loggingOut', isAr ? 'جاري الخروج...' : 'Signing out...') : t('admin.logout', isAr ? 'تسجيل الخروج' : 'Sign Out')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Sticky Header */}
        <header className="h-15 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-20 shrink-0 transition-colors duration-200">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
              onClick={() => setIsSidebarOpen(true)}
              aria-expanded={isSidebarOpen}
              aria-label={t('admin.a11y.openMenu', isAr ? 'فتح القائمة' : 'Open menu')}
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Context Breadcrumb */}
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 font-medium truncate">
                {currentSectionLabel}
              </span>
              {currentRouteItem && (
                <>
                  <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-300 dark:text-slate-600 rtl:rotate-180 shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {currentRouteItem.name}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 min-h-[36px] cursor-pointer"
              aria-label={t('admin.a11y.toggleLang', isAr ? 'تغيير اللغة' : 'Toggle language')}
            >
              <Globe className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span className="uppercase">{isAr ? 'EN' : 'AR'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
              aria-label={t('admin.a11y.toggleTheme', isAr ? 'تبديل المظهر' : 'Toggle theme')}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block mx-0.5" aria-hidden="true" />

            {/* View Site — Desktop */}
            <Link
              to="/"
              target="_blank"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-800 hover:bg-teal-50 hover:text-teal-700 dark:hover:bg-teal-500/15 dark:hover:text-teal-300 border border-slate-200/80 dark:border-slate-700 px-3 py-1.5 rounded-lg transition-colors hidden sm:inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 min-h-[36px]"
              aria-label={t('admin.header.viewSite', isAr ? 'عرض الموقع' : 'View Site')}
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('admin.header.viewSite', isAr ? 'عرض الموقع' : 'View Site')}</span>
            </Link>

            {/* View Site — Mobile (icon-only) */}
            <Link
              to="/"
              target="_blank"
              className="sm:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 min-w-[36px] min-h-[36px] flex items-center justify-center"
              aria-label={t('admin.header.viewSite', isAr ? 'عرض الموقع' : 'View Site')}
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden admin-scroll p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1440px] mx-auto w-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
