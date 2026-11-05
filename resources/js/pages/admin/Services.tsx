import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Plus,
  RefreshCw,
  Trash2,
  UploadCloud,
  Star,
  X,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  Search,
  Wrench,
  Edit3,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { ApiClient, getImageUrl } from '../../lib/api';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';

interface ServiceImage {
  id: number;
  image_path: string;
  url?: string;
  sort_order: number;
  is_primary: boolean;
}

interface Service {
  id: number;
  title: string;
  description: string;
  category?: string;
  status: 'active' | 'inactive';
  images: ServiceImage[];
}

interface FormImage {
  id?: number;
  file?: File;
  previewUrl: string;
  is_primary: boolean;
  sort_order: number;
}

const descriptionTemplates: Record<string, string> = {
  electrical:
    'نقدم خدمات تأسيس وصيانة كهربائية متكاملة للمنازل والمنشآت، تشمل أعمال التمديدات والقواطع ولوحات الكهرباء والإضاءة، وفق معايير جودة وسلامة عالية.',
  plumbing:
    'نقدم خدمات السباكة والتركيبات والصيانة للمنازل والمنشآت، مع معالجة التسربات وتركيب الأدوات الصحية وتمديدات المياه بطريقة احترافية تضمن الجودة والاستدامة.',
  networking:
    'نوفر حلول الشبكات والبنية التحتية للإنترنت تشمل تأسيس الشبكات وتركيب نقاط الاتصال وتنظيم الكابلات وتجهيز البنية التقنية للمنازل والمنشآت.',
  security:
    'نقدم حلول أنظمة المراقبة والأمن تشمل تركيب كاميرات المراقبة وأجهزة التسجيل وتجهيز الأنظمة ومتابعتها بما يساعد على حماية المنازل والمنشآت.',
  'smart-home':
    'نقدم حلول المنزل الذكي للتحكم في الإضاءة والأجهزة والأنظمة المنزلية بطريقة متكاملة تساعد على تحسين الراحة والأمان وكفاءة الاستخدام.',
  finishing:
    'نقدم أعمال التشطيبات والديكور الداخلي بعناية في التفاصيل، من تجهيز المساحات إلى تنفيذ اللمسات النهائية بما يتناسب مع التصميم العصري وجودة المكان.',
};

const categoryOptions = [
  { value: 'electrical', label: 'الخدمات الكهربائية (Electrical)' },
  { value: 'networking', label: 'شبكات الإنترنت والاتصالات (Networking & IT)' },
  { value: 'security', label: 'الأنظمة الأمنية والمراقبة (Security & CCTV)' },
  { value: 'plumbing', label: 'السباكة / خدمات السباكة (Plumbing)' },
  { value: 'smart-home', label: 'الحلول الذكية والأتمتة (Smart Home)' },
  { value: 'finishing', label: 'التشطيبات والديكور الداخلي (Finishing)' },
  { value: 'general', label: 'أخرى (General)' },
];

