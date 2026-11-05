import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  RefreshCw,
  Search,
  Eye,
  Loader2,
  Phone,
  MapPin,
  Calendar,
  FileText,
  ShoppingCart,
  X
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { ApiClient } from '../../lib/api';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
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

const getStatusMap = (t: TFunction, isAr: boolean) => ({
  new: {
    label: t('admin.orders.status.new', isAr ? 'جديد' : 'New'),
    variant: 'info' as BadgeVariant,
    icon: AlertCircle
  },
  pending: {
    label: t('admin.orders.status.pending', isAr ? 'قيد الانتظار' : 'Pending'),
    variant: 'warning' as BadgeVariant,
    icon: Clock
  },
  in_progress: {
    label: t('admin.orders.status.in_progress', isAr ? 'قيد التنفيذ' : 'In Progress'),
    variant: 'primary' as BadgeVariant,
    icon: RefreshCw
  },
  completed: {
    label: t('admin.orders.status.completed', isAr ? 'مكتمل' : 'Completed'),
    variant: 'success' as BadgeVariant,
    icon: CheckCircle2
  },
  cancelled: {
    label: t('admin.orders.status.cancelled', isAr ? 'ملغي' : 'Cancelled'),
    variant: 'danger' as BadgeVariant,
    icon: XCircle
  }
});

