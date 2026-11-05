import { useState, useEffect } from 'react';
import { getLandingPages } from '../../../lib/marketing/landingPages';
import { MousePointerClick, Copy, ExternalLink, Globe, Target, Wrench, Search, Briefcase, X } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { EmptyState } from '../../../components/shared/EmptyState';
import { ApiClient } from '../../../lib/api';
import { Loader } from '../../../components/ui/Loader';
import { Badge } from '../../../components/ui/Badge';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { AdminPageHeader } from '../../../components/admin/AdminPageHeader';

interface LandingPage {
  name: string;
  path: string;
  fullUrl: string;
}

interface Service {
  id: number;
  title: string;
  slug: string;
  category?: string;
  status: 'active' | 'inactive';
  created_at: string;
}

interface ProjectType {
  id: number | string;
  slug?: string;
  title: string;
  category: string;
  created_at: string;
}

export default function LandingPages() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';

  const [pages, setPages] = useState<LandingPage[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState('all');
  const [serviceSort, setServiceSort] = useState('newest');

  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectSearchTerm, setProjectSearchTerm] = useState('');
  const [projectCategoryFilter, setProjectCategoryFilter] = useState('all');
  const [projectSortFilter, setProjectSortFilter] = useState('newest');

  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      setLoadingProjects(true);
      const res = await ApiClient.get<ProjectType[]>('/projects');
      setProjects(res.data || []);
    } catch (error) {
      console.error('Failed to fetch projects', error);
      toast.error('فشل تحميل مشاريع معرض الأعمال');
    } finally {
      setLoadingProjects(false);
    }
  };

  const fetchServices = async () => {
    try {
      setLoadingServices(true);
      const res = await ApiClient.get<Service[]>('/services?all=true');
      setServices(res.data);
    } catch (error) {
      console.error('Failed to fetch services', error);
      toast.error('فشل تحميل خدمات الموقع');
    } finally {
      setLoadingServices(false);
    }
  };

  useEffect(() => {
    const { pages: fileNames } = getLandingPages();
    const baseUrl = window.location.origin;

    const generatedPages: LandingPage[] = [];

    for (const fileName of fileNames) {
      let routePath = `/${fileName.toLowerCase()}`;
      let displayName = fileName;

      if (fileName === 'Home') {
        routePath = '/';
        displayName = 'الرئيسية (Home)';
      } else if (fileName === 'BlogIndex') {
        routePath = '/blog';
        displayName = 'المدونة (Blog)';
      } else if (fileName === 'About') {
        displayName = 'من نحن (About)';
      } else if (fileName === 'Services') {
        displayName = 'الخدمات (Services)';
      } else if (fileName === 'Portfolio') {
        displayName = 'معرض الأعمال (Portfolio)';
      } else if (fileName === 'Contact') {
        displayName = 'اتصل بنا (Contact)';
      }

      generatedPages.push({
        name: displayName,
        path: routePath,
        fullUrl: `${baseUrl}${routePath}`,
      });
    }

    generatedPages.sort((a, b) => (a.path === '/' ? -1 : b.path === '/' ? 1 : 0));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPages(generatedPages);

    fetchServices();
    fetchProjects();
  }, []);

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success(
      isRtl ? 'تم نسخ الرابط بنجاح! جاهز للصقه في حملتك.' : 'URL copied to clipboard!'
    );
  };

  const handleUseInCampaign = (url: string) => {
    navigate(`/admin/marketing/url-builder?url=${encodeURIComponent(url)}`);
  };

  const filteredServices = services
    .filter((service) => {
      const matchesSearch = service.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || service.status === statusFilter;
      const matchesCategory = serviceCategoryFilter === 'all' || service.category === serviceCategoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    })
    .sort((a, b) => {
      if (serviceSort === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (serviceSort === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return 0;
    });

  const filteredProjects = projects
    .filter((project) => {
      const matchesSearch = project.title.toLowerCase().includes(projectSearchTerm.toLowerCase());
      const matchesCategory = projectCategoryFilter === 'all' || project.category === projectCategoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (projectSortFilter === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (projectSortFilter === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return 0;
    });

  const uniqueProjectCategories = Array.from(new Set(projects.map((p) => p.category).filter(Boolean))) as string[];
  const uniqueServiceCategories = Array.from(new Set(services.map((s) => s.category).filter(Boolean))) as string[];

  const renderActionButtons = (url: string) => (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button
        variant="primary"
        size="sm"
        onClick={() => handleUseInCampaign(url)}
        leftIcon={<Target className="w-3.5 h-3.5" />}
      >
        {isRtl ? 'استخدم في حملة' : 'Use in Campaign'}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => handleCopy(url)}
        leftIcon={<Copy className="w-3.5 h-3.5" />}
      >
        {isRtl ? 'نسخ' : 'Copy'}
      </Button>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
      >
        <ExternalLink className="w-3.5 h-3.5" />
        <span>{isRtl ? 'معاينة' : 'Preview'}</span>
      </a>
    </div>
  );

  return (
    <div className="space-y-8 pb-10">
      <Helmet>
        <title>{isRtl ? 'صفحات الهبوط | مركز التسويق' : 'Landing Pages | Marketing Center'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={isRtl ? 'صفحات الهبوط (Landing Pages)' : 'Destination Landing Pages'}
        description={
          isRtl
            ? 'تصفح روابط موقعك وصفحات الخدمات والمشاريع لاختيار الصفحة المناسبة لحملاتك الإعلانية.'
            : 'Browse static pages, service pages, and portfolio projects to build targeted UTM campaign links.'
        }
        icon={<MousePointerClick className="w-5 h-5" />}
        breadcrumbs={[
          { label: isRtl ? 'مركز التسويق' : 'Marketing Center', to: '/admin/marketing/overview' },
          { label: isRtl ? 'صفحات الهبوط' : 'Landing Pages' },
        ]}
      />

      {/* Section 1: Website Pages */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>{isRtl ? 'الصفحات الثابتة (Website Pages)' : 'Core Website Pages'}</span>
              <Badge variant="default" size="sm">
                {pages.length}
              </Badge>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
              {isRtl ? 'الصفحات الأساسية في موقعك.' : 'Primary static destinations across the public website.'}
            </p>
          </div>
        </div>

        {/* Mobile Cards (md:hidden) */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {pages.map((page, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{page.name}</p>
                  <a
                    href={page.fullUrl}
                    target="_blank"
                    rel="noreferrer"
                    dir="ltr"
                    className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate block hover:text-teal-600"
                  >
                    {page.fullUrl}
                  </a>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                {renderActionButtons(page.fullUrl)}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table (hidden md:block) */}
        <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5 font-semibold text-start">
                    {isRtl ? 'الصفحة (الاسم الودي)' : 'Page Name'}
                  </th>
                  <th className="py-3.5 px-4 font-semibold text-start">
                    {isRtl ? 'الرابط المباشر للمستخدمين (URL)' : 'Direct URL'}
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-end">{isRtl ? 'الإجراءات المتاحة' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {pages.map((page, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                          <Globe className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white">{page.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <a
                        href={page.fullUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors block max-w-md truncate"
                        dir="ltr"
                        title={page.fullUrl}
                      >
                        {page.fullUrl}
                      </a>
                    </td>
                    <td className="py-3.5 px-5 text-end">{renderActionButtons(page.fullUrl)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {pages.length === 0 && (
              <div className="p-8">
                <EmptyState
                  title={isRtl ? 'لا توجد صفحات هبوط' : 'No landing pages found'}
                  description={
                    isRtl
                      ? 'النظام يقوم بتحميل الصفحات المتاحة في موقعك.'
                      : 'System automatically discovers public pages.'
                  }
                  variant="no-data"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Service Landing Pages */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>{isRtl ? 'صفحات الخدمات (Service Landing Pages)' : 'Service Landing Pages'}</span>
              <Badge variant="default" size="sm">
                {filteredServices.length}
              </Badge>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
              {isRtl
                ? 'صفحات الخدمات الديناميكية الجاهزة للاستخدام في الحملات.'
                : 'Dynamic service pages ready for targeted ad campaigns.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full lg:w-auto">
            <Input
              type="text"
              placeholder={isRtl ? 'ابحث عن خدمة...' : 'Search service...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
              rightIcon={
                searchTerm ? (
                  <button type="button" onClick={() => setSearchTerm('')} className="text-slate-400">
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : undefined
              }
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: isRtl ? 'جميع الحالات' : 'All Statuses' },
                { value: 'active', label: isRtl ? 'منشور (Active)' : 'Active' },
                { value: 'inactive', label: isRtl ? 'غير منشور (Inactive)' : 'Inactive' },
              ]}
            />
            <Select
              value={serviceCategoryFilter}
              onChange={(e) => setServiceCategoryFilter(e.target.value)}
              options={[
                { value: 'all', label: isRtl ? 'جميع التصنيفات' : 'All Categories' },
                ...uniqueServiceCategories.map((cat) => ({ value: cat, label: cat })),
              ]}
            />
            <Select
              value={serviceSort}
              onChange={(e) => setServiceSort(e.target.value)}
              options={[
                { value: 'newest', label: isRtl ? 'الأحدث أولاً' : 'Newest First' },
                { value: 'oldest', label: isRtl ? 'الأقدم أولاً' : 'Oldest First' },
              ]}
            />
          </div>
        </div>

        {loadingServices ? (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-12 flex justify-center">
            <Loader usage="centered" size="lg" color="primary" />
          </div>
        ) : filteredServices.length === 0 ? (
          <EmptyState
            title={isRtl ? 'لا توجد خدمات' : 'No services found'}
            description={
              isRtl ? 'لم يتم العثور على خدمات مطابقة للبحث أو التصفية.' : 'No services match your current filters.'
            }
            variant="no-data"
          />
        ) : (
          <>
            {/* Mobile Cards (md:hidden) */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredServices.map((service) => {
                const serviceUrl = `${window.location.origin}/services/${service.slug}`;
                return (
                  <div
                    key={service.id}
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 dark:text-white">{service.title}</p>
                        <a
                          href={serviceUrl}
                          target="_blank"
                          rel="noreferrer"
                          dir="ltr"
                          className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate block mt-0.5"
                        >
                          {serviceUrl}
                        </a>
                      </div>
                      <Badge variant={service.status === 'active' ? 'success' : 'danger'} size="sm">
                        {service.status === 'active' ? (isRtl ? 'منشور' : 'Active') : isRtl ? 'غير منشور' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                      {renderActionButtons(serviceUrl)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (hidden md:block) */}
            <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-5 font-semibold text-start">{isRtl ? 'الخدمة' : 'Service'}</th>
                      <th className="py-3.5 px-4 font-semibold text-start">
                        {isRtl ? 'الرابط المباشر للمستخدمين (URL)' : 'Direct URL'}
                      </th>
                      <th className="py-3.5 px-4 font-semibold text-center">{isRtl ? 'تاريخ النشر' : 'Published'}</th>
                      <th className="py-3.5 px-5 font-semibold text-end">{isRtl ? 'الإجراءات المتاحة' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                    {filteredServices.map((service) => {
                      const serviceUrl = `${window.location.origin}/services/${service.slug}`;
                      return (
                        <tr
                          key={service.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                                <Wrench className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 dark:text-white block">{service.title}</span>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <Badge variant={service.status === 'active' ? 'success' : 'danger'} size="sm">
                                    {service.status === 'active'
                                      ? isRtl
                                        ? 'منشور'
                                        : 'Active'
                                      : isRtl
                                        ? 'غير منشور'
                                        : 'Inactive'}
                                  </Badge>
                                  {service.category && (
                                    <Badge variant="info" size="sm">
                                      {service.category}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <a
                              href={serviceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors block max-w-md truncate"
                              dir="ltr"
                              title={serviceUrl}
                            >
                              {serviceUrl}
                            </a>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="text-xs font-mono text-slate-500 dark:text-slate-400" dir="ltr">
                              {new Date(service.created_at).toLocaleDateString('en-GB')}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-end">{renderActionButtons(serviceUrl)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Section 3: Portfolio Landing Pages */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>{isRtl ? 'صفحات معرض الأعمال (Portfolio Projects)' : 'Portfolio Case Studies'}</span>
              <Badge variant="default" size="sm">
                {filteredProjects.length}
              </Badge>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
              {isRtl
                ? 'مشاريع معرض الأعمال التي يمكنك التسويق لها بشكل مباشر.'
                : 'Completed engineering projects available for direct campaign promotion.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full lg:w-auto">
            <Input
              type="text"
              placeholder={isRtl ? 'ابحث عن مشروع...' : 'Search project...'}
              value={projectSearchTerm}
              onChange={(e) => setProjectSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
              rightIcon={
                projectSearchTerm ? (
                  <button type="button" onClick={() => setProjectSearchTerm('')} className="text-slate-400">
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : undefined
              }
            />
            <Select
              value={projectCategoryFilter}
              onChange={(e) => setProjectCategoryFilter(e.target.value)}
              options={[
                { value: 'all', label: isRtl ? 'جميع التصنيفات' : 'All Categories' },
                ...uniqueProjectCategories.map((cat) => ({ value: cat, label: cat })),
              ]}
            />
            <Select
              value={projectSortFilter}
              onChange={(e) => setProjectSortFilter(e.target.value)}
              options={[
                { value: 'newest', label: isRtl ? 'الأحدث أولاً' : 'Newest First' },
                { value: 'oldest', label: isRtl ? 'الأقدم أولاً' : 'Oldest First' },
              ]}
            />
          </div>
        </div>

        {loadingProjects ? (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-12 flex justify-center">
            <Loader usage="centered" size="lg" color="primary" />
          </div>
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            title={isRtl ? 'لا توجد مشاريع' : 'No projects found'}
            description={
              isRtl ? 'لم يتم العثور على مشاريع مطابقة للبحث أو التصفية.' : 'No projects match your current filters.'
            }
            variant="no-data"
          />
        ) : (
          <>
            {/* Mobile Cards (md:hidden) */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredProjects.map((project) => {
                const projectUrl = `${window.location.origin}/portfolio/${project.slug}`;
                return (
                  <div
                    key={project.id}
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 dark:text-white">{project.title}</p>
                        <a
                          href={projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          dir="ltr"
                          className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate block mt-0.5"
                        >
                          {projectUrl}
                        </a>
                      </div>
                      <Badge variant="info" size="sm">
                        {project.category}
                      </Badge>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                      {renderActionButtons(projectUrl)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (hidden md:block) */}
            <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-5 font-semibold text-start">{isRtl ? 'المشروع' : 'Project'}</th>
                      <th className="py-3.5 px-4 font-semibold text-start">
                        {isRtl ? 'الرابط المباشر للمستخدمين (URL)' : 'Direct URL'}
                      </th>
                      <th className="py-3.5 px-4 font-semibold text-center">{isRtl ? 'تاريخ الإضافة' : 'Added'}</th>
                      <th className="py-3.5 px-5 font-semibold text-end">{isRtl ? 'الإجراءات المتاحة' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                    {filteredProjects.map((project) => {
                      const projectUrl = `${window.location.origin}/portfolio/${project.slug}`;
                      return (
                        <tr
                          key={project.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                                <Briefcase className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 dark:text-white block">{project.title}</span>
                                <Badge variant="info" size="sm" className="mt-1">
                                  {project.category}
                                </Badge>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <a
                              href={projectUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors block max-w-md truncate"
                              dir="ltr"
                              title={projectUrl}
                            >
                              {projectUrl}
                            </a>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="text-xs font-mono text-slate-500 dark:text-slate-400" dir="ltr">
                              {new Date(project.created_at).toLocaleDateString('en-GB')}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-end">{renderActionButtons(projectUrl)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