function AdminServiceCard({
  service,
  handleEdit,
  setDeleteConfirmId,
  categoryOptions,
  isRtl,
}: {
  service: Service;
  handleEdit: (service: Service) => void;
  setDeleteConfirmId: (id: number) => void;
  categoryOptions: { value: string; label: string }[];
  isRtl: boolean;
}) {
  const images = [...(service.images || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const primaryImage = images.find((img) => img.is_primary) || images[0];

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col h-full hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all">
      {/* Image Header */}
      <div className="relative w-full aspect-[16/10] bg-slate-100 dark:bg-slate-950 overflow-hidden border-b border-slate-100 dark:border-slate-800/80">
        <div className="absolute top-3 start-3 z-10 flex items-center gap-1.5">
          <Badge variant={service.status === 'active' ? 'success' : 'default'} size="sm" className="shadow-2xs">
            {service.status === 'active' ? (isRtl ? 'نشطة' : 'Active') : isRtl ? 'غير نشطة' : 'Inactive'}
          </Badge>
        </div>

        {images.length > 1 && (
          <div className="absolute bottom-2.5 end-2.5 z-10 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-semibold px-2 py-0.5 rounded-md">
            +{images.length - 1}
          </div>
        )}

        {primaryImage ? (
          <img
            src={primaryImage.url || getImageUrl(primaryImage.image_path)}
            alt={service.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
            <ImageIcon className="w-9 h-9 mb-2 stroke-[1.5]" />
            <span className="text-xs font-medium">{isRtl ? 'لا توجد صورة' : 'No image'}</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="mb-2.5">
          {service.category && (
            <div className="mb-1.5">
              <Badge variant="info" size="sm">
                {categoryOptions.find((c) => c.value === service.category)?.label?.split('(')[0]?.trim() ||
                  service.category}
              </Badge>
            </div>
          )}
          <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
            {service.title}
          </h3>
        </div>

        <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-3 leading-relaxed flex-1 mb-5">
          {service.description}
        </p>

        {/* Actions */}
        <div className="flex gap-2 w-full pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            leftIcon={<Edit3 className="w-3.5 h-3.5" />}
            onClick={() => handleEdit(service)}
          >
            {isRtl ? 'تعديل' : 'Edit'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-none text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:border-red-200 dark:hover:border-red-900/60"
            onClick={() => setDeleteConfirmId(service.id)}
            aria-label={isRtl ? 'حذف الخدمة' : 'Delete service'}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminServices() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'active' | 'inactive'>('ALL');

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'electrical',
    status: 'active',
  });

  const [formImages, setFormImages] = useState<FormImage[]>([]);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await ApiClient.get<Service[]>('/services');
      setServices(res.data);
    } catch (error) {
      console.error('Failed to fetch services', error);
      toast.error(isRtl ? 'تعذر تحميل الخدمات.' : 'Failed to load services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const query = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !query || s.title.toLowerCase().includes(query) || s.description.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [services, searchQuery, statusFilter]);

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    try {
      await ApiClient.delete(`/services/${deleteConfirmId}`);
      toast.success(isRtl ? 'تم حذف الخدمة بنجاح' : 'Service deleted successfully');
      setServices(services.filter((s) => s.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (error) {
      console.error('Failed to delete service', error);
      toast.error(isRtl ? 'تعذر حذف الخدمة. حاول مرة أخرى.' : 'Failed to delete service.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCat = e.target.value;
    setFormData((prev) => {
      const currentDesc = prev.description;
      const isTemplateOrEmpty = !currentDesc || Object.values(descriptionTemplates).includes(currentDesc.trim());

      return {
        ...prev,
        category: newCat,
        description: isTemplateOrEmpty && descriptionTemplates[newCat] ? descriptionTemplates[newCat] : currentDesc,
      };
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      const newImages: FormImage[] = newFiles.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        is_primary: false,
        sort_order: 0,
      }));

      setFormImages((prev) => {
        const combined = [...prev, ...newImages];
        if (combined.length > 0 && !combined.some((img) => img.is_primary)) {
          combined[0].is_primary = true;
        }
        return combined.map((img, i) => ({ ...img, sort_order: i }));
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setFormImages((prev) => {
      const newImages = [...prev];
      const removed = newImages.splice(index, 1)[0];

      if (removed.file && removed.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(removed.previewUrl);
      }

      if (removed.is_primary && newImages.length > 0) {
        newImages[0].is_primary = true;
      }

      return newImages.map((img, i) => ({ ...img, sort_order: i }));
    });
  };

  const setPrimaryImage = (index: number) => {
    setFormImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        is_primary: i === index,
      }))
    );
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === formImages.length - 1)) return;

    setFormImages((prev) => {
      const newImages = [...prev];
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      const temp = newImages[index];
      newImages[index] = newImages[swapIndex];
      newImages[swapIndex] = temp;

      return newImages.map((img, i) => ({ ...img, sort_order: i }));
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('category', formData.category);
      submitData.append('status', formData.status);

      let fileCounter = 0;
      const metadata = formImages.map((img, idx) => {
        const meta: { sort_order: number; is_primary: boolean; id?: number; file_index?: number } = {
          sort_order: idx,
          is_primary: img.is_primary,
        };
        if (img.id) {
          meta.id = img.id;
        } else {
          meta.file_index = fileCounter;
          submitData.append(`images[${fileCounter}]`, img.file!);
          fileCounter++;
        }
        return meta;
      });

      submitData.append('image_metadata', JSON.stringify(metadata));

      if (editingId) {
        submitData.append('_method', 'PUT');
        await ApiClient.post(`/services/${editingId}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(isRtl ? 'تم حفظ الخدمة بنجاح' : 'Service updated successfully');
      } else {
        await ApiClient.post('/services', submitData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success(isRtl ? 'تم إضافة الخدمة بنجاح' : 'Service added successfully');
      }

      fetchServices();
      setShowForm(false);
      resetForm();
    } catch (error) {
      console.error('Failed to save service', error);
      toast.error(isRtl ? 'تعذر حفظ الخدمة. حاول مرة أخرى.' : 'Failed to save service.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: descriptionTemplates['electrical'],
      category: 'electrical',
      status: 'active',
    });
    setFormImages([]);
  };

  const handleEdit = (service: Service) => {
    setFormData({
      title: service.title,
      description: service.description,
      category: service.category || 'general',
      status: service.status,
    });

    const mappedImages =
      service.images
        ?.map((img) => ({
          id: img.id,
          previewUrl: img.url || getImageUrl(img.image_path),
          is_primary: !!img.is_primary,
          sort_order: img.sort_order || 0,
        }))
        .sort((a, b) => a.sort_order - b.sort_order) || [];

    setFormImages(mappedImages);
    setEditingId(service.id);
    setShowForm(true);
  };

  if (loading && services.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-slate-500">
        <Loader usage="centered" size="lg" color="primary" />
        <span className="mt-4 text-sm font-medium">{isRtl ? 'جارٍ تحميل الخدمات...' : 'Loading services...'}</span>
      </div>
    );
  }

  const activeCount = services.filter((s) => s.status === 'active').length;
  const inactiveCount = services.filter((s) => s.status === 'inactive').length;

  return (
    <div className="space-y-6">
      <Helmet>
        <title>
          {t('admin.nav.services')} | {t('admin.dashboard')}
        </title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'الخدمات' : 'Services'}
        description={
          isRtl ? 'إدارة الخدمات والمحتوى الظاهر للعملاء' : 'Manage service offerings and public catalog visibility'
        }
        icon={<Wrench className="w-5 h-5" />}
        badge={<Badge variant="default">{services.length}</Badge>}
        actions={
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchServices}
              className="flex-1 sm:flex-none"
              disabled={loading}
              leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
            >
              {isRtl ? 'تحديث' : 'Refresh'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="flex-1 sm:flex-none"
              leftIcon={<Plus className="w-4 h-4" />}
            >
              {isRtl ? 'إضافة خدمة' : 'Add Service'}
            </Button>
          </div>
        }
      />

      {/* Search & Status Filter Bar */}
      {(services.length > 0 || searchQuery) && (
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
              {isRtl ? 'الكل' : 'All'} ({services.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === 'active'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
              }`}
            >
              {isRtl ? 'نشطة' : 'Active'} ({activeCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === 'inactive'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
              }`}
            >
              {isRtl ? 'غير نشطة' : 'Inactive'} ({inactiveCount})
            </button>
          </div>

          <div className="w-full sm:w-72">
            <Input
              type="text"
              placeholder={isRtl ? 'ابحث عن خدمة...' : 'Search services...'}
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
      )}

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredServices.map((service) => (
          <AdminServiceCard
            key={service.id}
            service={service}
            handleEdit={handleEdit}
            setDeleteConfirmId={setDeleteConfirmId}
            categoryOptions={categoryOptions}
            isRtl={isRtl}
          />
        ))}

        {!loading && services.length > 0 && filteredServices.length === 0 && (
          <div className="col-span-full">
            <EmptyState
              title={isRtl ? 'لا توجد خدمات تطابق البحث الحالي' : 'No services match your current filters'}
              variant="search"
            />
          </div>
        )}

        {!loading && services.length === 0 && (
          <div className="col-span-full">
            <EmptyState
              title={isRtl ? 'لا توجد خدمات حتى الآن' : 'No services added yet'}
              variant="no-data"
              primaryAction={{
                label: isRtl ? 'إضافة خدمة' : 'Add Service',
                onClick: () => {
                  resetForm();
                  setShowForm(true);
                },
              }}
            />
          </div>
        )}
      </div>

      {/* Service Editor Modal */}
      <Modal
        open={showForm}
        onClose={() => {
          if (!submitting) setShowForm(false);
        }}
        size="xl"
      >
        <Modal.Header
          onClose={() => {
            if (!submitting) setShowForm(false);
          }}
        >
          {editingId ? (isRtl ? 'تعديل الخدمة' : 'Edit Service') : isRtl ? 'إضافة خدمة جديدة' : 'Add New Service'}
        </Modal.Header>

        <Modal.Body className="max-h-[75vh] overflow-y-auto p-6 admin-scroll">
          <form id="serviceForm" onSubmit={handleSubmit} className="space-y-6">
            {/* Section A: Basic Info */}
            <section className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isRtl ? 'A. المعلومات الأساسية' : 'A. Basic Information'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isRtl ? 'البيانات الرئيسية للخدمة' : 'Primary service title and classification'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  required
                  type="text"
                  label={isRtl ? 'اسم الخدمة' : 'Service Title'}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={isRtl ? 'مثال: تأسيس كهرباء متكامل' : 'e.g. Complete Electrical Installation'}
                />
                <Select
                  label={isRtl ? 'التصنيف' : 'Category'}
                  value={formData.category}
                  onChange={handleCategoryChange}
                  options={categoryOptions}
                />
              </div>
            </section>

            <hr className="border-slate-200/80 dark:border-slate-800" />

            {/* Section B: Details */}
            <section className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isRtl ? 'B. تفاصيل الخدمة' : 'B. Service Details'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isRtl ? 'الوصف الذي يظهر للعميل في صفحة الخدمة.' : 'Description shown to customers on the service page.'}
                </p>
              </div>

              <div>
                <Textarea
                  required
                  label={isRtl ? 'الوصف المختصر' : 'Service Description'}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={isRtl ? 'اكتب وصفاً دقيقاً للخدمة...' : 'Write a clear description of the service...'}
                  rows={4}
                  maxLength={3000}
                />
                <div className="flex justify-between items-center mt-1.5">
                  <span className="text-xs text-slate-400">
                    {isRtl
                      ? 'يتم تحديد السعر النهائي بعد معاينة العمل والاطلاع على التفاصيل.'
                      : 'Final pricing is determined after site inspection.'}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{formData.description.length} / 3000</span>
                </div>
              </div>
            </section>

            <hr className="border-slate-200/80 dark:border-slate-800" />

            {/* Section C: Media & Visibility */}
            <section className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isRtl ? 'C. الوسائط وحالة الظهور' : 'C. Media & Visibility'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isRtl ? 'إدارة صور الخدمة وحالتها في الموقع.' : 'Manage service gallery and public status.'}
                </p>
              </div>

              <div className="sm:w-1/2">
                <Select
                  required
                  label={isRtl ? 'حالة الخدمة' : 'Service Status'}
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                  options={[
                    { value: 'active', label: isRtl ? 'نشطة (تظهر للعملاء)' : 'Active (Visible to customers)' },
                    { value: 'inactive', label: isRtl ? 'غير نشطة (مخفية)' : 'Inactive (Hidden)' },
                  ]}
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isRtl ? 'صور الخدمة' : 'Service Gallery'}
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    leftIcon={<UploadCloud className="w-4 h-4" />}
                  >
                    {isRtl ? 'رفع الصور' : 'Upload Images'}
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                  />
                </div>

                {formImages.length === 0 ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-slate-50 dark:bg-slate-800/40 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-teal-500 rounded-xl p-8 text-center cursor-pointer transition-colors"
                  >
                    <ImageIcon className="w-9 h-9 text-slate-400 mx-auto mb-2.5 stroke-[1.5]" />
                    <p className="text-slate-600 dark:text-slate-300 font-semibold text-xs">
                      {isRtl ? 'لا توجد صور لهذه الخدمة.' : 'No images uploaded for this service.'}
                    </p>
                    <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">
                      {isRtl
                        ? 'يُفضل رفع صور عالية الجودة بصيغة JPG أو PNG أو WEBP.'
                        : 'High-quality JPG, PNG, or WEBP images recommended.'}
                    </p>
                  </div>
                ) : (
                  <div className="flex gap-3.5 overflow-x-auto pb-3 pt-1 snap-x admin-scroll px-0.5">
                    {formImages.map((img, index) => (
                      <div
                        key={index}
                        className={`relative w-36 h-36 shrink-0 snap-start rounded-xl overflow-hidden border-2 transition-all group bg-slate-100 dark:bg-slate-900 ${
                          img.is_primary
                            ? 'border-teal-600 ring-2 ring-teal-500/20'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <img src={img.previewUrl} alt={`صورة ${index + 1}`} className="w-full h-full object-cover" />

                        {img.is_primary && (
                          <div className="absolute top-2 start-2 bg-teal-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs z-10 pointer-events-none">
                            {isRtl ? 'الرئيسية' : 'Primary'}
                          </div>
                        )}

                        {/* Control Overlay */}
                        <div className="absolute inset-0 bg-slate-950/55 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                          <div className="flex justify-between">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPrimaryImage(index);
                              }}
                              aria-label="تعيين كصورة رئيسية"
                              title="تعيين كصورة رئيسية"
                              className={`w-8 h-8 flex items-center justify-center rounded-lg cursor-pointer ${
                                img.is_primary
                                  ? 'bg-teal-600 text-white'
                                  : 'bg-white/90 text-slate-800 hover:bg-teal-600 hover:text-white'
                              }`}
                            >
                              <Star className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(index);
                              }}
                              aria-label="حذف الصورة"
                              title="حذف الصورة"
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          {formImages.length > 1 && (
                            <div className="flex justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveImage(index, 'down');
                                }}
                                disabled={index === formImages.length - 1}
                                aria-label="تحريك لليمين"
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-900/80 text-white hover:bg-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <ArrowDown className="w-4 h-4 -rotate-90 rtl:rotate-90" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveImage(index, 'up');
                                }}
                                disabled={index === 0}
                                aria-label="تحريك لليسار"
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-900/80 text-white hover:bg-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <ArrowUp className="w-4 h-4 -rotate-90 rtl:rotate-90" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex justify-end gap-2.5 w-full">
            <Button variant="outline" onClick={() => setShowForm(false)} disabled={submitting}>
              {isRtl ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" form="serviceForm" loading={submitting} variant="primary">
              {submitting ? (isRtl ? 'جارٍ الحفظ...' : 'Saving...') : isRtl ? 'حفظ الخدمة' : 'Save Service'}
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={!!deleteConfirmId} onClose={() => !isDeleting && setDeleteConfirmId(null)} size="sm">
        <Modal.Body className="text-center pt-6 pb-5">
          <div className="w-14 h-14 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-2xl border border-red-200/60 dark:border-red-900/50 flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
            {isRtl ? 'تأكيد الحذف' : 'Confirm Deletion'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
            {isRtl
              ? 'هل أنت متأكد من حذف هذه الخدمة؟ سيتم إزالة الخدمة من النظام النشط.'
              : 'Are you sure you want to delete this service? It will be removed from the active catalog.'}
          </p>
          <div className="flex gap-2.5 w-full">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setDeleteConfirmId(null)}
              disabled={isDeleting}
            >
              {isRtl ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button variant="danger" className="flex-1" onClick={confirmDelete} loading={isDeleting}>
              {isDeleting ? (isRtl ? 'جارٍ الحذف...' : 'Deleting...') : isRtl ? 'حذف الخدمة' : 'Delete Service'}
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}
