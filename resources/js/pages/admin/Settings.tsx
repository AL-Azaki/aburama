import { useState, useEffect } from 'react';
import {
  Save,
  Settings as SettingsIcon,
  Globe,
  Phone,
  Mail,
  Building2,
  Link2,
  LayoutTemplate,
  MapPin,
  Image as ImageIcon,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { useSettings } from '../../contexts/SettingsContext';
import { ApiClient } from '../../lib/api';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Loader } from '../../components/ui/Loader';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';

const MediaUploader = ({
  label,
  id,
  value,
  onChange,
  isRtl,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (val: string) => void;
  isRtl: boolean;
}) => {
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setImageError(false);
  }, [value]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error(isRtl ? 'يجب أن لا يتجاوز حجم الصورة 5 ميجابايت' : 'Image size must not exceed 5MB');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await ApiClient.post<{ url: string }>('/settings/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      onChange(res.data.url);
      toast.success(isRtl ? 'تم رفع الصورة بنجاح' : 'Image uploaded successfully');
    } catch (error: unknown) {
      console.error(error);
      const errMsg = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(errMsg || (isRtl ? 'حدث خطأ أثناء رفع الصورة' : 'Failed to upload image'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = () => {
    onChange('');
  };

  return (
    <div className="border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 bg-slate-50/50 dark:bg-slate-800/30">
      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-3.5">{label}</label>

      <div className="flex flex-col md:flex-row gap-5">
        {/* Preview Area */}
        <div className="w-full md:w-1/3 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 bg-white dark:bg-slate-900 min-h-[140px] relative overflow-hidden group">
          {value && !imageError ? (
            <>
              <img
                src={value}
                alt={label}
                className="max-h-24 w-auto object-contain drop-shadow-xs"
                onError={() => {
                  setImageError(true);
                }}
              />
              <button
                type="button"
                onClick={handleRemove}
                className="absolute top-2 end-2 bg-red-600 text-white p-1.5 rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-red-700 shadow-xs cursor-pointer"
                title={isRtl ? 'إزالة الصورة' : 'Remove image'}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <div className="text-center text-slate-400">
              <ImageIcon className="w-7 h-7 mx-auto mb-1.5 opacity-40" />
              <span className="text-xs font-medium">{isRtl ? 'لا توجد صورة' : 'No image'}</span>
            </div>
          )}
        </div>

        {/* Controls Area */}
        <div className="w-full md:w-2/3 flex flex-col justify-center space-y-3.5">
          {/* Upload Button */}
          <div>
            <label
              className={`cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                uploading
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500'
                  : 'bg-teal-600 hover:bg-teal-500 text-white shadow-xs'
              }`}
            >
              {uploading ? (
                <>
                  <Loader className="w-3.5 h-3.5 animate-spin" />
                  <span>{isRtl ? 'جاري الرفع...' : 'Uploading...'}</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'رفع صورة من الجهاز' : 'Upload from device'}</span>
                </>
              )}
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp, image/svg+xml"
                className="hidden"
                onChange={handleFileChange}
                disabled={uploading}
              />
            </label>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
              {isRtl
                ? 'الصيغ المدعومة: PNG, JPG, WEBP, SVG. الحد الأقصى: 5MB'
                : 'Supported formats: PNG, JPG, WEBP, SVG. Max: 5MB'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <hr className="flex-1 border-slate-200 dark:border-slate-800" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {isRtl ? 'أو' : 'OR'}
            </span>
            <hr className="flex-1 border-slate-200 dark:border-slate-800" />
          </div>

          {/* URL Input */}
          <div>
            <Input
              id={id}
              type="url"
              dir="ltr"
              label={isRtl ? 'رابط مباشر للصورة (URL)' : 'Direct Image URL'}
              placeholder="https://example.com/image.png"
              className="font-mono text-xs"
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function AdminSettings() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const { settings, refreshSettings } = useSettings();
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    siteName: '',
    siteDescription: '',
    contactEmail: '',
    contactPhone: '',
    whatsappNumber: '',
    facebook: '',
    twitter: '',
    instagram: '',
    snapchat: '',
    tiktok: '',
    theme: 'light',
    language: 'ar',
    googleBusinessName: '',
    googleMapsUrl: '',
    googleReviewUrl: '',
    googlePlaceId: '',
    googleLatitude: '',
    googleLongitude: '',
    googleEnableReviewButton: '1',
    googleEnableUtmTracking: '1',
    companyNameAr: '',
    companyNameEn: '',
    logoUrl: '',
    faviconUrl: '',
    ogImageUrl: '',
    siteTitle: '',
    copyrightText: '',
  });

  useEffect(() => {
    if (settings) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        siteName: settings.siteName || '',
        siteDescription: settings.siteDescription || '',
        contactEmail: settings.contactEmail || '',
        contactPhone: settings.contactPhone || '',
        whatsappNumber: settings.whatsappNumber || '',
        facebook: settings.facebook || '',
        twitter: settings.twitter || '',
        instagram: settings.instagram || '',
        snapchat: settings.snapchat || '',
        tiktok: settings.tiktok || '',
        theme: settings.theme || 'light',
        language: settings.language || 'ar',
        googleBusinessName: settings.googleBusinessName || '',
        googleMapsUrl: settings.googleMapsUrl || '',
        googleReviewUrl: settings.googleReviewUrl || '',
        googlePlaceId: settings.googlePlaceId || '',
        googleLatitude: settings.googleLatitude || '',
        googleLongitude: settings.googleLongitude || '',
        googleEnableReviewButton: settings.googleEnableReviewButton || '1',
        googleEnableUtmTracking: settings.googleEnableUtmTracking || '1',
        companyNameAr: settings.companyNameAr || '',
        companyNameEn: settings.companyNameEn || '',
        logoUrl: settings.logoUrl || '',
        faviconUrl: settings.faviconUrl || '',
        ogImageUrl: settings.ogImageUrl || '',
        siteTitle: settings.siteTitle || '',
        copyrightText: settings.copyrightText || '',
      });
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);

    try {
      await ApiClient.post('/settings', formData);
      setSaveMessage({
        type: 'success',
        text: isRtl ? 'تم حفظ التغييرات بنجاح.' : 'Settings saved successfully.',
      });
      toast.success(isRtl ? 'تم حفظ التغييرات بنجاح!' : 'Settings saved successfully!');

      try {
        await refreshSettings();
      } catch (refreshError) {
        console.error('Settings were saved, but refreshing the local copy failed:', refreshError);
      }

      if (formData.language !== i18n.language) {
        i18n.changeLanguage(formData.language);
        document.documentElement.dir = formData.language === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = formData.language;
      }
    } catch (error: unknown) {
      console.error('Failed to save settings:', error);
      const response = (error as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } })
        ?.response?.data;
      const validationErrors = response?.errors ? Object.values(response.errors).flat().join(' ') : '';
      const message =
        validationErrors ||
        response?.message ||
        (isRtl
          ? 'تعذر حفظ الإعدادات. تحقق من البيانات وحاول مرة أخرى.'
          : 'Failed to save settings. Please check your inputs and try again.');
      setSaveMessage({ type: 'error', text: message });
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'general', label: isRtl ? 'إعدادات عامة' : 'General', icon: Globe },
    { id: 'brand', label: isRtl ? 'الهوية البصرية' : 'Brand Identity', icon: ImageIcon },
    { id: 'contact', label: isRtl ? 'معلومات التواصل' : 'Contact Channels', icon: Phone },
    { id: 'social', label: isRtl ? 'التواصل الاجتماعي' : 'Social Media', icon: Link2 },
    { id: 'google', label: isRtl ? 'ملف نشاطي على جوجل' : 'Google Business', icon: MapPin },
    { id: 'appearance', label: isRtl ? 'المظهر واللغة' : 'Appearance', icon: LayoutTemplate },
  ];

  return (
    <div className="space-y-6 pb-10">
      <Helmet>
        <title>{isRtl ? 'إعدادات النظام | لوحة التحكم' : 'System Settings | Admin Dashboard'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'إعدادات النظام' : 'System Settings'}
        description={
          isRtl
            ? 'قم بإدارة إعدادات الموقع، وتحديث معلومات التواصل والهوية البصرية والمظهر العام.'
            : 'Configure website metadata, brand assets, contact channels, and default system preferences.'
        }
        icon={<SettingsIcon className="w-5 h-5" />}
        actions={
          <Button
            type="submit"
            form="settingsForm"
            size="sm"
            loading={saving}
            leftIcon={<Save className="w-4 h-4" />}
            className="w-full sm:w-auto"
          >
            {saving ? (isRtl ? 'جاري الحفظ...' : 'Saving...') : isRtl ? 'حفظ التغييرات' : 'Save Changes'}
          </Button>
        }
      />

      {/* Mobile Horizontal Tabs */}
      <div
        className="md:hidden flex items-center gap-1.5 overflow-x-auto pb-1 admin-scroll"
        role="tablist"
        aria-label="أقسام الإعدادات"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col md:flex-row min-h-[560px]">
        {/* Desktop Sidebar Tabs */}
        <div
          className="hidden md:block w-64 shrink-0 bg-slate-50/70 dark:bg-slate-950/40 p-4 border-e border-slate-200/80 dark:border-slate-800"
          role="tablist"
          aria-label="أقسام الإعدادات"
        >
          <div className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  id={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 p-5 sm:p-8">
          <form id="settingsForm" onSubmit={handleSave} noValidate className="h-full flex flex-col">
            <div className="flex-1 space-y-6">
              {/* General Tab */}
              <div
                role="tabpanel"
                id="panel-general"
                aria-labelledby="tab-general"
                className={activeTab === 'general' ? 'block space-y-6' : 'hidden'}
              >
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                    <span>{isRtl ? 'معلومات الموقع الأساسية' : 'General Website Information'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {isRtl
                      ? 'الاسم الرئيسي للموقع والوصف التعريفي لمحركات البحث.'
                      : 'Primary site title and default SEO meta description.'}
                  </p>
                </div>

                <div className="space-y-5 max-w-2xl">
                  <Input
                    id="siteName"
                    type="text"
                    label={isRtl ? 'اسم الموقع' : 'Website Name'}
                    value={formData.siteName}
                    onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
                  />

                  <Textarea
                    id="siteDescription"
                    rows={4}
                    label={isRtl ? 'وصف الموقع (SEO)' : 'Website Description (SEO)'}
                    value={formData.siteDescription}
                    onChange={(e) => setFormData({ ...formData, siteDescription: e.target.value })}
                  />
                </div>
              </div>

              {/* Brand Identity Tab */}
              <div
                role="tabpanel"
                id="panel-brand"
                aria-labelledby="tab-brand"
                className={activeTab === 'brand' ? 'block space-y-6' : 'hidden'}
              >
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                    <span>{isRtl ? 'الهوية البصرية للشركة' : 'Company Brand Identity'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {isRtl
                      ? 'إدارة اسم الشركة، الشعار الرسمي، أيقونة المتصفح، وصورة المشاركة.'
                      : 'Manage company names, official logo, favicon, and social sharing image.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Input
                    id="companyNameAr"
                    type="text"
                    label={isRtl ? 'اسم الشركة (عربي)' : 'Company Name (Arabic)'}
                    value={formData.companyNameAr}
                    onChange={(e) => setFormData({ ...formData, companyNameAr: e.target.value })}
                  />

                  <Input
                    id="companyNameEn"
                    type="text"
                    dir="ltr"
                    label={isRtl ? 'اسم الشركة (إنجليزي)' : 'Company Name (English)'}
                    value={formData.companyNameEn}
                    onChange={(e) => setFormData({ ...formData, companyNameEn: e.target.value })}
                  />

                  <div className="md:col-span-2">
                    <Input
                      id="siteTitle"
                      type="text"
                      label={isRtl ? 'عنوان الموقع (SEO Browser Title)' : 'SEO Browser Title'}
                      value={formData.siteTitle}
                      onChange={(e) => setFormData({ ...formData, siteTitle: e.target.value })}
                    />
                  </div>

                  <div className="md:col-span-2 space-y-5 mt-2">
                    <MediaUploader
                      id="logoUrl"
                      label={isRtl ? 'شعار الشركة (Logo)' : 'Company Logo'}
                      value={formData.logoUrl}
                      onChange={(val) => setFormData({ ...formData, logoUrl: val })}
                      isRtl={isRtl}
                    />

                    <MediaUploader
                      id="faviconUrl"
                      label={isRtl ? 'أيقونة المتصفح (Favicon)' : 'Browser Favicon'}
                      value={formData.faviconUrl}
                      onChange={(val) => setFormData({ ...formData, faviconUrl: val })}
                      isRtl={isRtl}
                    />

                    <MediaUploader
                      id="ogImageUrl"
                      label={isRtl ? 'صورة المشاركة (OpenGraph Image)' : 'OpenGraph Social Share Image'}
                      value={formData.ogImageUrl}
                      onChange={(val) => setFormData({ ...formData, ogImageUrl: val })}
                      isRtl={isRtl}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Input
                      id="copyrightText"
                      type="text"
                      label={isRtl ? 'نص حقوق النشر (Copyright Text)' : 'Footer Copyright Text'}
                      value={formData.copyrightText}
                      onChange={(e) => setFormData({ ...formData, copyrightText: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Contact Tab */}
              <div
                role="tabpanel"
                id="panel-contact"
                aria-labelledby="tab-contact"
                className={activeTab === 'contact' ? 'block space-y-6' : 'hidden'}
              >
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Phone className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                    <span>{isRtl ? 'قنوات التواصل الرئيسية' : 'Primary Contact Channels'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {isRtl
                      ? 'أرقام الهواتف والواتساب والبريد الإلكتروني المعروضة للعملاء.'
                      : 'Phone numbers, WhatsApp lead line, and official email shown across the site.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl">
                  <Input
                    id="contactEmail"
                    type="email"
                    dir="ltr"
                    label={isRtl ? 'البريد الإلكتروني الرسمي' : 'Official Email'}
                    leftIcon={<Mail className="w-4 h-4" />}
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  />

                  <Input
                    id="contactPhone"
                    type="text"
                    dir="ltr"
                    label={isRtl ? 'رقم الهاتف العام' : 'Primary Phone Number'}
                    leftIcon={<Phone className="w-4 h-4" />}
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="font-mono"
                  />

                  <div className="md:col-span-2">
                    <Input
                      id="whatsappNumber"
                      type="text"
                      dir="ltr"
                      label={isRtl ? 'رقم الواتساب (لإغلاق الصفقات)' : 'WhatsApp Number (Direct Leads)'}
                      leftIcon={<Phone className="w-4 h-4 text-emerald-600" />}
                      value={formData.whatsappNumber}
                      onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                      className="font-mono"
                      helperText={
                        isRtl
                          ? 'هذا الرقم سيظهر في الزر العائم في جميع صفحات الموقع.'
                          : 'Displayed in the floating WhatsApp action button across all public pages.'
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Social Tab */}
              <div
                role="tabpanel"
                id="panel-social"
                aria-labelledby="tab-social"
                className={activeTab === 'social' ? 'block space-y-6' : 'hidden'}
              >
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                    <span>{isRtl ? 'شبكات التواصل الاجتماعي' : 'Social Media Profiles'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {isRtl
                      ? 'روابط حسابات الشركة الرسمية على منصات التواصل الاجتماعي.'
                      : 'Official social media links displayed in the website footer.'}
                  </p>
                </div>

                <div className="space-y-4 max-w-2xl">
                  <Input
                    id="twitter"
                    type="url"
                    dir="ltr"
                    label={isRtl ? 'رابط تويتر (X)' : 'X (Twitter) URL'}
                    leftIcon={<Link2 className="w-4 h-4" />}
                    value={formData.twitter}
                    onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                  />

                  <Input
                    id="instagram"
                    type="url"
                    dir="ltr"
                    label={isRtl ? 'رابط انستجرام' : 'Instagram URL'}
                    leftIcon={<Link2 className="w-4 h-4" />}
                    value={formData.instagram}
                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                  />

                  <Input
                    id="snapchat"
                    type="url"
                    dir="ltr"
                    label={isRtl ? 'رابط سناب شات' : 'Snapchat URL'}
                    leftIcon={<Link2 className="w-4 h-4" />}
                    value={formData.snapchat}
                    onChange={(e) => setFormData({ ...formData, snapchat: e.target.value })}
                  />

                  <Input
                    id="tiktok"
                    type="url"
                    dir="ltr"
                    label={isRtl ? 'رابط تيك توك' : 'TikTok URL'}
                    leftIcon={<Link2 className="w-4 h-4" />}
                    value={formData.tiktok}
                    onChange={(e) => setFormData({ ...formData, tiktok: e.target.value })}
                  />
                </div>
              </div>

              {/* Google Business Tab */}
              <div
                role="tabpanel"
                id="panel-google"
                aria-labelledby="tab-google"
                className={activeTab === 'google' ? 'block space-y-6' : 'hidden'}
              >
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                    <span>{isRtl ? 'ملف نشاطي التجاري على جوجل' : 'Google Business Profile Integration'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {isRtl
                      ? 'إعدادات خرائط جوجل، روابط التقييم المباشر، والإحداثيات الجغرافية.'
                      : 'Configure Google Maps links, direct customer review links, and map coordinates.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <Input
                      id="googleBusinessName"
                      type="text"
                      label={isRtl ? 'اسم النشاط على جوجل' : 'Google Business Name'}
                      value={formData.googleBusinessName}
                      onChange={(e) => setFormData({ ...formData, googleBusinessName: e.target.value })}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Input
                      id="googleMapsUrl"
                      type="url"
                      dir="ltr"
                      label={isRtl ? 'رابط خرائط جوجل (Google Maps URL)' : 'Google Maps URL'}
                      value={formData.googleMapsUrl}
                      onChange={(e) => setFormData({ ...formData, googleMapsUrl: e.target.value })}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Input
                      id="googleReviewUrl"
                      type="url"
                      dir="ltr"
                      label={isRtl ? 'رابط التقييم المباشر (Google Review URL)' : 'Direct Google Review URL'}
                      value={formData.googleReviewUrl}
                      onChange={(e) => setFormData({ ...formData, googleReviewUrl: e.target.value })}
                    />
                  </div>

                  <Input
                    id="googlePlaceId"
                    type="text"
                    dir="ltr"
                    label={isRtl ? 'معرف المكان (Place ID)' : 'Google Place ID'}
                    value={formData.googlePlaceId}
                    onChange={(e) => setFormData({ ...formData, googlePlaceId: e.target.value })}
                    className="font-mono text-xs"
                  />

                  <div className="hidden md:block" />

                  <Input
                    id="googleLatitude"
                    type="text"
                    dir="ltr"
                    label={isRtl ? 'خط العرض (Latitude)' : 'Latitude'}
                    value={formData.googleLatitude}
                    onChange={(e) => setFormData({ ...formData, googleLatitude: e.target.value })}
                    className="font-mono text-xs"
                  />

                  <Input
                    id="googleLongitude"
                    type="text"
                    dir="ltr"
                    label={isRtl ? 'خط الطول (Longitude)' : 'Longitude'}
                    value={formData.googleLongitude}
                    onChange={(e) => setFormData({ ...formData, googleLongitude: e.target.value })}
                    className="font-mono text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <fieldset>
                    <legend className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                      {isRtl ? 'زر تقييم جوجل' : 'Google Review Button'}
                    </legend>
                    <div className="flex gap-3">
                      <label
                        className={`flex-1 border rounded-xl p-3 cursor-pointer transition-all flex items-center justify-center gap-2 text-xs font-bold ${
                          formData.googleEnableReviewButton === '1'
                            ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 ring-2 ring-teal-500/15'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name="googleEnableReviewButton"
                          value="1"
                          className="sr-only"
                          checked={formData.googleEnableReviewButton === '1'}
                          onChange={() => setFormData({ ...formData, googleEnableReviewButton: '1' })}
                        />
                        <span>{isRtl ? 'مفعل' : 'Enabled'}</span>
                      </label>
                      <label
                        className={`flex-1 border rounded-xl p-3 cursor-pointer transition-all flex items-center justify-center gap-2 text-xs font-bold ${
                          formData.googleEnableReviewButton === '0'
                            ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 ring-2 ring-teal-500/15'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name="googleEnableReviewButton"
                          value="0"
                          className="sr-only"
                          checked={formData.googleEnableReviewButton === '0'}
                          onChange={() => setFormData({ ...formData, googleEnableReviewButton: '0' })}
                        />
                        <span>{isRtl ? 'معطل' : 'Disabled'}</span>
                      </label>
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                      {isRtl ? 'تتبع الروابط (UTM Tracking)' : 'UTM Link Tracking'}
                    </legend>
                    <div className="flex gap-3">
                      <label
                        className={`flex-1 border rounded-xl p-3 cursor-pointer transition-all flex items-center justify-center gap-2 text-xs font-bold ${
                          formData.googleEnableUtmTracking === '1'
                            ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 ring-2 ring-teal-500/15'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name="googleEnableUtmTracking"
                          value="1"
                          className="sr-only"
                          checked={formData.googleEnableUtmTracking === '1'}
                          onChange={() => setFormData({ ...formData, googleEnableUtmTracking: '1' })}
                        />
                        <span>{isRtl ? 'مفعل' : 'Enabled'}</span>
                      </label>
                      <label
                        className={`flex-1 border rounded-xl p-3 cursor-pointer transition-all flex items-center justify-center gap-2 text-xs font-bold ${
                          formData.googleEnableUtmTracking === '0'
                            ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 ring-2 ring-teal-500/15'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name="googleEnableUtmTracking"
                          value="0"
                          className="sr-only"
                          checked={formData.googleEnableUtmTracking === '0'}
                          onChange={() => setFormData({ ...formData, googleEnableUtmTracking: '0' })}
                        />
                        <span>{isRtl ? 'معطل' : 'Disabled'}</span>
                      </label>
                    </div>
                  </fieldset>
                </div>
              </div>

              {/* Appearance Tab */}
              <div
                role="tabpanel"
                id="panel-appearance"
                aria-labelledby="tab-appearance"
                className={activeTab === 'appearance' ? 'block space-y-6' : 'hidden'}
              >
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <LayoutTemplate className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                    <span>{isRtl ? 'المظهر والتخصيص' : 'Appearance & Localization'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {isRtl
                      ? 'الوضع الافتراضي للموقع واللغة الافتراضية.'
                      : 'Default color theme and interface language.'}
                  </p>
                </div>

                <div className="space-y-6 max-w-xl">
                  <fieldset>
                    <legend className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
                      {isRtl ? 'الوضع الافتراضي للنظام' : 'Default System Theme'}
                    </legend>
                    <div className="grid grid-cols-2 gap-4">
                      <label
                        className={`border rounded-xl p-4 cursor-pointer transition-all flex flex-col items-center gap-3 ${
                          formData.theme === 'light'
                            ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-950/30 ring-2 ring-teal-500/15'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name="theme"
                          value="light"
                          className="sr-only"
                          checked={formData.theme === 'light'}
                          onChange={() => setFormData({ ...formData, theme: 'light' })}
                        />
                        <div
                          className="w-20 h-12 bg-slate-50 border border-slate-200 rounded-lg shadow-2xs flex items-center justify-center"
                          aria-hidden="true"
                        >
                          <div className="w-10 h-5 bg-white border border-slate-200 rounded-sm" />
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {isRtl ? 'الوضع الفاتح' : 'Light Mode'}
                        </span>
                      </label>

                      <label
                        className={`border rounded-xl p-4 cursor-pointer transition-all flex flex-col items-center gap-3 ${
                          formData.theme === 'dark'
                            ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-950/30 ring-2 ring-teal-500/15'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name="theme"
                          value="dark"
                          className="sr-only"
                          checked={formData.theme === 'dark'}
                          onChange={() => setFormData({ ...formData, theme: 'dark' })}
                        />
                        <div
                          className="w-20 h-12 bg-slate-950 border border-slate-800 rounded-lg shadow-2xs flex items-center justify-center"
                          aria-hidden="true"
                        >
                          <div className="w-10 h-5 bg-slate-800 rounded-sm" />
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {isRtl ? 'الوضع الداكن' : 'Dark Mode'}
                        </span>
                      </label>
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
                      {isRtl ? 'لغة النظام' : 'System Language'}
                    </legend>
                    <div className="grid grid-cols-2 gap-4">
                      <label
                        className={`border rounded-xl p-4 cursor-pointer transition-all flex flex-col items-center gap-2 ${
                          formData.language === 'ar'
                            ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-950/30 ring-2 ring-teal-500/15'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name="language"
                          value="ar"
                          className="sr-only"
                          checked={formData.language === 'ar'}
                          onChange={() => setFormData({ ...formData, language: 'ar' })}
                        />
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          AR / RTL
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">العربية</span>
                      </label>

                      <label
                        className={`border rounded-xl p-4 cursor-pointer transition-all flex flex-col items-center gap-2 ${
                          formData.language === 'en'
                            ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-950/30 ring-2 ring-teal-500/15'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name="language"
                          value="en"
                          className="sr-only"
                          checked={formData.language === 'en'}
                          onChange={() => setFormData({ ...formData, language: 'en' })}
                        />
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          EN / LTR
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">English</span>
                      </label>
                    </div>
                  </fieldset>
                </div>
              </div>
            </div>

            {/* Save Footer */}
            <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-end gap-3">
              {saveMessage && (
                <div
                  role="status"
                  className={`me-auto flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-lg ${
                    saveMessage.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-900/50'
                      : 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border border-red-200/60 dark:border-red-900/50'
                  }`}
                >
                  {saveMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{saveMessage.text}</span>
                </div>
              )}
              <Button
                type="submit"
                loading={saving}
                leftIcon={<Save className="w-4 h-4" aria-hidden="true" />}
                className="w-full sm:w-auto"
              >
                {saving ? (isRtl ? 'جاري الحفظ...' : 'Saving...') : isRtl ? 'حفظ التغييرات' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
