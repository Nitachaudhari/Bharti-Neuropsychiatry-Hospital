import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  Brain,
  HeartHandshake,
  Users,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Phone,
  Moon,
  Smile,
  Activity,
  ShieldCheck,
  Video,
  Building2,
  AlertCircle,
  HelpCircle,
  Award,
  Layers,
  HeartPulse,
  Compass,
  Calendar,
  Check
} from 'lucide-react';
import { APP_CONFIG } from '../config/constants';
import {
  HOSPITAL_SERVICES,
  DIAGNOSTIC_FACILITIES,
  VIDEO_CONSULTATION_INFO
} from '../data/hospitalServicesData';
import { AppointmentBookingModal } from '../components/common/AppointmentBookingModal';

export const ServicesPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [lang, setLang] = useState('mr'); // Default Marathi for local patient accessibility
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('VIDEO_CONSULTATION');
  const [modalCategory, setModalCategory] = useState('General Psychiatric Consultation');

  const openBooking = (type = 'VIDEO_CONSULTATION', category = 'General Psychiatric Consultation') => {
    setModalType(type);
    setModalCategory(category);
    setIsModalOpen(true);
  };

  const categories = [
    { id: 'all', nameEn: 'All Services', nameMr: 'सर्व सेवा व उपचार' },
    { id: 'clinical', nameEn: 'Psychiatric & Mood', nameMr: 'मानसिक व मनःस्थिती विकार' },
    { id: 'neuro', nameEn: 'Neuro & Memory', nameMr: 'मेंदू विकार व स्मरणशक्ती' },
    { id: 'wellness', nameEn: 'De-Addiction & Wellness', nameMr: 'व्यसनमुक्ती व लैंगिक आरोग्य' },
    { id: 'child', nameEn: 'Child & Adolescent', nameMr: 'बाल व विद्यार्थी समुपदेशन' },
    { id: 'facilities', nameEn: 'Diagnostic Facilities', nameMr: 'तपासणी व निदान सुविधा' }
  ];

  const filteredServices = HOSPITAL_SERVICES.filter((svc) => {
    if (activeCategory === 'all') return true;
    return svc.category === activeCategory;
  });

  const getDiagnosticIcon = (iconName) => {
    switch (iconName) {
      case 'Activity':
        return Activity;
      case 'HeartPulse':
        return HeartPulse;
      case 'Compass':
        return Compass;
      case 'Brain':
        return Brain;
      case 'Award':
        return Award;
      case 'Layers':
        return Layers;
      case 'Sparkles':
        return Sparkles;
      default:
        return Stethoscope;
    }
  };

  return (
    <div className="space-y-12 pb-24 bg-[#F7FBF8] min-h-screen text-[#153C47]">
      
      {/* ============================================================ */}
      {/* 1. HERO HEADER SECTION */}
      {/* ============================================================ */}
      <section className="relative bg-[#00BFA6] text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#008e7b]">
        <div className="max-w-5xl mx-auto relative z-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 border border-white/30 text-white text-xs font-bold tracking-wide backdrop-blur-xs">
            <Sparkles className="w-4 h-4 text-[#FFD43B]" />
            <span>The Mind Solutions Center &bull; Bhusawal, Maharashtra</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Comprehensive Hospital Services & Diagnostic Care
          </h1>
          <p className="text-white/95 text-base sm:text-lg leading-relaxed max-w-3xl mx-auto font-medium">
            सर्व प्रकारचे मानसिक, मेंदू, व्यसनाधीनता आणि बाल समस्यांवर डॉ. पराग केशव महाजन (M.D. मानसोपचार) यांच्या मार्गदर्शनाखाली आधुनिक वैद्यकीय उपचार.
          </p>

          {/* Language Toggle Bar */}
          <div className="pt-2 flex items-center justify-center gap-2">
            <span className="text-xs font-semibold text-white/80">भाषा / Display Language:</span>
            <button
              onClick={() => setLang('mr')}
              className={`px-3 py-1 rounded-full text-xs font-extrabold transition cursor-pointer ${
                lang === 'mr' ? 'bg-[#153C47] text-white shadow-sm' : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              मराठी (Marathi)
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-3 py-1 rounded-full text-xs font-extrabold transition cursor-pointer ${
                lang === 'en' ? 'bg-[#153C47] text-white shadow-sm' : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. PROMINENT VIDEO CONSULTATION HERO CARD */}
      {/* ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="bg-linear-to-r from-[#153C47] via-[#1b4b58] to-[#153C47] rounded-3xl p-6 sm:p-10 text-white shadow-xl border-2 border-[#00BFA6]/40 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-[#00BFA6]/10 blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00BFA6] text-white text-xs font-extrabold tracking-wide">
                <Video className="w-4 h-4" />
                <span>NEW FEATURE &bull; नवीन सुविधा</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {lang === 'mr' ? VIDEO_CONSULTATION_INFO.titleMarathi : VIDEO_CONSULTATION_INFO.title}
              </h2>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {lang === 'mr'
                  ? 'तुम्ही भुसावळ बाहेर राहत असाल किंवा दवाखान्यात येणे शक्य नसेल, तर आता घरात बसूनच थेट डॉ. पराग महाजन यांच्याशी सुरक्षित व्हिडिओ कॉलवर मानसोपचार सल्ला घेऊ शकता.'
                  : 'Can’t visit our hospital in Bhusawal in person? Book a confidential, direct face-to-face video consultation with Dr. Parag Mahajan and receive your digital prescription online.'}
              </p>

              {/* Feature Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs sm:text-sm">
                {VIDEO_CONSULTATION_INFO.features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-200">
                    <Check className="w-4 h-4 text-[#00BFA6] shrink-0 mt-0.5" />
                    <span>{lang === 'mr' ? feat.mr : feat.en}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Action Buttons */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3.5 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={() => openBooking('VIDEO_CONSULTATION', 'Online Video Consultation')}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-black text-sm shadow-lg shadow-[#00BFA6]/30 transition transform hover:-translate-y-0.5 cursor-pointer text-center"
              >
                <Video className="w-5 h-5" />
                <span>{lang === 'mr' ? 'व्हिडिओ कन्सल्टेशन बुक करा' : 'Book Video Consultation'}</span>
              </button>

              <button
                type="button"
                onClick={() => openBooking('IN_PERSON', 'In-Person OPD Consultation')}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-extrabold text-sm border border-white/20 transition cursor-pointer text-center"
              >
                <Building2 className="w-4 h-4 text-[#FFD43B]" />
                <span>{lang === 'mr' ? 'दवाखान्यात ओपीडी भेट बुक करा' : 'Book In-Person Appointment'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. CATEGORY FILTER TABS */}
      {/* ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-[#153C47] text-white shadow-md'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {lang === 'mr' ? cat.nameMr : cat.nameEn}
            </button>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. HOSPITAL POSTER SERVICES (CATEGORIES A TO J) */}
      {/* ============================================================ */}
      {activeCategory !== 'facilities' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-black text-[#153C47] flex items-center gap-2">
              <Stethoscope className="w-6 h-6 text-[#00BFA6]" />
              <span>
                {lang === 'mr' ? 'उपचार व मार्गदर्शन विभाग' : 'Clinical Psychiatric Services'}
              </span>
            </h2>
            <span className="text-xs font-bold text-slate-500">
              {filteredServices.length} {lang === 'mr' ? 'विभाग उपलब्ध' : 'Specialized Categories'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredServices.map((svc) => (
              <div
                key={svc.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-5"
                style={{ borderTop: `4px solid ${svc.accentColor}` }}
              >
                <div className="space-y-4">
                  {/* Category Code & Badge */}
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-black px-3 py-1 rounded-full text-white"
                      style={{ backgroundColor: svc.accentColor }}
                    >
                      विभाग {svc.code} &bull; {svc.badge}
                    </span>
                    <span className="text-xs font-bold text-slate-400">Dr. Parag Mahajan</span>
                  </div>

                  {/* Title */}
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#153C47]">
                      {lang === 'mr' ? svc.titleMarathi : svc.title}
                    </h3>
                    <p className="text-xs font-bold text-slate-500 mt-0.5">
                      {lang === 'mr' ? svc.title : svc.titleMarathi}
                    </p>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                    {lang === 'mr' ? svc.shortDescMarathi : svc.shortDesc}
                  </p>

                  {/* Urgent Help Message for Depression (Section B) */}
                  {svc.hasUrgentHelpNote && (
                    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-amber-800">
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                        <span>{lang === 'mr' ? 'महत्त्वाचा संदेश:' : 'Important Notice:'}</span>
                      </div>
                      <p className="leading-relaxed">
                        {lang === 'mr' ? svc.urgentMessage.mr : svc.urgentMessage.en}
                      </p>
                    </div>
                  )}

                  {/* Symptoms & Consultation Points */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block">
                      {lang === 'mr' ? 'लक्षणे व तपासणीची कारणे:' : 'Key Symptoms & Consultation Indicators:'}
                    </span>
                    <div className="grid grid-cols-1 gap-2 text-xs text-slate-700">
                      {svc.symptoms.map((sym, sIdx) => (
                        <div key={sIdx} className="flex items-start gap-2">
                          <CheckCircle2
                            className="w-3.5 h-3.5 shrink-0 mt-0.5"
                            style={{ color: svc.accentColor }}
                          />
                          <span className="font-medium leading-snug">
                            {lang === 'mr' ? sym.mr : sym.en}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Bottom CTA */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openBooking('VIDEO_CONSULTATION', svc.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#008e7b] hover:text-[#005f52] transition cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>{lang === 'mr' ? 'व्हिडिओ सल्ला' : 'Video Consult'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openBooking('IN_PERSON', svc.title)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold text-white transition cursor-pointer shadow-xs"
                    style={{ backgroundColor: svc.accentColor }}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{lang === 'mr' ? 'अपॉइंटमेंट बुक करा' : 'Book Slot'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 5. AVAILABLE DIAGNOSTIC & ASSESSMENT FACILITIES (CATEGORY K) */}
      {/* ============================================================ */}
      {(activeCategory === 'all' || activeCategory === 'facilities') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-6">
          <div className="bg-[#153C47] text-white rounded-3xl p-8 sm:p-10 space-y-8 shadow-lg">
            <div className="space-y-2 text-center max-w-3xl mx-auto">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#00BFA6] text-white text-xs font-extrabold uppercase tracking-wider">
                विभाग K &bull; उपलब्ध सुविधा
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white">
                {lang === 'mr'
                  ? 'अत्याधुनिक तपासणी व निदान सुविधा'
                  : 'Diagnostic & Psychological Assessment Facilities'}
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm font-medium leading-relaxed">
                {lang === 'mr'
                  ? 'भारती हॉस्पिटलमध्ये डिजिटल ई.ई.जी., बायोफीडबॅक, बुद्धिमत्ता व व्यक्तिमत्त्व मूल्यमापनासाठी अत्याधुनिक उपकरणांची सुविधा उपलब्ध आहे.'
                  : 'Equipped with digital video neuro-diagnostic tools, biofeedback apparatus, standardized cognitive tests, and automated psychometric evaluation.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {DIAGNOSTIC_FACILITIES.map((facility) => {
                const IconComp = getDiagnosticIcon(facility.iconName);
                return (
                  <div
                    key={facility.id}
                    className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-5 space-y-3.5 flex flex-col justify-between hover:bg-white/15 transition"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm"
                          style={{ backgroundColor: facility.color }}
                        >
                          <IconComp className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-[#FFD43B]">
                          {facility.badge}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-base font-extrabold text-white">
                          {lang === 'mr' ? facility.nameMarathi : facility.name}
                        </h4>
                        <p className="text-xs font-medium text-slate-300 mt-1 leading-relaxed">
                          {lang === 'mr' ? facility.descMarathi : facility.desc}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => openBooking('IN_PERSON', facility.name)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00BFA6] hover:text-[#52e7d3] transition cursor-pointer"
                      >
                        <span>{lang === 'mr' ? 'तपासणीसाठी वेळ बुक करा' : 'Inquire for Diagnostic'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 6. CLINIC HOURS & HOSPITAL ADDRESS CALLOUT */}
      {/* ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#E5F8F4] rounded-3xl p-8 sm:p-10 border-2 border-[#00BFA6]/40 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-[#008e7b] bg-white px-3 py-1 rounded-full border border-[#00BFA6]/30">
              Hospital Timings &bull; दवाखाना वेळ
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-[#153C47]">
              OPD: Daily 10:00 AM – 1:00 PM
            </h3>
            <p className="text-xs sm:text-sm text-[#52717A] font-medium leading-relaxed">
              <strong>शनिवार व मंगळवार दवाखाना बंद राहील.</strong> &bull; पत्ता: सी-२, श्रीराम कॉलनी, भुसावळ (महाराष्ट्र). &bull; दूरध्वनी: {APP_CONFIG.PHONE}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openBooking('VIDEO_CONSULTATION', 'Online Video Consultation')}
              className="px-6 py-3 rounded-full text-xs font-black text-white bg-[#00BFA6] hover:bg-[#00a892] transition shadow-md cursor-pointer"
            >
              व्हिडिओ सल्ला बुक करा
            </button>
            <a
              href={`tel:${APP_CONFIG.PHONE}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold text-white bg-[#FF684A] hover:bg-[#e85538] transition shadow-md"
            >
              <Phone className="w-4 h-4" />
              <span>Call: {APP_CONFIG.PHONE}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      <AppointmentBookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialType={modalType}
        initialCategory={modalCategory}
      />

    </div>
  );
};

export default ServicesPage;
