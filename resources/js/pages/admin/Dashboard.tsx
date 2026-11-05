import { useState, useEffect, useCallback } from 'react';
import {
  ShoppingCart,
  Briefcase,
  Wrench,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  PlusCircle,
  LayoutList,
  Plus,
  AlertCircle,
  RefreshCw,
  Rocket,
  Settings,
  BarChart3,
  Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ApiClient } from '../../lib/api';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

interface DashboardStats {
  ordersCount: number;
  projectsCount: number;
  servicesCount: number;
  pendingOrdersCount: number;
  completedOrdersCount: number;
}

interface RecentOrder {
  id?: number;
  status: 'new' | 'pending' | 'processing' | 'in_progress' | 'completed' | 'cancelled';
  customer_name: string;
  description: string;
  created_at: string;
  service?: {
    title: string;
  };
}

export default function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const [stats, setStats] = useState<DashboardStats>({
    ordersCount: 0,
    projectsCount: 0,
    servicesCount: 0,
    pendingOrdersCount: 0,
    completedOrdersCount: 0
  });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await ApiClient.get<{ statistics: DashboardStats; recentOrders: RecentOrder[] }>('/dashboard/stats');
        setStats(res.data.statistics);
        setRecentOrders(res.data.recentOrders || []);
        setError(null);
      } catch (err) {
        console.error('Failed to load stats', err);
        setError(t('admin.overview.errorLoading', isAr ? 'حدث خطأ أثناء تحميل بيانات لوحة التحكم.' : 'Failed to load dashboard data.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [t, isAr]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStats();
  }, [fetchStats]);

  const totalOrders = stats.ordersCount || 0;
  const completedOrders = stats.completedOrdersCount || 0;
  const pendingOrders = stats.pendingOrdersCount || 0;
  const otherOrders = Math.max(0, totalOrders - completedOrders - pendingOrders);

  const completionRate = totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0;
  const pendingRate = totalOrders > 0 ? Math.round((pendingOrders / totalOrders) * 100) : 0;
  const otherRate = totalOrders > 0 ? Math.max(0, 100 - completionRate - pendingRate) : 0;

  const cards = [
    {
      title: t('admin.overview.pendingOrders', isAr ? 'الطلبات المعلقة' : 'Pending Orders'),
      value: stats.pendingOrdersCount,
      subtitle: isAr ? 'بانتظار المراجعة أو التنفيذ' : 'Awaiting review or action',
      icon: Clock,
      iconColor: 'text-amber-600 dark:text-amber-400',
      iconBg: 'bg-amber-50 dark:bg-amber-500/10 border border-amber-200/60 dark:border-amber-500/20',
      link: '/admin/orders'
    },
    {
      title: t('admin.overview.totalOrders', isAr ? 'إجمالي الطلبات' : 'Total Orders'),
      value: stats.ordersCount,
      subtitle: isAr ? 'جميع الطلبات المسجلة' : 'All recorded requests',
      icon: ShoppingCart,
      iconColor: 'text-teal-600 dark:text-teal-400',
      iconBg: 'bg-teal-50 dark:bg-teal-500/10 border border-teal-200/60 dark:border-teal-500/20',
      link: '/admin/orders'
    },
    {
      title: t('admin.overview.completedOrders', isAr ? 'الطلبات المنجزة' : 'Completed Orders'),
      value: stats.completedOrdersCount,
      subtitle: `${completionRate}% ${isAr ? 'نسبة الإنجاز' : 'completion rate'}`,
      icon: CheckCircle2,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/60 dark:border-emerald-500/20',
      link: '/admin/orders'
    },
    {
      title: t('admin.overview.projects', isAr ? 'المشاريع المنشورة' : 'Published Projects'),
      value: stats.projectsCount,
      subtitle: isAr ? 'في معرض الأعمال' : 'In portfolio showcase',
      icon: Briefcase,
      iconColor: 'text-sky-600 dark:text-sky-400',
      iconBg: 'bg-sky-50 dark:bg-sky-500/10 border border-sky-200/60 dark:border-sky-500/20',
      link: '/admin/projects'
    },
    {
      title: t('admin.overview.services', isAr ? 'الخدمات المتاحة' : 'Available Services'),
      value: stats.servicesCount,
      subtitle: isAr ? 'ضمن دليل الخدمات' : 'In services catalog',
      icon: Wrench,
      iconColor: 'text-slate-700 dark:text-slate-300',
      iconBg: 'bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700',
      link: '/admin/services'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return (
          <Badge variant="info" shape="pill" dot>
            {t('admin.orders.status.new', isAr ? 'جديد' : 'New')}
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="warning" shape="pill" dot>
            {t('admin.orders.status.pending', isAr ? 'قيد الانتظار' : 'Pending')}
          </Badge>
        );
      case 'processing':
      case 'in_progress':
        return (
          <Badge variant="primary" shape="pill" dot>
            {t('admin.orders.status.in_progress', isAr ? 'قيد التنفيذ' : 'In Progress')}
          </Badge>
        );
      case 'completed':
        return (
          <Badge variant="success" shape="pill" dot>
            {t('admin.orders.status.completed', isAr ? 'مكتمل' : 'Completed')}
          </Badge>
        );
      case 'cancelled':
        return (
          <Badge variant="danger" shape="pill">
            {t('admin.orders.status.cancelled', isAr ? 'ملغي' : 'Cancelled')}
          </Badge>
        );
      default:
        return (
          <Badge variant="default" shape="pill">
            {status}
          </Badge>
        );
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader usage="centered" size="lg" color="primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12">
        <EmptyState
          title={t('admin.error', isAr ? 'حدث خطأ' : 'Error Loading Data')}
          description={error}
          variant="error"
          icon={<AlertCircle className="w-10 h-10 text-rose-500" />}
          primaryAction={{
            label: isAr ? 'إعادة المحاولة' : 'Try Again',
            onClick: () => fetchStats()
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-7">
      <Helmet>
        <title>
          {t('admin.overview.title', isAr ? 'نظرة عامة على النظام' : 'System Overview')} |{' '}
          {t('admin.dashboard', isAr ? 'لوحة الإدارة' : 'Admin Dashboard')}
        </title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={t('admin.overview.title', isAr ? 'نظرة عامة على النظام' : 'System Overview')}
        description={
          isAr
            ? 'ملخص تنفيذي لحركة الطلبات، المشاريع الهندسية، والخدمات المنشورة في المنصة.'
            : 'Executive summary of customer orders, engineering portfolio, and active services.'
        }
        actions={
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchStats(true)}
              disabled={refreshing}
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />}
            >
              {refreshing ? (isAr ? 'جارٍ التحديث...' : 'Refreshing...') : isAr ? 'تحديث' : 'Refresh'}
            </Button>
            <Link to="/admin/orders">
              <Button variant="primary" size="sm" leftIcon={<ShoppingCart className="w-3.5 h-3.5" />}>
                {isAr ? 'إدارة الطلبات' : 'Manage Orders'}
              </Button>
            </Link>
          </div>
        }
      />

      {/* KPI Cards Grid */}
      <section aria-label={t('admin.overview.statistics', isAr ? 'الإحصائيات' : 'Key Metrics')}>
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 sm:gap-4">
          {cards.map((card, i) => {
            const Icon = card.icon;
            return (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 rounded-xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between group relative overflow-hidden hover:border-teal-500/40 dark:hover:border-teal-500/40 transition-all duration-150"
              >
                <div className="flex justify-between items-start gap-2 mb-3">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold text-xs leading-snug">
                    {card.title}
                  </span>
                  <div className={`p-2 rounded-lg shrink-0 ${card.iconBg} ${card.iconColor}`}>
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
                    {card.value}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                    <span className="truncate">{card.subtitle}</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-teal-600 dark:group-hover:text-teal-400 rtl:scale-x-[-1] transition-colors shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <Link
                  to={card.link}
                  className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-xl"
                  aria-label={`${t('admin.overview.details', isAr ? 'عرض التفاصيل' : 'View details')} ${card.title}`}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Visual Analytics & Operations Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Order Pipeline & Completion Visualization */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-500/10 border border-teal-200/60 dark:border-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {isAr ? 'تحليل مسار تنفيذ الطلبات' : 'Order Fulfillment & Pipeline'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'توزيع الطلبات حسب حالة التنفيذ ومعدل الإنجاز الكلي'
                    : 'Distribution of service orders across operational stages'}
                </p>
              </div>
            </div>
            <Badge variant={completionRate >= 50 ? 'success' : 'primary'} size="md">
              {completionRate}% {isAr ? 'معدل الإنجاز' : 'Fulfillment Rate'}
            </Badge>
          </div>

          {/* Stacked Segmented Bar */}
          <div className="space-y-3">
            <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex gap-0.5 p-0.5">
              {totalOrders > 0 ? (
                <>
                  {completionRate > 0 && (
                    <div
                      style={{ width: `${completionRate}%` }}
                      className="h-full bg-emerald-500 rounded-s-full transition-all duration-500"
                      title={`${isAr ? 'مكتمل' : 'Completed'}: ${completedOrders}`}
                    />
                  )}
                  {pendingRate > 0 && (
                    <div
                      style={{ width: `${pendingRate}%` }}
                      className="h-full bg-amber-500 transition-all duration-500"
                      title={`${isAr ? 'قيد الانتظار' : 'Pending'}: ${pendingOrders}`}
                    />
                  )}
                  {otherRate > 0 && (
                    <div
                      style={{ width: `${otherRate}%` }}
                      className="h-full bg-teal-500 rounded-e-full transition-all duration-500"
                      title={`${isAr ? 'أخرى / قيد المعالجة' : 'Active / Other'}: ${otherOrders}`}
                    />
                  )}
                </>
              ) : (
                <div className="h-full w-full bg-slate-200 dark:bg-slate-700 rounded-full" />
              )}
            </div>

            {/* Legend & Metric Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    {isAr ? 'طلبات مكتملة' : 'Completed'}
                  </span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {completionRate}%
                  </span>
                </div>
                <div className="text-lg font-bold font-mono text-slate-900 dark:text-white">
                  {completedOrders}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    {isAr ? 'قيد الانتظار' : 'Pending Queue'}
                  </span>
                  <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                    {pendingRate}%
                  </span>
                </div>
                <div className="text-lg font-bold font-mono text-slate-900 dark:text-white">
                  {pendingOrders}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-teal-500" />
                    {isAr ? 'إجمالي محتوى المنصة' : 'Catalog Assets'}
                  </span>
                  <span className="font-mono font-semibold text-teal-600 dark:text-teal-400">
                    {stats.servicesCount + stats.projectsCount}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">
                  {stats.servicesCount} {isAr ? 'خدمة' : 'Services'} • {stats.projectsCount}{' '}
                  {isAr ? 'مشروع' : 'Projects'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Panel */}
        <section
          aria-label={t('admin.overview.quickActions', isAr ? 'إجراءات سريعة' : 'Quick Actions')}
          className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs p-5 sm:p-6 flex flex-col justify-between"
        >
          <div className="mb-4">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t('admin.overview.quickActions', isAr ? 'إجراءات سريعة' : 'Quick Actions')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr ? 'وصول مباشر لأهم المهام اليومية' : 'Direct shortcuts to frequent workflows'}
            </p>
          </div>

          <div className="space-y-2">
            <Link
              to="/admin/orders"
              className="flex items-center gap-3 p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 hover:bg-teal-50/70 dark:hover:bg-teal-500/10 border border-slate-200/60 dark:border-slate-800 hover:border-teal-500/30 transition-all text-slate-700 dark:text-slate-200 group"
            >
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-2xs border border-slate-200/60 dark:border-slate-700">
                <LayoutList className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="font-semibold text-xs sm:text-sm flex-1 truncate">
                {t('admin.overview.viewPendingOrders', isAr ? 'مراجعة الطلبات المعلقة' : 'Review Pending Orders')}
              </span>
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 rtl:scale-x-[-1] group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors shrink-0"
                aria-hidden="true"
              />
            </Link>

            <Link
              to="/admin/projects"
              className="flex items-center gap-3 p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 hover:bg-teal-50/70 dark:hover:bg-teal-500/10 border border-slate-200/60 dark:border-slate-800 hover:border-teal-500/30 transition-all text-slate-700 dark:text-slate-200 group"
            >
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-2xs border border-slate-200/60 dark:border-slate-700">
                <Plus className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="font-semibold text-xs sm:text-sm flex-1 truncate">
                {t('admin.overview.addNewProject', isAr ? 'إضافة مشروع جديد' : 'Add New Project')}
              </span>
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 rtl:scale-x-[-1] group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors shrink-0"
                aria-hidden="true"
              />
            </Link>

            <Link
              to="/admin/services"
              className="flex items-center gap-3 p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 hover:bg-teal-50/70 dark:hover:bg-teal-500/10 border border-slate-200/60 dark:border-slate-800 hover:border-teal-500/30 transition-all text-slate-700 dark:text-slate-200 group"
            >
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-2xs border border-slate-200/60 dark:border-slate-700">
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="font-semibold text-xs sm:text-sm flex-1 truncate">
                {t('admin.overview.addNewService', isAr ? 'إضافة خدمة جديدة' : 'Add New Service')}
              </span>
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 rtl:scale-x-[-1] group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors shrink-0"
                aria-hidden="true"
              />
            </Link>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/admin/marketing/overview"
                className="flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors"
              >
                <Rocket className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                <span className="truncate">{isAr ? 'التسويق' : 'Marketing'}</span>
              </Link>
              <Link
                to="/admin/settings"
                className="flex items-center justify-center gap-1.5 p-2.5 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="truncate">{isAr ? 'الإعدادات' : 'Settings'}</span>
              </Link>
            </div>
          </div>
        </section>
      </section>

      {/* Recent Activity Feed */}
      <section aria-label={t('admin.overview.recentActivity', isAr ? 'آخر الطلبات' : 'Recent Orders')}>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('admin.overview.recentActivity', isAr ? 'آخر الطلبات المسجلة' : 'Recent Customer Orders')}
              </h2>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors inline-flex items-center gap-1"
            >
              <span>{t('admin.overview.viewAll', isAr ? 'عرض كل الطلبات' : 'View All Orders')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 rtl:scale-x-[-1]" aria-hidden="true" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <EmptyState
              title={t('admin.overview.noRecentActivity', isAr ? 'لا توجد أنشطة حديثة' : 'No Recent Activity')}
              description={t(
                'admin.overview.noRecentActivityDesc',
                isAr
                  ? 'لم يتم تسجيل أي طلبات أو أنشطة حديثة في النظام حتى الآن.'
                  : 'No recent service orders have been recorded yet.'
              )}
              variant="no-data"
              size="sm"
              withBackground={false}
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentOrders.map((order, i) => (
                <div
                  key={i}
                  className="px-5 py-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                      {order.customer_name?.charAt(0) || '#'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {order.customer_name}
                        </p>
                        {getStatusBadge(order.status)}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {order.service?.title ? (
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {order.service.title}
                            {order.description ? ' • ' : ''}
                          </span>
                        ) : null}
                        {order.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 ps-12 sm:ps-0">
                    <span className="text-xs font-mono text-slate-400 dark:text-slate-500" dir="ltr">
                      {new Date(order.created_at).toLocaleDateString('en-GB', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                    <Link
                      to="/admin/orders"
                      className="text-xs font-semibold text-slate-500 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                    >
                      {isAr ? 'التفاصيل' : 'Details'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
