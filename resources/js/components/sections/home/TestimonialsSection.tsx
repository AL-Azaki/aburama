import { Star, Quote, MessageSquarePlus, ArrowLeft, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '../../ui/Button';

export interface TestimonialType {
  id: number;
  name: string;
  role: string | null;
  text: string;
  rating: number;
}

interface TestimonialsSectionProps {
  testimonials: TestimonialType[];
  loading: boolean;
  onOpenModal: () => void;
}

export function TestimonialsSection({ testimonials, loading, onOpenModal }: TestimonialsSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="relative overflow-hidden border-t border-slate-200 bg-slate-50 py-24 transition-colors duration-300 dark:border-slate-800 dark:bg-slate-950">
      <div className="container mx-auto px-4">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
              <Sparkles className="h-4 w-4" /> تجارب حقيقية من عملائنا
            </div>
            <h2 className="mb-3 text-3xl font-black tracking-tight text-slate-950 dark:text-white md:text-5xl">{t('home.testimonials.title')}</h2>
            <p className="text-base leading-7 text-slate-600 dark:text-slate-400 md:text-lg">{t('home.testimonials.subtitle')}</p>
          </div>
          <Button 
            onClick={onOpenModal}
            variant="primary"
            className="rounded-2xl px-6 py-3 font-bold shadow-lg transition-transform hover:-translate-y-1"
            leftIcon={<MessageSquarePlus className="w-5 h-5" aria-hidden="true" />}
          >
            {t('home.testimonials.addBtn')}
          </Button>
        </div>
        
        <div className="w-full relative">
          {/* Background decorative elements */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10"></div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10"></div>
          
          <div className="flex w-full max-w-7xl snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-8 [touch-action:pan-y] no-scrollbar relative z-10">
            {loading ? (
              // Skeleton Testimonials
              [...Array(3)].map((_, i) => (
                <div key={i} className="w-72 sm:w-80 md:w-96 p-8 rounded-3xl shrink-0 snap-center bg-white/50 dark:bg-gray-800/50 backdrop-blur-md animate-pulse h-64 border border-gray-100 dark:border-gray-700 shadow-sm"></div>
              ))
            ) : testimonials.length === 0 ? (
              <div className="w-full text-center text-gray-500 dark:text-gray-400 py-12 font-bold text-lg bg-white/40 dark:bg-gray-800/40 backdrop-blur-md rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm">
                {t('home.testimonials.empty')}
              </div>
            ) : (
              testimonials.map((testimonial) => (
                <div key={testimonial.id} className="group relative flex w-80 shrink-0 snap-center flex-col rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl dark:border-slate-800 dark:bg-slate-900 md:w-[410px]">
                  <Quote className="absolute top-6 left-6 w-16 h-16 text-amber-500/10 dark:text-amber-400/5 rotate-180 z-0 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                  <div className="relative z-10 flex-grow">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-500/10 px-3 py-1.5 rounded-full">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className={`w-4 h-4 ${j < testimonial.rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700'}`} aria-hidden="true" />
                        ))}
                      </div>
                      <span className="text-xs font-medium text-slate-400 dark:text-slate-500">{t('home.testimonials.verified')}</span>
                    </div>
                    <p className="mb-8 text-lg font-medium leading-loose text-slate-800 dark:text-slate-200">“{testimonial.text}”</p>
                  </div>
                  <div className="mt-2 flex items-center gap-2 px-1 text-sm font-bold text-slate-500 dark:text-slate-400">
                    <ArrowLeft className="h-4 w-4" /> اسحب لمشاهدة المزيد
                  </div>
                  <div className="flex items-center gap-4 relative z-10 mt-auto pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center text-white font-bold text-2xl shadow-md ring-4 ring-white dark:ring-gray-800">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-lg">{testimonial.name}</h4>
                      <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">{testimonial.role || 'عميل مميز'}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
