import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Search,
  Filter,
  Clock,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  Terminal,
  Activity,
  Calendar,
  Eye,
  Info,
  Server,
  Lock,
  RefreshCw
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminStatusBadge } from '../../components/admin/AdminStatusBadge';
import { authService } from '../../services/authService';

export const AdminAuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals state
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.getAuditLogs({ limit: 200 });
      if (res?.success && Array.isArray(res?.data?.logs)) {
        const formatted = res.data.logs.map((log) => ({
          id: log._id || log.id,
          timestamp: new Date(log.createdAt || log.timestamp).toLocaleString(),
          actor: log.actorName || log.actorUsername || 'System',
          actorRole: log.actorRole || 'SYSTEM',
          action: log.action || 'LOG_EVENT',
          module: resolveModule(log.action),
          recordRef: log.targetId || log.actorUsername || 'SYSTEM',
          details: typeof log.details === 'object' ? JSON.stringify(log.details, null, 2) : (log.details || log.action),
          ipAddress: log.ipAddress || '127.0.0.1',
          status: log.status || (log.action?.includes('FAIL') || log.action?.includes('DENIED') ? 'Failed' : 'Success'),
          rawDetails: log.details
        }));
        setLogs(formatted);
      } else {
        setLogs([]);
      }
    } catch (err) {
      console.error('Audit log fetch error:', err);
      setError(err.message || 'Failed to retrieve live audit logs from database.');
    } finally {
      setLoading(false);
    }
  };

  const resolveModule = (action = '') => {
    if (action.includes('LOGIN') || action.includes('LOGOUT') || action.includes('PASSWORD') || action.includes('AUTH')) {
      return 'Security & Auth';
    }
    if (action.includes('STAFF')) return 'Staff Management';
    if (action.includes('PATIENT')) return 'Patient Records';
    if (action.includes('TEST') || action.includes('ASSESSMENT')) return 'Test Assignments';
    if (action.includes('REPORT')) return 'Clinical Reports';
    return 'System';
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Filtered logs
  const filteredLogs = logs.filter((log) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (log.actor || '').toLowerCase().includes(q) ||
      (log.action || '').toLowerCase().includes(q) ||
      (log.recordRef || '').toLowerCase().includes(q) ||
      (log.details || '').toLowerCase().includes(q) ||
      (log.ipAddress || '').toLowerCase().includes(q);

    const matchesModule = moduleFilter === 'ALL' || log.module === moduleFilter;
    const matchesStatus = statusFilter === 'ALL' || log.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesModule && matchesStatus;
  });

  // Handle Export CSV
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) {
      alert('No logs available to export.');
      return;
    }
    const headers = ['Log ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Module', 'Record Ref', 'IP Address', 'Status'];
    const rows = filteredLogs.map((l) => [
      l.id,
      l.timestamp,
      `"${l.actor}"`,
      `"${l.actorRole}"`,
      `"${l.action}"`,
      `"${l.module}"`,
      `"${l.recordRef}"`,
      `"${l.ipAddress}"`,
      l.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `bharti_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Audit logs exported to CSV file successfully.');
  };

  // Metrics
  const totalEvents = logs.length;
  const authEvents = logs.filter((l) => l.module === 'Security & Auth').length;
  const staffEvents = logs.filter((l) => l.module === 'Staff Management').length;
  const failedEvents = logs.filter((l) => l.status === 'Failed' || l.action.includes('FAIL')).length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#E5F8F4] text-[#153C47] border border-[#00BFA6]/40 shadow-lg text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-[#00BFA6] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header and Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153C47] tracking-tight">
              Audit Logs & Security Trail
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E5F8F4] text-[#00BFA6] border border-[#00BFA6]/30">
              MongoDB Tamper-Evident Stream
            </span>
          </div>
          <p className="text-sm text-[#52717A] mt-1">
            Real-time immutable security and clinical audit trail recorded in MongoDB Atlas. Access restricted to Main Admin.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 bg-white text-[#52717A] hover:text-[#153C47] hover:bg-slate-50 transition cursor-pointer"
            title="Refresh Audit Logs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-white bg-[#153C47] hover:bg-[#0f2c34] shadow-sm transition text-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#52717A] uppercase tracking-wider">Total Events</span>
            <div className="w-8 h-8 rounded-lg bg-[#E5F8F4] text-[#00BFA6] flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#153C47] mt-2">{loading ? '—' : totalEvents}</p>
          <p className="text-xs text-[#52717A] mt-1">Logged actions</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#52717A] uppercase tracking-wider">Auth Events</span>
            <div className="w-8 h-8 rounded-lg bg-[#42B9E8]/10 text-[#42B9E8] flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#42B9E8] mt-2">{loading ? '—' : authEvents}</p>
          <p className="text-xs text-[#52717A] mt-1">Sign-ins, resets & tokens</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#52717A] uppercase tracking-wider">Staff Actions</span>
            <div className="w-8 h-8 rounded-lg bg-[#75C94B]/10 text-[#75C94B] flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#75C94B] mt-2">{loading ? '—' : staffEvents}</p>
          <p className="text-xs text-[#52717A] mt-1">Account & role mutations</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#52717A] uppercase tracking-wider">Security Flags</span>
            <div className="w-8 h-8 rounded-lg bg-[#FF684A]/10 text-[#FF684A] flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#FF684A] mt-2">{loading ? '—' : failedEvents}</p>
          <p className="text-xs text-[#52717A] mt-1">Failed attempts & blocks</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#52717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by actor, action, record ID, or IP..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-gray-200 bg-[#F7FBF8] text-[#153C47] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/30 font-medium"
          />
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <Filter className="w-3.5 h-3.5 text-[#52717A]" />
            <span className="text-xs font-medium text-[#52717A]">Module:</span>
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-lg border border-gray-200 bg-[#F7FBF8] text-[#153C47] font-medium focus:outline-none focus:border-[#00BFA6]"
            >
              <option value="ALL">All Modules</option>
              <option value="Security & Auth">Security & Auth</option>
              <option value="Staff Management">Staff Management</option>
              <option value="Patient Records">Patient Records</option>
              <option value="Test Assignments">Test Assignments</option>
              <option value="Clinical Reports">Clinical Reports</option>
              <option value="System">System</option>
            </select>
          </div>

          {(searchQuery || moduleFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setModuleFilter('ALL');
                setStatusFilter('ALL');
              }}
              className="text-xs text-[#FF684A] hover:underline font-semibold px-2 py-1 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#00BFA6] animate-spin mx-auto" />
            <p className="text-xs font-bold text-[#52717A]">Connecting to MongoDB audit stream...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-[#FF684A] mx-auto" />
            <p className="text-sm font-bold text-[#FF684A]">{error}</p>
            <button
              onClick={fetchLogs}
              className="px-4 py-2 rounded-xl bg-[#00BFA6] text-white text-xs font-bold hover:bg-[#009b86] transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#153C47]">No Audit Logs Found</h3>
            <p className="text-xs text-[#52717A]">No events match your current filter criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#153C47]">
              <thead className="bg-[#F7FBF8] border-b border-gray-100 text-[10px] font-extrabold text-[#52717A] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Actor</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">Module</th>
                  <th className="py-3.5 px-4">IP Origin</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {filteredLogs.map((log) => {
                  return (
                    <tr key={log.id} className="hover:bg-[#F7FBF8]/60 transition-colors">
                      <td className="py-3.5 px-4 text-xs font-mono text-[#52717A] whitespace-nowrap">
                        <div className="font-semibold text-[#153C47]">{log.timestamp.split(',')[0]}</div>
                        <div className="text-[10px] text-[#52717A]">{log.timestamp.split(',')[1] || ''}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#153C47] text-xs">{log.actor}</div>
                        <span className="text-[10px] font-bold text-[#52717A] uppercase">{log.actorRole}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-xs text-[#153C47] block">
                          {log.action}
                        </span>
                        <span className="text-[11px] text-[#52717A] line-clamp-1">
                          {log.details}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/20">
                          {log.module}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-mono text-[#52717A] whitespace-nowrap">
                        {log.ipAddress}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            log.status === 'Success'
                              ? 'bg-[#f0f9ed] text-[#75C94B] border border-[#75C94B]/30'
                              : 'bg-red-50 text-red-500 border border-red-200'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedLog(log);
                            setIsDetailModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-[#00BFA6] hover:bg-[#E5F8F4] transition cursor-pointer"
                          title="View Log Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Audit Event Detail */}
      <AdminModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Audit Log Entry Details"
      >
        {selectedLog && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F7FBF8] border border-gray-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#00BFA6] uppercase tracking-wider">
                  Event Reference ID
                </span>
                <p className="font-mono font-bold text-[#153C47] text-sm mt-0.5">{selectedLog.id}</p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#75C94B]/10 text-[#4d8b2d] border border-[#75C94B]/30">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#75C94B]" />
                <span>{selectedLog.status}</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white rounded-xl border border-gray-100">
                <span className="text-[#52717A] text-[11px]">Timestamp</span>
                <p className="font-bold text-[#153C47] mt-0.5">{selectedLog.timestamp}</p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-gray-100">
                <span className="text-[#52717A] text-[11px]">Origin IP</span>
                <p className="font-mono font-bold text-[#153C47] mt-0.5">{selectedLog.ipAddress}</p>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-gray-100 space-y-1">
              <span className="text-[#52717A] text-[11px]">Actor & Role</span>
              <p className="font-bold text-[#153C47]">{selectedLog.actor} ({selectedLog.actorRole})</p>
            </div>

            <div className="p-3 bg-white rounded-xl border border-gray-100 space-y-1">
              <span className="text-[#52717A] text-[11px]">Action</span>
              <p className="font-mono font-bold text-[#153C47]">{selectedLog.action}</p>
            </div>

            <div className="p-3 bg-white rounded-xl border border-gray-100 space-y-1">
              <span className="text-[#52717A] text-[11px]">Raw Event Payload / Details</span>
              <pre className="p-2.5 rounded-lg bg-[#F7FBF8] text-[11px] font-mono text-[#153C47] overflow-x-auto border border-slate-200">
                {selectedLog.details}
              </pre>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#00BFA6] text-white font-bold hover:bg-[#009b86] transition cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
};
