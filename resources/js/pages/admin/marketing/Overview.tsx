import { useState, useEffect } from 'react';
import { getLandingPages } from '../../../lib/marketing/landingPages';
import { Helmet } from 'react-helmet-async';
import { fetchCachedTemplates } from '../../../lib/marketing/campaignTemplatesCache';
import { Link } from 'react-router-dom';
import {
  Rocket,
  MousePointerClick,
  Megaphone,
  Link2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  BookOpen,
  LineChart,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../../contexts/SettingsContext';
import { AdminPageHeader } from '../../../components/admin/AdminPageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';

export default function Overview() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;

  const { settings } = useSettings();
  const [templatesCount, setTemplatesCount] = useState(0);
  const [landingPagesCount, setLandingPagesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchCounts = async () => {
    try {
      const templates = await fetchCachedTemplates();
      setTemplatesCount(templates?.length || 0);

      const { count } = getLandingPages();
      setLandingPagesCount(count);
    } catch (e) {
      console.error('Error fetching dashboard counts', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCounts();
  }, []);

  const getTrackingStatus = (enabledKey: string, valKey: string) => {
    if (!settings) return 'disabled';
    const enabled = settings[enabledKey as keyof typeof settings] === '1';
    const val = settings[valKey as keyof typeof settings];
    if (enabled && val) return 'configured';
    if (enabled && !val) return 'needs_attention';
    return 'disabled';
  };

  const trackers = [
    { name: 'Google Analytics', status: getTrackingStatus('googleAnalyticsEnabled', 'googleAnalyticsId') },
    { name: 'Meta Pixel', status: getTrackingStatus('metaPixelEnabled', 'metaPixelId') },
    { name: 'TikTok Pixel', status: getTrackingStatus('tiktokPixelEnabled', 'tiktokPixelId') },
    { name: 'Snapchat Pixel', status: getTrackingStatus('snapchatPixelEnabled', 'snapchatPixelId') },
    { name: 'Tag Manager', status: getTrackingStatus('gtmEnabled', 'gtmId') },
    { name: 'Search Console', status: getTrackingStatus('googleSearchConsoleEnabled', 'googleSearchConsoleId') },
  ];

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'configured') return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
    if (status === 'needs_attention') return <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />;
    return <XCircle className="w-4 h-4 text-slate-400 shrink-0" />;
  };

  const StatusBadge = ({ status }: { status: string }) => {
    if (status === 'configured')
      return (
        <Badge variant="success" size="sm">
          {isRtl ? 'مهيأ' : 'Configured'}
        </Badge>
      );
    if (status === 'needs_attention')
      return (
        <Badge variant="danger" size="sm">
          {isRtl ? 'يحتاج انتباه' : 'Needs Attention'}
        </Badge>
      );
    return (
      <Badge variant="default" size="sm">
        {isRtl ? 'معطل' : 'Disabled'}
      </Badge>
    );
  };

  const isTrackingReady = trackers.some((t) => t.status === 'configured');
  const isLandingReady = landingPagesCount > 0;
  const isTemplateReady = templatesCount > 0;
  const isOverallReady = isTrackingReady && isTemplateReady;

  return (
    <div className="space-y-6 pb-10">
      <Helmet>
        <title>{isRtl ? 'نظرة عامة على التسويق | مركز التسويق' : 'Marketing Overview | Admin Dashboard'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'مركز التسويق (Marketing Center)' : 'Marketing Center'}
        description={
          isRtl
            ? 'نظرة عامة على جاهزية موقعك لإطلاق الحملات الإعلانية وتتبع التحويلات'
            : 'Overview of your campaign readiness, tracking pixels, and landing pages'
        }
        icon={<Rocket className="w-5 h-5" />}
        breadcrumbs={[{ label: isRtl ? 'النمو والتسويق' : 'Growth & Marketing' }]}
        actions={
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Link to="/admin/marketing/guide" className="flex-1 sm:flex-none">
              <Button variant="outline" size="sm" leftIcon={<BookOpen className="w-4 h-4" />} fullWidth>
                {isRtl ? 'دليل التسويق' : 'Marketing Guide'}
              </Button>
            </Link>
            <Link to="/admin/marketing/tracking" className="flex-1 sm:flex-none">
              <Button variant="primary" size="sm" leftIcon={<LineChart className="w-4 h-4" />} fullWidth>
                {isRtl ? 'إعدادات التتبع' : 'Configure Tracking'}
              </Button>
            </Link>
          </div>
        }
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isRtl ? 'بكسلات التتبع المفعلة' : 'Active Tracking Pixels'}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 font-mono">
              {trackers.filter((t) => t.status === 'configured').length} / {trackers.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
            <LineChart className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isRtl ? 'صفحات الهبوط الأساسية' : 'Core Landing Pages'}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 font-mono">
              {loading ? '-' : landingPagesCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <MousePointerClick className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isRtl ? 'قوالب الحملات الإعلانية' : 'Campaign Copy Templates'}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 font-mono">
              {loading ? '-' : templatesCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Readiness Checklist */}
        <div className="lg:col-span-2 space-y-6">
          {/* Readiness Banner */}
          <div
            className={`p-5 rounded-xl border flex items-start sm:items-center gap-4 ${
              isOverallReady
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900/60'
                : 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200/80 dark:border-amber-900/60'
            }`}
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                isOverallReady
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
              }`}
            >
              {isOverallReady ? <ShieldCheck className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
            </div>
            <div>
              <h2
                className={`text-base font-bold mb-0.5 ${
                  isOverallReady ? 'text-emerald-900 dark:text-emerald-300' : 'text-amber-900 dark:text-amber-300'
                }`}
              >
                {isOverallReady
                  ? isRtl
                    ? 'الموقع جاهز لإطلاق الحملات'
                    : 'Your website is ready for campaign launch'
                  : isRtl
                    ? 'الموقع بحاجة لبعض الإعدادات قبل الإطلاق'
                    : 'Additional setup recommended before launching ads'}
              </h2>
              <p
                className={`text-xs leading-relaxed ${
                  isOverallReady ? 'text-emerald-700 dark:text-emerald-400/90' : 'text-amber-700 dark:text-amber-400/90'
                }`}
              >
                {isOverallReady
                  ? isRtl
                    ? 'رائع! لديك أكواد تتبع مفعلة وقوالب جاهزة. يمكنك إطلاق حملاتك الآن بأمان.'
                    : 'Tracking pixels and ad copy templates are configured. You can launch campaigns with full attribution.'
                  : isRtl
                    ? 'يرجى إكمال خطوات الجاهزية أدناه لضمان نجاح حملاتك الإعلانية وتتبعها بدقة.'
                    : 'Complete the readiness checklist below to ensure accurate conversion tracking.'}
              </p>
            </div>
          </div>

          {/* Launch Readiness Flow */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6">
            <h3 className="font-bold text-base text-slate-900 dark:text-white mb-5">
              {isRtl ? 'خطوات إطلاق الحملة (Readiness Flow)' : 'Campaign Launch Readiness Flow'}
            </h3>

            <div className="space-y-4">
              {/* Step 1 */}
              <div className="flex gap-4 items-start p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                    isTrackingReady
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isTrackingReady ? <CheckCircle2 className="w-4 h-4" /> : '1'}
                </div>
                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {isRtl ? 'تهيئة أكواد التتبع' : 'Configure Tracking Pixels'}
                    </h4>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                      {isRtl
                        ? 'يجب تفعيل كود تتبع واحد على الأقل لمعرفة نتائج إعلاناتك.'
                        : 'Enable at least one analytics or ad pixel to measure campaign ROI.'}
                    </p>
                  </div>
                  <Link to="/admin/marketing/tracking" className="shrink-0">
                    <Button variant={isTrackingReady ? 'outline' : 'primary'} size="sm">
                      {isTrackingReady ? (isRtl ? 'مراجعة' : 'Review') : isRtl ? 'تكوين الآن' : 'Configure Now'}
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-4 items-start p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                    isLandingReady
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isLandingReady ? <CheckCircle2 className="w-4 h-4" /> : '2'}
                </div>
                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {isRtl ? 'اختيار صفحة هبوط' : 'Select Target Landing Page'}
                    </h4>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                      {isRtl
                        ? `يوجد ${landingPagesCount} صفحة جاهزة لاستقبال الزوار.`
                        : `${landingPagesCount} destination pages ready for campaign traffic.`}
                    </p>
                  </div>
                  <Link to="/admin/marketing/landing-pages" className="shrink-0">
                    <Button variant="outline" size="sm">
                      {isRtl ? 'استعراض' : 'Browse Pages'}
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-4 items-start p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                    isTemplateReady
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isTemplateReady ? <CheckCircle2 className="w-4 h-4" /> : '3'}
                </div>
                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {isRtl ? 'تجهيز نصوص الإعلان' : 'Prepare Ad Copy Templates'}
                    </h4>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                      {isTemplateReady
                        ? isRtl
                          ? `تم إنشاء ${templatesCount} قالب جاهز للنسخ.`
                          : `${templatesCount} ad copy templates ready to use.`
                        : isRtl
                          ? 'لم تقم بإنشاء أي قوالب نصوص إعلانية بعد.'
                          : 'No ad copy templates created yet.'}
                    </p>
                  </div>
                  <Link to="/admin/marketing/campaigns" className="shrink-0">
                    <Button variant={isTemplateReady ? 'outline' : 'primary'} size="sm">
                      {isTemplateReady ? (isRtl ? 'إدارة القوالب' : 'Manage') : isRtl ? 'إنشاء قالب' : 'Create Template'}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Tracking Statuses & Quick Actions */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {isRtl ? 'حالة بكسلات التتبع' : 'Tracking Pixels Status'}
              </h3>
              <Link
                to="/admin/marketing/tracking"
                className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-0.5"
              >
                <span>{isRtl ? 'تعديل' : 'Edit'}</span>
                <ChevronIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {trackers.map((t, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-slate-50/70 dark:bg-slate-800/40 rounded-lg border border-slate-200/60 dark:border-slate-800"
                >
                  <div className="flex items-center gap-2.5">
                    <StatusIcon status={t.status} />
                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{t.name}</span>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden">
            <Link
              to="/admin/marketing/url-builder"
              className="flex items-center gap-3.5 p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <div className="w-10 h-10 bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-xl flex items-center justify-center shrink-0">
                <Link2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  {isRtl ? 'منشئ الروابط الذكية' : 'Smart UTM URL Builder'}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {isRtl ? 'أنشئ روابط تتبع (UTM) لحملاتك بسرعة' : 'Generate campaign UTM tracking links'}
                </p>
              </div>
              <ChevronIcon className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
