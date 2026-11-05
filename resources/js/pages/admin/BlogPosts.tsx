import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Pencil,
  Trash2,
  Plus,
  Search,
  BookOpen,
  X,
  CheckCircle2,
  Clock,
  Globe,
  UploadCloud,
  Image as ImageIcon,
  Zap,
  Cpu,
  Video,
  Wifi,
  Wrench,
  Shield,
  Wand2,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ApiClient, getImageUrl } from '../../lib/api';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';

interface BlogPost {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  excerpt_ar: string;
  excerpt_en: string;
  content_ar: string;
  content_en: string;
  category_ar: string;
  category_en: string;
  image_path: string;
  reading_time: number;
  related_service_slug: string;
  author_name: string;
  status: 'published' | 'draft';
  published_at: string;
}

const TEMPLATES = [
  {
    id: 'electrical',
    label: 'أعمال الكهرباء (Electrical)',
    icon: Zap,
    data: {
      category_ar: 'الكهرباء والطاقة',
      category_en: 'Electrical & Energy',
      related_service_slug: 'electrical-services-jeddah',
      slug: 'electrical-safety-and-maintenance-guide',
      title_ar: 'الدليل الشامل لفحص وصيانة التمديدات الكهربائية في المنشآت',
      title_en: 'Complete Guide to Electrical Maintenance and Safety',
      excerpt_ar:
        'دليل هندسي متكامل للتعرف على المشاكل الكهربائية الشائعة وأسبابها، مع خطوات عملية للحماية وتوفير استهلاك الطاقة.',
      excerpt_en:
        'A comprehensive engineering guide to identifying common electrical issues and their causes, with actionable steps for protection and energy saving.',
      content_ar: `## مقدمة\nتعتبر الأنظمة الكهربائية عصب الحياة في أي منشأة... \n\n## المشاكل الشائعة\n* انقطاع التيار المتكرر\n* التماس الكهربائي\n* ارتفاع الفاتورة بشكل غير مبرر\n\n## الأسباب الفنية\nغالباً ما تعود هذه المشاكل إلى التأسيس السيء أو تقادم الأسلاك...\n\n## الحلول الهندسية والتوصيات\n1. فحص لوحة القواطع الرئيسية.\n2. استخدام أجهزة القياس الحرارية.\n\n## خطوات التنفيذ\n* فصل التيار.\n* الفحص والمعالجة.\n\n## أسئلة شائعة (FAQ)\n**س: متى يجب تغيير القاطع الرئيسي؟**\nج: ينصح بتغييره عند ملاحظة حرارة عالية أو أصوات طنين مستمرة.\n\n## الخاتمة\nالصيانة الوقائية تحميك من المخاطر...\n\n## اطلب استشارة هندسية\nللفحص الميداني، تواصل مع فريق أبو راما.`,
      content_en: `## Introduction\nElectrical systems are the backbone of any facility...\n\n## Common Problems\n* Frequent breaker trips\n* Short circuits\n* High energy bills\n\n## Technical Causes\nThese issues are often due to poor wiring or aging components...\n\n## Engineering Solutions & Recommendations\n1. Inspect main breaker panel.\n2. Thermal imaging checks.\n\n## Implementation Steps\n* Disconnect power.\n* Inspect and repair.\n\n## FAQ\n**Q: When should the main breaker be replaced?**\nA: When excessive heat or buzzing is detected.\n\n## Conclusion\nPreventive maintenance protects you...\n\n## Request Engineering Audit\nContact Abu Rama Electric for field testing.`,
    },
  },
  {
    id: 'cctv',
    label: 'أنظمة المراقبة (CCTV)',
    icon: Video,
    data: {
      category_ar: 'أنظمة المراقبة والسلامة',
      category_en: 'Security & Surveillance',
      related_service_slug: 'cctv-systems-jeddah',
      slug: 'how-to-choose-the-best-cctv-system',
      title_ar: 'كيف تختار نظام كاميرات المراقبة الأفضل لمنزلك أو منشأتك',
      title_en: 'How to Choose the Best CCTV System for Your Property',
      excerpt_ar: 'تعرف على الفروق بين أنواع كاميرات المراقبة، وكيفية توزيعها هندسياً لتغطية جميع النقاط العمياء.',
      excerpt_en:
        'Learn the differences between CCTV cameras and how to engineer their placement to eliminate blind spots.',
      content_ar: `## مقدمة\nمع تطور التكنولوجيا، أصبحت أنظمة المراقبة ضرورة أمنية...\n\n## المشاكل الشائعة\n* وجود نقاط عمياء في التغطية\n* ضعف جودة الصورة ليلاً\n\n## الأسباب الفنية\nالاختيار الخاطئ للعدسة أو ضعف الإضاءة...\n\n## الحلول الهندسية\n1. اختيار كاميرات تدعم الرؤية الليلية الملونة.\n2. حساب زوايا الرؤية بدقة.\n\n## الخاتمة\nالنظام الأمني الناجح يبدأ بتصميم هندسي صحيح.`,
      content_en: `## Introduction\nWith technological advancements, surveillance systems are essential...\n\n## Common Problems\n* Blind spots\n* Poor night vision\n\n## Technical Causes\nWrong lens selection or poor lighting...\n\n## Engineering Solutions\n1. Choose color night vision cameras.\n2. Accurately calculate viewing angles.\n\n## Conclusion\nA successful security system starts with proper engineering design.`,
    },
  },
  {
    id: 'network',
    label: 'الشبكات والسنترال (Network)',
    icon: Wifi,
    data: {
      category_ar: 'الشبكات والسنترال',
      category_en: 'Network & PBX',
      related_service_slug: 'network-fiber-jeddah',
      slug: 'structured-cabling-and-fiber-optic-setup',
      title_ar: 'تأسيس شبكات الفايبر والسنترال: الأسس الهندسية لضمان سرعة واستقرار الاتصال',
      title_en: 'Fiber Optic & PBX Setup: Engineering Basics for High-Speed Connectivity',
      excerpt_ar: 'أهم المعايير الهندسية عند تأسيس شبكات الإنترنت والسنترال للمنازل والمكاتب لتجنب ضعف الإشارة.',
      excerpt_en:
        'Key engineering standards when setting up internet and PBX networks for homes and offices to avoid weak signals.',
      content_ar: `## مقدمة\nاستقرار شبكة الإنترنت أصبح من أساسيات العمل والحياة...\n\n## المشاكل الشائعة\n* ضعف إشارة الواي فاي\n* انقطاع الاتصال المتكرر\n\n## الأسباب الفنية\nسوء جودة الكابلات، عدم استخدام أسلاك Cat6، وضعف التوزيع...\n\n## الحلول الهندسية\nتأسيس كبائن شبكات احترافية وتوزيع أجهزة Access Points بشكل مدروس.`,
      content_en: `## Introduction\nNetwork stability is now essential for work and life...\n\n## Common Problems\n* Weak Wi-Fi signal\n* Frequent disconnections\n\n## Technical Causes\nPoor cable quality, not using Cat6, and bad distribution...\n\n## Engineering Solutions\nProfessional network racks and strategic Access Point placement.`,
    },
  },
  {
    id: 'smarthome',
    label: 'المنازل الذكية (Smart Home)',
    icon: Cpu,
    data: {
      category_ar: 'الأنظمة الذكية',
      category_en: 'Smart Systems',
      related_service_slug: 'smart-home-jeddah',
      slug: 'smart-home-automation-guide-jeddah',
      title_ar: 'دليل تحويل منزلك إلى منزل ذكي: التقنيات والفوائد',
      title_en: 'Guide to Smart Home Automation: Technologies and Benefits',
      excerpt_ar: 'كيف تبدأ في تحويل منزلك لنظام ذكي يوفر لك الراحة، الأمان، وكفاءة استهلاك الطاقة.',
      excerpt_en: 'How to start automating your home for comfort, security, and energy efficiency.',
      content_ar: `## مقدمة\nالمنازل الذكية لم تعد خيالاً بل واقعاً ملموساً...\n\n## المشاكل الشائعة للأنظمة التقليدية\n* هدر الطاقة\n* صعوبة التحكم بالأنظمة عن بعد\n\n## الحلول الهندسية\nاستخدام تقنيات KNX أو Zigbee لربط الإضاءة والتكييف...\n\n## الخاتمة\nالاستثمار في الأنظمة الذكية يرفع قيمة العقار ويقلل التكاليف.`,
      content_en: `## Introduction\nSmart homes are no longer fiction but reality...\n\n## Common Traditional Problems\n* Energy waste\n* Inability to control systems remotely\n\n## Engineering Solutions\nUsing KNX or Zigbee protocols to link lighting and HVAC...\n\n## Conclusion\nInvesting in smart systems increases property value and lowers costs.`,
    },
  },
  {
    id: 'plumbing',
    label: 'السباكة الحرارية (Plumbing)',
    icon: Wrench,
    data: {
      category_ar: 'السباكة وتأسيس المياه',
      category_en: 'Plumbing & Water Systems',
      related_service_slug: 'thermal-plumbing-jeddah',
      slug: 'importance-of-certified-thermal-plumbing',
      title_ar: 'أهمية السباكة الحرارية المعتمدة واختبارات الضغط للمباني',
      title_en: 'The Importance of Certified Thermal Plumbing and Pressure Testing',
      excerpt_ar: 'لماذا تعتبر أنابيب السباكة الحرارية الخيار الأفضل، وكيف يتم اختبار الضغط لتجنب التسربات المستقبلية؟',
      excerpt_en: 'Why thermal plumbing pipes are the best choice, and how pressure testing prevents future leaks.',
      content_ar: `## مقدمة\nتعتبر تسربات المياه من أخطر المشاكل التي تهدد البنية التحتية للمباني...\n\n## المشاكل الشائعة\n* تسرب المياه تحت البلاط\n* الرطوبة وتلف الدهانات\n\n## الأسباب الفنية\nاستخدام مواد غير أصلية أو لحام حراري خاطئ...\n\n## الحلول الهندسية\nتطبيق اختبار الضغط بالمكينة وتوثيق النتائج.`,
      content_en: `## Introduction\nWater leaks are among the most dangerous threats to building infrastructure...\n\n## Common Problems\n* Sub-tile water leakage\n* Dampness and paint damage\n\n## Technical Causes\nUsing unauthentic materials or incorrect thermal welding...\n\n## Engineering Solutions\nApplying machine pressure testing and documenting results.`,
    },
  },
  {
    id: 'maintenance',
    label: 'عقود الصيانة (Maintenance)',
    icon: Shield,
    data: {
      category_ar: 'الصيانة والتشغيل',
      category_en: 'Maintenance & Operation',
      related_service_slug: 'maintenance-contracts-jeddah',
      slug: 'preventive-maintenance-contracts-benefits',
      title_ar: 'عقود الصيانة الوقائية: الدرع الواقي لمنشأتك التجارية',
      title_en: 'Preventive Maintenance Contracts: The Shield for Your Commercial Facility',
      excerpt_ar: 'تعرف على الفوائد الاقتصادية والفنية لإبرام عقود الصيانة الدورية وكيف تتجنب الأعطال المفاجئة.',
      excerpt_en:
        'Discover the economic and technical benefits of regular maintenance contracts and how to avoid sudden breakdowns.',
      content_ar: `## مقدمة\nالأعطال المفاجئة في الأنظمة تكلف الكثير من الوقت والمال...\n\n## المشاكل الشائعة بدون صيانة\n* توقف العمل\n* تكاليف إصلاح طارئة مرتفعة\n\n## الحلول الهندسية\nجدولة زيارات صيانة وقائية شهرية أو ربع سنوية...\n\n## الخاتمة\nدرهم وقاية خير من قنطار علاج.`,
      content_en: `## Introduction\nSudden system failures cost significant time and money...\n\n## Common Problems without Maintenance\n* Operational downtime\n* High emergency repair costs\n\n## Engineering Solutions\nScheduling monthly or quarterly preventive maintenance visits...\n\n## Conclusion\nPrevention is better than cure.`,
    },
  },
];

