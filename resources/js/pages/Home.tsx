import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import api, { ApiClient } from '../lib/api';

import { HeroSection } from '../components/sections/home/HeroSection';
import { ServicesSection } from '../components/sections/home/ServicesSection';
import { ProcessSection } from '../components/sections/home/ProcessSection';
import { ProjectsSection, type ProjectType } from '../components/sections/home/ProjectsSection';
import { TestimonialsSection, type TestimonialType } from '../components/sections/home/TestimonialsSection';
import { FeaturesSection } from '../components/sections/home/FeaturesSection';
import { EmergencyCTA } from '../components/sections/home/EmergencyCTA';
import { ReviewModal } from '../components/sections/home/ReviewModal';
import { FAQSection } from '../components/sections/home/FAQSection';

export default function Home() {
  const { t } = useTranslation();
  
  // Projects State
  const [projects, setProjects] = useState<ProjectType[]>(() => {
    const cached = localStorage.getItem('home_projects');
    return cached ? JSON.parse(cached) : [];
  });
  const [loadingProjects, setLoadingProjects] = useState(!projects.length);

  // Testimonials State
  const [testimonials, setTestimonials] = useState<TestimonialType[]>(() => {
    const cached = localStorage.getItem('home_testimonials');
    return cached ? JSON.parse(cached) : [];
  });
  const [loadingTestimonials, setLoadingTestimonials] = useState(!testimonials.length);

  // Review Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Fetch Projects
    ApiClient.get<ProjectType[]>('/projects')
      .then(res => {
        const latestProjects = res.data.slice(0, 8);
        setProjects(latestProjects);
        localStorage.setItem('home_projects', JSON.stringify(latestProjects));
        setLoadingProjects(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingProjects(false);
      });

    // Fetch Approved Testimonials
    api.get('/testimonials')
      .then(response => {
        setTestimonials(response.data);
        localStorage.setItem('home_testimonials', JSON.stringify(response.data));
        setLoadingTestimonials(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingTestimonials(false);
      });
  }, []);

  return (
    <div className="flex flex-col min-h-screen dark:bg-gray-900 transition-colors duration-300">
      <Helmet>
        <title>
          {t('home.title')} | كهرباء وشبكات ومنازل ذكية في جدة | أبو راما
        </title>
        <meta
          name="description"
          content={
            "أبو راما لتنفيذ وصيانة الأعمال الكهربائية والشبكات والمنازل الذكية في جدة. نخدم أبحر الشمالية والجنوبية، الشاطئ، المحمدية، المرجان وأحياء شمال جدة بمعاينة واضحة وتنفيذ منظم وتفاصيل مكتوبة."
          }
        />
        <meta
          name="keywords"
          content={t(
            'home.keywords',
            'أبو راما جدة, كهربائي جدة, تأسيس كهرباء فلل جدة, شبكات وألياف ضوئية جدة, منزل ذكي جدة, كاميرات مراقبة جدة, كهربائي أبحر الشمالية, كهربائي أبحر الجنوبية, كهربائي الشاطئ, كهربائي المحمدية'
          )}
        />
        <link rel="canonical" href={`${window.location.origin}/`} />
        <meta property="og:title" content="أبو راما | كهرباء وشبكات ومنازل ذكية في جدة" />
        <meta property="og:description" content="حلول كهربائية وتقنية للمنازل والمنشآت في جدة، من أبحر إلى الشاطئ والمحمدية والمرجان." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${window.location.origin}/`} />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>
      
      <HeroSection />

      <ServicesSection />

      <ProcessSection />

      <ProjectsSection projects={projects} loading={loadingProjects} />

      <TestimonialsSection
        testimonials={testimonials}
        loading={loadingTestimonials}
        onOpenModal={() => setIsModalOpen(true)}
      />

      <FAQSection />

      <FeaturesSection />

      <EmergencyCTA />

      <ReviewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
