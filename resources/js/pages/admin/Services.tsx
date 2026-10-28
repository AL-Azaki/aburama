import { useState, useEffect, useRef, useMemo } from 'react';
import { Plus, RefreshCw, Trash2, UploadCloud, Star, X, Image as ImageIcon, ArrowUp, ArrowDown, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { ApiClient, getImageUrl } from '../../lib/api';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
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
  electrical: "نقدم خدمات تأسيس وصيانة كهربائية متكاملة للمنازل والمنشآت، تشمل أعمال التمديدات والقواطع ولوحات الكهرباء والإضاءة، وفق معايير جودة وسلامة عالية.",
  plumbing: "نقدم خدمات السباكة والتركيبات والصيانة للمنازل والمنشآت، مع معالجة التسربات وتركيب الأدوات الصحية وتمديدات المياه بطريقة احترافية تضمن الجودة والاستدامة.",
  networking: "نوفر حلول الشبكات والبنية التحتية للإنترنت تشمل تأسيس الشبكات وتركيب نقاط الاتصال وتنظيم الكابلات وتجهيز البنية التقنية للمنازل والمنشآت.",
  security: "نقدم حلول أنظمة المراقبة والأمن تشمل تركيب كاميرات المراقبة وأجهزة التسجيل وتجهيز الأنظمة ومتابعتها بما يساعد على حماية المنازل والمنشآت.",
  'smart-home': "نقدم حلول المنزل الذكي للتحكم في الإضاءة والأجهزة والأنظمة المنزلية بطريقة متكاملة تساعد على تحسين الراحة والأمان وكفاءة الاستخدام.",
  finishing: "نقدم أعمال التشطيبات والديكور الداخلي بعناية في التفاصيل، من تجهيز المساحات إلى تنفيذ اللمسات النهائية بما يتناسب مع التصميم العصري وجودة المكان.",
};

const categoryOptions = [
  { value: 'electrical', label: 'الخدمات الكهربائية (Electrical)' },
  { value: 'networking', label: 'شبكات الإنترنت والاتصالات (Networking & IT)' },
  { value: 'security', label: 'الأنظمة الأمنية والمراقبة (Security & CCTV)' },
  { value: 'plumbing', label: 'السباكة / خدمات السباكة (Plumbing)' },
  { value: 'smart-home', label: 'الحلول الذكية والأتمتة (Smart Home)' },
  { value: 'finishing', label: 'التشطيبات والديكور الداخلي (Finishing)' },
  { value: 'general', label: 'أخرى (General)' } // Fallback
];

