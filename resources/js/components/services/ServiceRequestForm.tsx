import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Phone, User, Send, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import LocationPicker from '../common/LocationPicker';
import { ApiClient } from '../../lib/api';
import { trackOrderSubmit } from '../../lib/analytics';

interface ServiceRequestFormProps {
  open: boolean;
  onClose: () => void;
  serviceId: string;
  serviceTitle: string;
}

export const ServiceRequestForm: React.FC<ServiceRequestFormProps> = ({
  open,
  onClose,
  serviceId,
  serviceTitle,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    preferredTime: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      previouslyFocusedElement.current = document.activeElement as HTMLElement;
      document.body.style.overflow = 'hidden';
      if (modalRef.current) {
        modalRef.current.focus();
      }
    } else {
      document.body.style.overflow = '';
      if (previouslyFocusedElement.current) {
        previouslyFocusedElement.current.focus();
      }
      // Reset form when closed
      setTimeout(() => {
        setSuccess(false);
        setError('');
        setFormData({ name: '', phone: '', location: '', preferredTime: '' });
      }, 300);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const descriptionText = formData.preferredTime 
      ? `الوقت المفضل للتواصل/الزيارة: ${formData.preferredTime}` 
      : 'طلب خدمة سريع من صفحة الخدمة';

    const orderData = {
      customer_name: formData.name,
      phone: formData.phone,
      location: formData.location,
      service_id: serviceId,
      description: descriptionText
    };

    ApiClient.post('/orders', orderData)
      .then(() => {
        setSuccess(true);
        trackOrderSubmit(serviceTitle, formData.location);
      })
      .catch((err) => {
        console.error(err);
        setError('حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const modalContent = (
    <div 
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-6 transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-form-title"
    >
      <div 
        ref={modalRef}
        tabIndex={-1}
        className="bg-white dark:bg-gray-900 w-full max-w-md max-h-[90vh] sm:max-h-[85vh] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden outline-none animate-fade-in-up"
      >
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <h2 id="request-form-title" className="text-xl font-bold text-gray-900 dark:text-white">
            طلب {serviceTitle}
          </h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
            aria-label="إغلاق النافذة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          {success ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">تم استلام طلبك بنجاح!</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                سيقوم فريقنا بالتواصل معك في أقرب وقت ممكن.
              </p>
              <Button onClick={onClose} fullWidth>
                حسناً
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 p-3 rounded-xl text-sm font-medium">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="req-name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  الاسم <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                    <User className="h-5 w-5" />
                  </div>
                  <Input 
                    id="req-name"
                    type="text" 
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="!w-full !pr-10 !pl-3"
                    placeholder="الاسم الكريم"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="req-phone" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  رقم الجوال <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                    <Phone className="h-5 w-5" />
                  </div>
                  <Input 
                    id="req-phone"
                    type="tel" 
                    name="phone"
                    required
                    pattern="^05[0-9]{8}$"
                    title="يجب أن يبدأ بـ 05 ويتكون من 10 أرقام"
                    value={formData.phone}
                    onChange={handleChange}
                    dir="ltr"
                    className="!w-full !pr-10 !pl-3 text-right"
                    placeholder="05X XXX XXXX"
                  />
                </div>
              </div>

              <div>
                <LocationPicker
                  id="req-location"
                  value={formData.location}
                  onChange={(val) => setFormData(prev => ({ ...prev, location: val }))}
                  label="الحي / الموقع"
                  compact
                />
              </div>

              <div>
                <label htmlFor="req-time" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  الوقت المفضل (اختياري)
                </label>
                <select
                  id="req-time"
                  name="preferredTime"
                  value={formData.preferredTime}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary shadow-sm appearance-none"
                >
                  <option value="">أي وقت</option>
                  <option value="الصباح (8 ص - 12 م)">الصباح (8 ص - 12 م)</option>
                  <option value="الظهر (12 م - 4 م)">الظهر (12 م - 4 م)</option>
                  <option value="المساء (4 م - 9 م)">المساء (4 م - 9 م)</option>
                </select>
              </div>

              <div className="pt-4 pb-2">
                <Button 
                  type="submit" 
                  loading={loading}
                  fullWidth
                  className="py-3 text-base shadow-lg"
                  leftIcon={<Send className="w-5 h-5" />}
                >
                  تأكيد الطلب
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
