import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Stethoscope,
  CheckCircle2,
  AlertCircle,
  Phone,
  MapPin,
  Clock,
  Video,
  ArrowRight,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  BookOpen
} from 'lucide-react';
import { APP_CONFIG } from '../config/constants';
import {
  SEO_CONFIG,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebPageSchema
} from '../config/seoConfig';
import { getConditionBySlug, CONDITION_PAGES } from '../data/seoConditionsData';
import { SeoHead } from '../components/seo/SeoHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { NotFoundPage } from './NotFoundPage';
import { trackPhoneClick, trackDirectionsClick } from '../utils/analytics';

export const ConditionDetailPage = () => {
  const { slug } = useParams();
  const condition = getConditionBySlug(slug);

  if (!condition) {
    return <NotFoundPage />;
  }

  const pagePath = `/services/${condition.slug}`;
  const breadcrumbItems = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: condition.name, path: pagePath }
  ];

  const relatedConditions = condition.relatedSlugs
    .map((s) => CONDITION_PAGES.find((c) => c.slug === s))
    .filter(Boolean);

  return (
    <div className="space-y-8 pb-12 bg-[#F4F7FA] min-h-screen text-[#0F2C3D]">
      <SeoHead
        title={condition.seoTitle}
        description={condition.seoDescription}
        path={pagePath}
        lang="en"
        ogType="article"
        jsonLd={[
          buildWebPageSchema({
            title: condition.seoTitle,
            description: condition.seoDescription,
            path: pagePath,
            type: 'MedicalWebPage'
          }),
          buildBreadcrumbSchema(breadcrumbItems),
          ...(condition.faqs?.length ? [buildFaqSchema(condition.faqs)] : [])
        ]}
      />

      {/* Header Banner */}
      <section className="relative bg-[#0F2C3D] bg-gradient-to-br from-[#0B2536] via-[#123B52] to-[#0E5666] text-white py-9 sm:py-11 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-6xl mx-auto space-y-4">
          <Breadcrumbs items={breadcrumbItems} light />

          <div className="space-y-3 pt-1 max-w-4xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white">
              <Stethoscope className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>{condition.badge} &bull; Bhusawal</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {condition.h1}
            </h1>
            <p className="text-sm sm:text-base font-bold text-[#FCD34D]">
              {condition.nameMarathi}
            </p>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
              {condition.intro}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`tel:${APP_CONFIG.PHONE}`}
                onClick={() => trackPhoneClick(`condition_${condition.slug}_hero`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D7A7E] hover:bg-[#0A6266] text-white text-xs font-bold shadow-sm transition"
              >
                <Phone className="w-4 h-4 text-[#5EEAD4]" />
                <span>Call Clinic: {APP_CONFIG.PHONE_DISPLAY}</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold transition"
              >
                <span>Request Consultation Info</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <article className="lg:col-span-8 space-y-6">
          {/* Urgent Safety Note (when present, e.g., Depression) */}
          {condition.urgentNote && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-extrabold">Important Safety Note</p>
                <p className="leading-relaxed">{condition.urgentNote}</p>
              </div>
            </div>
          )}

          {/* Marathi Overview Callout */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 border-l-4 border-l-[#0D7A7E] shadow-sm space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D7A7E]">
              मराठी सारांश (Marathi Overview)
            </span>
            <p className="text-sm text-slate-700 font-medium leading-relaxed">
              {condition.introMarathi}
            </p>
          </div>

          {/* Common Signs & Symptoms */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <h2 className="text-xl font-extrabold text-[#0F2C3D]">
              Common Signs &amp; Experiences
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              The points below describe commonly reported signs for general awareness. Having one or more of these signs is <strong>not a medical diagnosis</strong>—only a qualified clinician can assess your individual health picture.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {condition.signs.map((sign, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-1" />
                  <span className="leading-relaxed">{sign}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* When Professional Evaluation May Be Helpful */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-3">
            <h2 className="text-xl font-extrabold text-[#0F2C3D]">
              When Professional Evaluation May Be Helpful
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {condition.whenToSeekHelp}
            </p>
          </div>

          {/* How Psychiatric Consultation Works */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <h2 className="text-xl font-extrabold text-[#0F2C3D]">
              How Consultation Works at {APP_CONFIG.CLINIC_NAME}
            </h2>
            <ol className="space-y-3 text-sm text-slate-700">
              {condition.consultationProcess.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#E6F4F4] text-[#0D7A7E] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <h3 className="text-sm font-extrabold text-[#0F2C3D]">Relevant Clinic Services</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {condition.relatedServices.map((svc, idx) => (
                  <li key={idx} className="p-2.5 rounded-xl bg-[#F4F7FA] border border-slate-200/80 font-semibold flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0D7A7E] shrink-0" />
                    <span>{svc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* FAQs */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <h2 className="text-xl font-extrabold text-[#0F2C3D] flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#0D7A7E]" />
              <span>Frequently Asked Questions</span>
            </h2>
            <div className="space-y-3">
              {condition.faqs.map((faq, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200/80 space-y-1.5">
                  <h3 className="text-sm font-extrabold text-[#0F2C3D]">{faq.q}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Reliable Medical References & Editorial Notice */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-3 text-xs text-slate-600">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-[#0F2C3D]">Medical Information Disclaimer &amp; Review Status</p>
                <p className="leading-relaxed">
                  This page provides general educational information for patients and families in Bhusawal and surrounding areas. It is not intended as a diagnosis, emergency advice, or guarantee of treatment outcome. Clinical content review by Medical Director {APP_CONFIG.DOCTOR_NAME} ({APP_CONFIG.DOCTOR_QUALIFICATIONS}) should be confirmed before treating educational copy as formal clinical publication.
                </p>
              </div>
            </div>
            {condition.references?.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-1">
                <p className="font-bold text-[#0F2C3D]">Public Health References:</p>
                <ul className="space-y-1">
                  {condition.references.map((ref, idx) => (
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
        </article>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Doctor & Appointment CTA */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 border-t-4 border-t-[#0D7A7E] shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#0D7A7E] text-white flex items-center justify-center shrink-0">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D7A7E]">Consulting Psychiatrist</p>
                <Link to="/doctor/dr-parag-keshav-mahajan" className="text-sm font-extrabold text-[#0F2C3D] hover:text-[#0D7A7E]">
                  {APP_CONFIG.DOCTOR_NAME}
                </Link>
                <p className="text-[11px] text-slate-500 font-semibold">{APP_CONFIG.DOCTOR_QUALIFICATIONS}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-0.5" />
                <span>{APP_CONFIG.ADDRESS}</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0F2C3D]">OPD: 10 AM – 1 PM</strong> (Sat &amp; Tue Closed)
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Video className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-0.5" />
                <span>In-person OPD &amp; Video Consultations available</span>
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <a
                href={`tel:${APP_CONFIG.PHONE}`}
                onClick={() => trackPhoneClick(`condition_${condition.slug}_sidebar`)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0F2C3D] hover:bg-[#163d54] text-white text-xs font-bold transition shadow-sm"
              >
                <Phone className="w-4 h-4 text-[#5EEAD4]" />
                <span>Call {APP_CONFIG.PHONE_DISPLAY}</span>
              </a>
              <a
                href={SEO_CONFIG.GOOGLE_MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackDirectionsClick(`condition_${condition.slug}_sidebar`)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-[#0F2C3D] text-xs font-bold transition"
              >
                <MapPin className="w-4 h-4 text-[#0D7A7E]" />
                <span>Google Maps Directions</span>
              </a>
              <Link
                to="/doctor/dr-parag-keshav-mahajan"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-[#0D7A7E] hover:underline"
              >
                <span>View Full Doctor Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Related Condition Pages */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-[#0F2C3D]">Related Care Areas</h3>
            <ul className="space-y-2">
              {relatedConditions.map((rel) => (
                <li key={rel.slug}>
                  <Link
                    to={`/services/${rel.slug}`}
                    className="p-3 rounded-xl bg-[#F4F7FA] hover:bg-[#E6F4F4] border border-slate-200/80 flex items-center justify-between gap-2 text-xs font-bold text-[#0F2C3D] hover:text-[#0D7A7E] transition"
                  >
                    <span>{rel.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/health-info"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D7A7E] hover:underline pt-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Explore Mental Health Guides &rarr;</span>
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default ConditionDetailPage;
