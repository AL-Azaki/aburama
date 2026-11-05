import { useState, useEffect, useMemo } from 'react';
import { ApiClient } from '../../lib/api';
import {
  Star,
  CheckCircle,
  XCircle,
  Trash2,
  ShieldAlert,
  Edit3,
  Plus,
  MessageSquareQuote,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';

interface TestimonialType {
  id: number;
  name: string;
  role: string | null;
  text: string;
  rating: number;
  is_approved: boolean;
  created_at: string;
}

export default function AdminTestimonials() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';

  const [testimonials, setTestimonials] = useState<TestimonialType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'APPROVED' | 'PENDING'>('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    text: '',
    rating: 5,
    is_approved: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchTestimonials = () => {
    setLoading(true);
    setError(null);
    ApiClient.get<TestimonialType[]>('/admin/testimonials')
      .then((res) => {
        setTestimonials(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        console.error('Failed to fetch testimonials:', err);
        setError(
          isRtl
            ? 'تعذر جلب الآراء. تحقق من اتصالك أو تسجيل الدخول.'
            : 'Failed to load testimonials. Please check your connection.'
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTestimonials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredTestimonials = useMemo(() => {
    return testimonials.filter((item) => {
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'APPROVED' && item.is_approved) ||
        (statusFilter === 'PENDING' && !item.is_approved);
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.role && item.role.toLowerCase().includes(q)) ||
        item.text.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [testimonials, statusFilter, searchQuery]);

  const toggleApproval = (id: number) => {
    setTestimonials((prev) => prev.map((t) => (t.id === id ? { ...t, is_approved: !t.is_approved } : t)));

    ApiClient.patch(`/testimonials/${id}/approve`, {}).catch(() => {
      toast.error(isRtl ? 'فشل في تغيير الحالة' : 'Failed to update status');
      setTestimonials((prev) => prev.map((t) => (t.id === id ? { ...t, is_approved: !t.is_approved } : t)));
    });
  };

  const handleDeleteClick = (id: number) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await ApiClient.delete(`/testimonials/${deleteConfirmId}`);
      setTestimonials((prev) => prev.filter((t) => t.id !== deleteConfirmId));
      toast.success(isRtl ? 'تم الحذف بنجاح' : 'Testimonial deleted successfully');
    } catch (error) {
      console.error('Failed to delete testimonial', error);
      toast.error(isRtl ? 'فشل في الحذف' : 'Failed to delete testimonial');
    } finally {
      setDeleteConfirmId(null);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ name: '', role: '', text: '', rating: 5, is_approved: true });
    setIsModalOpen(true);
  };

  const openEditModal = (testimonial: TestimonialType) => {
    setEditingId(testimonial.id);
    setFormData({
      name: testimonial.name,
      role: testimonial.role || '',
      text: testimonial.text,
      rating: testimonial.rating,
      is_approved: testimonial.is_approved,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingId) {
        await ApiClient.put(`/testimonials/${editingId}`, formData);
        toast.success(isRtl ? 'تم التعديل بنجاح' : 'Testimonial updated');
        setTestimonials((prev) => prev.map((t) => (t.id === editingId ? { ...t, ...formData } : t)));
      } else {
        const res = await ApiClient.post<{ testimonial: TestimonialType }>('/testimonials', formData);
        toast.success(isRtl ? 'تمت الإضافة بنجاح' : 'Testimonial added');
        setTestimonials((prev) => [res.data.testimonial, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error(isRtl ? 'حدث خطأ أثناء الحفظ' : 'Failed to save testimonial');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && testimonials.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <Loader usage="centered" size="lg" color="primary" />
      </div>
    );
  }

  const approvedCount = testimonials.filter((t) => t.is_approved).length;
  const pendingCount = testimonials.filter((t) => !t.is_approved).length;

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{isRtl ? 'إدارة الآراء | لوحة الإدارة' : 'Testimonials | Admin Dashboard'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'إدارة آراء العملاء' : 'Customer Testimonials'}
        description={
          isRtl
            ? 'مراجعة واعتماد تقييمات العملاء المعروضة في الموقع'
            : 'Review, moderate, and publish customer feedback and ratings'
        }
        icon={<MessageSquareQuote className="w-5 h-5" />}
        badge={<Badge variant="default">{testimonials.length}</Badge>}
        actions={
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchTestimonials}
              leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
              className="flex-1 sm:flex-none"
            >
              {isRtl ? 'تحديث' : 'Refresh'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={openAddModal}
              leftIcon={<Plus className="w-4 h-4" />}
              className="flex-1 sm:flex-none"
            >
              {isRtl ? 'إضافة رأي جديد' : 'Add Review'}
            </Button>
          </div>
        }
      />

      {/* Filter & Search Bar */}
      {(testimonials.length > 0 || searchQuery) && (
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
              {isRtl ? 'الكل' : 'All'} ({testimonials.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('APPROVED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === 'APPROVED'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
              }`}
            >
              {isRtl ? 'منشور' : 'Published'} ({approvedCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('PENDING')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === 'PENDING'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
              }`}
            >
              {isRtl ? 'قيد المراجعة' : 'Pending Review'} ({pendingCount})
            </button>
          </div>

          <div className="w-full sm:w-72">
            <Input
              type="text"
              placeholder={isRtl ? 'ابحث في الآراء...' : 'Search testimonials...'}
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

      {/* Testimonials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {error ? (
          <div className="col-span-full">
            <EmptyState title={error} variant="error" />
          </div>
        ) : filteredTestimonials.length === 0 ? (
          <div className="col-span-full">
            <EmptyState
              title={
                searchQuery || statusFilter !== 'ALL'
                  ? isRtl
                    ? 'لا توجد آراء تطابق البحث الحالي'
                    : 'No testimonials match your current filters'
                  : isRtl
                    ? 'لا توجد آراء مسجلة حتى الآن.'
                    : 'No testimonials recorded yet.'
              }
              variant={searchQuery || statusFilter !== 'ALL' ? 'search' : 'no-data'}
            />
          </div>
        ) : (
          filteredTestimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="bg-white dark:bg-slate-900 p-5 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 relative flex flex-col transition-all hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 group"
            >
              {/* Top Row: Stars + Status + Edit */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <div
                  className="flex items-center gap-0.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 px-2.5 py-1 rounded-lg"
                  aria-label={`التقييم: ${testimonial.rating} من 5 نجوم`}
                >
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < testimonial.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  {testimonial.is_approved ? (
                    <Badge variant="success" size="sm">
                      {isRtl ? 'منشور' : 'Published'}
                    </Badge>
                  ) : (
                    <Badge variant="warning" size="sm">
                      <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                      <span>{isRtl ? 'قيد المراجعة' : 'Pending'}</span>
                    </Badge>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditModal(testimonial)}
                    className="p-1.5 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 bg-slate-50 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/40 rounded-lg transition-colors cursor-pointer"
                    aria-label={`تعديل رأي ${testimonial.name}`}
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Quote Text */}
              <p className="text-slate-700 dark:text-slate-200 mb-5 flex-1 text-sm leading-relaxed">
                "{testimonial.text}"
              </p>

              {/* Author Info */}
              <div className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-4 mb-4">
                <div
                  className="w-10 h-10 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold text-sm shrink-0"
                  aria-hidden="true"
                >
                  {testimonial.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">{testimonial.name}</h4>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate font-medium text-teal-600 dark:text-teal-400">
                      {testimonial.role || (isRtl ? 'عميل مميز' : 'Verified Client')}
                    </span>
                    <span aria-hidden="true">•</span>
                    <span className="font-mono text-[11px] shrink-0">
                      {new Date(testimonial.created_at).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="flex items-center gap-2 mt-auto">
                <Button
                  variant={testimonial.is_approved ? 'outline' : 'success'}
                  size="sm"
                  onClick={() => toggleApproval(testimonial.id)}
                  leftIcon={
                    testimonial.is_approved ? (
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    )
                  }
                  className="flex-1"
                  aria-label={
                    testimonial.is_approved
                      ? `إلغاء نشر رأي ${testimonial.name}`
                      : `نشر رأي ${testimonial.name}`
                  }
                >
                  {testimonial.is_approved
                    ? isRtl
                      ? 'إلغاء النشر'
                      : 'Unpublish'
                    : isRtl
                      ? 'الموافقة والنشر'
                      : 'Approve & Publish'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteClick(testimonial.id)}
                  className="flex-none text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:border-red-200 dark:hover:border-red-900/60"
                  aria-label={`حذف رأي ${testimonial.name}`}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} size="lg">
        <Modal.Header onClose={() => setIsModalOpen(false)}>
          {editingId
            ? isRtl
              ? 'تعديل الرأي'
              : 'Edit Testimonial'
            : isRtl
              ? 'إضافة رأي جديد'
              : 'Add New Testimonial'}
        </Modal.Header>
        <Modal.Body>
          <form id="testimonialForm" onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="test-name"
              required
              type="text"
              label={isRtl ? 'الاسم' : 'Customer Name'}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <Input
              id="test-role"
              type="text"
              label={isRtl ? 'المسمى (اختياري)' : 'Role / Title (Optional)'}
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />

            <div>
              <label
                id="rating-label"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
              >
                {isRtl ? 'التقييم' : 'Rating'}
              </label>
              <div className="flex gap-1.5" role="radiogroup" aria-labelledby="rating-label">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={star === formData.rating}
                    tabIndex={star === formData.rating ? 0 : -1}
                    aria-label={`${star} نجمة`}
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className="focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-lg transition-transform hover:scale-110 p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        star <= formData.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <Textarea
              id="test-text"
              required
              label={isRtl ? 'نص الرأي' : 'Review Text'}
              rows={4}
              value={formData.text}
              onChange={(e) => setFormData({ ...formData, text: e.target.value })}
            />

            {editingId && (
              <label
                htmlFor="is_approved"
                className="flex items-center gap-2.5 mt-2 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  id="is_approved"
                  checked={formData.is_approved}
                  onChange={(e) => setFormData({ ...formData, is_approved: e.target.checked })}
                  className="w-4 h-4 accent-teal-600 rounded focus:ring-teal-500"
                />
                <span className="text-slate-700 dark:text-slate-200 font-semibold text-xs">
                  {isRtl ? 'نشر الرأي في الموقع (موافق عليه)' : 'Publish review on website (Approved)'}
                </span>
              </label>
            )}
          </form>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex justify-end gap-2.5 w-full">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              {isRtl ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" form="testimonialForm" loading={submitting}>
              {editingId ? (isRtl ? 'تعديل الرأي' : 'Save Changes') : isRtl ? 'حفظ الرأي' : 'Save Review'}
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
            {isRtl ? 'تأكيد الحذف' : 'Confirm Deletion'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
            {isRtl
              ? 'هل أنت متأكد من رغبتك في حذف هذا الرأي نهائياً؟ لا يمكن التراجع عن هذا الإجراء.'
              : 'Are you sure you want to permanently delete this testimonial? This action cannot be undone.'}
          </p>
          <div className="flex gap-2.5 w-full">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirmId(null)}>
              {isRtl ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button variant="danger" className="flex-1" onClick={confirmDelete}>
              {isRtl ? 'نعم، احذف' : 'Delete'}
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}