function AdminServiceCard({ service, handleEdit, setDeleteConfirmId, categoryOptions }: {
  service: Service;
  handleEdit: (service: Service) => void;
  setDeleteConfirmId: (id: number) => void;
  categoryOptions: { value: string; label: string; }[];
}) {
  const images = [...(service.images || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const primaryImage = images.find(img => img.is_primary) || images[0];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow">
      {/* Image Header */}
      <div className="relative w-full aspect-video bg-gray-50 dark:bg-gray-900 overflow-hidden border-b border-gray-100 dark:border-gray-700">
        <div className="absolute top-3 rtl:right-3 ltr:left-3 z-10">
          <Badge variant={service.status === 'active' ? 'success' : 'danger'} className="shadow-sm">
            {service.status === 'active' ? 'نشطة' : 'غير نشطة'}
          </Badge>
        </div>
        
        {primaryImage ? (
          <img 
            src={primaryImage.url || getImageUrl(primaryImage.image_path)} 
            alt={service.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
            <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
            <span className="text-xs font-medium">لا توجد صورة</span>
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="mb-3">
          <h3 className="font-bold text-lg text-gray-900 dark:text-white leading-tight mb-2">
            {service.title}
          </h3>
          {service.category && (
            <Badge variant="info" size="sm" className="font-normal text-xs">
              {categoryOptions.find((c) => c.value === service.category)?.label?.split(' ')[0] || service.category}
            </Badge>
          )}
        </div>
        
        <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-3 leading-relaxed flex-1 mb-5">
          {service.description}
        </p>

        {/* Actions */}
        <div className="flex gap-2 w-full pt-4 border-t border-gray-100 dark:border-gray-700">
          <Button variant="outline" className="flex-1" onClick={() => handleEdit(service)}>
            تعديل
          </Button>
          <Button 
            variant="outline" 
            className="flex-none text-red-500 hover:text-white hover:bg-red-500 border-red-100 dark:border-red-900/30 hover:border-red-500 transition-colors" 
            onClick={() => setDeleteConfirmId(service.id)} 
            aria-label="حذف الخدمة"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminServices() {
  const { t } = useTranslation();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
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
    status: 'active'
  });

  const [formImages, setFormImages] = useState<FormImage[]>([]);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await ApiClient.get<Service[]>('/services');
      setServices(res.data);
    } catch (error) {
      console.error('Failed to fetch services', error);
      toast.error('تعذر تحميل الخدمات.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchServices();
  }, []);

  const filteredServices = useMemo(() => {
    if (!searchQuery.trim()) return services;
    const query = searchQuery.toLowerCase().trim();
    return services.filter(
      s => s.title.toLowerCase().includes(query) || s.description.toLowerCase().includes(query)
    );
  }, [services, searchQuery]);

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    try {
      await ApiClient.delete(`/services/${deleteConfirmId}`);
      toast.success('تم حذف الخدمة بنجاح');
      setServices(services.filter(s => s.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (error) {
      console.error('Failed to delete service', error);
      toast.error('تعذر حذف الخدمة. حاول مرة أخرى.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCat = e.target.value;
    setFormData(prev => {
      const currentDesc = prev.description;
      const isTemplateOrEmpty = !currentDesc || Object.values(descriptionTemplates).includes(currentDesc.trim());
      
      return {
        ...prev,
        category: newCat,
        description: isTemplateOrEmpty && descriptionTemplates[newCat] 
          ? descriptionTemplates[newCat] 
          : currentDesc
      };
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      const newImages: FormImage[] = newFiles.map(file => ({
        file,
        previewUrl: URL.createObjectURL(file),
        is_primary: false,
        sort_order: 0
      }));

      setFormImages(prev => {
        const combined = [...prev, ...newImages];
        if (combined.length > 0 && !combined.some(img => img.is_primary)) {
          combined[0].is_primary = true;
        }
        return combined.map((img, i) => ({ ...img, sort_order: i }));
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setFormImages(prev => {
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
    setFormImages(prev => prev.map((img, i) => ({
      ...img,
      is_primary: i === index
    })));
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) || 
      (direction === 'down' && index === formImages.length - 1)
    ) return;
    
    setFormImages(prev => {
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
          is_primary: img.is_primary 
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
        await ApiClient.post(`/services/${editingId}`, submitData, { headers: { 'Content-Type': 'multipart/form-data' }});
        toast.success('تم حفظ الخدمة بنجاح');
      } else {
        await ApiClient.post('/services', submitData, { headers: { 'Content-Type': 'multipart/form-data' }});
        toast.success('تم إضافة الخدمة بنجاح');
      }
      
      fetchServices();
      setShowForm(false);
      resetForm();
    } catch (error) {
      console.error('Failed to save service', error);
      toast.error('تعذر حفظ الخدمة. حاول مرة أخرى.');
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
      status: 'active' 
    });
    setFormImages([]);
  };

  const handleEdit = (service: Service) => {
    setFormData({
      title: service.title,
      description: service.description,
      category: service.category || 'general',
      status: service.status
    });
    
    const mappedImages = service.images?.map(img => ({
      id: img.id,
      previewUrl: img.url || getImageUrl(img.image_path),
      is_primary: !!img.is_primary,
      sort_order: img.sort_order || 0
    })).sort((a, b) => a.sort_order - b.sort_order) || [];
    
    setFormImages(mappedImages);
    setEditingId(service.id);
    setShowForm(true);
  };

  if (loading && services.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-gray-500">
        <Loader usage="centered" size="lg" color="primary" />
        <span className="mt-4 font-medium">جارٍ تحميل الخدمات...</span>
      </div>
    );
  }

  return (
    <div>
      <Helmet>
        <title>{t('admin.nav.services')} | {t('admin.dashboard')}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title="الخدمات"
        description="إدارة الخدمات والمحتوى الظاهر للعملاء"
        actions={
          <div className="flex gap-3 w-full sm:w-auto">
            <Button variant="outline" onClick={fetchServices} className="flex-1 sm:flex-none" disabled={loading}>
              <RefreshCw className={`w-4 h-4 rtl:ml-2 ltr:mr-2 ${loading ? 'animate-spin' : ''}`} />
              تحديث
            </Button>
            <Button variant="primary" onClick={() => { resetForm(); setShowForm(true); }} className="flex-1 sm:flex-none">
              <Plus className="w-4 h-4 rtl:ml-2 ltr:mr-2" />
              إضافة خدمة
            </Button>
          </div>
        }
      />

      {/* Search Bar */}
      {(services.length > 0 || searchQuery) && (
        <div className="mb-6 relative max-w-md">
          <div className="absolute inset-y-0 rtl:right-0 ltr:left-0 rtl:pr-4 ltr:pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="ابحث عن خدمة"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full rtl:pr-12 ltr:pl-12 rtl:pl-4 ltr:pr-4 py-3 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-shadow text-base"
          />
        </div>
      )}

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredServices.map((service) => (
          <AdminServiceCard 
            key={service.id} 
            service={service} 
            handleEdit={handleEdit}
            setDeleteConfirmId={setDeleteConfirmId}
            categoryOptions={categoryOptions}
          />
        ))}
        
        {!loading && services.length > 0 && filteredServices.length === 0 && (
          <div className="col-span-full">
            <EmptyState 
              title="لا توجد خدمات تطابق البحث الحالي" 
              variant="search" 
            />
          </div>
        )}

        {!loading && services.length === 0 && (
          <div className="col-span-full">
            <EmptyState 
              title="لا توجد خدمات حتى الآن" 
              variant="no-data" 
              primaryAction={{
                label: 'إضافة خدمة',
                onClick: () => { resetForm(); setShowForm(true); }
              }}
            />
          </div>
        )}
      </div>

      {/* Service Editor Modal */}
      <Modal open={showForm} onClose={() => { if (!submitting) setShowForm(false); }} size="xl">
        <Modal.Header onClose={() => { if (!submitting) setShowForm(false); }}>
          {editingId ? 'تعديل الخدمة' : 'إضافة خدمة جديدة'}
        </Modal.Header>
        
        <Modal.Body className="max-h-[75vh] overflow-y-auto p-0 sm:p-6">
          <form id="serviceForm" onSubmit={handleSubmit} className="p-5 sm:p-0 space-y-8">
            
            {/* Section A: Basic Info */}
            <section>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">A. المعلومات الأساسية</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">البيانات الرئيسية للخدمة</p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                    اسم الخدمة <span className="text-red-500">*</span>
                  </label>
                  <Input 
                    required 
                    type="text" 
                    value={formData.title} 
                    onChange={e => setFormData({...formData, title: e.target.value})} 
                    placeholder="مثال: تأسيس كهرباء متكامل" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                    التصنيف
                  </label>
                  <select 
                    value={formData.category} 
                    onChange={handleCategoryChange} 
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-shadow text-base"
                  >
                    {categoryOptions.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <hr className="border-gray-100 dark:border-gray-700" />

            {/* Section B: Details */}
            <section>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">B. تفاصيل الخدمة</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">الوصف الذي يظهر للعميل في صفحة الخدمة.</p>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                  الوصف المختصر <span className="text-red-500">*</span>
                </label>
                <Textarea 
                  required 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                  placeholder="اكتب وصفاً دقيقاً للخدمة..." 
                  rows={4}
                  maxLength={3000}
                />
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-gray-400">يتم تحديد السعر النهائي بعد معاينة العمل والاطلاع على التفاصيل.</span>
                  <span className="text-xs text-gray-400">{formData.description.length} / 3000</span>
                </div>
              </div>
            </section>

            <hr className="border-gray-100 dark:border-gray-700" />

            {/* Section C: Media & Visibility */}
            <section>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">C. الوسائط وحالة الظهور</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">إدارة صور الخدمة وحالتها في الموقع.</p>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                  حالة الخدمة <span className="text-red-500">*</span>
                </label>
                <select 
                  value={formData.status} 
                  onChange={e => setFormData({...formData, status: e.target.value as 'active' | 'inactive'})} 
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-shadow text-base sm:w-1/2"
                >
                  <option value="active">نشطة (تظهر للعملاء)</option>
                  <option value="inactive">غير نشطة (مخفية)</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                    صور الخدمة
                  </label>
                  <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                    <UploadCloud className="w-4 h-4 rtl:ml-2 ltr:mr-2" />
                    رفع الصور
                  </Button>
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} multiple accept="image/jpeg,image/png,image/webp" className="hidden" />
                </div>

                {formImages.length === 0 ? (
                  <div className="bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-8 text-center">
                    <ImageIcon className="w-10 h-10 text-gray-400 mx-auto mb-3 opacity-50" />
                    <p className="text-gray-600 dark:text-gray-400 font-medium text-sm">لا توجد صور لهذه الخدمة.</p>
                    <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">يُفضل رفع صور عالية الجودة بصيغة JPG أو PNG أو WEBP.</p>
                  </div>
                ) : (
                  <div className="flex gap-4 overflow-x-auto pb-4 pt-2 snap-x hide-scrollbar px-1">
                    {formImages.map((img, index) => (
                      <div 
                        key={index} 
                        className={`relative w-40 h-40 flex-shrink-0 snap-start rounded-xl overflow-hidden border-2 transition-all group bg-gray-100 dark:bg-gray-900 ${
                          img.is_primary ? 'border-amber-500 shadow-sm' : 'border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        <img src={img.previewUrl} alt={`صورة ${index + 1}`} className="w-full h-full object-cover" />
                        
                        {img.is_primary && (
                          <div className="absolute top-2 right-2 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded shadow-sm z-10 pointer-events-none">
                            الصورة الرئيسية
                          </div>
                        )}
                        
                        {/* Control Overlay */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                          <div className="flex justify-between">
                            <button 
                              type="button" 
                              onClick={(e) => { e.stopPropagation(); setPrimaryImage(index); }} 
                              aria-label="تعيين كصورة رئيسية"
                              title="تعيين كصورة رئيسية"
                              className={`w-10 h-10 flex items-center justify-center rounded-lg ${img.is_primary ? 'bg-amber-500 text-white' : 'bg-white/90 text-gray-800 hover:bg-amber-500 hover:text-white'}`}
                            >
                              <Star className="w-5 h-5" />
                            </button>
                            <button 
                              type="button" 
                              onClick={(e) => { e.stopPropagation(); removeImage(index); }} 
                              aria-label="حذف الصورة"
                              title="حذف الصورة"
                              className="w-10 h-10 flex items-center justify-center rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                          
                          {formImages.length > 1 && (
                            <div className="flex justify-center gap-2">
                              <button 
                                type="button" 
                                onClick={(e) => { e.stopPropagation(); moveImage(index, 'down'); }} 
                                disabled={index === formImages.length - 1} 
                                aria-label="تحريك لليمين"
                                className="w-10 h-10 flex items-center justify-center rounded-lg bg-black/80 text-white hover:bg-black disabled:opacity-30 disabled:cursor-not-allowed"
                              >
                                <ArrowDown className="w-5 h-5 -rotate-90 rtl:rotate-90" />
                              </button>
                              <button 
                                type="button" 
                                onClick={(e) => { e.stopPropagation(); moveImage(index, 'up'); }} 
                                disabled={index === 0} 
                                aria-label="تحريك لليسار"
                                className="w-10 h-10 flex items-center justify-center rounded-lg bg-black/80 text-white hover:bg-black disabled:opacity-30 disabled:cursor-not-allowed"
                              >
                                <ArrowUp className="w-5 h-5 -rotate-90 rtl:rotate-90" />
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
          <div className="flex justify-end gap-3 w-full">
            <Button variant="outline" onClick={() => setShowForm(false)} disabled={submitting}>
              إلغاء
            </Button>
            <Button type="submit" form="serviceForm" loading={submitting} variant="primary">
              {submitting ? 'جارٍ الحفظ...' : 'حفظ الخدمة'}
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={!!deleteConfirmId} onClose={() => !isDeleting && setDeleteConfirmId(null)} size="sm">
        <Modal.Body className="text-center pt-8">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5">
            <Trash2 className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">تأكيد الحذف</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
            هل أنت متأكد من حذف هذه الخدمة؟ سيتم إزالة الخدمة من النظام النشط.
          </p>
          <div className="flex gap-3 w-full">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirmId(null)} disabled={isDeleting}>
              إلغاء
            </Button>
            <Button variant="danger" className="flex-1" onClick={confirmDelete} loading={isDeleting}>
              {isDeleting ? 'جارٍ الحذف...' : 'حذف الخدمة'}
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}
