import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ShieldCheck,
  Activity,
  HeartHandshake,
  Stethoscope,
  Users,
  CheckCircle2,
  ArrowRight,
  Brain,
  Sparkles,
  Phone,
  Mail,
  Clock,
  MapPin,
  Smile,
  ExternalLink
} from 'lucide-react';
import { APP_CONFIG } from '../config/constants';
import {
  SEO_CONFIG,
  buildMedicalClinicSchema,
  buildPhysicianSchema,
  buildBreadcrumbSchema,
  buildWebPageSchema
} from '../config/seoConfig';
import { SeoHead } from '../components/seo/SeoHead';
import { trackPhoneClick, trackDirectionsClick } from '../utils/analytics';

export const AboutPage = () => {
  const pageTitle = 'About Bharti Neuropsychiatry Clinic, Bhusawal | Dr. Parag Keshav Mahajan';
  const pageDescription =
    'Learn about Bharti Neuropsychiatry Clinic (The Mind Solutions Center & Clinic) in Bhusawal, Maharashtra, led by Dr. Parag Keshav Mahajan (MBBS, DNB, DPM, MA). Confidential neuropsychiatric care and OPD timings.';

  return (
    <div className="space-y-8 pb-12 bg-[#F4F7FA] min-h-screen text-[#0F2C3D]">
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        path="/about"
        lang="en"
        jsonLd={[
          buildMedicalClinicSchema(),
          buildPhysicianSchema(),
          buildWebPageSchema({ title: pageTitle, description: pageDescription, path: '/about', type: 'AboutPage' }),
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'About Clinic', path: '/about' }
          ])
        ]}
      />

      {/* Header Banner in Deep Clinical Navy-Teal */}
      <section className="relative bg-[#0F2C3D] bg-gradient-to-br from-[#0B2536] via-[#123B52] to-[#0E5666] text-white py-9 sm:py-11 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-4xl mx-auto relative z-10 text-center space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-bold tracking-wide backdrop-blur-sm">
            <Building2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span>Dedicated Neuropsychiatry Center in Bhusawal</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            About {APP_CONFIG.HOSPITAL_NAME}
          </h1>
          <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-medium">
            {APP_CONFIG.SUB_BRAND} &bull; <em className="not-italic text-[#FCD34D]">"{APP_CONFIG.TAGLINE}"</em>
          </p>
        </div>
      </section>

      {/* Doctor & Clinic Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">

          {/* Left Column: Easy to Understand Intro */}
          <div className="lg:col-span-7 space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D7A7E] bg-[#E6F4F4] px-3 py-1 rounded-full border border-[#0D7A7E]/20">
              Meet Dr. Parag Mahajan
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2C3D] tracking-tight leading-snug">
              Compassionate Mental Healthcare & Neuropsychiatry in Bhusawal
            </h2>
            <p className="text-[#52717A] text-sm sm:text-base leading-relaxed font-medium">
              At <strong>{APP_CONFIG.HOSPITAL_NAME}</strong>, we believe every person's mental health matters. Mental health struggles like stress, worry, sleep issues, or sadness are very real medical conditions, and you don't have to suffer in silence.
            </p>
            <p className="text-[#52717A] text-xs sm:text-sm leading-relaxed">
              Led by <strong>{APP_CONFIG.DOCTOR_NAME}</strong> ({APP_CONFIG.DOCTOR_NAME_MARATHI}), our clinic provides scientific medical evaluation, respectful counseling, and standardized psychological testing in a safe, completely confidential environment.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#00BFA6] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-[#153C47]">100% Confidential</h3>
                  <p className="text-[11px] text-[#52717A] mt-0.5 font-medium">All discussions and medical records are kept strictly private.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-start gap-3">
                <HeartHandshake className="w-5 h-5 text-[#FF684A] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-[#153C47]">Compassionate Care</h3>
                  <p className="text-[11px] text-[#52717A] mt-0.5 font-medium">We listen with patience, respect, and zero judgment.</p>
                </div>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                to="/doctor/dr-parag-keshav-mahajan"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#0D7A7E] hover:bg-[#0A6266] transition shadow-sm"
              >
                <span>View Dr. Parag Keshav Mahajan Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-[#0F2C3D] bg-white hover:bg-slate-50 border border-slate-200 transition"
              >
                <span>Explore Clinic Services</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Doctor Card */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <div className="p-1 bg-white rounded-xl border border-slate-200/80 shadow-sm shrink-0">
                <img
                  src="/logo.png"
                  alt="The Mind Solutions Center & Clinic"
                  className="h-12 w-auto object-contain rounded-lg"
                />
              </div>
              <div>
                <span className="text-[10px] uppercase font-extrabold text-[#008e7b] tracking-wider block">Official Center</span>
                <h4 className="text-xs font-bold text-[#153C47]">{APP_CONFIG.SUB_BRAND}</h4>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-[#00BFA6] text-white flex items-center justify-center shadow-md shrink-0">
                <Stethoscope className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#153C47]">{APP_CONFIG.DOCTOR_NAME}</h3>
                <p className="text-sm font-bold text-[#FF684A]">{APP_CONFIG.DOCTOR_NAME_MARATHI}</p>
                <p className="text-xs text-[#008e7b] font-semibold">{APP_CONFIG.DOCTOR_ROLE}</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-[#52717A] font-medium">Qualifications:</span>
                <strong className="text-[#153C47] font-bold">{APP_CONFIG.DOCTOR_QUALIFICATIONS}</strong>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-[#52717A] font-medium">Reg. Number:</span>
                <strong className="text-[#153C47] font-bold">{APP_CONFIG.DOCTOR_REG_NO}</strong>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-[#52717A] font-medium">Clinic Timings:</span>
                <strong className="text-[#153C47] font-bold">10 AM – 1 PM (Daily)</strong>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[#52717A] font-medium">Closed Days:</span>
                <strong className="text-rose-600 font-bold">Sat & Tue Closed</strong>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#fff1ee] border border-[#FF684A]/30 text-xs text-[#153C47] space-y-1">
              <p className="font-bold text-[#FF684A] flex items-center gap-1.5">
                <Phone className="w-4 h-4" />
                <span>Call for Appointments:</span>
              </p>
              <p className="text-base font-extrabold text-[#153C47]">
                {APP_CONFIG.PHONE_DISPLAY}
              </p>
              <p className="text-[11px] text-[#52717A]">
                संध्याकाळी अपॉइंटमेंट साठी मो.नं.वर संपर्क करावा.
              </p>
            </div>

            <div className="pt-1">
              <a
                href={`tel:${APP_CONFIG.PHONE}`}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold text-white bg-[#FF684A] hover:bg-[#e85538] transition shadow-md hover:scale-105 transform active:scale-95"
              >
                <Phone className="w-4 h-4" />
                <span>Call Clinic Now</span>
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* Address & Visiting Card Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#008e7b] bg-[#E5F8F4] px-3 py-1 rounded-full">
              Clinic Location
            </span>
            <h3 className="text-lg font-extrabold text-[#153C47]">
              {APP_CONFIG.ADDRESS}
            </h3>
            <p className="text-xs text-[#52717A] font-medium">
              {APP_CONFIG.ADDRESS_MARATHI}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={SEO_CONFIG.GOOGLE_MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackDirectionsClick('about_location_strip')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-bold text-[#0F2C3D] bg-[#F4F7FA] hover:bg-slate-200/70 border border-slate-200 transition"
            >
              <MapPin className="w-4 h-4 text-[#0D7A7E]" />
              <span>Google Maps Directions</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold text-white bg-[#00BFA6] hover:bg-[#00a892] transition shadow-md"
            >
              <span>Contact Clinic</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
