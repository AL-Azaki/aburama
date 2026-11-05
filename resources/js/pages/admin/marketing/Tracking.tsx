import { useState, useEffect } from 'react';
import { Save, LineChart, HelpCircle, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../../contexts/SettingsContext';
import { ApiClient } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { AdminPageHeader } from '../../../components/admin/AdminPageHeader';

interface TrackerInfo {
  id: string;
  label: string;
  placeholder: string;
  desc: string;
  recommendation: string;
  regex: RegExp;
  errorMsg: string;
  helpSteps: string[];
}

export default function Tracking() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const { settings, refreshSettings } = useSettings();
  const [saving, setSaving] = useState(false);
  const [activeHelp, setActiveHelp] = useState<TrackerInfo | null>(null);

  const [formData, setFormData] = useState({
    googleAnalyticsId: '',
    googleAnalyticsEnabled: '0',
    gtmId: '',
    gtmEnabled: '0',
    metaPixelId: '',
    metaPixelEnabled: '0',
    tiktokPixelId: '',
    tiktokPixelEnabled: '0',
    snapchatPixelId: '',
    snapchatPixelEnabled: '0',
    googleSearchConsoleId: '',
    googleSearchConsoleEnabled: '0',
  });

  useEffect(() => {
    if (settings) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        googleAnalyticsId: settings.googleAnalyticsId || '',
        googleAnalyticsEnabled: settings.googleAnalyticsEnabled || '0',
        gtmId: settings.gtmId || '',
        gtmEnabled: settings.gtmEnabled || '0',
        metaPixelId: settings.metaPixelId || '',
        metaPixelEnabled: settings.metaPixelEnabled || '0',
        tiktokPixelId: settings.tiktokPixelId || '',
        tiktokPixelEnabled: settings.tiktokPixelEnabled || '0',
        snapchatPixelId: settings.snapchatPixelId || '',
        snapchatPixelEnabled: settings.snapchatPixelEnabled || '0',
        googleSearchConsoleId: settings.googleSearchConsoleId || '',
        googleSearchConsoleEnabled: settings.googleSearchConsoleEnabled || '0',
      });
    }
  }, [settings]);

  const trackers: TrackerInfo[] = [
    {
      id: 'googleAnalytics',
      label: 'Google Analytics (GA4)',
      placeholder: 'G-XXXXXXXXXX',
      desc: 'لمعرفة عدد زوار موقعك ومن أين يأتون.',
      recommendation: 'موصى به أساسياً',
      regex: /^G-[A-Z0-9]+$/,
      errorMsg: 'يجب أن يبدأ المعرف بحرف G- متبوعاً بأرقام وحروف',
      helpSteps: [
        'افتح حسابك في Google Analytics.',
        'اذهب إلى قسم "المسؤول" (Admin).',
        'اختر "مصادر البيانات" (Data Streams) ثم اختر موقعك.',
        'انسخ "معرف القياس" (Measurement ID) الذي يبدأ بـ G-.',
      ],
    },
    {
      id: 'gtm',
      label: 'Google Tag Manager',
      placeholder: 'GTM-XXXXXXX',
      desc: 'لإدارة أكواد التتبع المتقدمة بسهولة.',
      recommendation: 'متقدم',
      regex: /^GTM-[A-Z0-9]+$/,
      errorMsg: 'يجب أن يبدأ المعرف بحروف GTM-',
      helpSteps: [
        'افتح حسابك في Google Tag Manager.',
        'في لوحة التحكم الرئيسية، ستجد كوداً يبدأ بـ GTM- بجوار اسم الحاوية.',
        'قم بنسخ هذا المعرف بالكامل.',
      ],
    },
    {
      id: 'metaPixel',
      label: 'Meta Pixel',
      placeholder: '123456789012345',
      desc: 'لتتبع زوار موقعك القادمين من فيسبوك وانستقرام.',
      recommendation: 'موصى به للإعلانات',
      regex: /^\d{15,16}$/,
      errorMsg: 'يجب أن يتكون المعرف من 15 أو 16 رقماً فقط',
      helpSteps: [
        'افتح مدير الأحداث (Events Manager) في حساب فيسبوك الإعلاني.',
        'في القائمة الجانبية، اختر "مصادر البيانات" (Data Sources).',
        'اختر البيكسل الخاص بك.',
        'انسخ "رقم تعريف البيكسل" (Pixel ID) المكون من أرقام.',
      ],
    },
    {
      id: 'tiktokPixel',
      label: 'TikTok Pixel',
      placeholder: 'CDX123456789',
      desc: 'لتتبع نتائج إعلاناتك على تيك توك.',
      recommendation: 'موصى به للإعلانات',
      regex: /^[A-Z0-9]{15,30}$/i,
      errorMsg: 'يجب إدخال معرف TikTok Pixel الصحيح (أحرف وأرقام)',
      helpSteps: [
        'افتح مدير إعلانات TikTok.',
        'من القائمة العلوية، اختر Assets ثم Events.',
        'اختر Web Events.',
        'انسخ معرف البيكسل (ID) من تفاصيل البيكسل الخاص بك.',
      ],
    },
    {
      id: 'snapchatPixel',
      label: 'Snapchat Pixel',
      placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
      desc: 'لتتبع نتائج إعلاناتك على سناب شات.',
      recommendation: 'موصى به للإعلانات',
      regex: /^[a-z0-9]{8}-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{12}$/i,
      errorMsg: 'يجب أن يكون المعرف بتنسيق صحيح يحتوي على شُرط (مثال: xxxxxxxx-xxxx-...)',
      helpSteps: [
        'افتح مدير إعلانات Snapchat.',
        'من قائمة Events Manager، اختر Pixels.',
        'اختر البيكسل الخاص بك وانسخ "Pixel ID".',
      ],
    },
    {
      id: 'googleSearchConsole',
      label: 'Google Search Console',
      placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      desc: 'لإثبات ملكيتك للموقع في محركات بحث جوجل.',
      recommendation: 'مهم لتحسين محركات البحث (SEO)',
      regex: /^.+$/,
      errorMsg: 'يرجى إدخال كود التحقق',
      helpSteps: [
        'افتح Google Search Console وأضف موقعك كـ "بادئة عنوان URL".',
        'في طرق إثبات الملكية، اختر "علامة HTML".',
        'قم بنسخ محتوى (content) الموجود داخل الكود المعروض فقط.',
        'مثال: إذا كان الكود <meta name="google-site-verification" content="XYZ" /> انسخ XYZ فقط.',
      ],
    },
  ];

  const validateForm = () => {
    for (const tracker of trackers) {
      const enabledKey = `${tracker.id}Enabled` as keyof typeof formData;
      const idKey = `${tracker.id}Id` as keyof typeof formData;
      const isEnabled = formData[enabledKey] === '1';
      const val = formData[idKey];

      if (isEnabled && (!val || !tracker.regex.test(val))) {
        toast.error(`${tracker.label}: ${tracker.errorMsg}`);
        return false;
      }
    }
    return true;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      await ApiClient.post('/settings', formData);
      await refreshSettings();
      toast.success(
        isRtl
          ? 'تم حفظ الإعدادات بنجاح. أرقام التتبع الآن فعّالة.'
          : 'Tracking settings saved and activated successfully.'
      );
    } catch (error) {
      console.error('Failed to save tracking settings:', error);
      toast.error(isRtl ? 'حدث خطأ أثناء الحفظ. يرجى المحاولة مرة أخرى.' : 'Failed to save tracking settings.');
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (enabled: string, val: string, regex: RegExp) => {
    if (enabled === '1' && regex.test(val)) {
      return (
        <Badge variant="success" size="sm">
          <CheckCircle2 className="w-3 h-3" />
          <span>{isRtl ? 'مهيأ ومفعل' : 'Active'}</span>
        </Badge>
      );
    }
    if (enabled === '1' && !regex.test(val)) {
      return (
        <Badge variant="danger" size="sm">
          <AlertCircle className="w-3 h-3" />
          <span>{isRtl ? 'يحتاج انتباه' : 'Invalid ID'}</span>
        </Badge>
      );
    }
    return (
      <Badge variant="default" size="sm">
        <XCircle className="w-3 h-3" />
        <span>{isRtl ? 'معطل' : 'Disabled'}</span>
      </Badge>
    );
  };

  return (
    <div className="space-y-6 pb-10">
      <Helmet>
        <title>{isRtl ? 'التتبع والتحليلات | مركز التسويق' : 'Tracking & Pixels | Marketing Center'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'إعدادات التتبع والتحليلات' : 'Tracking & Analytics Pixels'}
        description={
          isRtl
            ? 'أضف أرقام التتبع الخاصة بك لربط موقعك بالمنصات الإعلانية ومحركات البحث.'
            : 'Connect your website with advertising platforms and search engines.'
        }
        icon={<LineChart className="w-5 h-5" />}
        breadcrumbs={[
          { label: isRtl ? 'مركز التسويق' : 'Marketing Center', to: '/admin/marketing/overview' },
          { label: isRtl ? 'التتبع والتحليلات' : 'Tracking & Pixels' },
        ]}
        actions={
          <Button
            type="submit"
            form="trackingForm"
            size="sm"
            loading={saving}
            leftIcon={<Save className="w-4 h-4" />}
            className="w-full sm:w-auto"
          >
            {saving ? (isRtl ? 'جاري الحفظ...' : 'Saving...') : isRtl ? 'حفظ الإعدادات' : 'Save Settings'}
          </Button>
        }
      />

      <form id="trackingForm" onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {trackers.map((tracker) => {
            const enabledKey = `${tracker.id}Enabled` as keyof typeof formData;
            const idKey = `${tracker.id}Id` as keyof typeof formData;
            const isEnabled = formData[enabledKey] === '1';
            const val = formData[idKey];
            const isValid = !val || tracker.regex.test(val);

            return (
              <div
                key={tracker.id}
                className={`p-5 rounded-xl border transition-all shadow-xs ${
                  isEnabled
                    ? 'bg-white dark:bg-slate-900 border-teal-500/40 dark:border-teal-500/40 ring-1 ring-teal-500/10'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className="flex justify-between items-start gap-3 mb-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">{tracker.label}</h3>
                      {getStatusBadge(formData[enabledKey], val, tracker.regex)}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{tracker.desc}</p>
                  </div>

                  {/* Direction-independent toggle switch */}
                  <label dir="ltr" className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={isEnabled}
                      onChange={(e) => setFormData({ ...formData, [enabledKey]: e.target.checked ? '1' : '0' })}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-teal-500/30 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-teal-600" />
                  </label>
                </div>

                <div className="mb-4">
                  <Badge variant="info" size="sm">
                    {tracker.recommendation}
                  </Badge>
                </div>

                <div className={`transition-opacity duration-200 ${!isEnabled ? 'opacity-50' : 'opacity-100'}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isRtl ? 'رقم المعرف (ID)' : 'Tracking ID'}
                    </label>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveHelp(tracker);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{isRtl ? 'كيف أحصل عليه؟' : 'How to find ID?'}</span>
                    </button>
                  </div>

                  <Input
                    type="text"
                    dir="ltr"
                    placeholder={tracker.placeholder}
                    value={val}
                    onChange={(e) => setFormData({ ...formData, [idKey]: e.target.value })}
                    disabled={!isEnabled}
                    error={!isValid && isEnabled ? tracker.errorMsg : undefined}
                    className="font-mono text-xs"
                  />

                  {isValid && isEnabled && val && (
                    <p className="text-emerald-600 dark:text-emerald-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isRtl ? 'صيغة المعرف صحيحة' : 'Valid ID format'}</span>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            loading={saving}
            leftIcon={<Save className="w-4 h-4" aria-hidden="true" />}
            className="w-full sm:w-auto"
          >
            {saving ? (isRtl ? 'جاري الحفظ...' : 'Saving...') : isRtl ? 'حفظ الإعدادات' : 'Save Settings'}
          </Button>
        </div>
      </form>

      <Modal open={!!activeHelp} onClose={() => setActiveHelp(null)} size="md">
        <Modal.Header onClose={() => setActiveHelp(null)}>
          {isRtl ? `كيف أحصل على معرف ${activeHelp?.label}؟` : `How to find ${activeHelp?.label} ID`}
        </Modal.Header>
        <Modal.Body>
          <div className="bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-900/50 text-teal-900 dark:text-teal-200 p-4 rounded-xl mb-5 flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <p className="text-xs font-medium leading-relaxed">
              {isRtl
                ? 'اتبع الخطوات البسيطة التالية لاستخراج رقم التتبع من حسابك ولصقه في النظام.'
                : 'Follow the steps below to copy your tracking ID from your ad account.'}
            </p>
          </div>
          <ol className="space-y-3.5">
            {activeHelp?.helpSteps.map((step, idx) => (
              <li key={idx} className="flex gap-3.5 items-start">
                <span className="shrink-0 w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-teal-600 dark:text-teal-400 flex items-center justify-center text-xs font-bold">
                  {idx + 1}
                </span>
                <span className="text-slate-700 dark:text-slate-300 text-xs font-medium leading-relaxed pt-0.5">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex justify-end w-full">
            <Button variant="primary" size="sm" onClick={() => setActiveHelp(null)}>
              {isRtl ? 'حسناً، فهمت' : 'Got it'}
            </Button>
          </div>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
