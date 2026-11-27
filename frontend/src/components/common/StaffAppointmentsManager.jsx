import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Video,
  Building2,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Link as LinkIcon,
  Copy,
  Printer,
  RefreshCw,
  Phone,
  Mail,
  User,
  FileText,
  Edit2,
  ExternalLink,
  Filter
} from 'lucide-react';
import { appointmentService } from '../../services/appointmentService';

export const StaffAppointmentsManager = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected for updating meeting link or status
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [updateStatus, setUpdateStatus] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [staffNotes, setStaffNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  // Slip modal
  const [slipAppointment, setSlipAppointment] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (typeFilter !== 'ALL') params.consultationType = typeFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await appointmentService.listAppointments(params);
      if (res?.success && res.data) {
        setAppointments(res.data.appointments || []);
      } else {
        setAppointments([]);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
      setError(err?.response?.data?.error?.message || err?.message || 'Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter, typeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAppointments();
  };

  const handleOpenUpdate = (apt) => {
    setSelectedAppointment(apt);
    setUpdateStatus(apt.status);
    setMeetingLink(apt.meetingLink || '');
    setStaffNotes(apt.staffNotes || '');
    setUpdateModalOpen(true);
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    try {
      setUpdating(true);
      const payload = {
        status: updateStatus,
        meetingLink,
        staffNotes
      };

      const res = await appointmentService.updateAppointment(selectedAppointment.appointmentId, payload);
      if (res?.success) {
        setUpdateModalOpen(false);
        fetchAppointments();
      }
    } catch (err) {
      alert(err.message || 'Failed to update appointment');
    } finally {
      setUpdating(false);
    }
  };

  const handleQuickStatus = async (apt, newStatus) => {
    try {
      await appointmentService.updateAppointment(apt.appointmentId, { status: newStatus });
      fetchAppointments();
    } catch (err) {
      alert('Status update failed: ' + err.message);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Controls Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-[#153C47] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#00BFA6]" />
              <span>Patient Appointments & Video Consultations</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Manage patient requests for Online Video Consultations and In-Person OPD visits
            </p>
          </div>

          <button
            onClick={fetchAppointments}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Filters and Search Form */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-100">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="md:col-span-5 flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient, phone, or appointment ID..."
                className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#00BFA6]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-bold transition cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Type Filter */}
          <div className="md:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
            >
              <option value="ALL">All Consultation Types</option>
              <option value="VIDEO_CONSULTATION">Online Video Consultation</option>
              <option value="IN_PERSON">In-Person OPD Visit</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-1 overflow-x-auto pb-1">
              {['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap transition cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#153C47] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Cards List */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#00BFA6] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold text-slate-500">Loading appointments...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-rose-700 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      ) : appointments.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-extrabold text-[#153C47]">No Appointments Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No appointment records match the selected filters. Use the booking modal on the website to schedule a test appointment.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {appointments.map((apt) => {
            const isVideo = apt.consultationType === 'VIDEO_CONSULTATION';

            return (
              <div
                key={apt._id}
                className={`bg-white rounded-3xl p-6 border shadow-xs transition flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
                  apt.status === 'PENDING'
                    ? 'border-amber-300 bg-amber-50/20'
                    : apt.status === 'CONFIRMED'
                    ? 'border-emerald-300 bg-emerald-50/20'
                    : 'border-slate-200'
                }`}
              >
                {/* Details */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-black text-[#008e7b] bg-[#E5F8F4] px-3 py-1 rounded-full border border-[#00BFA6]/30">
                      {apt.appointmentId}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                        isVideo
                          ? 'bg-[#153C47] text-white'
                          : 'bg-[#FF684A] text-white'
                      }`}
                    >
                      {isVideo ? <Video className="w-3.5 h-3.5" /> : <Building2 className="w-3.5 h-3.5" />}
                      <span>{isVideo ? 'Video Consultation' : 'In-Person OPD'}</span>
                    </span>

                    <span
                      className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                        apt.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : apt.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : apt.status === 'COMPLETED'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {apt.status}
                    </span>

                    <span className="text-[11px] font-bold text-slate-400">
                      Lang: {apt.languagePreference || 'Marathi'}
                    </span>
                  </div>

                  {/* Patient Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                    <div>
                      <span className="text-slate-400 block font-bold text-[10px] uppercase">Patient</span>
                      <strong className="text-sm font-black text-[#153C47]">{apt.patientName}</strong>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-bold text-[10px] uppercase">Phone</span>
                      <a href={`tel:${apt.phoneNumber}`} className="font-bold text-[#008e7b] hover:underline flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        <span>{apt.phoneNumber}</span>
                      </a>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-bold text-[10px] uppercase">Scheduled Time</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#FF684A]" />
                        <span>{apt.preferredDate} ({apt.preferredTime})</span>
                      </span>
                    </div>
                  </div>

                  {/* Symptoms & Notes */}
                  {apt.symptoms && (
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                      <strong className="font-bold text-slate-500 mr-1">Reason/Symptoms:</strong>
                      <span>{apt.symptoms}</span>
                    </div>
                  )}

                  {/* Meeting Link for Video Consultation */}
                  {isVideo && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                      <strong className="text-slate-500 font-bold">Video Meeting Link:</strong>
                      {apt.meetingLink ? (
                        <div className="inline-flex items-center gap-2 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                          <a
                            href={apt.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[#008e7b] font-bold hover:underline flex items-center gap-1"
                          >
                            <span>Open Video Call</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(apt.meetingLink)}
                            className="text-slate-500 hover:text-slate-800 cursor-pointer ml-1"
                            title="Copy link"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-amber-700 font-medium italic">
                          No video link added yet. Click Update to provide Meet/Zoom link.
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-row lg:flex-col gap-2 shrink-0 self-end lg:self-center">
                  <button
                    type="button"
                    onClick={() => setSlipAppointment(apt)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#00BFA6]" />
                    <span>Print Slip</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenUpdate(apt)}
                    className="px-3.5 py-2 rounded-xl bg-[#153C47] hover:bg-[#0f2c34] text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-[#FFD43B]" />
                    <span>Manage / Status</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* UPDATE MODAL */}
      {updateModalOpen && selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-black text-[#153C47]">
                Manage Appointment: {selectedAppointment.appointmentId}
              </h3>
              <button
                type="button"
                onClick={() => setUpdateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveUpdate} className="space-y-4 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Status</label>
                <select
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                >
                  <option value="PENDING">PENDING (Waiting confirmation)</option>
                  <option value="CONFIRMED">CONFIRMED (Slot allocated)</option>
                  <option value="COMPLETED">COMPLETED (Consultation finished)</option>
                  <option value="CANCELLED">CANCELLED (Patient / Clinic cancelled)</option>
                </select>
              </div>

              {selectedAppointment.consultationType === 'VIDEO_CONSULTATION' && (
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    Online Video Meeting URL (Google Meet / Zoom / Jitsi)
                  </label>
                  <input
                    type="url"
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="https://meet.google.com/xyz-abc-def"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-xs"
                  />
                  <p className="text-[11px] text-slate-400">
                    Paste the consultation video link here to share with the patient.
                  </p>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Internal Staff Notes</label>
                <textarea
                  rows="2"
                  value={staffNotes}
                  onChange={(e) => setStaffNotes(e.target.value)}
                  placeholder="Notes from call or doctor instructions..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 resize-none text-xs"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setUpdateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-extrabold cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT SLIP MODAL */}
      {slipAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-black text-[#153C47]">Appointment Slip</h3>
              <button
                type="button"
                onClick={() => setSlipAppointment(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div id="staff-printable-slip" className="p-4 bg-slate-50 border rounded-2xl space-y-3 text-xs sm:text-sm">
              <div className="border-b pb-2">
                <div className="font-black text-base text-[#153C47]">Bharti Neuropsychiatry Hospital</div>
                <div className="text-xs text-slate-500">The Mind Solutions Center &bull; Bhusawal, Maharashtra</div>
                <div className="font-mono font-bold text-xs text-[#00BFA6] mt-1">
                  ID: {slipAppointment.appointmentId} &bull; Type: {slipAppointment.consultationType}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Patient Name</span>
                  <strong className="text-slate-800">{slipAppointment.patientName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Contact</span>
                  <span className="font-bold text-slate-800">{slipAppointment.phoneNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Date</span>
                  <span className="font-bold text-slate-800">{slipAppointment.preferredDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Time Slot</span>
                  <span className="font-bold text-slate-800">{slipAppointment.preferredTime}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Consulting Specialist</span>
                  <span className="font-bold text-[#153C47]">{slipAppointment.assignedDoctor}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSlipAppointment(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-extrabold cursor-pointer shadow-xs text-xs flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default StaffAppointmentsManager;
