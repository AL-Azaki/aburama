import { Helmet } from 'react-helmet-async';
import { BookOpen, LineChart, Target, Link2, MonitorPlay, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminPageHeader } from '../../../components/admin/AdminPageHeader';
import { Button } from '../../../components/ui/Button';

const guides = [
  {
    icon: <LineChart className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
    iconBg: 'bg-teal-500/10',
    title: 'Google Analytics 4 (GA4)',
    when: 'استخدمه دائماً بمجرد إطلاق موقعك.',
    why: 'لمعرفة عدد زوار موقعك، الصفحات التي يقرؤونها، ومن أين أتوا (جوجل، تويتر، الخ).',
    whereGet: 'من حسابك في Google Analytics > المسؤول > مصادر البيانات (Measurement ID).',
    wherePaste: "في قسم 'إعدادات التتبع' داخل هذا النظام.",
    howWorks: 'بعد 24 ساعة، ستظهر لك إحصائيات الزوار في لوحة تحكم جوجل أنالتكس.',
  },
  {
    icon: <Target className="w-5 h-5 text-sky-600 dark:text-sky-400" />,
    iconBg: 'bg-sky-500/10',
    title: 'Meta Pixel (فيسبوك وانستقرام)',
    when: 'قبل إطلاق أي حملة إعلانية ممولة على فيسبوك أو انستقرام.',
    why: 'ليعرف فيسبوك من زار موقعك من الإعلان، ولتتمكن من إعادة استهدافهم لاحقاً.',
    whereGet: 'من مدير الأحداث (Events Manager) في حسابك الإعلاني على فيسبوك.',
    wherePaste: "في قسم 'إعدادات التتبع' داخل هذا النظام.",
    howWorks: "استخدم إضافة 'Meta Pixel Helper' في متصفح كروم للتأكد من أنه يرسل البيانات.",
  },
  {
    icon: <Link2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    iconBg: 'bg-amber-500/10',
    title: 'روابط التتبع الذكية (UTM)',
    when: 'عند نشر رابط موقعك في أي مكان (إعلان، تغريدة، رسالة واتساب).',
    why: 'لتعرف بدقة من أين جاءت كل نقرة، وما هو الإعلان الذي جلب لك أكبر عدد من العملاء.',
    whereGet: "استخدم 'منشئ الروابط الذكية' الموجود في هذا النظام لتوليد الرابط بضغطة زر.",
    wherePaste: 'انسخ الرابط النهائي وضعه في خانة (رابط الموقع) في منصة الإعلانات.',
    howWorks: 'عندما ينقر شخص على الرابط، ستظهر معلوماته مقسمة في تقارير Google Analytics.',
  },
  {
    icon: <MonitorPlay className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
    iconBg: 'bg-indigo-500/10',
    title: 'إطلاق حملة Google Ads',
    when: 'عندما تريد الظهور للأشخاص الذين يبحثون عن خدماتك في بحث جوجل.',
    why: 'لاستهداف العملاء ذوي النية العالية بالشراء.',
    whereGet: 'قم بإنشاء حساب في Google Ads.',
    wherePaste: "استخدم 'قوالب الحملات' هنا لكتابة إعلانك، ثم انسخه والصقه في لوحة جوجل.",
    howWorks: 'سيظهر إعلانك في أعلى نتائج البحث للكلمات المفتاحية التي اخترتها.',
  },
  {
    icon: <MonitorPlay className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
    iconBg: 'bg-emerald-500/10',
    title: 'استخدام صفحات الهبوط',
    when: 'عند إطلاق إعلان لخدمة معينة، لا توجه الزائر للرئيسية بل لصفحة الخدمة مباشرة.',
    why: 'لزيادة نسبة التحويل (العميل يجد ما يبحث عنه فوراً).',
    whereGet: "من قسم 'صفحات الهبوط' في هذا النظام.",
    wherePaste: "اضغط على 'استخدم في حملة' ليتم تحويل الرابط إلى رابط تتبع UTM ثم استخدمه في إعلانك.",
    howWorks: 'ستلاحظ زيادة في مدة بقاء الزائر في الموقع وزيادة في التواصل.',
  },
];

export default function Guide() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div className="space-y-6 pb-10">
      <Helmet>
        <title>{isRtl ? 'دليل التسويق | مركز التسويق' : 'Marketing Playbook | Marketing Center'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'دليل العمليات التسويقية' : 'Marketing Operations Playbook'}
        description={
          isRtl
            ? 'دليل عملي مبسط لرواد الأعمال، خطوة بخطوة وبدون مصطلحات معقدة.'
            : 'Practical step-by-step guide to configuring pixels, UTM links, and high-converting campaigns.'
        }
        icon={<BookOpen className="w-5 h-5" />}
        breadcrumbs={[
          { label: isRtl ? 'مركز التسويق' : 'Marketing Center', to: '/admin/marketing/overview' },
          { label: isRtl ? 'دليل التسويق' : 'Marketing Guide' },
        ]}
        actions={
          <Link to="/admin/marketing/overview">
            <Button variant="outline" size="sm" leftIcon={<BackIcon className="w-4 h-4" />}>
              {isRtl ? 'العودة للملخص' : 'Back to Overview'}
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {guides.map((guide, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6 hover:shadow-md transition-all flex flex-col"
          >
            <div className="flex items-center gap-3.5 mb-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${guide.iconBg}`}>
                {guide.icon}
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{guide.title}</h2>
            </div>

            <div className="space-y-4 flex-1">
              <div>
                <h4 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                  متى أستخدم هذا؟
                </h4>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">{guide.when}</p>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                  لماذا أحتاجه؟
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{guide.why}</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 space-y-3">
                <div>
                  <h4 className="text-[11px] font-bold text-teal-600 dark:text-teal-400 mb-1">من أين أحصل عليه؟</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{guide.whereGet}</p>
                </div>

                <div>
                  <h4 className="text-[11px] font-bold text-teal-600 dark:text-teal-400 mb-1">أين أضعه؟</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{guide.wherePaste}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 bg-emerald-50/70 dark:bg-emerald-950/25 p-3.5 rounded-xl border border-emerald-200/70 dark:border-emerald-900/50 mt-auto">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 mb-0.5">
                    كيف أعرف أنه يعمل؟
                  </h4>
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400/90 leading-relaxed">
                    {guide.howWorks}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
