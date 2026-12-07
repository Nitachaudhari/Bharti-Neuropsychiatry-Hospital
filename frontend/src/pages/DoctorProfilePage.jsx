import React from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  MapPin,
  Clock,
  Phone,
  Video,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Languages,
  Brain,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { APP_CONFIG } from '../config/constants';
import {
  SEO_CONFIG,
  buildPhysicianSchema,
  buildMedicalClinicSchema,
  buildBreadcrumbSchema,
  buildWebPageSchema
} from '../config/seoConfig';
import { SeoHead } from '../components/seo/SeoHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { trackPhoneClick, trackDirectionsClick } from '../utils/analytics';

export const DoctorProfilePage = () => {
  const breadcrumbItems = [
    { name: 'Home', path: '/' },
    { name: 'Doctor Profile', path: '/doctor/dr-parag-keshav-mahajan' }
  ];

  const verifiedPracticeAreas = [
    { label: 'Depression & Mood Disorders', slug: 'depression-treatment-bhusawal' },
    { label: 'Anxiety, Panic & Phobias', slug: 'anxiety-treatment-bhusawal' },
    { label: 'Schizophrenia & Psychosis', slug: 'schizophrenia-treatment-bhusawal' },
    { label: 'OCD (Obsessive Compulsive Disorder)', slug: 'ocd-treatment-bhusawal' },
    { label: 'Bipolar Disorder & Mania', slug: 'bipolar-disorder-treatment-bhusawal' },
    { label: 'Epilepsy, Seizures & Neuropsychiatry', slug: 'epilepsy-seizures-treatment-bhusawal' },
    { label: 'Memory Disorders & Dementia', slug: 'memory-problems-dementia-bhusawal' },
    { label: 'Sexual Health & Psychosexual Guidance', slug: 'sexual-health-counseling-bhusawal' },
    { label: 'Addiction & De-addiction Support', slug: 'addiction-treatment-bhusawal' },
    { label: 'Child & Adolescent Mental Health', slug: 'child-mental-health-bhusawal' },
    { label: 'Psychological & Personality Assessments', slug: 'psychological-assessment-bhusawal' },
    { label: 'Stress & Sleep Support', slug: 'stress-management-bhusawal' }
  ];

  const pageTitle = 'Dr. Parag Keshav Mahajan | Psychiatrist in Bhusawal';
  const pageDescription =
    'Profile of Dr. Parag Keshav Mahajan (MBBS, DNB, DPM, MA; Reg. No. 2008/10/3670), Neuropsychiatrist & Medical Director at Bharti Neuropsychiatry Clinic in Bhusawal, Maharashtra. OPD timings, verified address, and video consultation details.';

  return (
    <div className="space-y-8 pb-12 bg-[#F4F7FA] min-h-screen text-[#0F2C3D]">
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        path="/doctor/dr-parag-keshav-mahajan"
        lang="en"
        ogType="profile"
        alternates={[
          { hrefLang: 'en-IN', href: '/doctor/dr-parag-keshav-mahajan' },
          { hrefLang: 'mr-IN', href: '/mr/doctor/dr-parag-keshav-mahajan' },
          { hrefLang: 'x-default', href: '/doctor/dr-parag-keshav-mahajan' }
        ]}
        jsonLd={[
          buildPhysicianSchema(),
          buildMedicalClinicSchema(),
          buildWebPageSchema({
            title: pageTitle,
            description: pageDescription,
            path: '/doctor/dr-parag-keshav-mahajan',
            type: 'ProfilePage'
          }),
          buildBreadcrumbSchema(breadcrumbItems)
        ]}
      />

      {/* Hero Header */}
      <section className="relative bg-[#0F2C3D] bg-gradient-to-br from-[#0B2536] via-[#123B52] to-[#0E5666] text-white py-9 sm:py-11 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs items={breadcrumbItems} light />
            <Link
              to="/mr/doctor/dr-parag-keshav-mahajan"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold text-white transition"
            >
              <Languages className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>मराठीत वाचा (Marathi)</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-2">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white">
                <Stethoscope className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span>Medical Director &bull; Neuropsychiatrist in Bhusawal</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                {APP_CONFIG.DOCTOR_NAME}
              </h1>
              <p className="text-base sm:text-lg font-bold text-[#FCD34D]">
                {APP_CONFIG.DOCTOR_NAME_MARATHI} &bull; {APP_CONFIG.DOCTOR_QUALIFICATIONS}
              </p>
              <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-2xl">
                Practicing Neuropsychiatrist at <strong>{APP_CONFIG.CLINIC_NAME}</strong> ({APP_CONFIG.SUB_BRAND}), Bhusawal, Maharashtra. Providing confidential in-person OPD psychiatric consultations, standardized psychological assessments, and video consultations.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`tel:${APP_CONFIG.PHONE}`}
                  onClick={() => trackPhoneClick('doctor_profile_hero')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D7A7E] hover:bg-[#0A6266] text-white text-xs font-bold shadow-sm transition"
                >
                  <Phone className="w-4 h-4 text-[#5EEAD4]" />
                  <span>Call Clinic: {APP_CONFIG.PHONE_DISPLAY}</span>
                </a>
                <a
                  href={SEO_CONFIG.GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackDirectionsClick('doctor_profile_hero')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold transition"
                >
                  <MapPin className="w-4 h-4 text-[#FCD34D]" />
                  <span>Get Directions (Google Maps)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Verified Credentials Card */}
            <div className="lg:col-span-4 bg-white text-[#0F2C3D] rounded-2xl p-5 shadow-lg border border-slate-200 space-y-3">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <img
                  src="/logo.png"
                  alt="Bharti Neuropsychiatry Clinic Bhusawal Logo"
                  className="h-12 w-auto object-contain rounded-xl border border-slate-200 p-1 bg-white shrink-0"
                />
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0D7A7E]">
                    Verified Credentials
                  </p>
                  <p className="text-sm font-extrabold text-[#0F2C3D]">{APP_CONFIG.DOCTOR_NAME}</p>
                </div>
              </div>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-2 py-1 border-b border-slate-100">
                  <dt className="text-slate-500 font-medium">Qualifications</dt>
                  <dd className="font-bold text-[#0F2C3D] text-right">{APP_CONFIG.DOCTOR_QUALIFICATIONS}</dd>
                </div>
                <div className="flex justify-between gap-2 py-1 border-b border-slate-100">
                  <dt className="text-slate-500 font-medium">Registration</dt>
                  <dd className="font-bold text-[#0F2C3D] text-right">{APP_CONFIG.DOCTOR_REG_NO}</dd>
                </div>
                <div className="flex justify-between gap-2 py-1 border-b border-slate-100">
                  <dt className="text-slate-500 font-medium">Role</dt>
                  <dd className="font-bold text-[#0F2C3D] text-right">Medical Director &amp; Neuropsychiatrist</dd>
                </div>
                <div className="flex justify-between gap-2 py-1">
                  <dt className="text-slate-500 font-medium">Languages</dt>
                  <dd className="font-bold text-[#0F2C3D] text-right">Marathi, Hindi, English</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left: Clinical Practice & Approach */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2C3D]">
              About Dr. Parag Keshav Mahajan
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong>{APP_CONFIG.DOCTOR_NAME}</strong> ({APP_CONFIG.DOCTOR_NAME_MARATHI}) serves as the Medical Director and Neuropsychiatrist at <strong>{APP_CONFIG.CLINIC_NAME}</strong> ({APP_CONFIG.SUB_BRAND}) in Bhusawal, Jalgaon district, Maharashtra. Holding verified qualifications of <strong>{APP_CONFIG.DOCTOR_QUALIFICATIONS}</strong> (Maharashtra Medical Council {APP_CONFIG.DOCTOR_REG_NO}), he provides structured psychiatric evaluation, counseling, and neuropsychiatric care in a strictly confidential setting.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Patients from Bhusawal as well as nearby towns—including Jalgaon, Varangaon, Savda, Raver, Yawal, and Faizpur—visit the clinic for outpatient consultations. For eligible patients unable to travel in person, consultations can also be conducted via video call.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-slate-200/80 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-[#0F2C3D]">Confidential Clinical Care</h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Consultations, medical records, and psychological assessments are kept strictly private.
                  </p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-slate-200/80 flex items-start gap-2.5">
                <Video className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-[#0F2C3D]">In-Person &amp; Video Consultations</h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Consultations are conducted at the Bhusawal clinic OPD and via video call where clinically appropriate.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Verified Areas of Clinical Practice */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold text-[#0F2C3D]">
                Verified Clinical Practice Areas
              </h2>
              <Link to="/services" className="text-xs font-bold text-[#0D7A7E] hover:underline">
                All Services &rarr;
              </Link>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Select any condition or service below to read educational information, signs to watch for, and how consultation works at our Bhusawal clinic:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {verifiedPracticeAreas.map((area) => (
                <Link
                  key={area.slug}
                  to={`/services/${area.slug}`}
                  className="p-3.5 rounded-xl bg-[#F4F7FA] hover:bg-[#E6F4F4] border border-slate-200/80 hover:border-[#0D7A7E]/40 transition flex items-center justify-between gap-2 group"
                >
                  <span className="flex items-center gap-2 text-xs font-bold text-[#0F2C3D] group-hover:text-[#0D7A7E]">
                    <CheckCircle2 className="w-4 h-4 text-[#0D7A7E] shrink-0" />
                    <span>{area.label}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0D7A7E] shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          {/* Diagnostic & Assessment Supervision */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-3">
            <h2 className="text-xl font-extrabold text-[#0F2C3D] flex items-center gap-2">
              <Brain className="w-5 h-5 text-[#0D7A7E]" />
              <span>Diagnostic &amp; Psychological Assessment Supervision</span>
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dr. Parag Keshav Mahajan personally prescribes and reviews standardized psychological evaluations—including the 20-Dimension Personality Test and Introvert-Extrovert Test (available in English, Marathi, and Hindi)—as well as in-clinic Digital Video EEG, Biofeedback Therapy, IQ Testing, and Student Aptitude Testing when clinically indicated.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/assessments"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D7A7E] hover:underline"
              >
                <span>View Available Psychological Tests</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/health-info"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2C3D] hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#0D7A7E]" />
                <span>Read Mental Health Guides</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Clinic Timings, Address & Appointment Contact */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 border-t-4 border-t-[#0D7A7E] shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-[#0F2C3D]">
              Clinic Address &amp; OPD Timings
            </h2>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-2 font-bold text-[#0F2C3D]">
                  <MapPin className="w-4 h-4 text-[#0D7A7E] shrink-0" />
                  <span>Physical Clinic Location (Bhusawal)</span>
                </div>
                <p className="text-slate-700 font-semibold leading-relaxed pl-6">{APP_CONFIG.ADDRESS}</p>
                <p className="text-[11px] text-slate-500 pl-6">{APP_CONFIG.ADDRESS_MARATHI}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-2 font-bold text-[#0F2C3D]">
                  <Clock className="w-4 h-4 text-[#0D7A7E] shrink-0" />
                  <span>OPD Hours</span>
                </div>
                <p className="text-slate-800 font-bold pl-6">{APP_CONFIG.TIMINGS}</p>
                <p className="text-rose-600 font-bold pl-6">{APP_CONFIG.CLOSED_DAYS}</p>
                <p className="text-slate-600 pl-6">{APP_CONFIG.EVENING_TIMINGS}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#E6F4F4] border border-[#0D7A7E]/25 space-y-1">
                <div className="flex items-center gap-2 font-bold text-[#0D7A7E]">
                  <Video className="w-4 h-4 shrink-0" />
                  <span>Video Consultation</span>
                </div>
                <p className="text-slate-700 leading-relaxed pl-6">
                  Video consultations are available. Please call the clinic helpline directly to confirm appointment timing and eligibility.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <a
                href={`tel:${APP_CONFIG.PHONE}`}
                onClick={() => trackPhoneClick('doctor_profile_sidebar')}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#0F2C3D] hover:bg-[#163d54] text-white text-xs font-bold shadow-sm transition"
              >
                <Phone className="w-4 h-4 text-[#5EEAD4]" />
                <span>Call {APP_CONFIG.PHONE_DISPLAY}</span>
              </a>
              <a
                href={SEO_CONFIG.GOOGLE_MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackDirectionsClick('doctor_profile_sidebar')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-[#0F2C3D] text-xs font-bold transition"
              >
                <MapPin className="w-4 h-4 text-[#0D7A7E]" />
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <Link
                to="/contact"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#E6F4F4] hover:bg-[#d7eeee] text-[#0D7A7E] text-xs font-bold transition"
              >
                <span>Contact &amp; Inquiry Form</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#0F2C3D]">Nearby Areas Served</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Physical clinic consultations take place exclusively at our <strong>Bhusawal</strong> address. Patients visit from nearby Jalgaon district areas including:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SEO_CONFIG.NEARBY_AREAS_SERVED.map((area) => (
                <span
                  key={area.name}
                  className="px-2.5 py-1 rounded-full bg-[#F4F7FA] border border-slate-200 text-[11px] font-semibold text-[#0F2C3D]"
                >
                  {area.name} ({area.nameMr})
                </span>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default DoctorProfilePage;
