import { Outlet, Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Moon, Sun, Globe, ShieldCheck, Zap, Cpu, Activity } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme, useSettings } from '../contexts';
import BrandIdentity from '../components/common/BrandIdentity';

export default function AuthLayout() {
  const { i18n } = useTranslation();
  const { theme, toggleTheme, toggleLanguage } = useTheme();
  const { settings } = useSettings();
  const isAr = i18n.language === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const siteName = settings?.siteName || (isAr ? 'أبو راما' : 'Abu Rama');

  const highlights = isAr
    ? [
        {
          icon: Zap,
          title: 'إدارة متكاملة للعمليات والطلبات',
          desc: 'متابعة فورية لطلبات الصيانة والتأسيس وتحديث حالات التنفيذ لحظة بلحظة.'
        },
        {
          icon: Cpu,
          title: 'تنظيم المشاريع والخدمات الهندسية',
          desc: 'تحكم كامل بمعرض الأعمال، الخدمات الفنية، والمحتوى الهندسي الموثق.'
        },
        {
          icon: Activity,
          title: 'مركز التسويق والتحليلات الذكية',
          desc: 'إدارة بكسلات التتبع، صفحات الهبوط، وقوالب الحملات الإعلانية من مكان واحد.'
        }
      ]
    : [
        {
          icon: Zap,
          title: 'Unified Operations & Order Management',
          desc: 'Real-time tracking of service requests, field inspections, and fulfillment workflows.'
        },
        {
          icon: Cpu,
          title: 'Engineering Portfolio & Service Catalog',
          desc: 'Full control over case studies, technical service offerings, and bilingual SEO content.'
        },
        {
          icon: Activity,
          title: 'Marketing Center & Attribution',
          desc: 'Manage tracking pixels, high-converting landing pages, and UTM campaign links.'
        }
      ];

  return (
    <div
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row transition-colors duration-200"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Desktop Brand & Product Showcase Panel */}
      <aside className="hidden lg:flex lg:w-[46%] xl:w-[44%] bg-[#0B111E] text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden border-e border-slate-800/80 select-none">
        {/* Subtle Architectural Grid Background */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px'
          }}
          aria-hidden="true"
        />
        <div
          className="absolute -top-28 -start-28 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-28 -end-28 w-96 h-96 rounded-full bg-teal-600/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Top Brand Header */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-xl">
            <BrandIdentity textClassName="text-white" />
          </Link>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            {isAr ? 'بوابة الإدارة' : 'Admin Console'}
          </span>
        </div>

        {/* Center Value Proposition */}
        <div className="relative z-10 my-auto py-10 space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-400">
              {isAr ? 'نظام إدارة الموارد والعمليات' : 'ENTERPRISE OPERATIONS PLATFORM'}
            </p>
            <h2 className="text-2xl xl:text-3xl font-extrabold tracking-tight text-white leading-snug">
              {isAr
                ? `منصة التحكم المركزية لـ ${siteName}`
                : `Centralized Management Console for ${siteName}`}
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              {isAr
                ? 'بيئة عمل مصممة بدقة لإدارة الطلبات والمشاريع والخدمات والحملات التسويقية بكفاءة عالية.'
                : 'A precision-engineered workspace to manage customer orders, projects, services, and marketing campaigns.'}
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {highlights.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-xs"
                >
                  <div className="w-9 h-9 rounded-lg bg-teal-500/15 border border-teal-500/25 text-teal-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-100">{item.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mt-0.5">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Security & Copyright Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 pt-6 border-t border-slate-800/80">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
            <span>{isAr ? 'اتصال مشفر وحماية متقدمة للبيانات' : 'Encrypted session & protected access'}</span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">v2.4</span>
        </div>
      </aside>

      {/* Main Authentication Column */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Top Utility Bar */}
        <header className="h-16 px-4 sm:px-8 flex items-center justify-between shrink-0">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 bg-white dark:bg-slate-900 px-3.5 py-2 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <BackArrow className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isAr ? 'العودة للموقع الرئيسي' : 'Back to Website'}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200/80 dark:border-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 min-h-[38px]"
              aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
            >
              <Globe className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>{isAr ? 'English' : 'العربية'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center w-9 h-9 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200/80 dark:border-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              aria-label={isAr ? 'تبديل المظهر' : 'Toggle theme'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* Centered Form Area */}
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
          <Outlet />
        </main>

        {/* Subtle Mobile/Desktop Footer */}
        <footer className="py-4 px-6 text-center text-xs text-slate-400 dark:text-slate-500">
          © {new Date().getFullYear()} {siteName}. {isAr ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
        </footer>
      </div>
    </div>
  );
}
