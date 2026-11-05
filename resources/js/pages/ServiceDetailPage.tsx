import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { ServiceComparisonTable } from '../components/services/ServiceComparisonTable';
import { FAQSection } from '../components/sections/home/FAQSection';
import { getServicePageBySlug, SERVICE_PAGES_SSOT } from '../data/servicePages';
import { ApiClient } from '../lib/api';
import { BeforeAfterSlider } from '../components/common/BeforeAfterSlider';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

import { ServiceHero } from '../components/services/ServiceHero';
import { ServiceScope } from '../components/services/ServiceScope';
import { ServiceBenefits } from '../components/services/ServiceBenefits';
import { ServiceProcess } from '../components/services/ServiceProcess';
import { ServiceGallery } from '../components/services/ServiceGallery';
import { ServiceFinalCTA } from '../components/services/ServiceFinalCTA';
import { StickyMobileCTA } from '../components/services/StickyMobileCTA';
import { ServiceFAQ } from '../components/services/ServiceFAQ';

const SERVICE_BEFORE_AFTER_MAP: Record<
  string,
  { beforeImage: string; afterImage: string; beforeLabelAr: string; beforeLabelEn: string; afterLabelAr: string; afterLabelEn: string }
> = {
  electrical: {
    beforeImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=1200',
    afterImage: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=1200',
    beforeLabelAr: 'لوحة كهرباء وتوزيع أحمال تقليدي عشوائي',
    beforeLabelEn: 'Disorganized & Unsafe Conventional Wiring Panel',
    afterLabelAr: 'طبلون وتوزيع كهربائي منظم ومدروس هندسياً من أبو راما',
    afterLabelEn: 'Engineered & Certified Electrical Distribution Panel by Abu Rama Electric',
  },
  network: {
    beforeImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200',
    afterImage: 'https://images.unsplash.com/photo-1558036117-15d82a90b9b1?auto=format&fit=crop&q=80&w=1200',
    beforeLabelAr: 'تمديدات شبكات وسيرفرات عشوائية ومكشوفة',
    beforeLabelEn: 'Chaotic & Exposed Server Cabling Setup',
    afterLabelAr: 'كابينة فايبر وشبكات منظمة ومؤرخة باحترافية عالية',
    afterLabelEn: 'Structured, Labeled & High-Speed Fiber Rack Installation',
  },
  surveillance: {
    beforeImage: 'https://images.unsplash.com/photo-1508873696983-2df529a3c882?auto=format&fit=crop&q=80&w=1200',
    afterImage: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=1200',
    beforeLabelAr: 'كاميرات مراقبة بأسلاك ظاهرة وزوايا تغطية ناقصة',
    beforeLabelEn: 'Exposed Cabling & Blind-Spot Conventional Camera',
    afterLabelAr: 'نظام مراقبة IP 4K مخفي التمديدات وشامل التغطية الميدانية',
    afterLabelEn: 'Concealed 4K IP Surveillance System with Full Perimeter Coverage',
  },
  plumbing: {
    beforeImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=1200',
    afterImage: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=1200',
    beforeLabelAr: 'تمديدات مواسير تقليدية معرضة للكسر والتسربات',
    beforeLabelEn: 'Vulnerable & Leaky Conventional Plumbing Piping',
    afterLabelAr: 'تأسيس حراري معتمد ومختبر بالضغط عالي المتانة والسلامة',
    afterLabelEn: 'Pressure-Tested Thermal Piping System Complying with Codes',
  },
  lighting: {
    beforeImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=1200',
    afterImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200',
    beforeLabelAr: 'إنارة ساطعة وموزعة بطريقة تسبب الإجهاد البصري',
    beforeLabelEn: 'Harsh Glare & Unbalanced Room Lighting',
    afterLabelAr: 'إنارة معماريّة مخفية وذكية تبرز جمالية وراحة المكان',
    afterLabelEn: 'Architectural Smart Concealed Lighting & Mood Automation',
  },
  interior: {
    beforeImage: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&q=80&w=1200',
    afterImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200',
    beforeLabelAr: 'هيكل خام وتمديدات غير معالجة قبل تدخل أبو راما',
    beforeLabelEn: 'Raw Structural Shell & Unfinished Interiors',
    afterLabelAr: 'تشطيب ديكور داخلي فاخر ومطابق للمخطط الهندسي المعتمد',
    afterLabelEn: 'Luxury Architectural Interior Finish Complying with Blueprint',
  },
};