export default function AdminBlogPosts() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'published' | 'draft'>('ALL');

  // Image Upload State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultForm = {
    slug: '',
    title_ar: '',
    title_en: '',
    excerpt_ar: '',
    excerpt_en: '',
    content_ar: '',
    content_en: '',
    category_ar: 'عام',
    category_en: 'General',
    image_path: '',
    reading_time: 5,
    related_service_slug: 'electrical-services-jeddah',
    author_name: 'فريق مهندسي أبو راما',
    status: 'published' as 'published' | 'draft',
  };

  const [formData, setFormData] = useState(defaultForm);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await ApiClient.get<BlogPost[]>('/blog');
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error(isRtl ? 'حدث خطأ أثناء جلب المقالات' : 'Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getPostTitleAr = (post: BlogPost) =>
    typeof post.title_ar === 'string' ? post.title_ar : (post as unknown as { title?: { ar?: string } }).title?.ar || '';

  const getPostCategoryAr = (post: BlogPost) =>
    typeof post.category_ar === 'string'
      ? post.category_ar
      : (post as unknown as { category?: { ar?: string } }).category?.ar || '';

  const handleOpenModal = (post?: BlogPost) => {
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    if (post) {
      const anyPost = post as unknown as Record<string, Record<string, string>>;
      setEditingPost(post);
      setFormData({
        slug: post.slug,
        title_ar: typeof post.title_ar === 'string' ? post.title_ar : anyPost.title?.ar || '',
        title_en: typeof post.title_en === 'string' ? post.title_en : anyPost.title?.en || '',
        excerpt_ar: typeof post.excerpt_ar === 'string' ? post.excerpt_ar : anyPost.excerpt?.ar || '',
        excerpt_en: typeof post.excerpt_en === 'string' ? post.excerpt_en : anyPost.excerpt?.en || '',
        content_ar: typeof post.content_ar === 'string' ? post.content_ar : anyPost.content?.ar || '',
        content_en: typeof post.content_en === 'string' ? post.content_en : anyPost.content?.en || '',
        category_ar: typeof post.category_ar === 'string' ? post.category_ar : anyPost.category?.ar || '',
        category_en: typeof post.category_en === 'string' ? post.category_en : anyPost.category?.en || '',
        image_path: post.image_path || '',
        reading_time: post.reading_time || 5,
        related_service_slug: post.related_service_slug || '',
        author_name: post.author_name || 'فريق مهندسي أبو راما',
        status: post.status || 'published',
      });
      setImagePreview(post.image_path ? getImageUrl(post.image_path) : null);
    } else {
      setEditingPost(null);
      setFormData(defaultForm);
      setImagePreview(null);
    }
    setIsModalOpen(true);
  };

  const applyTemplate = (templateId: string) => {
    if (!templateId) return;
    const tpl = TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setFormData((prev) => ({
      ...prev,
      ...tpl.data,
    }));
    toast.success(isRtl ? `تم تطبيق قالب: ${tpl.label}` : `Applied template: ${tpl.label}`);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
        setImageFile(file);

        if (imagePreview && imagePreview.startsWith('blob:')) {
          URL.revokeObjectURL(imagePreview);
        }

        const previewUrl = URL.createObjectURL(file);
        setImagePreview(previewUrl);
      } else {
        toast.error(
          isRtl
            ? 'صيغة الملف غير مدعومة. الرجاء رفع صورة (JPG, PNG, WEBP).'
            : 'Unsupported file format. Please upload JPG, PNG, or WEBP.'
        );
      }
    }
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }

    if (editingPost?.image_path) {
      setImagePreview(getImageUrl(editingPost.image_path));
    } else {
      setImagePreview(null);
      setFormData((prev) => ({ ...prev, image_path: '' }));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const isUpdating = !!editingPost;
      const url = isUpdating ? `/blog/${editingPost.id}` : '/blog';

      const headers: Record<string, string> = {};

      if (imageFile) {
        const finalData = new FormData();
        Object.keys(formData).forEach((key) => {
          finalData.append(key, String(formData[key as keyof typeof formData]));
        });
        finalData.append('image', imageFile);
        if (isUpdating) {
          finalData.append('_method', 'PUT');
        }
        headers['Content-Type'] = 'multipart/form-data';

        await ApiClient.post(url, finalData, { headers });
      } else {
        if (isUpdating) {
          await ApiClient.put(url, formData);
        } else {
          await ApiClient.post(url, formData);
        }
      }

      toast.success(
        isUpdating
          ? isRtl
            ? 'تم تحديث المقال بنجاح'
            : 'Article updated successfully'
          : isRtl
            ? 'تمت إضافة المقال بنجاح'
            : 'Article published successfully'
      );
      setIsModalOpen(false);
      fetchPosts();
    } catch (error: unknown) {
      const errMsg = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(errMsg || (isRtl ? 'حدث خطأ أثناء الحفظ' : 'Failed to save article'));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await ApiClient.delete(`/blog/${deleteConfirmId}`);
      toast.success(isRtl ? 'تم حذف المقال بنجاح' : 'Article deleted successfully');
      fetchPosts();
    } catch {
      toast.error(isRtl ? 'حدث خطأ أثناء الحذف' : 'Failed to delete article');
    } finally {
      setDeleteConfirmId(null);
    }
  };

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesStatus = statusFilter === 'ALL' || (post.status || 'published') === statusFilter;
      const titleAr = getPostTitleAr(post);
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q || titleAr.toLowerCase().includes(q) || (post.slug && post.slug.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [posts, searchQuery, statusFilter]);

  if (loading && posts.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <Loader usage="centered" size="lg" color="primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{isRtl ? 'إدارة المدونة والمقالات | لوحة الإدارة' : 'Blog & Articles | Admin Dashboard'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'إدارة المدونة والمقالات' : 'Blog & Engineering Articles'}
        description={
          isRtl
            ? 'أضف، عدّل، أو احذف المقالات الهندسية باستخدام قوالب النماذج الذكية.'
            : 'Create, edit, and manage SEO-optimized technical articles with smart templates.'
        }
        icon={<BookOpen className="w-5 h-5" />}
        badge={<Badge variant="default">{posts.length}</Badge>}
        actions={
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchPosts}
              leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
              className="flex-1 sm:flex-none"
            >
              {isRtl ? 'تحديث' : 'Refresh'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleOpenModal()}
              leftIcon={<Plus className="w-4 h-4" />}
              className="flex-1 sm:flex-none"
            >
              {isRtl ? 'إضافة مقال جديد' : 'New Article'}
            </Button>
          </div>
        }
      />

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statusFilter === 'ALL'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
          >
            {isRtl ? 'الكل' : 'All'} ({posts.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('published')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statusFilter === 'published'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
          >
            {isRtl ? 'منشور' : 'Published'} ({posts.filter((p) => (p.status || 'published') === 'published').length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('draft')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statusFilter === 'draft'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
          >
            {isRtl ? 'مسودة' : 'Draft'} ({posts.filter((p) => p.status === 'draft').length})
          </button>
        </div>

        <div className="w-full sm:w-72">
          <Input
            type="text"
            placeholder={isRtl ? 'ابحث في المقالات...' : 'Search articles...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
            rightIcon={
              searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : undefined
            }
          />
        </div>
      </div>

      {/* Content Container */}
      {filteredPosts.length === 0 ? (
        <EmptyState
          title={
            searchQuery || statusFilter !== 'ALL'
              ? isRtl
                ? 'لا توجد مقالات تطابق البحث الحالي'
                : 'No articles match your current filters'
              : isRtl
                ? 'لا توجد مقالات مضافة حتى الآن.'
                : 'No articles published yet.'
          }
          variant={searchQuery || statusFilter !== 'ALL' ? 'search' : 'no-data'}
          primaryAction={
            !searchQuery && statusFilter === 'ALL'
              ? {
                  label: isRtl ? 'إضافة مقال جديد' : 'New Article',
                  onClick: () => handleOpenModal(),
                }
              : undefined
          }
        />
      ) : (
        <>
          {/* Mobile Adaptive Cards (md:hidden) */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {filteredPosts.map((post) => {
              const titleAr = getPostTitleAr(post);
              const categoryAr = getPostCategoryAr(post);
              return (
                <div
                  key={post.id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={getImageUrl(post.image_path)}
                      alt={titleAr}
                      className="w-20 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <Badge variant="default" size="sm">
                          {categoryAr}
                        </Badge>
                        <Badge variant={post.status === 'draft' ? 'warning' : 'success'} size="sm">
                          {post.status === 'draft' ? (isRtl ? 'مسودة' : 'Draft') : isRtl ? 'منشور' : 'Published'}
                        </Badge>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2">{titleAr}</h3>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {post.reading_time || 5} {isRtl ? 'دقائق قراءة' : 'min read'}
                    </span>
                    <code className="text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-teal-600 dark:text-teal-400 px-2 py-0.5 rounded truncate max-w-[160px]">
                      {post.slug}
                    </code>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      leftIcon={<Pencil className="w-3.5 h-3.5" />}
                      onClick={() => handleOpenModal(post)}
                    >
                      {isRtl ? 'تعديل' : 'Edit'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-none text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                      onClick={() => setDeleteConfirmId(post.id)}
                      aria-label={isRtl ? 'حذف المقال' : 'Delete article'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table View (hidden md:block) */}
          <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-5 font-semibold text-start">{isRtl ? 'المقال' : 'Article'}</th>
                    <th className="py-3.5 px-4 font-semibold text-start">{isRtl ? 'التصنيف' : 'Category'}</th>
                    <th className="py-3.5 px-4 font-semibold text-start">{isRtl ? 'الحالة' : 'Status'}</th>
                    <th className="py-3.5 px-4 font-semibold text-center">
                      {isRtl ? 'الرابط المرجعي (Slug)' : 'Slug'}
                    </th>
                    <th className="py-3.5 px-5 font-semibold text-end">{isRtl ? 'الإجراءات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {filteredPosts.map((post) => {
                    const titleAr = getPostTitleAr(post);
                    const categoryAr = getPostCategoryAr(post);
                    return (
                      <tr
                        key={post.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors group"
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={getImageUrl(post.image_path)}
                              alt={titleAr}
                              className="w-14 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 dark:text-white truncate max-w-md">{titleAr}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                <Clock className="w-3 h-3" />
                                {post.reading_time || 5} {isRtl ? 'دقائق قراءة' : 'min read'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant="default" size="sm">
                            {categoryAr}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant={post.status === 'draft' ? 'warning' : 'success'} size="sm">
                            {post.status === 'draft' ? (isRtl ? 'مسودة' : 'Draft') : isRtl ? 'منشور' : 'Published'}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <code
                            dir="ltr"
                            className="text-xs font-mono bg-slate-100 dark:bg-slate-800 text-teal-600 dark:text-teal-400 px-2.5 py-1 rounded-md border border-slate-200/60 dark:border-slate-700/60"
                          >
                            {post.slug}
                          </code>
                        </td>
                        <td className="py-3.5 px-5 text-end">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenModal(post)}
                              title={isRtl ? 'تعديل المقال' : 'Edit Article'}
                              className="text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteConfirmId(post.id)}
                              title={isRtl ? 'حذف المقال' : 'Delete Article'}
                              className="text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Article Editor Modal */}
      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} size="4xl">
        <Modal.Header onClose={() => setIsModalOpen(false)}>
          <span className="flex items-center gap-2">
            {editingPost ? (
              <Pencil className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            ) : (
              <Plus className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            )}
            <span>
              {editingPost
                ? isRtl
                  ? 'تعديل المقال'
                  : 'Edit Article'
                : isRtl
                  ? 'إنشاء مقال هندسي'
                  : 'Create Engineering Article'}
            </span>
          </span>
        </Modal.Header>

        <Modal.Body className="max-h-[78vh] overflow-y-auto p-6 admin-scroll">
          <form id="blogPostForm" onSubmit={handleSubmit} className="space-y-6">
            {/* Smart Template Assistant */}
            {!editingPost && (
              <div className="bg-teal-50/60 dark:bg-teal-950/25 p-5 rounded-xl border border-teal-200/80 dark:border-teal-900/60">
                <h3 className="font-bold text-sm text-teal-900 dark:text-teal-300 flex items-center gap-2 mb-1.5">
                  <Wand2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>{isRtl ? 'المساعد الذكي لإنشاء المقالات' : 'Smart Article Template Assistant'}</span>
                </h3>
                <p className="text-xs text-teal-700 dark:text-teal-400/90 mb-3.5">
                  {isRtl
                    ? 'اختر الخدمة لإنشاء هيكل مقال احترافي جاهز للتحرير ومحسن لمحركات البحث (SEO).'
                    : 'Select a service category to pre-populate an SEO-optimized engineering article structure.'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {TEMPLATES.map((tpl) => {
                    const Icon = tpl.icon;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyTemplate(tpl.id)}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 bg-white dark:bg-slate-900 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-slate-800 dark:text-slate-200 border border-teal-200/70 dark:border-teal-900/50 rounded-lg transition-all text-xs font-semibold shadow-2xs cursor-pointer text-start"
                      >
                        <Icon className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                        <span className="truncate">{tpl.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Featured Image & Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Image Upload Column */}
              <div className="md:col-span-4 space-y-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isRtl ? 'الصورة البارزة للمقال' : 'Featured Image'} <span className="text-red-500">*</span>
                </label>

                <div className="relative group">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                    accept="image/jpeg, image/png, image/jpg, image/webp"
                  />

                  {imagePreview ? (
                    <div className="relative w-full h-44 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 group-hover:border-teal-500 transition-colors bg-slate-100 dark:bg-slate-900">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-slate-950/60 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 backdrop-blur-xs">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="bg-white text-slate-900 hover:bg-teal-50 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xs"
                        >
                          {isRtl ? 'تغيير الصورة' : 'Change Image'}
                        </button>
                        <button
                          type="button"
                          onClick={removeImage}
                          className="bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xs"
                        >
                          {isRtl ? 'حذف الصورة' : 'Remove Image'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-44 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-teal-500 hover:bg-teal-50/20 dark:hover:bg-teal-950/20 transition-colors bg-slate-50/50 dark:bg-slate-800/30"
                    >
                      <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {isRtl ? 'رفع صورة جديدة' : 'Upload New Image'}
                      </span>
                      <span className="text-[11px] text-slate-400 mt-1">JPG, PNG, WEBP (Max 2MB)</span>
                    </div>
                  )}
                </div>

                <Input
                  type="text"
                  label={isRtl ? 'أو استخدم رابط صورة خارجية (URL)' : 'Or External Image URL'}
                  value={formData.image_path}
                  onChange={(e) => setFormData({ ...formData, image_path: e.target.value })}
                  disabled={!!imageFile}
                  leftIcon={<ImageIcon className="w-4 h-4" />}
                  placeholder="https://images.unsplash.com/..."
                  dir="ltr"
                />
              </div>

              {/* Main Meta Info Column */}
              <div className="md:col-span-8 space-y-4">
                <Input
                  type="text"
                  required
                  label={isRtl ? 'الرابط التعريفي (Slug)' : 'Article URL Slug'}
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  dir="ltr"
                  className="font-mono text-xs"
                  placeholder="e.g. causes-of-circuit-breaker-tripping"
                  helperText={
                    isRtl
                      ? 'نصيحة SEO: يجب أن يكون الرابط باللغة الإنجليزية ويعكس محتوى المقال.'
                      : 'SEO Tip: Use lowercase English words separated by hyphens.'
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    type="text"
                    label={isRtl ? 'رابط الخدمة المرتبطة للاستدعاء (CTA)' : 'Related Service Slug (CTA)'}
                    value={formData.related_service_slug}
                    onChange={(e) => setFormData({ ...formData, related_service_slug: e.target.value })}
                    dir="ltr"
                    className="font-mono text-xs"
                  />
                  <Select
                    label={isRtl ? 'حالة النشر' : 'Publish Status'}
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'published' | 'draft' })}
                    options={[
                      { value: 'published', label: isRtl ? 'منشور (Published)' : 'Published' },
                      { value: 'draft', label: isRtl ? 'مسودة (Draft)' : 'Draft' },
                    ]}
                  />
                </div>
              </div>
            </div>

            {/* Dual Content Editor */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-slate-200/80 dark:border-slate-800">
              {/* Arabic Side */}
              <div className="bg-slate-50/70 dark:bg-slate-800/40 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b border-slate-200/80 dark:border-slate-700 pb-2.5 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>المحتوى العربي (Arabic)</span>
                </h3>

                <Input
                  type="text"
                  required
                  label="العنوان (H1)"
                  value={formData.title_ar}
                  onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
                />

                <Textarea
                  rows={2}
                  required
                  label="الوصف المختصر (Meta Description)"
                  value={formData.excerpt_ar}
                  onChange={(e) => setFormData({ ...formData, excerpt_ar: e.target.value })}
                />

                <Textarea
                  rows={10}
                  required
                  label="محتوى المقال (يدعم Markdown)"
                  value={formData.content_ar}
                  onChange={(e) => setFormData({ ...formData, content_ar: e.target.value })}
                  className="font-mono text-xs leading-relaxed"
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="text"
                    label="التصنيف"
                    value={formData.category_ar}
                    onChange={(e) => setFormData({ ...formData, category_ar: e.target.value })}
                  />
                  <Input
                    type="number"
                    label="وقت القراءة (دقائق)"
                    value={formData.reading_time}
                    onChange={(e) => setFormData({ ...formData, reading_time: parseInt(e.target.value) || 5 })}
                  />
                </div>
              </div>

              {/* English Side */}
              <div
                className="bg-slate-50/70 dark:bg-slate-800/40 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-4"
                dir="ltr"
              >
                <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b border-slate-200/80 dark:border-slate-700 pb-2.5 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>English Content</span>
                </h3>

                <Input
                  type="text"
                  required
                  label="Title (H1)"
                  value={formData.title_en}
                  onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                />

                <Textarea
                  rows={2}
                  required
                  label="Meta Description"
                  value={formData.excerpt_en}
                  onChange={(e) => setFormData({ ...formData, excerpt_en: e.target.value })}
                />

                <Textarea
                  rows={10}
                  required
                  label="Content (Markdown Supported)"
                  value={formData.content_en}
                  onChange={(e) => setFormData({ ...formData, content_en: e.target.value })}
                  className="font-mono text-xs leading-relaxed"
                />

                <Input
                  type="text"
                  label="Category"
                  value={formData.category_en}
                  onChange={(e) => setFormData({ ...formData, category_en: e.target.value })}
                />
              </div>
            </div>
          </form>
        </Modal.Body>

        <Modal.Footer>
          <div className="flex justify-end gap-2.5 w-full">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              {isRtl ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button
              type="submit"
              form="blogPostForm"
              loading={submitting}
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              {isRtl ? 'حفظ المقال' : 'Save Article'}
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={!!deleteConfirmId} onClose={() => setDeleteConfirmId(null)} size="sm">
        <Modal.Body className="text-center pt-6 pb-5">
          <div className="w-14 h-14 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-2xl border border-red-200/60 dark:border-red-900/50 flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
            {isRtl ? 'تأكيد حذف المقال' : 'Confirm Article Deletion'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            {isRtl
              ? 'هل أنت متأكد من حذف هذا المقال؟ لا يمكن التراجع عن هذا الإجراء.'
              : 'Are you sure you want to delete this article? This action cannot be undone.'}
          </p>
          <div className="flex gap-2.5 w-full">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirmId(null)}>
              {isRtl ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button variant="danger" className="flex-1" onClick={confirmDelete}>
              {isRtl ? 'حذف المقال' : 'Delete'}
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}
