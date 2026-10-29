import { PhoneCall, Search, Settings, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function ProcessSection() {
  const { t } = useTranslation();

  const steps = [
    { title: t('home.howWeWork.steps.s1.title'), desc: t('home.howWeWork.steps.s1.desc'), icon: PhoneCall, color: 'text-blue-500 dark:text-blue-400', bg: 'bg-white dark:bg-gray-800', border: 'border-blue-100 dark:border-blue-900/50', hover: 'hover:shadow-blue-500/20 hover:border-blue-300 dark:hover:border-blue-500/50' },
    { title: t('home.howWeWork.steps.s2.title'), desc: t('home.howWeWork.steps.s2.desc'), icon: Search, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-white dark:bg-gray-800', border: 'border-amber-100 dark:border-amber-900/50', hover: 'hover:shadow-amber-500/20 hover:border-amber-300 dark:hover:border-amber-500/50' },
    { title: t('home.howWeWork.steps.s3.title'), desc: t('home.howWeWork.steps.s3.desc'), icon: Settings, color: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-white dark:bg-gray-800', border: 'border-emerald-100 dark:border-emerald-900/50', hover: 'hover:shadow-emerald-500/20 hover:border-emerald-300 dark:hover:border-emerald-500/50' },
    { title: t('home.howWeWork.steps.s4.title'), desc: t('home.howWeWork.steps.s4.desc'), icon: ShieldCheck, color: 'text-purple-500 dark:text-purple-400', bg: 'bg-white dark:bg-gray-800', border: 'border-purple-100 dark:border-purple-900/50', hover: 'hover:shadow-purple-500/20 hover:border-purple-300 dark:hover:border-purple-500/50' }
  ];

  return (
    <section className="relative overflow-hidden bg-slate-950 py-20 text-white transition-colors duration-300 md:py-28">
      {/* Background Gradients */}
      <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl"></div>
      <div className="pointer-events-none absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="mb-14 max-w-2xl">
          <span className="mb-4 block text-sm font-bold uppercase tracking-[0.2em] text-amber-400">{t('home.howWeWork.subtitle')}</span>
          <h2 className="mb-5 text-3xl font-extrabold md:text-5xl">{t('home.howWeWork.title')}</h2>
          <p className="text-lg leading-8 text-slate-300">
            {t('home.howWeWork.desc')}
          </p>
        </div>
        
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {/* Animated Dashed Connecting Line */}
          <div className="absolute left-[12%] right-[12%] top-12 z-0 hidden h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent lg:block"></div>
          
          {steps.map((step, index) => (
            <div key={index} className="relative z-10 flex flex-col items-center text-center group">
              {/* Step Number Badge */}
              <div className="absolute right-1/2 top-0 z-20 flex h-9 w-9 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-slate-950 bg-amber-400 font-bold text-slate-950 shadow-lg transition-transform duration-300 group-hover:scale-110">
                {index + 1}
              </div>
              
              {/* Icon Container */}
              <div className={`relative z-10 mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/10 ${step.color} shadow-xl backdrop-blur transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-white/15`}>
                <step.icon className="w-10 h-10 transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
              </div>
              
              {/* Content */}
              <div className="w-full flex-grow rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-right shadow-xl backdrop-blur transition-all duration-300 group-hover:border-amber-400/30">
                <h3 className="mb-3 text-xl font-bold">{step.title}</h3>
                <p className="text-sm leading-7 text-slate-300 md:text-base">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