export default function AdminOrders() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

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
      setOrders(res.data || []);
    } catch (error) {
      console.error('Failed to fetch orders', error);
      toast.error(t('admin.orders.errorFetch', isAr ? 'فشل تحميل الطلبات' : 'Failed to load orders'));
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orders.length, t, isAr]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (id: number, newStatus: string) => {
    setUpdating(id);
    try {
      const res = await ApiClient.patch(`/orders/${id}/status`, { status: newStatus });
      setOrders(
        orders.map((order) => (order.id === id ? { ...order, status: newStatus as Order['status'] } : order))
      );
      toast.success(
        res.message || t('admin.orders.statusSuccess', isAr ? 'تم تحديث حالة الطلب بنجاح' : 'Order status updated')
      );
      if (selectedOrder?.id === id) {
        setSelectedOrder({ ...selectedOrder, status: newStatus as Order['status'] });
      }
    } catch (error) {
      console.error('Failed to update status', error);
      toast.error(
        t('admin.orders.statusError', isAr ? 'تعذر تحديث حالة الطلب. حاول مرة أخرى.' : 'Failed to update status.')
      );
    } finally {
      setUpdating(null);
    }
  };

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: orders.length,
      new: 0,
      pending: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0
    };
    orders.forEach((o) => {
      if (counts[o.status] !== undefined) counts[o.status]++;
    });
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter = filter === 'all' || order.status === filter;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        order.customer_name.toLowerCase().includes(searchLower) ||
        order.phone.includes(searchLower) ||
        (order.service?.title || '').toLowerCase().includes(searchLower) ||
        (order.location || '').toLowerCase().includes(searchLower);

      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, searchQuery]);

  const statusMap = getStatusMap(t, isAr);
  const getWhatsAppLink = (phone: string) => `https://wa.me/${phone.replace(/[^0-9]/g, '')}`;

  if (loading && orders.length === 0) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader usage="centered" size="lg" color="primary" />
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {t('admin.orders.loadingText', isAr ? 'نحضر أحدث طلبات العملاء...' : 'Loading customer orders...')}
        </p>
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="py-12">
        <EmptyState
          title={t('admin.error', isAr ? 'حدث خطأ' : 'Error')}
          description={t(
            'admin.orders.errorDesc',
            isAr ? 'تعذر تحميل بيانات الطلبات. الرجاء المحاولة مرة أخرى.' : 'Failed to load orders data.'
          )}
          variant="error"
          primaryAction={{
            label: t('admin.retry', isAr ? 'إعادة المحاولة' : 'Retry'),
            onClick: fetchOrders
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>
          {t('admin.nav.orders', isAr ? 'طلبات العملاء' : 'Orders')} |{' '}
          {t('admin.dashboard', isAr ? 'لوحة الإدارة' : 'Admin Dashboard')}
        </title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={t('admin.orders.title', isAr ? 'إدارة الطلبات' : 'Orders Management')}
        description={t(
          'admin.orders.description',
          isAr
            ? 'متابعة طلبات الصيانة والتأسيس وتحديث حالات التنفيذ والتواصل المباشر مع العملاء.'
            : 'Track service requests, update fulfillment statuses, and contact customers directly.'
        )}
        icon={<ShoppingCart className="w-5 h-5" />}
        badge={
          <Badge variant="default" size="md" shape="pill">
            {orders.length} {isAr ? 'طلب' : 'Total'}
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={fetchOrders}
            disabled={refreshing}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />}
            aria-label={t('admin.orders.refresh', isAr ? 'تحديث الطلبات' : 'Refresh Orders')}
          >
            {refreshing
              ? t('admin.orders.refreshing', isAr ? 'جارٍ التحديث...' : 'Refreshing...')
              : t('admin.orders.refresh', isAr ? 'تحديث' : 'Refresh')}
          </Button>
        }
      />

      {/* Filter & Search Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xs border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-4 flex flex-col lg:flex-row gap-3.5 justify-between lg:items-center">
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
          role="group"
          aria-label={t('admin.orders.filterLabel', isAr ? 'تصفية الطلبات حسب الحالة' : 'Filter orders by status')}
        >
          {(['all', 'new', 'pending', 'in_progress', 'completed', 'cancelled'] as const).map((status) => {
            const isActive = filter === status;
            const label =
              status === 'all'
                ? t('admin.orders.filterAll', isAr ? 'الكل' : 'All')
                : statusMap[status]?.label;
            const count = statusCounts[status] ?? 0;

            return (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'bg-slate-100/80 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="w-full lg:w-72 shrink-0">
          <label htmlFor="search-orders" className="sr-only">
            {t('admin.orders.searchPlaceholder', isAr ? 'ابحث باسم العميل أو رقم الهاتف' : 'Search by name or phone')}
          </label>
          <Input
            id="search-orders"
            type="text"
            inputSize="md"
            placeholder={t(
              'admin.orders.searchPlaceholder',
              isAr ? 'ابحث باسم العميل، الجوال، أو الخدمة...' : 'Search customer, phone, or service...'
            )}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
            rightIcon={
              searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="pointer-events-auto text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : undefined
            }
          />
        </div>
      </div>

      {/* Orders Container */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xs border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        {/* Mobile & Small Tablet Cards View */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
          {!refreshing && filteredOrders.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title={
                  orders.length === 0
                    ? t('admin.orders.empty', isAr ? 'لا توجد طلبات حتى الآن' : 'No orders yet')
                    : t(
                        'admin.orders.noResults',
                        isAr ? 'لا توجد طلبات تطابق البحث أو الفلتر الحالي.' : 'No orders match the current filter.'
                      )
                }
                variant="no-data"
                withBackground={false}
              />
            </div>
          ) : (
            filteredOrders.map((order) => {
              const statusInfo = statusMap[order.status] || statusMap.new;
              const StatusIcon = statusInfo.icon;
              return (
                <div
                  key={order.id}
                  className="p-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors space-y-3.5"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono font-semibold text-slate-400 dark:text-slate-500 block">
                        #{order.id}
                      </span>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate mt-0.5">
                        {order.customer_name}
                      </h3>
                    </div>
                    <Badge variant={statusInfo.variant} className="shrink-0" shape="pill">
                      <StatusIcon className="w-3 h-3" aria-hidden="true" />
                      <span>{statusInfo.label}</span>
                    </Badge>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50/80 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                    <div className="font-semibold text-teal-700 dark:text-teal-400 truncate">
                      {order.service?.title || t('admin.orders.noService', isAr ? 'خدمة عامة' : 'General Service')}
                    </div>

                    {order.location && (
                      <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{order.location}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1 font-mono text-slate-600 dark:text-slate-300" dir="ltr">
                        <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                        {order.phone}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono" dir="ltr">
                        <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                        {new Date(order.created_at).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                      className="flex-1"
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                    >
                      {t('admin.orders.actions.view', isAr ? 'عرض الطلب' : 'View Order')}
                    </Button>

                    <a
                      href={`tel:${order.phone}`}
                      className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700 transition-colors shrink-0"
                      aria-label={t('admin.orders.actions.call', isAr ? 'اتصال' : 'Call')}
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </a>

                    <a
                      href={getWhatsAppLink(order.phone)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={t('admin.orders.actions.whatsapp', 'WhatsApp')}
                      className="w-9 h-9 flex items-center justify-center rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-500/25 transition-colors shrink-0"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                      </svg>
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto admin-scroll">
          <table className="w-full text-sm text-start">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5 font-semibold text-start whitespace-nowrap">
                  {t('admin.orders.table.orderId', isAr ? 'رقم الطلب' : 'Order ID')}
                </th>
                <th className="px-5 py-3.5 font-semibold text-start whitespace-nowrap">
                  {t('admin.orders.table.customer', isAr ? 'العميل' : 'Customer')}
                </th>
                <th className="px-5 py-3.5 font-semibold text-start whitespace-nowrap">
                  {t('admin.orders.table.service', isAr ? 'الخدمة والموقع' : 'Service & Location')}
                </th>
                <th className="px-5 py-3.5 font-semibold text-start whitespace-nowrap">
                  {t('admin.orders.table.date', isAr ? 'التاريخ' : 'Date')}
                </th>
                <th className="px-5 py-3.5 font-semibold text-start whitespace-nowrap">
                  {t('admin.orders.table.status', isAr ? 'الحالة' : 'Status')}
                </th>
                <th className="px-5 py-3.5 font-semibold text-end whitespace-nowrap">
                  {t('admin.orders.table.actions', isAr ? 'الإجراءات' : 'Actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {!refreshing && filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-14">
                    <EmptyState
                      title={
                        orders.length === 0
                          ? t('admin.orders.empty', isAr ? 'لا توجد طلبات حتى الآن' : 'No orders yet')
                          : t(
                              'admin.orders.noResults',
                              isAr ? 'لا توجد طلبات تطابق البحث أو الفلتر الحالي.' : 'No orders match your filter.'
                            )
                      }
                      variant="no-data"
                      withBackground={false}
                    />
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const statusInfo = statusMap[order.status] || statusMap.new;
                  const StatusIcon = statusInfo.icon;
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors group"
                    >
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 text-start align-middle">
                        #{order.id}
                      </td>
                      <td className="px-5 py-4 text-start align-middle">
                        <div className="font-bold text-slate-900 dark:text-white">{order.customer_name}</div>
                        <div className="flex items-center gap-3 mt-1">
                          <span
                            className="text-slate-500 dark:text-slate-400 text-xs font-mono inline-flex items-center gap-1"
                            dir="ltr"
                          >
                            <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                            {order.phone}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">•</span>
                          <a
                            href={`tel:${order.phone}`}
                            className="text-teal-600 dark:text-teal-400 text-xs hover:underline font-medium"
                          >
                            {t('admin.orders.actions.call', isAr ? 'اتصال' : 'Call')}
                          </a>
                          <a
                            href={getWhatsAppLink(order.phone)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-emerald-600 dark:text-emerald-400 text-xs hover:underline font-medium"
                          >
                            WhatsApp
                          </a>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-start align-middle">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {order.service?.title || t('admin.orders.noService', isAr ? 'خدمة عامة' : 'General Service')}
                        </div>
                        {order.location && (
                          <div className="text-slate-500 dark:text-slate-400 text-xs flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="truncate max-w-xs">{order.location}</span>
                          </div>
                        )}
                      </td>
                      <td
                        className="px-5 py-4 text-slate-500 dark:text-slate-400 text-xs font-mono text-start align-middle whitespace-nowrap"
                        dir="ltr"
                      >
                        {new Date(order.created_at).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-5 py-4 text-start align-middle">
                        <Badge variant={statusInfo.variant} shape="pill">
                          <StatusIcon className="w-3 h-3" aria-hidden="true" />
                          <span>{statusInfo.label}</span>
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-end align-middle">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                          leftIcon={<Eye className="w-3.5 h-3.5 text-slate-500" />}
                        >
                          {t('admin.orders.actions.view', isAr ? 'عرض' : 'Details')}
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <Modal open={!!selectedOrder} onClose={() => setSelectedOrder(null)} size="lg">
        {selectedOrder && (
          <>
            <Modal.Header onClose={() => setSelectedOrder(null)}>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                #{selectedOrder.id}
              </span>
              <span>{t('admin.orders.modal.title', isAr ? 'تفاصيل الطلب' : 'Order Details')}</span>
            </Modal.Header>
            <Modal.Body className="space-y-6">
              {/* Customer & Status Summary Banner */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-0.5">
                    {t('admin.orders.modal.customer', isAr ? 'اسم العميل' : 'Customer Name')}
                  </span>
                  <div className="text-lg font-bold text-slate-900 dark:text-white">
                    {selectedOrder.customer_name}
                  </div>
                </div>
                <div className="sm:text-end">
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                    {t('admin.orders.modal.status', isAr ? 'الحالة الحالية' : 'Current Status')}
                  </span>
                  <Badge variant={(statusMap[selectedOrder.status] || statusMap.new).variant} size="md" shape="pill" dot>
                    {(statusMap[selectedOrder.status] || statusMap.new).label}
                  </Badge>
                </div>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Contact Card */}
                <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-3">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1">
                      {t('admin.orders.modal.contact', isAr ? 'رقم الجوال والتواصل' : 'Phone & Contact')}
                    </h4>
                    <div dir="ltr" className="text-slate-900 dark:text-white font-mono font-bold text-sm">
                      {selectedOrder.phone}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={`tel:${selectedOrder.phone}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      {t('admin.orders.actions.call', isAr ? 'اتصال هاتفي' : 'Call')}
                    </a>
                    <a
                      href={getWhatsAppLink(selectedOrder.phone)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-500/25 rounded-lg text-xs font-semibold transition-colors"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>

                {/* Service & Date Card */}
                <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-3">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1">
                      {t('admin.orders.modal.service', isAr ? 'الخدمة المطلوبة' : 'Requested Service')}
                    </h4>
                    <div className="text-slate-900 dark:text-white font-bold text-sm">
                      {selectedOrder.service?.title || t('admin.orders.noService', isAr ? 'خدمة عامة' : 'General Service')}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1">
                      {t('admin.orders.modal.date', isAr ? 'تاريخ ووقت الطلب' : 'Submitted At')}
                    </h4>
                    <div className="text-slate-700 dark:text-slate-300 text-xs font-mono flex items-center gap-1.5" dir="ltr">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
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

              {selectedOrder.location && (
                <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-slate-400 block">
                      {t('admin.orders.modal.location', isAr ? 'الموقع / الحي' : 'Location / District')}
                    </span>
                    <span className="text-sm font-medium text-slate-900 dark:text-white">
                      {selectedOrder.location}
                    </span>
                  </div>
                </div>
              )}

              {/* Description Section */}
              <div>
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('admin.orders.modal.description', isAr ? 'وصف وتفاصيل الطلب' : 'Order Description')}</span>
                </h4>
                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-slate-800 dark:text-slate-200 text-sm leading-relaxed whitespace-pre-wrap border border-slate-200/70 dark:border-slate-800">
                  {selectedOrder.description || (
                    <span className="text-slate-400 italic">
                      {t('admin.orders.modal.noDescription', isAr ? 'لا يوجد وصف مضاف لهذا الطلب.' : 'No description provided.')}
                    </span>
                  )}
                </div>
              </div>

              {/* Status Update Control */}
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
                <label
                  htmlFor="order-status-select"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2"
                >
                  {t('admin.orders.modal.updateStatus', isAr ? 'تحديث حالة الطلب' : 'Update Order Status')}
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1">
                    <Select
                      id="order-status-select"
                      value={selectedOrder.status}
                      onChange={(e) => updateStatus(selectedOrder.id, e.target.value)}
                      disabled={updating === selectedOrder.id}
                    >
                      <option value="new">{t('admin.orders.status.new', isAr ? 'جديد' : 'New')}</option>
                      <option value="pending">{t('admin.orders.status.pending', isAr ? 'قيد الانتظار' : 'Pending')}</option>
                      <option value="in_progress">{t('admin.orders.status.in_progress', isAr ? 'قيد التنفيذ' : 'In Progress')}</option>
                      <option value="completed">{t('admin.orders.status.completed', isAr ? 'مكتمل' : 'Completed')}</option>
                      <option value="cancelled">{t('admin.orders.status.cancelled', isAr ? 'ملغي' : 'Cancelled')}</option>
                    </Select>
                  </div>
                  {updating === selectedOrder.id && (
                    <div className="flex items-center gap-2 text-xs font-semibold text-teal-600 dark:text-teal-400">
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{t('admin.orders.updating', isAr ? 'جارٍ تحديث الحالة...' : 'Updating status...')}</span>
                    </div>
                  )}
                </div>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="outline" size="sm" onClick={() => setSelectedOrder(null)}>
                {t('admin.close', isAr ? 'إغلاق' : 'Close')}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
}
