import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, Clock, Phone, Stethoscope, ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '../config/constants';
import { HEALTH_ARTICLES } from '../data/healthArticlesData';
import { CONDITION_LINKS as CONDITION_PAGES } from '../data/seoConditionLinks';
import { buildBreadcrumbSchema, buildWebPageSchema } from '../config/seoConfig';
import { SeoHead } from '../components/seo/SeoHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { trackPhoneClick } from '../utils/analytics';

export const HealthInfoHubPage = () => {
  const breadcrumbItems = [
    { name: 'Home', path: '/' },
    { name: 'Health Information', path: '/health-info' }
  ];

  const pageTitle = 'Mental Health Information & Patient Guides | Bharti Neuropsychiatry Clinic, Bhusawal';
  const pageDescription =
    'Educational mental health guides in English and Marathi on depression, anxiety, OCD, schizophrenia, bipolar disorder, child mental health, de-addiction, and psychiatric consultations in Bhusawal.';

  return (
    <div className="space-y-8 pb-12 bg-[#F4F7FA] min-h-screen text-[#0F2C3D]">
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        path="/health-info"
        lang="en"
        jsonLd={[
          buildWebPageSchema({
            title: pageTitle,
            description: pageDescription,
            path: '/health-info',
            type: 'CollectionPage'
          }),
          buildBreadcrumbSchema(breadcrumbItems)
        ]}
      />

      {/* Hero Header */}
      <section className="relative bg-[#0F2C3D] bg-gradient-to-br from-[#0B2536] via-[#123B52] to-[#0E5666] text-white py-9 sm:py-11 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-6xl mx-auto space-y-4">
          <Breadcrumbs items={breadcrumbItems} light />
          <div className="max-w-3xl space-y-2.5 pt-1">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white">
              <BookOpen className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>Patient Education &amp; Mental Health Awareness</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Mental Health Information &amp; Patient Guides
            </h1>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
              Clear, respectful awareness guides in English and Marathi to help patients and families in Bhusawal and nearby areas understand mental health concerns and prepare for psychiatric consultations.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Responsibility Notice */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 border-l-4 border-l-[#0D7A7E] shadow-sm flex items-start gap-3 text-xs text-slate-600">
          <ShieldCheck className="w-5 h-5 text-[#0D7A7E] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[#0F2C3D]">Patient Education Notice:</strong> These articles are prepared for general mental health awareness and do not substitute for a personal medical diagnosis or emergency care. Formal clinical sign-off by Medical Director {APP_CONFIG.DOCTOR_NAME} is maintained as part of clinic review workflow.
          </p>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2C3D]">
          Educational Guides ({HEALTH_ARTICLES.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {HEALTH_ARTICLES.map((article) => (
            <article
              key={article.slug}
              className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E6F4F4] text-[#0D7A7E] font-bold">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                    <Clock className="w-3 h-3" />
                    {article.readingTime}
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-[#0F2C3D] leading-snug">
                  <Link to={`/health-info/${article.slug}`} className="hover:text-[#0D7A7E] transition">
                    {article.title}
                  </Link>
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {article.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to={`/health-info/${article.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D7A7E] hover:underline"
                >
                  <span>{article.lang === 'mr' ? 'संपूर्ण लेख वाचा' : 'Read Guide'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Condition Service Directory Links */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F2C3D]">
                Explore Condition &amp; Service Pages
              </h2>
              <p className="text-xs text-slate-600">
                Detailed clinic service pages for mental health evaluations in Bhusawal.
              </p>
            </div>
            <a
              href={`tel:${APP_CONFIG.PHONE}`}
              onClick={() => trackPhoneClick('health_info_hub_cta')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0F2C3D] text-white text-xs font-bold self-start sm:self-auto"
            >
              <Phone className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>Call {APP_CONFIG.PHONE_DISPLAY}</span>
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            {CONDITION_PAGES.map((c) => (
              <Link
                key={c.slug}
                to={`/services/${c.slug}`}
                className="px-3 py-1.5 rounded-full bg-[#F4F7FA] hover:bg-[#E6F4F4] border border-slate-200 text-xs font-semibold text-[#0F2C3D] hover:text-[#0D7A7E] transition"
              >
                {c.name}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-bold">
            <Link to="/doctor/dr-parag-keshav-mahajan" className="inline-flex items-center gap-1.5 text-[#0D7A7E] hover:underline">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Dr. Parag Keshav Mahajan Profile</span>
            </Link>
            <Link to="/assessments" className="text-[#0F2C3D] hover:underline">
              Psychological Assessments &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HealthInfoHubPage;
