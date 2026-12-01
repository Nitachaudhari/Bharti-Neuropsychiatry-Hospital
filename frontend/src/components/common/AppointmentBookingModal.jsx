import React, { useState, useEffect } from 'react';
import {
  X,
  Video,
  Building2,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  FileText,
  CheckCircle2,
  AlertCircle,
  Printer,
  ShieldCheck,
  Stethoscope,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { appointmentService } from '../../services/appointmentService';
import { useAuth } from '../../context/AuthContext';
import { APP_CONFIG } from '../../config/constants';

export const AppointmentBookingModal = ({
  isOpen,
  onClose,
  initialType = 'VIDEO_CONSULTATION',
  initialCategory = 'General Psychiatric Consultation'
}) => {
  const { user } = useAuth();

  const [consultationType, setConsultationType] = useState(initialType);
  const [formData, setFormData] = useState({
    patientName: '',
    phoneNumber: '',
    email: '',
    preferredDate: '',
    preferredTime: '10:00 AM – 11:30 AM',
    languagePreference: 'Marathi',
    serviceCategory: initialCategory,
    symptoms: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);

  // Sync state when modal opens or initialType changes
  useEffect(() => {
    if (isOpen) {
      setConsultationType(initialType);
      setError(null);
      setConfirmedAppointment(null);

      // Default date to tomorrow if today is past OPD hours
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const defaultDateStr = tomorrow.toISOString().split('T')[0];

      setFormData((prev) => ({
        ...prev,
        patientName: user?.fullName || prev.patientName || '',
        phoneNumber: user?.phoneNumber || prev.phoneNumber || '',
        email: user?.email || prev.email || '',
        preferredDate: prev.preferredDate || defaultDateStr,
        serviceCategory: initialCategory || prev.serviceCategory
      }));
    }
  }, [isOpen, initialType, initialCategory, user]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.patientName.trim()) {
      setError('Please enter patient name.');
      return;
    }

    if (!formData.phoneNumber.trim()) {
      setError('Please enter contact phone number.');
      return;
    }

    if (!formData.preferredDate) {
      setError('Please choose a preferred appointment date.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        consultationType
      };

      const res = await appointmentService.createAppointment(payload);
      if (res?.success && res.data) {
        setConfirmedAppointment(res.data);
      } else {
        setError(res?.message || 'Could not schedule appointment. Please try again.');
      }
    } catch (err) {
      console.error('Failed to book appointment:', err);
      setError(err?.response?.data?.error?.message || err?.message || 'Failed to schedule appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-6">
        
        {/* Modal Top Bar */}
        <div className="bg-[#153C47] bg-gradient-to-r from-[#153C47] to-[#1e5261] px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00BFA6]/20 flex items-center justify-center border border-[#00BFA6]/30">
              {consultationType === 'VIDEO_CONSULTATION' ? (
                <Video className="w-5 h-5 text-[#00BFA6]" />
              ) : (
                <Building2 className="w-5 h-5 text-[#FFD43B]" />
              )}
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                {confirmedAppointment ? 'Appointment Scheduled!' : 'Book Consultation'}
              </h2>
              <p className="text-xs text-slate-300 font-medium">
                Bharti Neuropsychiatry Clinic &bull; The Mind Solutions Center
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer text-slate-200 hover:text-white"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto">
          
          {/* SUCCESS SCREEN */}
          {confirmedAppointment ? (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-[#153C47]">
                  Appointment Request Received
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  आपली अपॉइंटमेंट नोंदवली गेली आहे. क्लिनिक टीम लवकरच आपल्या मोबाईलवर संपर्क करून वेळ निश्चित करेल.
                </p>
              </div>

              {/* Confirmation Slip Card */}
              <div
                id="appointment-slip-print"
                className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-6 space-y-4 print:border-none print:p-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Appointment Reference ID
                    </span>
                    <div className="text-xl font-mono font-black text-[#00BFA6]">
                      {confirmedAppointment.appointmentId}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/30 self-start sm:self-auto">
                    {confirmedAppointment.consultationType === 'VIDEO_CONSULTATION' ? (
                      <>
                        <Video className="w-3.5 h-3.5" />
                        <span>Online Video Consultation</span>
                      </>
                    ) : (
                      <>
                        <Building2 className="w-3.5 h-3.5" />
                        <span>In-Person Clinic Visit</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div>
                    <span className="text-slate-400 font-bold block text-[11px] uppercase">Patient Name</span>
                    <span className="font-extrabold text-slate-800 text-base">
                      {confirmedAppointment.patientName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block text-[11px] uppercase">Phone Number</span>
                    <span className="font-bold text-slate-800">{confirmedAppointment.phoneNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block text-[11px] uppercase">Preferred Date</span>
                    <span className="font-extrabold text-[#153C47]">
                      {confirmedAppointment.preferredDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block text-[11px] uppercase">Time Slot</span>
                    <span className="font-bold text-slate-800">{confirmedAppointment.preferredTime}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 font-bold block text-[11px] uppercase">Consulting Specialist</span>
                    <span className="font-bold text-[#153C47]">
                      {confirmedAppointment.assignedDoctor}
                    </span>
                  </div>
                </div>

                {confirmedAppointment.consultationType === 'VIDEO_CONSULTATION' ? (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
                    <strong className="block font-bold">व्हिडिओ कन्सल्टेशन सूचना:</strong>
                    <p>
                      क्लिनिक प्रतिनिधी आपल्या <strong>{confirmedAppointment.phoneNumber}</strong> या क्रमांकावर संपर्क करतील व अधिकृत व्हिडिओ कॉल लिंक पाठवतील. कृपया कॉलच्या वेळेपूर्वी जुनी प्रिस्क्रिप्शन सोबत ठेवावी.
                    </p>
                  </div>
                ) : (
                  <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-xs text-blue-900 space-y-1">
                    <strong className="block font-bold">क्लिनिक पत्ता व वेळ:</strong>
                    <p>
                      भारती न्यूरोसायकियाट्री क्लिनिक, सी-२, श्रीराम कॉलनी, भुसावळ (महाराष्ट्र). ओपीडी वेळ: सकाळी १० ते दुपारी १ (शनिवार व मंगळवार बंद).
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrintSlip}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#00BFA6]" />
                  <span>Print Confirmation Slip</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-extrabold text-sm transition cursor-pointer"
                >
                  <span>Done / Close</span>
                </button>
              </div>
            </div>
          ) : (
            /* BOOKING FORM */
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Select Consultation Mode */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Select Consultation Type / सल्लामसलतीचा प्रकार निवडा
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setConsultationType('VIDEO_CONSULTATION')}
                    className={`p-4 rounded-2xl border-2 text-left transition flex items-start gap-3.5 cursor-pointer ${
                      consultationType === 'VIDEO_CONSULTATION'
                        ? 'border-[#00BFA6] bg-[#E5F8F4]/50 ring-2 ring-[#00BFA6]/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        consultationType === 'VIDEO_CONSULTATION'
                          ? 'bg-[#00BFA6] text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Video className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-[#153C47]">
                        Online Video Consultation
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        व्हिडिओ कन्सल्टेशन (घरी बसून थेट सल्ला)
                      </div>
                      <span className="inline-block mt-1 text-[10px] font-bold text-[#008e7b] bg-[#E5F8F4] px-2 py-0.5 rounded-full">
                        Recommended for Outstation
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConsultationType('IN_PERSON')}
                    className={`p-4 rounded-2xl border-2 text-left transition flex items-start gap-3.5 cursor-pointer ${
                      consultationType === 'IN_PERSON'
                        ? 'border-[#FF684A] bg-[#fff1ee]/50 ring-2 ring-[#FF684A]/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        consultationType === 'IN_PERSON'
                          ? 'bg-[#FF684A] text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-[#153C47]">
                        In-Person Clinic Visit
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        दवाखान्यात प्रत्यक्ष तपासणी (भुसावळ ओपीडी)
                      </div>
                      <span className="inline-block mt-1 text-[10px] font-bold text-[#153C47] bg-slate-100 px-2 py-0.5 rounded-full">
                        OPD 10 AM – 1 PM
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Form Input Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Patient Name */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Patient Full Name / रुग्णाचे पूर्ण नाव *</span>
                  </label>
                  <input
                    type="text"
                    name="patientName"
                    required
                    value={formData.patientName}
                    onChange={handleChange}
                    placeholder="उदा. राहुल शांताराम पाटील"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#00BFA6] text-sm text-slate-800"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Phone Number / मोबाईल नंबर *</span>
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    required
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder="उदा. 9876543210"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#00BFA6] text-sm text-slate-800"
                  />
                </div>

                {/* Email (Optional) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>Email Address (पर्यायी)</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="patient@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#00BFA6] text-sm text-slate-800"
                  />
                </div>

                {/* Preferred Date */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Preferred Date / अपेक्षित तारीख *</span>
                  </label>
                  <input
                    type="date"
                    name="preferredDate"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={formData.preferredDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#00BFA6] text-sm text-slate-800"
                  />
                </div>

                {/* Preferred Time Slot */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Preferred Time Slot / सोयीची वेळ</span>
                  </label>
                  <select
                    name="preferredTime"
                    value={formData.preferredTime}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#00BFA6] text-sm text-slate-800 bg-white"
                  >
                    <option value="10:00 AM – 11:30 AM">सकाळी १०:०० ते ११:३० (Morning)</option>
                    <option value="11:30 AM – 01:00 PM">सकाळी ११:३० ते दुपारी ०१:०० (Afternoon)</option>
                    <option value="05:00 PM – 07:00 PM">संध्याकाळी ०५:०० ते ०७:०० (Evening Online Slot)</option>
                  </select>
                </div>

                {/* Language Preference */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700">
                    Preferred Communication Language / चर्चेसाठी सोयीची भाषा
                  </label>
                  <div className="flex items-center gap-3">
                    {['Marathi', 'Hindi', 'English'].map((lang) => (
                      <label
                        key={lang}
                        className={`flex-1 flex items-center justify-center py-2 px-3 rounded-xl border cursor-pointer text-xs font-bold transition ${
                          formData.languagePreference === lang
                            ? 'bg-[#00BFA6] text-white border-[#00BFA6]'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="radio"
                          name="languagePreference"
                          value={lang}
                          checked={formData.languagePreference === lang}
                          onChange={handleChange}
                          className="sr-only"
                        />
                        <span>{lang === 'Marathi' ? 'मराठी' : lang === 'Hindi' ? 'हिंदी' : 'English'}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Reason / Symptoms */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>Symptoms / Reason for Consultation (लक्षणे किंवा कारण)</span>
                  </label>
                  <textarea
                    name="symptoms"
                    rows="3"
                    value={formData.symptoms}
                    onChange={handleChange}
                    placeholder="उदा. झोप न लागणे, सतत चिंता वाटणे, उदास वाटणे, किंवा इतर लक्षणे..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#00BFA6] text-sm text-slate-800 resize-none"
                  ></textarea>
                </div>
              </div>

              {/* Consultation Guarantee Note */}
              <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-[#00BFA6] shrink-0" />
                <span>
                  १००% गोपनीय वैद्यकीय चर्चा. डॉ. पराग महाजन (M.D. मानसोपचार) यांच्याकडून थेट मार्गदर्शन.
                </span>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-extrabold text-sm shadow-md shadow-[#00BFA6]/20 transition cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                  <span>Confirm Booking &rarr;</span>
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default AppointmentBookingModal;
