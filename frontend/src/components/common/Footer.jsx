import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  MapPin,
  Phone,
  ShieldCheck,
  Clock,
  HeartHandshake,
  Lock,
  ArrowRight,
  User,
  Stethoscope,
  Award,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { APP_CONFIG } from '../../config/constants';
import { SEO_CONFIG } from '../../config/seoConfig';
import { trackDirectionsClick, trackPhoneClick } from '../../utils/analytics';

export const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0B2230] text-slate-200 border-t border-slate-800 mt-auto">

      {/* Upper Highlights Bar */}
      <div className="border-b border-white/10 py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-[#0D7A7E]/25 border border-[#0D7A7E]/40 text-[#5EEAD4] flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white text-xs font-bold uppercase tracking-wider">{APP_CONFIG.DOCTOR_NAME}</h4>
              <p className="text-[11px] text-slate-300 font-medium">{APP_CONFIG.DOCTOR_QUALIFICATIONS} &bull; {APP_CONFIG.DOCTOR_REG_NO}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 text-[#FCD34D] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white text-xs font-bold uppercase tracking-wider">OPD: Daily 10 AM – 1 PM</h4>
              <p className="text-[11px] text-slate-300 font-medium">Saturday & Tuesday Closed &bull; Evening by Call</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 text-[#38BDF8] flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white text-xs font-bold uppercase tracking-wider">Helpline: {APP_CONFIG.PHONE}</h4>
              <p className="text-[11px] text-slate-300 font-medium">Appointments & Inquiries &bull; Bhusawal</p>
            </div>
          </div>

        </div>
      </div>

      {/* Main Footer Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-7">

          {/* Column 1: Hospital Identity */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="p-1.5 bg-white rounded-2xl shadow-sm shrink-0">
                <img
                  src="/logo.png"
                  alt="The Mind Solutions Center & Clinic"
                  className="h-11 w-auto object-contain rounded-xl"
                />
              </div>
              <div>
                <span className="text-lg font-extrabold text-white tracking-tight">
                  {APP_CONFIG.HOSPITAL_NAME}
                </span>
                <span className="block text-[11px] text-[#FFD43B] font-bold">
                  {APP_CONFIG.SUB_BRAND}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed max-w-sm font-medium">
              Dedicated neuropsychiatric clinic and counseling center in Bhusawal led by <strong>{APP_CONFIG.DOCTOR_NAME}</strong> ({APP_CONFIG.DOCTOR_NAME_MARATHI} - मानसोपचार तज्ज्ञ).
            </p>

            <div className="p-3 rounded-xl bg-white/[0.05] border border-white/10 text-xs space-y-1">
              <p className="text-[#FFD43B] font-bold text-xs">दवाखान्याची वेळ (Clinic Timings):</p>
              <p className="text-slate-200 text-[11px]">{APP_CONFIG.TIMINGS}</p>
              <p className="text-rose-300 text-[11px] font-semibold">{APP_CONFIG.CLOSED_DAYS}</p>
              <p className="text-slate-300 text-[11px]">{APP_CONFIG.EVENING_TIMINGS}</p>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div>
            <h3 className="text-[#FFD43B] text-xs font-bold uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link to="/doctor/dr-parag-keshav-mahajan" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Dr. Parag Keshav Mahajan</span>
                </Link>
              </li>
              <li>
                <Link to="/about" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>About Clinic</span>
                </Link>
              </li>
              <li>
                <Link to="/services" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Treatments &amp; Services</span>
                </Link>
              </li>
              <li>
                <Link to="/assessments" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Psychological Tests</span>
                </Link>
              </li>
              <li>
                <Link to="/health-info" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Mental Health Guides</span>
                </Link>
              </li>
              <li>
                <Link to="/contact" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Contact</span>
                </Link>
              </li>
              <li>
                <Link to="/mr" onClick={scrollToTop} className="text-[#5EEAD4] hover:text-white transition-colors flex items-center gap-1.5 font-semibold">
                  <ArrowRight className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  <span>मराठी आवृत्ती (Marathi)</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Patient Portal */}
          <div>
            <h3 className="text-[#FF684A] text-xs font-bold uppercase tracking-wider mb-4">
              Patient Portal
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/patient" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#75C94B]" />
                  <span className="font-bold text-[#75C94B]">How Portal Works</span>
                </Link>
              </li>
              <li>
                <Link to="/login" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Patient Login</span>
                </Link>
              </li>
              <li>
                <Link to="/login" onClick={scrollToTop} className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-[#42B9E8]" />
                  <span>Doctor / Staff Login</span>
                </Link>
              </li>
              <li className="pt-2 text-[11px] text-slate-400 leading-normal">
                Patient logins are given during your clinic consultation. Public online registration is closed.
              </li>
            </ul>
          </div>

          {/* Column 4: Clinic Location & Contact */}
          <div>
            <h3 className="text-[#42B9E8] text-xs font-bold uppercase tracking-wider mb-4">
              Clinic Address
            </h3>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF684A] shrink-0 mt-0.5" />
                <div className="text-slate-300 leading-relaxed">
                  <p className="font-semibold text-white">{APP_CONFIG.ADDRESS}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{APP_CONFIG.ADDRESS_MARATHI}</p>
                  <a
                    href={SEO_CONFIG.GOOGLE_MAPS_DIRECTIONS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackDirectionsClick('footer_address')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5EEAD4] hover:underline mt-1.5"
                  >
                    <span>Google Maps Directions</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FFD43B] shrink-0" />
                <a
                  href={`tel:${APP_CONFIG.PHONE}`}
                  onClick={() => trackPhoneClick('footer_phone')}
                  className="text-white font-bold hover:underline"
                >
                  {APP_CONFIG.PHONE_DISPLAY}
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            &copy; {new Date().getFullYear()} {APP_CONFIG.HOSPITAL_NAME} &bull; {APP_CONFIG.SUB_BRAND}.
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-[#FFD43B] font-semibold italic">"{APP_CONFIG.TAGLINE}"</span>
            <span>&bull;</span>
            <span className="text-[#00BFA6] font-semibold">Dr. Parag Keshav Mahajan</span>
            <span>&bull;</span>
            <span className="text-[#75C94B] font-semibold">Bhusawal</span>
          </div>
        </div>
      </div>

    </footer>
  );
};