interface ServiceImage {
  id: number;
  image_path: string;
  url?: string;
  sort_order: number;
  is_primary: boolean;
}

interface ApiServiceData {
  id: number;
  title: string;
  slug?: string;
  category?: string;
  description: string;
  icon?: string;
  starting_price?: string | number;
  images?: ServiceImage[];
  includedItems?: string[];
  excludedItems?: string[];
  benefits?: { title: string; description: string; }[];
  processSteps?: { title: string; description: string; }[];
  stats?: { label: string; value: string; }[];
  faqs?: { question: string; answer: string; }[];
}

interface ProjectType {
  id: number | string;
  slug?: string;
  title: string;
  category: string;
  image_path: string | null;
  url?: string;
}

export const ServiceDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const ssotData = getServicePageBySlug(slug);
  const [apiData, setApiData] = useState<ApiServiceData | null>(null);
  const [loading, setLoading] = useState<boolean>(!ssotData);
  const [relatedProjects, setRelatedProjects] = useState<ProjectType[]>([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!slug) return;

    ApiClient.get<ApiServiceData>(`/services/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (res?.data) {
          if (res.data.images) {
            res.data.images.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
          }
          setApiData(res.data);
          
          // Fetch related projects
          ApiClient.get<ProjectType[]>('/projects').then(pRes => {
            const allProjects = pRes.data || [];
            const filtered = allProjects.filter(p => p.category === res.data.category || p.category === ssotData?.id);
            setRelatedProjects(filtered.slice(0, 3)); // show top 3
          }).catch(err => console.error("Error fetching projects", err));
        }
      })
      .catch((err) => {
        console.debug('Service not found in API, relying on SSOT dataset:', err?.message);
        if (ssotData) {
          ApiClient.get<ProjectType[]>('/projects').then(pRes => {
            const allProjects = pRes.data || [];
            const filtered = allProjects.filter(p => p.category === ssotData.id);
            setRelatedProjects(filtered.slice(0, 3));
          }).catch(e => console.error(e));
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug]);

  if (loading && !ssotData && !apiData) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 py-24 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">
            {isAr ? 'جاري تحميل تفاصيل الخدمة...' : 'Loading service details...'}
          </p>
        </div>
      </div>
    );
  }

  const titleText =
    ssotData && t(`home.detailedServices.cats.${ssotData.id}.title`) !== `home.detailedServices.cats.${ssotData.id}.title`
      ? t(`home.detailedServices.cats.${ssotData.id}.title`)
      : apiData?.title || (isAr ? 'خدمة هندسية متخصصة' : 'Specialized Engineering Service');

  const descText =
    ssotData && t(`home.detailedServices.cats.${ssotData.id}.items.0`) !== `home.detailedServices.cats.${ssotData.id}.items.0`
      ? (t(`home.detailedServices.cats.${ssotData.id}.items`, { returnObjects: true }) as string[]).join(' • ')
      : apiData?.description || t('serviceDetailPage.whyChooseSubtitle');

  const serviceIdOrTitle = apiData?.id ? String(apiData.id) : ssotData?.id || titleText;

  // SEO Schema
  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: titleText,
    description: descText,
    provider: {
      '@type': 'LocalBusiness',
      name: isAr ? 'أبو راما' : 'Abu Rama Electric',
      address: {
        '@type': 'PostalAddress',
        addressLocality: isAr ? 'جدة' : 'Jeddah',
        addressRegion: isAr ? 'جميع مناطق المملكة' : 'All Saudi Arabia Regions',
        addressCountry: 'SA',
      },
    },
    areaServed: [
      { '@type': 'AdministrativeArea', name: isAr ? 'جدة' : 'Jeddah' },
      { '@type': 'AdministrativeArea', name: isAr ? 'جميع مناطق المملكة' : 'All Saudi Arabia Regions' },
    ],
  };

  const handleRequestClick = () => {
    window.location.href = `/contact?service=${encodeURIComponent(serviceIdOrTitle)}`;
  };

  const heroImage = apiData?.images?.find(img => img.is_primary) || apiData?.images?.[0];
  const galleryImages = apiData?.images?.map(img => img.url || img.image_path).filter(Boolean) as string[] || [];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300 pb-20">
      <Helmet>
        <title>{`${titleText} | ${isAr ? 'أبو راما - جدة وجميع مناطق المملكة' : 'Abu Rama Electric - Jeddah & All Saudi Arabia Regions'}`}</title>
        <meta name="description" content={descText} />
        <link rel="canonical" href={window.location.href.split('?')[0]} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={window.location.href.split('?')[0]} />
        <meta property="og:title" content={`${titleText} | ${isAr ? 'أبو راما' : 'Abu Rama Electric'}`} />
        <meta property="og:description" content={descText} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${titleText} | ${isAr ? 'أبو راما' : 'Abu Rama Electric'}`} />
        <meta name="twitter:description" content={descText} />
        <meta
          name="keywords"
          content={`${titleText}, ${isAr ? 'جدة, جميع مناطق المملكة, جميع مناطق المملكة, أبو راما, مقاولات جدة, صيانة منازل جميع مناطق المملكة' : 'Jeddah, All Saudi Arabia Regions, All Saudi Arabia Regions, Abu Rama Electric, Contracting Jeddah'}`}
        />
        <script type="application/ld+json">{JSON.stringify(schemaData)}</script>
      </Helmet>

      <div className="container mx-auto px-4 max-w-7xl pt-28 pb-4">
        <Breadcrumbs 
          className="mb-0"
          items={[
            { name: t('serviceDetailPage.breadcrumbHome', 'الرئيسية'), url: '/' },
            { name: t('serviceDetailPage.breadcrumbServices', 'الخدمات'), url: '/services' },
            { name: titleText }
          ]} 
        />
      </div>

      <ServiceHero 
        title={titleText}
        shortDescription={descText}
        pricing={{ type: 'quote' }}
        media={{ heroImage: heroImage?.url || heroImage?.image_path }}
        stats={apiData?.stats || []}
        onRequestClick={handleRequestClick}
      />

      <ServiceScope 
        includedItems={apiData?.includedItems || []} 
        excludedItems={apiData?.excludedItems || []} 
      />

      <ServiceBenefits benefits={apiData?.benefits || []} />
      
      {galleryImages.length > 0 && <ServiceGallery gallery={galleryImages} />}

      <ServiceProcess processSteps={apiData?.processSteps || []} />

      <div className="container mx-auto px-4 max-w-5xl">
        <ServiceComparisonTable />

        {/* Interactive Before & After Field Showcase Section */}
        {(() => {
          const serviceKey = ssotData?.id || 'electrical';
          const baData = SERVICE_BEFORE_AFTER_MAP[serviceKey];
          if (!baData) return null;
          return (
            <section className="py-16 my-8 border-t border-gray-100 dark:border-gray-800">
              <div className="text-center max-w-3xl mx-auto mb-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-sm font-semibold mb-4 border border-amber-500/20">
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'المقارنة البصرية الميدانية' : 'Visual Field Verification'}</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-3">
                  {isAr ? 'شاهد الفرق الميداني (قبل وبعد تنفيذ هذه الخدمة)' : 'Visual Difference (Before & After Our Engineering Execution)'}
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base leading-relaxed">
                  {isAr
                    ? 'اسحب المقبض التفاعلي أدناه لمقارنة جودة وكفاءة العمل بين الأساليب العشوائية القديمة واحترافية مهندسي أبو راما.'
                    : 'Drag the interactive slider below to compare conventional hazardous methods against Abu Rama Electric certified engineering craftsmanship.'}
                </p>
              </div>

              <BeforeAfterSlider
                beforeImage={baData.beforeImage}
                afterImage={baData.afterImage}
                beforeLabel={isAr ? baData.beforeLabelAr : baData.beforeLabelEn}
                afterLabel={isAr ? baData.afterLabelAr : baData.afterLabelEn}
                beforeAlt={isAr ? baData.beforeLabelAr : baData.beforeLabelEn}
                afterAlt={isAr ? baData.afterLabelAr : baData.afterLabelEn}
              />
            </section>
          );
        })()}

        {/* Related Services */}
        <section className="py-16 my-8 border-t border-gray-100 dark:border-gray-800">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-3">
              {t('serviceDetailPage.relatedServicesTitle', 'خدمات وحلول ذات صلة')}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">
              {t('serviceDetailPage.relatedServicesSubtitle', 'اكتشف الخدمات التكاملية التي يطلبها عملاؤنا مع هذه الخدمة لتجهيز منشأتهم بالكامل.')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {(ssotData?.relatedCategoryKeys || ['electrical', 'network', 'surveillance']).map((relKey) => {
              const relPage = SERVICE_PAGES_SSOT.find((p) => p.id === relKey);
              if (!relPage || relPage.id === ssotData?.id) return null;
              const relTitle = t(`home.detailedServices.cats.${relPage.id}.title`);
              return (
                <Link
                  key={relPage.id}
                  to={`/services/${relPage.slug}`}
                  className="p-6 bg-gray-50 dark:bg-gray-800/50 hover:bg-amber-50/50 dark:hover:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 transition-all flex items-center justify-between group"
                >
                  <span className="font-bold text-gray-900 dark:text-white group-hover:text-amber-500 transition-colors text-right rtl:text-right ltr:text-left">
                    {relTitle}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center text-gray-400 group-hover:text-amber-500 transition-colors">
                    {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <section className="py-16 my-8 border-t border-gray-100 dark:border-gray-800">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-3">
                {isAr ? 'مشاريع منفذة ذات صلة' : 'Related Executed Projects'}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">
                {isAr ? 'تصفح بعض أعمالنا المرتبطة بهذه الخدمة' : 'Browse some of our works related to this service'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedProjects.map((project) => {
                let imgUrl = project.url || project.image_path;
                if (imgUrl && !imgUrl.startsWith('http')) {
                   const baseUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace('/api', '');
                   imgUrl = imgUrl.startsWith('/storage') ? `${baseUrl}${imgUrl}` : imgUrl;
                }
                
                return (
                  <Link
                    key={project.id}
                    to={`/portfolio/${project.slug}`}
                    className="group relative rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 h-64 bg-slate-100 dark:bg-slate-800 border border-gray-200 dark:border-gray-700 block"
                  >
                    {imgUrl ? (
                      <img src={imgUrl} alt={project.title} className="absolute inset-0 z-10 w-full h-full object-contain p-2 transition-transform duration-700 group-hover:scale-[1.02]" />
                    ) : (
                      <div className="absolute inset-0 w-full h-full flex items-center justify-center text-gray-400">بدون صورة</div>
                    )}
                    <div className="absolute inset-0 z-20 bg-gradient-to-t from-gray-950/90 via-gray-900/20 to-transparent opacity-80 transition-opacity duration-300 pointer-events-none"></div>
                    <div className="relative z-10 p-6 flex flex-col justify-end h-full">
                      <h3 className="text-lg font-bold text-white mb-2 leading-snug group-hover:text-amber-400 transition-colors line-clamp-2">
                        {project.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="text-center mt-8">
              <Link to="/portfolio" className="inline-flex items-center gap-2 text-amber-500 font-bold hover:text-amber-600 transition-colors">
                <span>{isAr ? 'عرض كافة المشاريع' : 'View all projects'}</span>
                {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </Link>
            </div>
          </section>
        )}

        {apiData?.faqs && apiData.faqs.length > 0 ? (
          <ServiceFAQ faqs={apiData.faqs} serviceTitle={titleText} />
        ) : (
          <FAQSection />
        )}
      </div>

      <ServiceFinalCTA 
        serviceTitle={titleText}
        onRequestClick={handleRequestClick}
      />

      <StickyMobileCTA 
        serviceTitle={titleText}
        onRequestClick={handleRequestClick}
      />
    </div>
  );
};

export default ServiceDetailPage;
