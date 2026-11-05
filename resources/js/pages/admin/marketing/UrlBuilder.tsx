import { useState, useMemo } from 'react';
import { Link2, Copy, RefreshCw, Globe, ExternalLink, AlertCircle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { AdminPageHeader } from '../../../components/admin/AdminPageHeader';

const SOURCE_PRESETS = ['google', 'meta', 'tiktok', 'snapchat', 'whatsapp'];
const MEDIUM_PRESETS = ['cpc', 'paid_social', 'social', 'referral', 'message'];

export default function UrlBuilder() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';

  const [searchParams] = useSearchParams();
  const prefilledUrl = searchParams.get('url');

  const [baseUrl, setBaseUrl] = useState(prefilledUrl || window.location.origin);
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [utmTerm, setUtmTerm] = useState('');
  const [utmContent, setUtmContent] = useState('');

  const generatedUrl = useMemo(() => {
    if (!baseUrl) return '';

    try {
      const urlString = baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`;
      const url = new URL(urlString);

      if (utmSource) url.searchParams.set('utm_source', utmSource);
      if (utmMedium) url.searchParams.set('utm_medium', utmMedium);
      if (utmCampaign) url.searchParams.set('utm_campaign', utmCampaign);
      if (utmTerm) url.searchParams.set('utm_term', utmTerm);
      if (utmContent) url.searchParams.set('utm_content', utmContent);

      return url.toString();
    } catch {
      return '';
    }
  }, [baseUrl, utmSource, utmMedium, utmCampaign, utmTerm, utmContent]);

  const handleCopy = () => {
    if (!generatedUrl) return;
    navigator.clipboard.writeText(generatedUrl);
    toast.success(
      isRtl ? 'تم نسخ الرابط بنجاح! جاهز للاستخدام في إعلاناتك.' : 'Tracking URL copied to clipboard!'
    );
  };

  const handleReset = () => {
    setBaseUrl(window.location.origin);
    setUtmSource('');
    setUtmMedium('');
    setUtmCampaign('');
    setUtmTerm('');
    setUtmContent('');
    toast.success(isRtl ? 'تم تفريغ جميع الحقول' : 'All fields reset');
  };

  return (
    <div className="space-y-6 pb-10">
      <Helmet>
        <title>{isRtl ? 'منشئ الروابط | مركز التسويق' : 'UTM URL Builder | Marketing Center'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'منشئ الروابط الذكية (URL Builder)' : 'Campaign UTM URL Builder'}
        description={
          isRtl
            ? 'أضف وسوم التتبع (UTM) لروابطك لتعرف بدقة من أين تأتي المبيعات والزيارات.'
            : 'Generate standardized UTM tracking URLs to measure campaign traffic and conversions.'
        }
        icon={<Link2 className="w-5 h-5" />}
        breadcrumbs={[
          { label: isRtl ? 'مركز التسويق' : 'Marketing Center', to: '/admin/marketing/overview' },
          { label: isRtl ? 'منشئ الروابط' : 'URL Builder' },
        ]}
      />

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col lg:flex-row">
        {/* Form */}
        <div className="p-6 lg:p-8 flex-1 space-y-6">
          <div>
            <Input
              type="url"
              dir="ltr"
              required
              label={isRtl ? 'الرابط الأساسي (رابط صفحة الهبوط)' : 'Destination Base URL'}
              leftIcon={<Globe className="w-4 h-4" />}
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://example.com/page"
              className="font-mono text-xs"
              helperText={
                isRtl
                  ? 'هذا هو الرابط الذي سيتم توجيه العميل إليه بعد النقر على الإعلان.'
                  : 'The landing page URL visitors will reach after clicking your ad.'
              }
            />
          </div>

          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Input
                type="text"
                dir="ltr"
                required
                label={isRtl ? 'مصدر الزيارات (utm_source)' : 'Campaign Source (utm_source)'}
                value={utmSource}
                onChange={(e) => setUtmSource(e.target.value)}
                placeholder="google, meta, tiktok, snapchat"
                className="font-mono text-xs"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {SOURCE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setUtmSource(preset)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                      utmSource === preset
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Input
                type="text"
                dir="ltr"
                label={isRtl ? 'وسيط الحملة (utm_medium)' : 'Campaign Medium (utm_medium)'}
                value={utmMedium}
                onChange={(e) => setUtmMedium(e.target.value)}
                placeholder="cpc, paid_social, banner"
                className="font-mono text-xs"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {MEDIUM_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setUtmMedium(preset)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                      utmMedium === preset
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Input
                type="text"
                dir="ltr"
                label={isRtl ? 'اسم الحملة (utm_campaign)' : 'Campaign Name (utm_campaign)'}
                value={utmCampaign}
                onChange={(e) => setUtmCampaign(e.target.value)}
                placeholder="summer_sale, jeddah_electrical"
                className="font-mono text-xs"
                helperText={
                  isRtl ? 'مثال: summer_sale أو retargeting_jeddah' : 'e.g. summer_sale or jeddah_electrical'
                }
              />
            </div>

            <div>
              <Input
                type="text"
                dir="ltr"
                label={isRtl ? 'الكلمة المفتاحية (utm_term)' : 'Campaign Term (utm_term)'}
                value={utmTerm}
                onChange={(e) => setUtmTerm(e.target.value)}
                placeholder="تأسيس كهرباء, منازل ذكية"
                className="text-xs"
                helperText={
                  isRtl
                    ? 'يُستخدم غالباً في إعلانات بحث جوجل لمعرفة الكلمة المفتاحية.'
                    : 'Used for paid search keywords.'
                }
              />
            </div>

            <div className="md:col-span-2">
              <Input
                type="text"
                dir="ltr"
                label={isRtl ? 'محتوى الإعلان (utm_content)' : 'Campaign Content (utm_content)'}
                value={utmContent}
                onChange={(e) => setUtmContent(e.target.value)}
                placeholder="video_ad_1, hero_cta"
                className="font-mono text-xs"
                helperText={
                  isRtl
                    ? 'يُستخدم للتفريق بين إعلانين يوجهان لنفس الصفحة.'
                    : 'Used to differentiate ads or links pointing to the same URL.'
                }
              />
            </div>
          </div>
        </div>

        {/* Result Area */}
        <div className="w-full lg:w-[380px] bg-slate-50/80 dark:bg-slate-950/50 p-6 lg:p-8 border-t lg:border-t-0 lg:border-s border-slate-200/80 dark:border-slate-800 flex flex-col">
          <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
            {isRtl ? 'الرابط النهائي الجاهز' : 'Generated Tracking URL'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            {isRtl
              ? 'هذا هو الرابط الذي يجب وضعه في منصة الإعلانات لتوجيه الزوار إليه.'
              : 'Copy and paste this full URL into your ad platform destination field.'}
          </p>

          <div
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs rounded-xl p-4 min-h-[140px] text-xs break-all font-mono text-left mb-6 relative"
            dir="ltr"
          >
            {generatedUrl ? (
              <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-medium">{generatedUrl}</span>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                <Link2 className="w-7 h-7 mb-1.5 opacity-40" />
                <span>{isRtl ? 'يرجى إدخال رابط صحيح' : 'Enter a valid base URL'}</span>
              </div>
            )}
          </div>

          <div className="space-y-2.5 mt-auto">
            <Button
              variant="primary"
              fullWidth
              onClick={handleCopy}
              disabled={!generatedUrl || !utmSource}
              leftIcon={<Copy className="w-4 h-4" />}
            >
              {isRtl ? 'نسخ الرابط الجاهز' : 'Copy Tracking URL'}
            </Button>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={generatedUrl || '#'}
                target="_blank"
                rel="noreferrer"
                className={`flex justify-center items-center gap-1.5 py-2 px-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors text-xs font-semibold ${
                  !generatedUrl ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{isRtl ? 'تجربة الرابط' : 'Test Link'}</span>
              </a>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                {isRtl ? 'تفريغ الكل' : 'Reset'}
              </Button>
            </div>

            {generatedUrl && !utmSource && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 text-xs mt-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  {isRtl
                    ? 'تنبيه: يجب إدخال مصدر الزيارات (utm_source) على الأقل ليعمل التتبع بنجاح.'
                    : 'Note: Enter at least utm_source to enable analytics attribution.'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
