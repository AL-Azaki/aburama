import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, Clock, XCircle, AlertCircle, RefreshCw, Search, Eye, Loader2, Phone, MapPin, Calendar, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { ApiClient } from '../../lib/api';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge, type BadgeVariant } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';

interface Order {
  id: number;
  customer_name: string;
  phone: string;
  location: string;
  service_id: number;
  service?: { title: string };
  description: string;
  status: 'new' | 'pending' | 'in_progress' | 'completed' | 'cancelled';
  created_at: string;
}

const getStatusMap = (t: any) => ({
  new: { label: t('admin.orders.status.new', 'جديد'), variant: 'info' as BadgeVariant, icon: AlertCircle },
  pending: { label: t('admin.orders.status.pending', 'قيد الانتظار'), variant: 'warning' as BadgeVariant, icon: Clock },
  in_progress: { label: t('admin.orders.status.in_progress', 'قيد التنفيذ'), variant: 'primary' as BadgeVariant, icon: RefreshCw },
  completed: { label: t('admin.orders.status.completed', 'مكتمل'), variant: 'success' as BadgeVariant, icon: CheckCircle },
  cancelled: { label: t('admin.orders.status.cancelled', 'ملغي'), variant: 'danger' as BadgeVariant, icon: XCircle },
});

