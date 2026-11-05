import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, XCircle, Scale } from 'lucide-react';

export const ServiceComparisonTable: React.FC = () => {
  const { t } = useTranslation();

  const rows = [1, 2, 3, 4, 5];

  return (
    <section 
      aria-labelledby="comparison-table-title"
      className="my-12 rounded-[2rem] border border-slate-200/80 bg-gradient-to-b from-slate-50 to-white p-5 shadow-xl transition-colors duration-300 dark:border-slate-700/80 dark:from-slate-900 dark:to-slate-800/50 sm:p-8 md:p-10"
    >
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-sm font-semibold mb-4 shadow-sm">
          <Scale className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('comparisonTable.badge', 'مقارنة فنية هندسية ⚖️')}</span>
        </div>
        <h2 
          id="comparison-table-title"
          className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight"
        >
          {t('comparisonTable.title', 'الفرق الجوهري بين')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-600">{t('comparisonTable.titleHighlight', 'هندسة أبو راما والمقاولة العادية')}</span>
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base leading-relaxed">
          {t('comparisonTable.subtitle', 'لا تخاطر بسلامة وجودة منشأتك. تعرف على المعايير الفنية التي تميز أعمالنا عن التنفيذ التقليدي في السوق.')}
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full border-collapse text-right rtl:text-right ltr:text-left">
          <thead>
            <tr className="bg-gray-100/80 dark:bg-gray-700/80 border-b border-gray-200 dark:border-gray-600">
              <th scope="col" className="min-w-[10rem] px-4 py-4 text-sm font-bold text-gray-800 dark:text-gray-200 md:px-6 md:py-5 md:text-base">
                {t('comparisonTable.colFeature', 'وجه المقارنة والمعيار الفني')}
              </th>
              <th scope="col" className="min-w-[15rem] border-x border-slate-200 bg-amber-50/50 px-4 py-4 text-sm font-extrabold text-amber-600 dark:border-slate-600 dark:bg-amber-900/20 dark:text-amber-400 md:px-6 md:py-5 md:text-base">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
                  <span>{t('comparisonTable.colModern', 'التأسيس الهندسي الذكي (أبو راما)')}</span>
                </div>
              </th>
              <th scope="col" className="min-w-[15rem] px-4 py-4 text-sm font-bold text-gray-500 dark:text-gray-400 md:px-6 md:py-5 md:text-base">
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-500 shrink-0" aria-hidden="true" />
                  <span>{t('comparisonTable.colTraditional', 'التأسيس التقليدي العادي في السوق')}</span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-sm md:text-base">
            {rows.map((rowNum) => (
              <tr key={rowNum} className="hover:bg-gray-50/60 dark:hover:bg-gray-700/40 transition-colors">
                <th scope="row" className="py-5 px-4 md:px-6 font-bold text-gray-900 dark:text-white align-top bg-gray-50/30 dark:bg-gray-800/40">
                  {t(`comparisonTable.row${rowNum}_title`)}
                </th>
                <td className="py-5 px-4 md:px-6 font-medium text-gray-800 dark:text-gray-200 align-top bg-amber-50/20 dark:bg-amber-900/10 border-x border-gray-200 dark:border-gray-700 leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" aria-hidden="true" />
                    <span>{t(`comparisonTable.row${rowNum}_modern`)}</span>
                  </div>
                </td>
                <td className="py-5 px-4 md:px-6 text-gray-500 dark:text-gray-400 align-top leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-400/80 shrink-0 mt-1" aria-hidden="true" />
                    <span>{t(`comparisonTable.row${rowNum}_traditional`)}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ServiceComparisonTable;
