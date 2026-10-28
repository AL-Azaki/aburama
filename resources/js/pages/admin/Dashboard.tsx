import { useState, useEffect } from 'react';
import { 
  ShoppingCart, Briefcase, Wrench, ArrowUpRight, Clock, CheckCircle,
  PlusCircle, LayoutList, Plus, AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ApiClient } from '../../lib/api';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { Badge } from '../../components/ui/Badge';

interface DashboardStats {
  ordersCount: number;
  projectsCount: number;
  servicesCount: number;
  pendingOrdersCount: number;
  completedOrdersCount: number;
}

interface RecentOrder {
  status: 'new' | 'processing' | 'completed' | 'cancelled';
  customer_name: string;
  description: string;
  created_at: string;
  service?: {
    title: string;
  };
}

export default function AdminDashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats>({
    ordersCount: 0,
    projectsCount: 0,
    servicesCount: 0,
    pendingOrdersCount: 0,
    completedOrdersCount: 0
  });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await ApiClient.get<{ statistics: DashboardStats, recentOrders: RecentOrder[] }>('/dashboard/stats');
        setStats(res.data.statistics);
        setRecentOrders(res.data.recentOrders);
        setError(null);
      } catch (err) {
        console.error('Failed to load stats', err);
        setError(t('admin.overview.errorLoading', 'حدث خطأ أثناء تحميل بيانات لوحة التحكم.'));
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [t]);

  const cards = [
    { 
      title: t('admin.overview.pendingOrders', 'الطلبات قيد الانتظار'), 
      value: stats.pendingOrdersCount, 
      icon: Clock, 
      iconColor: 'text-amber-600 dark:text-amber-500', 
      iconBg: 'bg-amber-100/50 dark:bg-amber-500/10', 
      link: '/admin/orders' 
    },
    { 
      title: t('admin.overview.totalOrders', 'إجمالي الطلبات'), 
      value: stats.ordersCount, 
      icon: ShoppingCart, 
      iconColor: 'text-blue-600 dark:text-blue-500', 
      iconBg: 'bg-blue-100/50 dark:bg-blue-500/10', 
      link: '/admin/orders' 
    },
    { 
      title: t('admin.overview.completedOrders', 'الطلبات المكتملة'), 
      value: stats.completedOrdersCount, 
      icon: CheckCircle, 
      iconColor: 'text-emerald-600 dark:text-emerald-500', 
      iconBg: 'bg-emerald-100/50 dark:bg-emerald-500/10', 
      link: '/admin/orders' 
    },
    { 
      title: t('admin.overview.projects', 'المشاريع'), 
      value: stats.projectsCount, 
      icon: Briefcase, 
      iconColor: 'text-gray-600 dark:text-gray-400', 
      iconBg: 'bg-gray-100 dark:bg-gray-700/50', 
      link: '/admin/projects' 
    },
    { 
      title: t('admin.overview.services', 'الخدمات'), 
      value: stats.servicesCount, 
      icon: Wrench, 
      iconColor: 'text-gray-600 dark:text-gray-400', 
      iconBg: 'bg-gray-100 dark:bg-gray-700/50', 
      link: '/admin/services' 
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new': return <Badge variant="info" shape="pill" dot>{t('admin.orders.status.new', 'جديد')}</Badge>;
      case 'processing': return <Badge variant="warning" shape="pill" dot>{t('admin.orders.status.processing', 'قيد التنفيذ')}</Badge>;
      case 'completed': return <Badge variant="success" shape="pill">{t('admin.orders.status.completed', 'مكتمل')}</Badge>;
      case 'cancelled': return <Badge variant="danger" shape="pill">{t('admin.orders.status.cancelled', 'ملغي')}</Badge>;
      default: return <Badge variant="default" shape="pill">{status}</Badge>;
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
          title={t('admin.error', 'حدث خطأ')} 
          description={error} 
          variant="error"
          icon={<AlertCircle className="w-12 h-12 text-red-500" />}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <Helmet>
        <title>{t('admin.overview.title', 'لوحة التحكم')} | {t('admin.dashboard', 'لوحة الإدارة')}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={t('admin.overview.title', 'لوحة التحكم')}
      />
      
      {/* Stats Cards Grid - highly responsive, compact on mobile */}
      <section aria-label={t('admin.overview.statistics', 'الإحصائيات')}>
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {cards.map((card, i) => {
            const Icon = card.icon;
            return (
              <div 
                key={i} 
                className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-5 border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col group relative overflow-hidden hover:border-gray-300 dark:hover:border-gray-500 transition-colors"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-gray-500 dark:text-gray-400 font-medium text-xs sm:text-sm">{card.title}</span>
                  <div className={`p-2 rounded-lg shrink-0 ${card.iconBg} ${card.iconColor}`}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{card.value}</div>
                <Link 
                  to={card.link}
                  className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
                  aria-label={`${t('admin.overview.details', 'التفاصيل')} ${card.title}`}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Main layout: Recent Activity and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Activity Feed */}
        <section aria-label={t('admin.overview.recentActivity', 'الأنشطة الحديثة')} className="lg:col-span-2 flex flex-col space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
              {t('admin.overview.recentActivity', 'الأنشطة الحديثة')}
            </h2>
            <Link 
              to="/admin/orders" 
              className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors inline-flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-primary rounded-md px-1"
            >
              <span>{t('admin.overview.viewAll', 'عرض الكل')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 rtl:scale-x-[-1]" aria-hidden="true" />
            </Link>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden flex-1">
            {recentOrders.length === 0 ? (
              <EmptyState 
                title={t('admin.overview.noRecentActivity', 'لا توجد أنشطة حديثة')} 
                description={t('admin.overview.noRecentActivityDesc', 'لم يتم تسجيل أي طلبات أو أنشطة حديثة في النظام حتى الآن.')}
                variant="no-data" 
                size="sm" 
                withBackground={false} 
              />
            ) : (
              <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                {recentOrders.map((order, i) => (
                  <div key={i} className="p-4 sm:p-5 hover:bg-gray-50/50 dark:hover:bg-gray-700/20 transition-colors flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-center justify-between sm:justify-start gap-3">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {order.customer_name}
                        </p>
                        {getStatusBadge(order.status)}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                        {order.service?.title ? `${order.service.title} • ` : ''}{order.description}
                      </p>
                    </div>
                    <div className="text-xs font-medium text-gray-400 shrink-0 sm:text-end" dir="ltr">
                      {new Date(order.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Quick Actions */}
        <section aria-label={t('admin.overview.quickActions', 'إجراءات سريعة')} className="lg:col-span-1 flex flex-col space-y-4">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
              {t('admin.overview.quickActions', 'إجراءات سريعة')}
            </h2>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
            <Link 
              to="/admin/orders" 
              className="flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-gray-700 dark:text-gray-200 group first:rounded-t-xl last:rounded-b-xl border-b border-gray-50 dark:border-gray-700/50 last:border-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                <LayoutList className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="font-medium text-sm flex-1">{t('admin.overview.viewPendingOrders', 'عرض الطلبات قيد الانتظار')}</span>
              <ArrowUpRight className="w-4 h-4 text-gray-300 dark:text-gray-500 rtl:scale-x-[-1] group-hover:text-primary transition-colors" aria-hidden="true" />
            </Link>
            
            <Link 
              to="/admin/projects" 
              className="flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-gray-700 dark:text-gray-200 group first:rounded-t-xl last:rounded-b-xl border-b border-gray-50 dark:border-gray-700/50 last:border-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                <Plus className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="font-medium text-sm flex-1">{t('admin.overview.addNewProject', 'إضافة مشروع جديد')}</span>
              <ArrowUpRight className="w-4 h-4 text-gray-300 dark:text-gray-500 rtl:scale-x-[-1] group-hover:text-primary transition-colors" aria-hidden="true" />
            </Link>
            
            <Link 
              to="/admin/services" 
              className="flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-gray-700 dark:text-gray-200 group first:rounded-t-xl last:rounded-b-xl border-b border-gray-50 dark:border-gray-700/50 last:border-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="font-medium text-sm flex-1">{t('admin.overview.addNewService', 'إضافة خدمة جديدة')}</span>
              <ArrowUpRight className="w-4 h-4 text-gray-300 dark:text-gray-500 rtl:scale-x-[-1] group-hover:text-primary transition-colors" aria-hidden="true" />
            </Link>
          </div>
        </section>
        
      </div>
    </div>
  );
}