export default function AdminOrders() {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState<number | null>(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Details Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    setRefreshing(true);
    setError(false);
    if (orders.length === 0) setLoading(true);
    try {
      const res = await ApiClient.get<Order[]>('/orders');
      setOrders(res.data);
    } catch (error) {
      console.error('Failed to fetch orders', error);
      toast.error(t('admin.orders.errorFetch', 'فشل تحميل الطلبات'));
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orders.length, t]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (id: number, newStatus: string) => {
    setUpdating(id);
    try {
      const res = await ApiClient.patch(`/orders/${id}/status`, { status: newStatus });
      setOrders(orders.map(order => order.id === id ? { ...order, status: newStatus as Order['status'] } : order));
      toast.success(res.message || t('admin.orders.statusSuccess', 'تم تحديث حالة الطلب بنجاح'));
      if (selectedOrder?.id === id) {
        setSelectedOrder({ ...selectedOrder, status: newStatus as Order['status'] });
      }
    } catch (error) {
      console.error('Failed to update status', error);
      toast.error(t('admin.orders.statusError', 'تعذر تحديث حالة الطلب. حاول مرة أخرى.'));
    } finally {
      setUpdating(null);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesFilter = filter === 'all' || order.status === filter;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      order.customer_name.toLowerCase().includes(searchLower) || 
      order.phone.includes(searchLower) ||
      (order.service?.title || '').toLowerCase().includes(searchLower);
    
    return matchesFilter && matchesSearch;
  });

  const statusMap = getStatusMap(t);

  const getWhatsAppLink = (phone: string) => `https://wa.me/${phone.replace(/[^0-9]/g, '')}`;

  if (loading && orders.length === 0) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader usage="centered" size="lg" color="primary" />
        <p className="text-gray-500 dark:text-gray-400 animate-pulse">{t('admin.orders.loadingText', 'نحضر أحدث طلبات العملاء...')}</p>
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="py-12">
        <EmptyState 
          title={t('admin.error', 'حدث خطأ')} 
          description={t('admin.orders.errorDesc', 'تعذر تحميل بيانات الطلبات. الرجاء المحاولة مرة أخرى.')} 
          variant="error"
          primaryAction={{
            label: t('admin.retry', 'إعادة المحاولة'),
            onClick: fetchOrders
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <Helmet>
        <title>{t('admin.nav.orders', 'طلبات العملاء')} | {t('admin.dashboard', 'لوحة الإدارة')}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={t('admin.orders.title', 'طلبات العملاء')}
        description={t('admin.orders.description', 'إدارة ومتابعة طلبات العملاء')}
        actions={
          <Button 
            variant="outline" 
            onClick={fetchOrders} 
            disabled={refreshing}
            aria-label={t('admin.orders.refresh', 'تحديث البيانات')}
          >
            <RefreshCw className={`w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" /> 
            {refreshing ? t('admin.orders.refreshing', 'جارٍ التحديث...') : t('admin.orders.refresh', 'تحديث')}
          </Button>
        }
      />

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 sm:p-5 flex flex-col md:flex-row gap-4 justify-between md:items-center">
        <div 
          className="flex flex-wrap gap-2" 
          role="group" 
          aria-label={t('admin.orders.filterLabel', 'تصفية الطلبات حسب الحالة')}
        >
          {['all', 'new', 'pending', 'in_progress', 'completed', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              aria-pressed={filter === status}
              className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${filter === status ? 'bg-primary/10 text-primary dark:text-primary-light' : 'bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
            >
              {status === 'all' ? t('admin.orders.filterAll', 'الكل') : statusMap[status as keyof typeof statusMap].label}
            </button>
          ))}
        </div>
        <div className="relative w-full md:max-w-xs shrink-0">
          <label htmlFor="search-orders" className="sr-only">{t('admin.orders.searchPlaceholder', 'ابحث باسم العميل أو رقم الهاتف')}</label>
          <Input 
            id="search-orders"
            type="text" 
            placeholder={t('admin.orders.searchPlaceholder', 'ابحث باسم العميل أو رقم الهاتف')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 rtl:pr-10 rtl:pl-4 w-full"
          />
          <Search className="w-5 h-5 text-gray-400 absolute left-3 rtl:right-3 rtl:left-auto top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        
        {/* Mobile Cards View */}
        <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-700">
          {!refreshing && filteredOrders.length === 0 ? (
            <div className="p-8">
              <EmptyState 
                title={orders.length === 0 ? t('admin.orders.empty', 'لا توجد طلبات حتى الآن') : t('admin.orders.noResults', 'لا توجد طلبات تطابق البحث أو الفلتر الحالي.')} 
                variant="no-data" 
                withBackground={false}
              />
            </div>
          ) : (
            filteredOrders.map((order) => {
              const StatusIcon = statusMap[order.status].icon;
              return (
                <div key={order.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-xs font-mono text-gray-500 dark:text-gray-400 block mb-1">#{order.id}</span>
                      <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight">{order.customer_name}</h3>
                    </div>
                    <Badge variant={statusMap[order.status].variant} className="shrink-0">
                      <StatusIcon className="w-3.5 h-3.5 mr-1.5 rtl:ml-1.5 rtl:mr-0" aria-hidden="true" />
                      {statusMap[order.status].label}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 mb-4 text-sm text-gray-600 dark:text-gray-300">
                    <div className="flex items-center gap-2">
                      <div className="p-1 rounded bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-500 shrink-0">
                         <AlertCircle className="w-3.5 h-3.5" aria-hidden="true"/>
                      </div>
                      <span className="font-medium text-amber-700 dark:text-amber-500 truncate">{order.service?.title || t('admin.orders.noService', 'خدمة غير محددة')}</span>
                    </div>
                    
                    {order.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 shrink-0" aria-hidden="true" />
                        <span className="truncate">{order.location}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2" dir="ltr">
                      <Phone className="w-4 h-4 text-gray-400 shrink-0" aria-hidden="true" />
                      <span className="font-mono">{order.phone}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
                       <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                       <span dir="ltr">{new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-4 border-t border-gray-50 dark:border-gray-700/50">
                    <Button 
                      variant="primary"
                      onClick={() => setSelectedOrder(order)}
                      className="flex-1"
                      aria-label={t('admin.orders.actions.view', 'عرض الطلب')}
                    >
                      <Eye className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" aria-hidden="true" />
                      {t('admin.orders.actions.view', 'عرض الطلب')}
                    </Button>
                    
                    <a 
                      href={`tel:${order.phone}`} 
                      className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                      aria-label={t('admin.orders.actions.call', 'اتصال')}
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </a>

                    <a 
                      href={getWhatsAppLink(order.phone)} 
                      target="_blank" 
                      rel="noreferrer" 
                      aria-label={t('admin.orders.actions.whatsapp', 'WhatsApp')} 
                      className="w-10 h-10 flex items-center justify-center rounded-lg bg-green-50 hover:bg-green-100 dark:bg-green-900/30 dark:hover:bg-green-800/40 text-green-600 dark:text-green-500 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                    </a>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-start" dir={t('admin.orders.title') === 'Orders Management' ? 'ltr' : 'rtl'}>
            <thead className="bg-gray-50/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
              <tr>
                <th className="px-5 py-4 font-bold text-start whitespace-nowrap">{t('admin.orders.table.orderId', 'رقم الطلب')}</th>
                <th className="px-5 py-4 font-bold text-start whitespace-nowrap">{t('admin.orders.table.customer', 'العميل')}</th>
                <th className="px-5 py-4 font-bold text-start whitespace-nowrap">{t('admin.orders.table.service', 'الخدمة')}</th>
                <th className="px-5 py-4 font-bold text-start whitespace-nowrap">{t('admin.orders.table.date', 'تاريخ الطلب')}</th>
                <th className="px-5 py-4 font-bold text-start whitespace-nowrap">{t('admin.orders.table.status', 'الحالة')}</th>
                <th className="px-5 py-4 font-bold text-end whitespace-nowrap">{t('admin.orders.table.actions', 'الإجراءات')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {!refreshing && filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16">
                    <EmptyState 
                      title={orders.length === 0 ? t('admin.orders.empty', 'لا توجد طلبات حتى الآن') : t('admin.orders.noResults', 'لا توجد طلبات تطابق البحث أو الفلتر الحالي.')} 
                      variant="no-data" 
                      withBackground={false}
                    />
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const StatusIcon = statusMap[order.status].icon;
                  return (
                    <tr key={order.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/30 transition-colors group">
                      <td className="px-5 py-4 font-mono font-medium text-gray-500 dark:text-gray-400 text-start align-top">
                        #{order.id}
                      </td>
                      <td className="px-5 py-4 text-start align-top">
                        <div className="font-bold text-gray-900 dark:text-white mb-1">{order.customer_name}</div>
                        <div className="flex flex-col gap-1.5">
                          <div className="text-gray-500 dark:text-gray-400 text-xs flex items-center gap-1.5" dir="ltr">
                            <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                            {order.phone}
                          </div>
                          <div className="flex items-center gap-3 mt-0.5">
                            <a href={`tel:${order.phone}`} className="text-blue-600 dark:text-blue-400 text-xs hover:underline font-medium">
                              {t('admin.orders.actions.call', 'اتصال')}
                            </a>
                            <a href={getWhatsAppLink(order.phone)} target="_blank" rel="noreferrer" className="text-green-600 dark:text-green-400 text-xs hover:underline font-medium flex items-center gap-1">
                              WhatsApp
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-start align-top">
                        <div className="font-semibold text-gray-800 dark:text-gray-200 mb-1.5">
                          {order.service?.title || t('admin.orders.noService', 'خدمة غير محددة')}
                        </div>
                        {order.location && (
                          <div className="text-gray-500 dark:text-gray-400 text-xs flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                            {order.location}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-gray-500 dark:text-gray-400 text-xs text-start align-top whitespace-nowrap" dir="ltr">
                        {new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-4 text-start align-top">
                        <Badge variant={statusMap[order.status].variant}>
                          <StatusIcon className="w-3.5 h-3.5 mr-1.5 rtl:ml-1.5 rtl:mr-0" aria-hidden="true" />
                          {statusMap[order.status].label}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-end align-top">
                        <Button 
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                          className="bg-white dark:bg-gray-800"
                        >
                          <Eye className="w-4 h-4 mr-1.5 rtl:ml-1.5 rtl:mr-0 text-gray-500" aria-hidden="true" />
                          {t('admin.orders.actions.view', 'عرض')}
                        </Button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      <Modal open={!!selectedOrder} onClose={() => setSelectedOrder(null)} size="lg">
        {selectedOrder && (
          <>
            <Modal.Header onClose={() => setSelectedOrder(null)}>
              <span className="font-mono text-gray-400 dark:text-gray-500 mr-2 rtl:ml-2 rtl:mr-0 text-sm">#{selectedOrder.id}</span>
              {t('admin.orders.modal.title', 'تفاصيل الطلب')}
            </Modal.Header>
            <Modal.Body className="space-y-8 p-6">
              
              {/* Customer & Status Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-gray-100 dark:border-gray-700">
                <div>
                  <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">{t('admin.orders.modal.customer', 'اسم العميل')}</h4>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">{selectedOrder.customer_name}</div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1 sm:text-end">{t('admin.orders.modal.status', 'الحالة')}</h4>
                  <Badge variant={statusMap[selectedOrder.status].variant} size="lg">
                    {statusMap[selectedOrder.status].label}
                  </Badge>
                </div>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                
                {/* Contact Section */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">{t('admin.orders.modal.contact', 'رقم الهاتف')}</h4>
                    <div className="flex items-center gap-3">
                      <div dir="ltr" className="text-gray-900 dark:text-white font-mono font-medium">{selectedOrder.phone}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <a 
                      href={`tel:${selectedOrder.phone}`} 
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      {t('admin.orders.actions.call', 'اتصال')}
                    </a>
                    <a 
                      href={getWhatsAppLink(selectedOrder.phone)} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-green-50 hover:bg-green-100 dark:bg-green-900/30 dark:hover:bg-green-800/40 text-green-700 dark:text-green-500 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                      WhatsApp
                    </a>
                  </div>

                  {selectedOrder.location && (
                    <div className="pt-2">
                      <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">{t('admin.orders.modal.location', 'الموقع')}</h4>
                      <div className="text-gray-900 dark:text-white flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{selectedOrder.location}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Service Section */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">{t('admin.orders.modal.service', 'الخدمة المطلوبة')}</h4>
                    <div className="text-gray-900 dark:text-white font-semibold">
                      {selectedOrder.service?.title || t('admin.orders.noService', 'خدمة غير محددة')}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">{t('admin.orders.modal.date', 'تاريخ الطلب')}</h4>
                    <div className="text-gray-900 dark:text-white flex items-center gap-2" dir="ltr">
                      <Calendar className="w-4 h-4 text-gray-400 shrink-0" aria-hidden="true" />
                      {new Date(selectedOrder.created_at).toLocaleString('en-GB', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Description Section */}
              <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
                <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">{t('admin.orders.modal.description', 'تفاصيل الطلب')}</h4>
                <div className="bg-gray-50 dark:bg-gray-900 p-4 sm:p-5 rounded-xl text-gray-800 dark:text-gray-200 text-sm leading-relaxed whitespace-pre-wrap border border-gray-100 dark:border-gray-800 flex items-start gap-3">
                  <FileText className="w-5 h-5 text-gray-400 shrink-0 mt-0.5 hidden sm:block" aria-hidden="true" />
                  <div className="flex-1">
                    {selectedOrder.description || <span className="text-gray-400 italic">{t('admin.orders.modal.noDescription', 'لا يوجد وصف مضاف لهذا الطلب.')}</span>}
                  </div>
                </div>
              </div>

              {/* Status Update Section */}
              <div className="pt-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30 -mx-6 -mb-6 p-6 rounded-b-xl">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">{t('admin.orders.modal.updateStatus', 'تحديث الحالة')}</h4>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <select 
                      aria-label={t('admin.orders.modal.updateStatus', 'تحديث الحالة')}
                      className={`w-full text-sm border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:border-primary focus:ring-primary bg-white dark:bg-gray-700 dark:text-white py-2.5 pl-4 pr-10 rtl:pr-4 rtl:pl-10 appearance-none disabled:opacity-70 disabled:cursor-not-allowed`}
                      value={selectedOrder.status}
                      onChange={(e) => updateStatus(selectedOrder.id, e.target.value)}
                      disabled={updating === selectedOrder.id}
                    >
                      <option value="new">{t('admin.orders.status.new', 'جديد')}</option>
                      <option value="pending">{t('admin.orders.status.pending', 'قيد الانتظار')}</option>
                      <option value="in_progress">{t('admin.orders.status.in_progress', 'قيد التنفيذ')}</option>
                      <option value="completed">{t('admin.orders.status.completed', 'مكتمل')}</option>
                      <option value="cancelled">{t('admin.orders.status.cancelled', 'ملغي')}</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 rtl:left-0 rtl:right-auto flex items-center px-2 pointer-events-none text-gray-500">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                  {updating === selectedOrder.id && (
                    <div className="flex items-center text-sm font-medium text-primary py-2 px-1">
                      <Loader2 className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0 animate-spin" aria-hidden="true" />
                      {t('admin.orders.updating', 'جارٍ تحديث الحالة...')}
                    </div>
                  )}
                </div>
              </div>

            </Modal.Body>
            <Modal.Footer className="bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex justify-end">
              <Button variant="outline" onClick={() => setSelectedOrder(null)}>{t('admin.close', 'إغلاق')}</Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

    </div>
  );
}
