import { useState, useEffect } from 'react';
import { Plus, RefreshCw, Megaphone, Trash2, Edit3, Copy, CopyCheck, Clock } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ApiClient } from '../../../lib/api';
import { fetchCachedTemplates } from '../../../lib/marketing/campaignTemplatesCache';
import { Loader } from '../../../components/ui/Loader';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Textarea } from '../../../components/ui/Textarea';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { AdminPageHeader } from '../../../components/admin/AdminPageHeader';

interface CampaignTemplate {
  id: number;
  name: string;
  platform: 'google_ads' | 'meta_ads' | 'instagram_ads' | 'tiktok_ads' | 'snapchat_ads' | 'other';
  headline: string | null;
  description: string | null;
  cta: string | null;
  keywords: string | null;
  notes: string | null;
  status: boolean;
  created_at: string;
  updated_at: string;
}

const platforms = {
  google_ads: 'إعلانات جوجل (Google Ads)',
  meta_ads: 'إعلانات ميتا (فيسبوك/انستقرام)',
  tiktok_ads: 'إعلانات تيك توك (TikTok)',
  snapchat_ads: 'إعلانات سناب شات (Snapchat)',
  other: 'منصات أخرى',
};

export default function Campaigns() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';

  const [templates, setTemplates] = useState<CampaignTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [platformFilter, setPlatformFilter] = useState<string>('ALL');

  const [formData, setFormData] = useState({
    name: '',
    platform: 'google_ads',
    headline: '',
    description: '',
    cta: '',
    keywords: '',
    notes: '',
    status: true,
  });

  const fetchTemplates = async (forceRefresh = false) => {
    try {
      const data = await fetchCachedTemplates(forceRefresh);
      setTemplates(data);
    } catch {
      toast.error(isRtl ? 'حدث خطأ أثناء جلب القوالب' : 'Failed to load campaign templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTemplates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleStatus = async (template: CampaignTemplate) => {
    const newStatus = !template.status;
    try {
      await ApiClient.put(`/marketing-campaign-templates/${template.id}`, {
        ...template,
        status: newStatus,
      });
      fetchTemplates(true);
      toast.success(
        newStatus
          ? isRtl
            ? 'تم تفعيل القالب'
            : 'Template activated'
          : isRtl
            ? 'تم تعطيل القالب'
            : 'Template deactivated'
      );
    } catch (error) {
      console.error('Failed to update status', error);
      toast.error(isRtl ? 'حدث خطأ أثناء التحديث' : 'Failed to update status');
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await ApiClient.delete(`/marketing-campaign-templates/${deleteConfirmId}`);
      toast.success(isRtl ? 'تم حذف القالب بنجاح' : 'Template deleted successfully');
      setDeleteConfirmId(null);
      fetchTemplates(true);
    } catch {
      toast.error(isRtl ? 'حدث خطأ أثناء الحذف' : 'Failed to delete template');
    } finally {
      setDeleteConfirmId(null);
    }
  };

  const handleDeleteClick = (id: number) => {
    setDeleteConfirmId(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error(isRtl ? 'يرجى إدخال اسم القالب' : 'Please enter a template name');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await ApiClient.put(`/marketing-campaign-templates/${editingId}`, formData);
        toast.success(isRtl ? 'تم تعديل القالب بنجاح' : 'Template updated successfully');
      } else {
        await ApiClient.post('/marketing-campaign-templates', formData);
        toast.success(isRtl ? 'تم إضافة القالب بنجاح' : 'Template created successfully');
      }
      fetchTemplates(true);
      setShowForm(false);
    } catch {
      toast.error(isRtl ? 'حدث خطأ أثناء حفظ القالب' : 'Failed to save template');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (template: CampaignTemplate) => {
    setFormData({
      name: template.name,
      platform: template.platform,
      headline: template.headline || '',
      description: template.description || '',
      cta: template.cta || '',
      keywords: template.keywords || '',
      notes: template.notes || '',
      status: template.status,
    });
    setEditingId(template.id);
    setShowForm(true);
  };

  const copyToClipboard = (text: string | null, label: string) => {
    if (!text) {
      toast.error(isRtl ? `لا يوجد نص لنسخه في ${label}` : `Nothing to copy for ${label}`);
      return;
    }
    navigator.clipboard.writeText(text);
    toast.success(isRtl ? `تم نسخ ${label} بنجاح` : `Copied ${label}`);
  };

  const copyAll = (template: CampaignTemplate) => {
    const text = `العنوان: ${template.headline || 'لا يوجد'}
النص الإعلاني: ${template.description || 'لا يوجد'}
الإجراء المكتوب (CTA): ${template.cta || 'لا يوجد'}
الكلمات المفتاحية: ${template.keywords || 'لا يوجد'}
ملاحظات: ${template.notes || 'لا يوجد'}`;

    navigator.clipboard.writeText(text);
    toast.success(isRtl ? 'تم نسخ كافة تفاصيل القالب بنجاح' : 'Copied full template details');
  };

  // Group templates by platform
  const groupedTemplates = Object.keys(platforms).reduce(
    (acc, platform) => {
      if (platformFilter !== 'ALL' && platform !== platformFilter) return acc;
      const platformTemplates = templates.filter(
        (t) => t.platform === platform || (platform === 'meta_ads' && t.platform === 'instagram_ads')
      );
      if (platformTemplates.length > 0) acc[platform] = platformTemplates;
      return acc;
    },
    {} as Record<string, CampaignTemplate[]>
  );

  const handleSeed = async () => {
    setLoading(true);
    try {
      await ApiClient.post('/marketing-campaign-templates/seed', {});
      toast.success(isRtl ? 'تم تحميل القوالب الافتراضية بنجاح' : 'Default templates loaded');
      fetchTemplates(true);
    } catch {
      toast.error(isRtl ? 'حدث خطأ أثناء تحميل القوالب الافتراضية' : 'Failed to load default templates');
      setLoading(false);
    }
  };

  if (loading && templates.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <Loader usage="centered" size="lg" color="primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <Helmet>
        <title>{isRtl ? 'قوالب الحملات | مركز التسويق' : 'Campaign Templates | Marketing Center'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'قوالب الحملات (Campaign Templates)' : 'Ad Campaign Copy Templates'}
        description={
          isRtl
            ? 'جهّز نصوص إعلاناتك وكلماتك المفتاحية وانسخها مباشرة عند إطلاق الحملة'
            : 'Prepare headlines, ad descriptions, CTAs, and target keywords for rapid campaign deployment'
        }
        icon={<Megaphone className="w-5 h-5" />}
        badge={<Badge variant="default">{templates.length}</Badge>}
        breadcrumbs={[
          { label: isRtl ? 'مركز التسويق' : 'Marketing Center', to: '/admin/marketing/overview' },
          { label: isRtl ? 'قوالب الحملات' : 'Campaign Templates' },
        ]}
        actions={
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchTemplates(true)}
              leftIcon={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
              className="flex-1 sm:flex-none"
            >
              {isRtl ? 'تحديث' : 'Refresh'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingId(null);
                setFormData({
                  name: '',
                  platform: 'google_ads',
                  headline: '',
                  description: '',
                  cta: '',
                  keywords: '',
                  notes: '',
                  status: true,
                });
                setShowForm(true);
              }}
              leftIcon={<Plus className="w-4 h-4" aria-hidden="true" />}
              className="flex-1 sm:flex-none"
            >
              {isRtl ? 'إضافة قالب' : 'New Template'}
            </Button>
          </div>
        }
      />

      {/* Platform Filter Pills */}
      {templates.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 admin-scroll">
          <button
            type="button"
            onClick={() => setPlatformFilter('ALL')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              platformFilter === 'ALL'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {isRtl ? 'الكل' : 'All Platforms'} ({templates.length})
          </button>
          {Object.entries(platforms).map(([key, label]) => {
            const count = templates.filter(
              (t) => t.platform === key || (key === 'meta_ads' && t.platform === 'instagram_ads')
            ).length;
            if (count === 0) return null;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPlatformFilter(key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  platformFilter === key
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Add / Edit Template Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} size="lg">
        <Modal.Header onClose={() => setShowForm(false)}>
          {editingId
            ? isRtl
              ? 'تعديل القالب'
              : 'Edit Campaign Template'
            : isRtl
              ? 'إضافة قالب جديد'
              : 'New Campaign Template'}
        </Modal.Header>
        <Modal.Body className="max-h-[75vh] overflow-y-auto admin-scroll">
          <form id="templateForm" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                required
                type="text"
                label={isRtl ? 'اسم القالب (للمرجع الداخلي فقط)' : 'Template Name (Internal)'}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={isRtl ? 'مثال: إعلان خصم اليوم الوطني' : 'e.g. National Day Promo'}
              />
              <Select
                label={isRtl ? 'المنصة الإعلانية' : 'Ad Platform'}
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value as CampaignTemplate['platform'] })}
                options={Object.entries(platforms).map(([key, label]) => ({
                  value: key,
                  label,
                }))}
              />
            </div>

            <Input
              type="text"
              label={isRtl ? 'العنوان الرئيسي للإعلان (Headline)' : 'Primary Headline'}
              value={formData.headline}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              placeholder={isRtl ? 'السطر الأول الذي سيجذب العميل...' : 'Attention-grabbing headline...'}
            />

            <Textarea
              label={isRtl ? 'النص الإعلاني (Description)' : 'Ad Copy Description'}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={
                isRtl
                  ? 'تفاصيل العرض، المميزات، ولماذا يجب عليهم اختيار خدمتك...'
                  : 'Offer details, value proposition, and key benefits...'
              }
              rows={3}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                type="text"
                label={isRtl ? 'دعوة اتخاذ الإجراء النصية (CTA)' : 'Call to Action (CTA)'}
                value={formData.cta}
                onChange={(e) => setFormData({ ...formData, cta: e.target.value })}
                placeholder={isRtl ? 'مثال: اطلب استشارتك الآن' : 'e.g. Book Your Inspection Now'}
              />
              <Input
                type="text"
                label={isRtl ? 'الكلمات المفتاحية (للاستهداف)' : 'Target Keywords'}
                value={formData.keywords}
                onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                placeholder={isRtl ? 'كهرباء، كاميرات مراقبة، شبكات...' : 'electrical, cctv, smart home...'}
              />
            </div>

            <Textarea
              label={isRtl ? 'ملاحظات لفريق إطلاق الحملة' : 'Launch Notes'}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={
                isRtl
                  ? 'أي ملاحظات حول الميزانية أو الجمهور المستهدف...'
                  : 'Budget recommendations or audience targeting notes...'
              }
              rows={2}
            />

            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/80 dark:border-slate-800">
              <div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                  {isRtl ? 'حالة القالب' : 'Template Status'}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isRtl ? 'هل هذا القالب جاهز ومتاح للاستخدام؟' : 'Is this template ready for active campaigns?'}
                </p>
              </div>
              <label dir="ltr" className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.checked })}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-teal-600" />
              </label>
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex justify-end gap-2.5 w-full">
            <Button variant="outline" onClick={() => setShowForm(false)}>
              {isRtl ? 'تراجع' : 'Cancel'}
            </Button>
            <Button type="submit" form="templateForm" loading={submitting}>
              {isRtl ? 'حفظ القالب' : 'Save Template'}
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={!!deleteConfirmId} onClose={() => setDeleteConfirmId(null)} size="sm">
        <Modal.Body className="text-center pt-6 pb-5">
          <div className="w-14 h-14 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-2xl border border-red-200/60 dark:border-red-900/50 flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
            {isRtl ? 'حذف القالب' : 'Delete Template'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            {isRtl ? 'هل أنت متأكد من حذف هذا القالب نهائياً؟' : 'Are you sure you want to delete this template?'}
          </p>
          <div className="flex gap-2.5 w-full">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirmId(null)}>
              {isRtl ? 'تراجع' : 'Cancel'}
            </Button>
            <Button variant="danger" className="flex-1" onClick={confirmDelete}>
              {isRtl ? 'تأكيد الحذف' : 'Delete'}
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      {Object.keys(groupedTemplates).length === 0 && !loading && (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3.5">
            <Megaphone className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
            {isRtl ? 'لا يوجد قوالب حملات مخصصة حتى الآن' : 'No custom campaign templates yet'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto leading-relaxed">
            {isRtl
              ? 'تتوفر قوالب احترافية جاهزة لمساعدتك في البدء بإطلاق حملاتك الإعلانية على مختلف المنصات بسرعة وسهولة.'
              : 'Load pre-built engineering ad templates or create your own custom campaign copy.'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <Button onClick={handleSeed} variant="outline" size="sm">
              {isRtl ? 'استعراض القوالب الافتراضية' : 'Load Default Templates'}
            </Button>
            <Button
              onClick={() => {
                setEditingId(null);
                setShowForm(true);
              }}
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
            >
              {isRtl ? 'إنشاء قالب جديد' : 'Create New Template'}
            </Button>
          </div>
        </div>
      )}

      {Object.entries(groupedTemplates).map(([platform, platformTemplates]) => (
        <div key={platform} className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-5 bg-teal-600 rounded-full" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {platforms[platform as keyof typeof platforms]}
            </h2>
            <Badge variant="default" size="sm">
              {platformTemplates.length}
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {platformTemplates.map((template) => (
              <div
                key={template.id}
                className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col transition-all hover:shadow-md"
              >
                {/* Header Actions */}
                <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/60 dark:bg-slate-800/30">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        template.status ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                      title={template.status ? 'مهيأ ومتاح' : 'معطل'}
                    />
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{template.name}</h3>
                  </div>

                  <div className="flex items-center gap-1 bg-white dark:bg-slate-900 rounded-lg p-1 border border-slate-200/80 dark:border-slate-700 shrink-0">
                    <button
                      type="button"
                      dir="ltr"
                      onClick={() => toggleStatus(template)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                      title={isRtl ? 'إيقاف / تفعيل' : 'Toggle status'}
                    >
                      <div
                        className={`w-6 h-3.5 rounded-full flex items-center px-0.5 transition-colors ${
                          template.status ? 'bg-emerald-500 justify-end' : 'bg-slate-300 dark:bg-slate-600 justify-start'
                        }`}
                      >
                        <div className="w-2.5 h-2.5 rounded-full bg-white" />
                      </div>
                    </button>
                    <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                    <button
                      type="button"
                      onClick={() => handleEdit(template)}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                      title={isRtl ? 'تعديل' : 'Edit'}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(template.id)}
                      className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md transition-colors cursor-pointer"
                      title={isRtl ? 'حذف' : 'Delete'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 space-y-4">
                  {/* Headline */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        {isRtl ? 'العنوان الرئيسي' : 'Headline'}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(template.headline, 'العنوان')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{isRtl ? 'نسخ' : 'Copy'}</span>
                      </button>
                    </div>
                    <div className="text-slate-900 dark:text-white text-sm font-bold bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-200/70 dark:border-slate-800 min-h-[2.75rem] flex items-center">
                      {template.headline || (
                        <span className="text-slate-400 font-normal italic">{isRtl ? 'لم يحدد' : 'Not set'}</span>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        {isRtl ? 'النص الإعلاني' : 'Description'}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(template.description, 'النص الإعلاني')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{isRtl ? 'نسخ' : 'Copy'}</span>
                      </button>
                    </div>
                    <div className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-lg border border-slate-200/70 dark:border-slate-800 whitespace-pre-wrap min-h-[4.5rem]">
                      {template.description || (
                        <span className="text-slate-400 italic">{isRtl ? 'لم يحدد' : 'Not set'}</span>
                      )}
                    </div>
                  </div>

                  {/* CTA & Keywords */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="bg-slate-50/70 dark:bg-slate-800/30 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[11px] font-bold text-slate-500">{isRtl ? 'الإجراء (CTA)' : 'CTA'}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(template.cta, 'الإجراء')}
                          className="text-slate-400 hover:text-teal-600 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {template.cta || '-'}
                      </div>
                    </div>
                    <div className="bg-slate-50/70 dark:bg-slate-800/30 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[11px] font-bold text-slate-500">
                          {isRtl ? 'الكلمات المفتاحية' : 'Keywords'}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(template.keywords, 'الكلمات المفتاحية')}
                          className="text-slate-400 hover:text-teal-600 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {template.keywords || '-'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/40 dark:bg-slate-800/20">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'تحديث:' : 'Updated:'}</span>
                    <span dir="ltr" className="font-mono">
                      {new Date(template.updated_at).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')}
                    </span>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => copyAll(template)}
                    leftIcon={<CopyCheck className="w-3.5 h-3.5" />}
                  >
                    {isRtl ? 'نسخ الكل' : 'Copy All'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
