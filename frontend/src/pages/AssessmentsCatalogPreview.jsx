import React from 'react';
import { Link } from 'react-router-dom';
import {
  Brain,
  Clock,
  Lock,
  CheckCircle2,
  Languages,
  ClipboardList,
  UserCheck,
  FileCheck2,
  Stethoscope,
  Phone,
  ShieldCheck,
  ArrowRight,
  Users
} from 'lucide-react';
import { APP_CONFIG } from '../config/constants';
import { buildBreadcrumbSchema, buildWebPageSchema } from '../config/seoConfig';
import { SeoHead } from '../components/seo/SeoHead';

export const AssessmentsCatalogPreview = () => {
  const pageTitle = 'Psychological Assessments in Bhusawal | Personality & Introvert-Extrovert Tests';
  const pageDescription =
    'Standardized doctor-prescribed Personality Test and Introvert-Extrovert Test in English, Marathi, and Hindi at Bharti Neuropsychiatry Clinic, Bhusawal. Learn the 4-step procedure.';
  // Only the two currently available standardized psychological tests
  const availableTests = [
    {
      id: 'personality-test',
      code: 'PERSONALITY-TEST',
      title: 'Personality Test',
      titleMarathi: 'व्यक्तिमत्त्व चाचणी',
      category: '20-Dimension Personality Profile',
      estimatedDuration: '25–35 minutes',
      questionsCount: '147 Questions',
      languages: ['English', 'मराठी (Marathi)', 'हिंदी (Hindi)'],
      reviewSummary:
        'A comprehensive standardized assessment that evaluates 20 core personality traits including adaptability, emotional stability, confidence, social approach, stress handling, and personal strengths.',
      highlights: [
        'Simple 3-option questions (Yes / No / Uncertain) with automatic progress saving',
        'Generates a detailed 20-dimension score chart and behavioral interpretation',
        'Available in English, Marathi, and Hindi for comfortable self-reporting',
        'Personally reviewed and approved by Dr. Parag Keshav Mahajan before release'
      ],
      accentBorder: 'border-t-4 border-t-[#0D7A7E]',
      badgeClass: 'bg-[#E6F4F4] text-[#0D7A7E] border border-[#0D7A7E]/25',
      iconBg: 'bg-[#0D7A7E] text-white',
      icon: Brain
    },
    {
      id: 'introvert-extrovert-test',
      code: 'INTRO-EXTRO-TEST',
      title: 'Introvert-Extrovert Test',
      titleMarathi: 'अंतर्मुखता-बहिर्मुखता चाचणी',
      category: 'Social & Behavioral Orientation',
      estimatedDuration: '15–20 minutes',
      questionsCount: '70 Questions (5 Sections)',
      languages: ['English', 'मराठी (Marathi)', 'हिंदी (Hindi)'],
      reviewSummary:
        'A structured inventory assessing social energy, interpersonal preference, emotional reflection, and daily behavioral habits to identify whether a person leans toward Introversion, Ambiversion, or Extraversion.',
      highlights: [
        '5 guided parts covering daily situations, interests, preferences, feelings & habits',
        'Provides a clear continuum score with daily-life impact and coping recommendations',
        'Available in English, Marathi, and Hindi with instant language switching',
        'Personally reviewed and approved by Dr. Parag Keshav Mahajan before release'
      ],
      accentBorder: 'border-t-4 border-t-[#0F2C3D]',
      badgeClass: 'bg-slate-100 text-[#0F2C3D] border border-slate-200',
      iconBg: 'bg-[#0F2C3D] text-white',
      icon: Users
    }
  ];

  // Clear step-by-step procedure for giving a prescribed test
  const testProcedure = [
    {
      step: '01',
      title: 'Clinic / Video Consultation',
      titleMarathi: 'डॉक्टरांशी सल्लामसलत',
      description:
        'Consult Dr. Parag Keshav Mahajan at Bharti Neuropsychiatry Clinic (OPD 10 AM – 1 PM, Sat & Tue closed) or via video call.',
      icon: Stethoscope
    },
    {
      step: '02',
      title: 'Test Assignment & Login ID',
      titleMarathi: 'चाचणी नेमणूक व लॉगिन आयडी',
      description:
        'When a test is recommended, clinic staff prescribes the required test(s) and provides your private Patient Login Username and Password.',
      icon: UserCheck
    },
    {
      step: '03',
      title: 'Take the Test Online',
      titleMarathi: 'ऑनलाइन चाचणी सोडवा',
      description:
        'Log in to the Patient Portal from your phone or computer, choose English, Marathi, or Hindi, and answer honestly at your own pace (answers auto-save).',
      icon: ClipboardList
    },
    {
      step: '04',
      title: 'Doctor Review & Report Release',
      titleMarathi: 'डॉक्टरांची तपासणी व अहवाल',
      description:
        'After submission, Dr. Parag Mahajan reviews and approves your clinical report. Once approved, you can read or download it in English, Marathi, or Hindi.',
      icon: FileCheck2
    }
  ];

  return (
    <div className="space-y-8 pb-12 bg-[#F4F7FA] min-h-screen text-[#0F2C3D]">
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        path="/assessments"
        lang="en"
        jsonLd={[
          buildWebPageSchema({ title: pageTitle, description: pageDescription, path: '/assessments' }),
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Psychological Assessments', path: '/assessments' }
          ])
        ]}
      />
      {/* Header Banner */}
      <section className="relative bg-[#0F2C3D] bg-gradient-to-br from-[#0B2536] via-[#123B52] to-[#0E5666] text-white py-9 sm:py-11 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-4xl mx-auto relative z-10 text-center space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-bold tracking-wide backdrop-blur-sm">
            <Brain className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span>Available Psychological Tests</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Psychological Assessments
          </h1>
          <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-medium">
            Currently available standardized psychological tests prescribed by Dr. Parag Keshav Mahajan at {APP_CONFIG.CLINIC_NAME}.
          </p>
        </div>
      </section>

      {/* Available Tests Section (Only the 2 active tests) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D7A7E]">
              Currently Available (2 Tests)
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2C3D] mt-0.5">
              Available Assessments &amp; Overview
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-full border border-slate-200 self-start sm:self-auto">
            <Languages className="w-3.5 h-3.5 text-[#0D7A7E]" />
            <span>Supported Languages: English, Marathi &amp; Hindi</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {availableTests.map((test) => {
            const IconComp = test.icon;
            return (
              <div
                key={test.id}
                className={`bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5 ${test.accentBorder}`}
              >
                <div className="space-y-4">
                  {/* Top Meta Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${test.iconBg}`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-extrabold text-[#0F2C3D] leading-tight">
                          {test.title}
                        </h3>
                        <p className="text-xs font-bold text-[#0D7A7E]">{test.titleMarathi}</p>
                      </div>
                    </div>

                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${test.badgeClass}`}>
                      {test.category}
                    </span>
                  </div>

                  {/* Basic Review / Overview */}
                  <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-slate-200/80 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                      Basic Test Overview
                    </span>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                      {test.reviewSummary}
                    </p>
                  </div>

                  {/* Key Highlights */}
                  <ul className="space-y-2 text-xs text-slate-700">
                    {test.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-0.5" />
                        <span className="leading-snug font-medium">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer Metadata Strip */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-3 text-slate-600 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0D7A7E]" />
                      {test.estimatedDuration}
                    </span>
                    <span>&bull;</span>
                    <span>{test.questionsCount}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F2C3D] bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                    <Lock className="w-3 h-3 text-amber-600" />
                    Doctor Prescription Required
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Procedure to Give the Test */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="text-center max-w-2xl mx-auto space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D7A7E] bg-[#E6F4F4] px-3 py-1 rounded-full border border-[#0D7A7E]/20">
            Test Procedure &bull; चाचणी देण्याची प्रक्रिया
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2C3D]">
            How to Take Your Psychological Test
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Follow these 4 simple steps from doctor consultation to receiving your approved clinical report.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {testProcedure.map((item) => {
            const StepIcon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-3"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-[#E6F4F4] text-[#0D7A7E] flex items-center justify-center">
                      <StepIcon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-mono font-extrabold text-slate-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F2C3D]">{item.title}</h3>
                    <p className="text-[11px] font-bold text-[#0D7A7E] mt-0.5">{item.titleMarathi}</p>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Clinical Access & Patient Login CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#0F2C3D] text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
              <ShieldCheck className="w-5 h-5 text-[#5EEAD4]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-extrabold text-[#0F2C3D]">
                Already Have Your Patient Login Credentials?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-2xl font-medium">
                Sign in to start your assigned Personality Test or Introvert-Extrovert Test. Need help or want to consult Dr. Parag Mahajan? Call{' '}
                <a href={`tel:${APP_CONFIG.PHONE}`} className="text-[#0D7A7E] font-bold hover:underline">
                  {APP_CONFIG.PHONE_DISPLAY}
                </a>{' '}
                or use the WhatsApp chat button at the bottom-right corner.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={`tel:${APP_CONFIG.PHONE}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold text-[#0F2C3D] bg-[#F4F7FA] hover:bg-slate-200/70 border border-slate-200 transition"
            >
              <Phone className="w-3.5 h-3.5 text-[#0D7A7E]" />
              <span>Call Clinic</span>
            </a>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#0D7A7E] hover:bg-[#0A6266] transition shadow-sm"
            >
              <span>Patient Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
