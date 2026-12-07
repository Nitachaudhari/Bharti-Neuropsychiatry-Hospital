import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Phone,
  Stethoscope,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';
import { APP_CONFIG } from '../config/constants';
import { getArticleBySlug, HEALTH_ARTICLES } from '../data/healthArticlesData';
import { CONDITION_LINKS } from '../data/seoConditionLinks';
import { SEO_CONFIG, buildCanonicalUrl, buildBreadcrumbSchema } from '../config/seoConfig';
import { SeoHead } from '../components/seo/SeoHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { NotFoundPage } from './NotFoundPage';
import { trackPhoneClick } from '../utils/analytics';

export const HealthArticlePage = () => {
  const { slug } = useParams();
  const article = getArticleBySlug(slug);

  if (!article) {
    return <NotFoundPage />;
  }

  const pagePath = `/health-info/${article.slug}`;
  const relatedCondition = CONDITION_LINKS.find((c) => c.slug === article.relatedServiceSlug) || null;
  const otherArticles = HEALTH_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 4);

  const breadcrumbItems = [
    { name: 'Home', path: '/' },
    { name: 'Health Information', path: '/health-info' },
    { name: article.title, path: pagePath }
  ];

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.seoDescription,
    inLanguage: article.lang === 'mr' ? 'mr-IN' : 'en-IN',
    mainEntityOfPage: buildCanonicalUrl(pagePath),
    image: SEO_CONFIG.DEFAULT_OG_IMAGE,
    publisher: {
      '@type': 'Organization',
      name: SEO_CONFIG.OFFICIAL_LEGAL_NAME,
      logo: {
        '@type': 'ImageObject',
        url: SEO_CONFIG.DEFAULT_OG_IMAGE
      }
    }
  };

  return (
    <div className="space-y-8 pb-12 bg-[#F4F7FA] min-h-screen text-[#0F2C3D]">
      <SeoHead
        title={article.seoTitle}
        description={article.seoDescription}
        path={pagePath}
        lang={article.lang || 'en'}
        ogType="article"
        jsonLd={[articleSchema, buildBreadcrumbSchema(breadcrumbItems)]}
      />

      {/* Hero Header */}
      <section className="relative bg-[#0F2C3D] bg-gradient-to-br from-[#0B2536] via-[#123B52] to-[#0E5666] text-white py-9 sm:py-11 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-5xl mx-auto space-y-4">
          <Breadcrumbs items={breadcrumbItems} light />
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 font-bold">
                <BookOpen className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span>{article.category}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>{article.readingTime}</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {article.title}
            </h1>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-3xl">
              {article.summary}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <article className="lg:col-span-8 space-y-5">
          {article.sections.map((sec, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F2C3D]">
                {sec.heading}
              </h2>
              {sec.body && (
                <p className="text-sm text-slate-700 leading-relaxed">{sec.body}</p>
              )}
              {sec.bullets && (
                <ul className="space-y-2 text-sm text-slate-700">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-1" />
                      <span className="leading-relaxed">{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {/* Related Service CTA */}
          {relatedCondition && (
            <div className="bg-[#E6F4F4] rounded-2xl p-5 border border-[#0D7A7E]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D7A7E]">
                  Related Clinic Service
                </p>
                <h3 className="text-base font-extrabold text-[#0F2C3D]">{relatedCondition.name}</h3>
                <p className="text-xs text-slate-700">
                  Read how consultation works at {APP_CONFIG.CLINIC_NAME}, Bhusawal.
                </p>
              </div>
              <Link
                to={`/services/${relatedCondition.slug}`}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0D7A7E] hover:bg-[#0A6266] text-white text-xs font-bold shrink-0 transition"
              >
                <span>View Service Page</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Medical Disclaimer & References */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-3 text-xs text-slate-600">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-[#0F2C3D]">Medical Disclaimer &amp; Clinical Review Notice</p>
                <p className="leading-relaxed">
                  This educational guide is for general awareness only and is not a self-diagnosis tool or substitute for professional psychiatric advice. Formal clinical review by Medical Director {APP_CONFIG.DOCTOR_NAME} ({APP_CONFIG.DOCTOR_QUALIFICATIONS}) should be verified before publishing clinical reviewer sign-off dates.
                </p>
              </div>
            </div>
            {article.references?.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-1">
                <p className="font-bold text-[#0F2C3D]">References:</p>
                <ul className="space-y-1">
                  {article.references.map((ref, idx) => (
                    <li key={idx}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#0D7A7E] hover:underline font-medium"
                      >
                        <span>{ref.label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Link
            to="/health-info"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2C3D] hover:text-[#0D7A7E]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Mental Health Guides</span>
          </Link>
        </article>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 border-t-4 border-t-[#0D7A7E] shadow-sm space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0D7A7E] text-white flex items-center justify-center shrink-0">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D7A7E]">Need Consultation?</p>
                <Link to="/doctor/dr-parag-keshav-mahajan" className="text-sm font-extrabold text-[#0F2C3D] hover:text-[#0D7A7E]">
                  {APP_CONFIG.DOCTOR_NAME}
                </Link>
                <p className="text-[11px] text-slate-500 font-semibold">{APP_CONFIG.DOCTOR_QUALIFICATIONS}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              In-person OPD at Bhusawal (10 AM – 1 PM, Sat &amp; Tue closed) and Video Consultations available.
            </p>
            <a
              href={`tel:${APP_CONFIG.PHONE}`}
              onClick={() => trackPhoneClick(`article_${article.slug}_sidebar`)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0F2C3D] hover:bg-[#163d54] text-white text-xs font-bold transition"
            >
              <Phone className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>Call {APP_CONFIG.PHONE_DISPLAY}</span>
            </a>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-[#0F2C3D]">More Guides</h3>
            <ul className="space-y-2">
              {otherArticles.map((other) => (
                <li key={other.slug}>
                  <Link
                    to={`/health-info/${other.slug}`}
                    className="block p-3 rounded-xl bg-[#F4F7FA] hover:bg-[#E6F4F4] border border-slate-200/80 text-xs font-bold text-[#0F2C3D] hover:text-[#0D7A7E] transition"
                  >
                    {other.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default HealthArticlePage;
