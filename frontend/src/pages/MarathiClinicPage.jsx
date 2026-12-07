import React from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  MapPin,
  Clock,
  Phone,
  Video,
  CheckCircle2,
  ArrowRight,
  Languages,
  ExternalLink,
  ShieldCheck,
  Brain,
  BookOpen
} from 'lucide-react';
import { APP_CONFIG } from '../config/constants';
import {
  SEO_CONFIG,
  buildMedicalClinicSchema,
  buildPhysicianSchema,
  buildBreadcrumbSchema,
  buildWebPageSchema
} from '../config/seoConfig';
import { HOSPITAL_SERVICES, DIAGNOSTIC_FACILITIES } from '../data/hospitalServicesData';
import { CONDITION_LINKS as CONDITION_PAGES } from '../data/seoConditionLinks';
import { SeoHead } from '../components/seo/SeoHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { trackPhoneClick, trackDirectionsClick } from '../utils/analytics';

/**
 * Dedicated Marathi-Language SEO Pages (/mr, /mr/services, /mr/doctor/dr-parag-keshav-mahajan, /mr/contact)
 * Keeps Marathi titles, descriptions, headings, and body clean and consistent with proper hreflang alternates.
 */
export const MarathiClinicPage = ({ section = 'home' }) => {
  const metaMap = {
    home: {
      path: '/mr',
      enPath: '/',
      title: 'भारती न्यूरोसायकियाट्री क्लिनिक, भुसावळ | डॉ. पराग केशव महाजन (मानसोपचार तज्ज्ञ)',
      description:
        'भुसावळ येथील भारती न्यूरोसायकियाट्री क्लिनिक येथे डॉ. पराग केशव महाजन (MBBS, DNB, DPM, MA) यांच्याकडून मानसोपचार, डिप्रेशन, चिंता, व्यसनमुक्ती, बाल समुपदेशन, मानसशास्त्रीय चाचण्या व व्हिडिओ सल्ला उपलब्ध.',
      h1: 'भारती न्यूरोसायकियाट्री क्लिनिक, भुसावळ',
      breadcrumb: [{ name: 'मुख्यपृष्ठ (मराठी)', path: '/mr' }]
    },
    services: {
      path: '/mr/services',
      enPath: '/services',
      title: 'मानसोपचार सेवा व निदान सुविधा, भुसावळ | भारती न्यूरोसायकियाट्री क्लिनिक',
      description:
        'भुसावळमध्ये स्किझोफ्रेनिया, डिप्रेशन, चिंता, ओसीडी, बायपोलर, फेफरे, स्मरणशक्ती, व्यसनमुक्ती, बाल मानसोपचार व डिजिटल व्हिडिओ ई.ई.जी. सुविधा.',
      h1: 'मानसोपचार सेवा व निदान सुविधा — भुसावळ',
      breadcrumb: [
        { name: 'मुख्यपृष्ठ (मराठी)', path: '/mr' },
        { name: 'सेवा व उपचार', path: '/mr/services' }
      ]
    },
    doctor: {
      path: '/mr/doctor/dr-parag-keshav-mahajan',
      enPath: '/doctor/dr-parag-keshav-mahajan',
      title: 'डॉ. पराग केशव महाजन | मानसोपचार तज्ज्ञ, भुसावळ',
      description:
        'डॉ. पराग केशव महाजन (MBBS, DNB, DPM, MA; नोंदणी क्र. 2008/10/3670) — भुसावळ येथील भारती न्यूरोसायकियाट्री क्लिनिकचे मानसोपचार तज्ज्ञ. ओपीडी वेळ, पत्ता व व्हिडिओ सल्ला माहिती.',
      h1: 'डॉ. पराग केशव महाजन — मानसोपचार तज्ज्ञ, भुसावळ',
      breadcrumb: [
        { name: 'मुख्यपृष्ठ (मराठी)', path: '/mr' },
        { name: 'डॉ. पराग केशव महाजन', path: '/mr/doctor/dr-parag-keshav-mahajan' }
      ]
    },
    contact: {
      path: '/mr/contact',
      enPath: '/contact',
      title: 'संपर्क, पत्ता व ओपीडी वेळ | भारती न्यूरोसायकियाट्री क्लिनिक, भुसावळ',
      description:
        'भारती न्यूरोसायकियाट्री क्लिनिक, भुसावळ पत्ता, दूरध्वनी क्र. ९१४३४३०५०५, दररोज सकाळी १० ते १ ओपीडी वेळ (शनिवार व मंगळवार बंद) व व्हिडिओ सल्ला माहिती.',
      h1: 'संपर्क, दवाखान्याचा पत्ता व वेळ — भुसावळ',
      breadcrumb: [
        { name: 'मुख्यपृष्ठ (मराठी)', path: '/mr' },
        { name: 'संपर्क व पत्ता', path: '/mr/contact' }
      ]
    }
  };

  const meta = metaMap[section] || metaMap.home;

  const schemas = [
    buildMedicalClinicSchema(),
    ...(section === 'doctor' || section === 'home' ? [buildPhysicianSchema()] : []),
    buildWebPageSchema({
      title: meta.title,
      description: meta.description,
      path: meta.path,
      inLanguage: 'mr-IN'
    }),
    buildBreadcrumbSchema(meta.breadcrumb)
  ];

  return (
    <div className="space-y-8 pb-12 bg-[#F4F7FA] min-h-screen text-[#0F2C3D]">
      <SeoHead
        title={meta.title}
        description={meta.description}
        path={meta.path}
        lang="mr"
        alternates={[
          { hrefLang: 'en-IN', href: meta.enPath },
          { hrefLang: 'mr-IN', href: meta.path },
          { hrefLang: 'x-default', href: meta.enPath }
        ]}
        jsonLd={schemas}
      />

      {/* Hero Banner */}
      <section className="relative bg-[#0F2C3D] bg-gradient-to-br from-[#0B2536] via-[#123B52] to-[#0E5666] text-white py-9 sm:py-11 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs items={meta.breadcrumb} light />
            <Link
              to={meta.enPath}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white transition"
            >
              <Languages className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>View in English</span>
            </Link>
          </div>

          <div className="max-w-4xl space-y-3 pt-1">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white">
              <Stethoscope className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>द माइंड सोल्युशन्स सेंटर अँड क्लिनिक &bull; भुसावळ, महाराष्ट्र</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {meta.h1}
            </h1>
            <p className="text-sm sm:text-base font-bold text-[#FCD34D]">
              {APP_CONFIG.DOCTOR_NAME_MARATHI} ({APP_CONFIG.DOCTOR_QUALIFICATIONS}) &bull; {APP_CONFIG.DOCTOR_REG_NO}
            </p>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
              भुसावळ व आसपासच्या परिसरातील रुग्णांसाठी पूर्णपणे गोपनीय मानसोपचार सल्ला, मानसशास्त्रीय चाचण्या आणि व्हिडिओ कॉलद्वारे सल्लामसलत सुविधा.
            </p>

            {/* Quick Marathi Navigation Tabs */}
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                { label: 'क्लिनिक माहिती', to: '/mr', key: 'home' },
                { label: 'डॉ. पराग महाजन', to: '/mr/doctor/dr-parag-keshav-mahajan', key: 'doctor' },
                { label: 'सर्व सेवा व उपचार', to: '/mr/services', key: 'services' },
                { label: 'संपर्क व पत्ता', to: '/mr/contact', key: 'contact' }
              ].map((tab) => (
                <Link
                  key={tab.key}
                  to={tab.to}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                    section === tab.key
                      ? 'bg-[#0D7A7E] text-white shadow-sm'
                      : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Timings, Address & Phone Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D7A7E]">
              <Clock className="w-4 h-4" />
              <span>दवाखान्याची वेळ (OPD)</span>
            </div>
            <p className="text-sm font-extrabold text-[#0F2C3D]">दररोज सकाळी १०:०० ते दुपारी १:००</p>
            <p className="text-xs font-bold text-rose-600">शनिवार आणि मंगळवार दवाखाना बंद राहील</p>
            <p className="text-xs text-slate-600">संध्याकाळी अपॉइंटमेंटसाठी फोनवर संपर्क करावा.</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D7A7E]">
              <MapPin className="w-4 h-4" />
              <span>दवाखान्याचा पत्ता (भुसावळ)</span>
            </div>
            <p className="text-sm font-bold text-[#0F2C3D] leading-relaxed">{APP_CONFIG.ADDRESS_MARATHI}</p>
            <a
              href={SEO_CONFIG.GOOGLE_MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackDirectionsClick(`mr_${section}_card`)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0D7A7E] hover:underline pt-1"
            >
              <span>गुगल मॅपवर पत्ता पहा</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D7A7E]">
              <Phone className="w-4 h-4" />
              <span>संपर्क व व्हिडिओ सल्ला</span>
            </div>
            <a
              href={`tel:${APP_CONFIG.PHONE}`}
              onClick={() => trackPhoneClick(`mr_${section}_card`)}
              className="text-lg font-extrabold text-[#0F2C3D] hover:text-[#0D7A7E] block"
            >
              {APP_CONFIG.PHONE_DISPLAY}
            </a>
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-[#0D7A7E] shrink-0" />
              <span>व्हिडिओ कॉलद्वारे सल्लामसलत उपलब्ध आहे.</span>
            </p>
          </div>
        </div>

        {/* Doctor Section (shown on home & doctor tabs) */}
        {(section === 'home' || section === 'doctor') && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2C3D]">
              डॉ. पराग केशव महाजन — मानसोपचार तज्ज्ञ (भुसावळ)
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              <strong>{APP_CONFIG.DOCTOR_NAME_MARATHI}</strong> ({APP_CONFIG.DOCTOR_QUALIFICATIONS}; नोंदणी क्रमांक: {APP_CONFIG.DOCTOR_REG_NO}) हे भुसावळ येथील <strong>भारती न्यूरोसायकियाट्री क्लिनिक</strong>चे वैद्यकीय संचालक व मानसोपचार तज्ज्ञ आहेत. क्लिनिकमध्ये सर्व प्रकारच्या मानसिक आजारांचे शास्त्रीय निदान, समुपदेशन व मानसशास्त्रीय चाचण्या पूर्णपणे गोपनीय वातावरणात केल्या जातात.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-slate-200">
                <p className="text-slate-500 font-semibold">पात्रता (Qualifications)</p>
                <p className="text-sm font-extrabold text-[#0F2C3D] mt-0.5">{APP_CONFIG.DOCTOR_QUALIFICATIONS}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-slate-200">
                <p className="text-slate-500 font-semibold">वैद्यकीय नोंदणी क्रमांक</p>
                <p className="text-sm font-extrabold text-[#0F2C3D] mt-0.5">{APP_CONFIG.DOCTOR_REG_NO}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-slate-200">
                <p className="text-slate-500 font-semibold">संवाद भाषा</p>
                <p className="text-sm font-extrabold text-[#0F2C3D] mt-0.5">मराठी, हिंदी व इंग्रजी</p>
              </div>
            </div>
          </div>
        )}

        {/* Services List (shown on home, services, doctor) */}
        {section !== 'contact' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2C3D]">
              उपलब्ध मानसोपचार व निदान सेवा
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {HOSPITAL_SERVICES.map((svc) => {
                const matchedCondition = CONDITION_PAGES.find((c) => c.serviceId === svc.id);
                return (
                  <div key={svc.id} className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200/80 space-y-2">
                    <h3 className="text-base font-extrabold text-[#0F2C3D]">{svc.titleMarathi}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{svc.shortDescMarathi}</p>
                    <ul className="space-y-1 text-xs text-slate-700 pt-1">
                      {svc.symptoms.slice(0, 3).map((sym, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0D7A7E] shrink-0 mt-0.5" />
                          <span>{sym.mr}</span>
                        </li>
                      ))}
                    </ul>
                    {matchedCondition && (
                      <Link
                        to={`/services/${matchedCondition.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0D7A7E] hover:underline pt-1"
                      >
                        <span>सविस्तर माहिती पहा</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>

            {section === 'services' && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-lg font-extrabold text-[#0F2C3D] flex items-center gap-2">
                  <Brain className="w-5 h-5 text-[#0D7A7E]" />
                  <span>तपासणी व निदान सुविधा</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {DIAGNOSTIC_FACILITIES.map((fac) => (
                    <div key={fac.id} className="p-3.5 rounded-xl bg-[#E6F4F4]/60 border border-[#0D7A7E]/20 space-y-1">
                      <p className="text-xs font-extrabold text-[#0F2C3D]">{fac.nameMarathi}</p>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{fac.descMarathi}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Nearby Areas Served (Honest distinction: Bhusawal physical clinic + nearby towns) */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-3">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0F2C3D]">
            भुसावळ आणि आसपासच्या परिसरातील रुग्णांसाठी सेवा
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            आमचे प्रत्यक्ष क्लिनिक केवळ <strong>भुसावळ</strong> येथे आहे. जळगाव, वरणगाव, सावदा, रावेर, यावल, फैजपूर आणि आसपासच्या गावांतील रुग्ण ओपीडीसाठी भुसावळ येथे येतात किंवा गरजेनुसार व्हिडिओ सल्लामसलतीचा लाभ घेतात.
          </p>
          <div className="flex flex-wrap gap-2">
            {SEO_CONFIG.NEARBY_AREAS_SERVED.map((area) => (
              <span
                key={area.name}
                className="px-3 py-1 rounded-full bg-[#F4F7FA] border border-slate-200 text-xs font-semibold text-[#0F2C3D]"
              >
                {area.nameMr} ({area.name})
              </span>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold">
            <Link to="/health-info/mental-health-awareness-marathi" className="inline-flex items-center gap-1.5 text-[#0D7A7E] hover:underline">
              <BookOpen className="w-3.5 h-3.5" />
              <span>मानसिक आरोग्य जनजागृती लेख वाचा</span>
            </Link>
            <Link to="/assessments" className="inline-flex items-center gap-1.5 text-[#0F2C3D] hover:underline">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0D7A7E]" />
              <span>उपलब्ध मानसशास्त्रीय चाचण्या</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MarathiClinicPage;
