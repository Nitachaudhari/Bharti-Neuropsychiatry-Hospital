import React, { useState, useEffect } from 'react';
import { MessageCircle, Send, RefreshCw, Phone, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../../services/api';

export const StaffWhatsAppInbox = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/whatsapp/sessions');
      if (res?.success && Array.isArray(res.data)) {
        setSessions(res.data);
        if (!selectedSessionId && res.data.length > 0) {
          setSelectedSessionId(res.data[0].sessionId);
        }
      }
    } catch (err) {
      console.error('Failed to load WhatsApp chat sessions:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchThread = async (sid) => {
    if (!sid) return;
    try {
      const res = await api.get(`/whatsapp/messages/${encodeURIComponent(sid)}`);
      if (res?.success && Array.isArray(res.data)) {
        setMessages(res.data);
      }
    } catch (err) {
      console.error('Failed to load thread messages:', err);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    if (selectedSessionId) {
      fetchThread(selectedSessionId);
    }
  }, [selectedSessionId]);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!selectedSessionId || !replyText.trim()) return;
    setSending(true);
    try {
      const res = await api.post(`/whatsapp/sessions/${encodeURIComponent(selectedSessionId)}/reply`, {
        message: replyText.trim()
      });
      if (res?.success) {
        setReplyText('');
        await fetchThread(selectedSessionId);
        await fetchSessions();
      }
    } catch (err) {
      console.error('Failed to send reply:', err);
    } finally {
      setSending(false);
    }
  };

  const activeSession = sessions.find((s) => s.sessionId === selectedSessionId);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-[#0F2C3D] flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            <span>Website WhatsApp Chat Inbox</span>
          </h2>
          <p className="text-xs text-slate-500">
            Direct messages sent by visitors from the website chat widget. Replies appear live in the visitor&apos;s chat window.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchSessions}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F7FA] hover:bg-slate-200/70 text-[#0F2C3D] text-xs font-bold border border-slate-200 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading && sessions.length === 0 ? (
        <div className="p-10 text-center text-xs text-slate-500">Loading WhatsApp conversations...</div>
      ) : sessions.length === 0 ? (
        <div className="p-10 text-center text-xs text-slate-500">
          No website WhatsApp messages yet. Messages sent by visitors via the bottom-right WhatsApp button will appear here automatically.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[380px]">
          {/* Sessions Sidebar */}
          <div className="md:col-span-4 border-r border-slate-100 divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
            {sessions.map((s) => {
              const active = s.sessionId === selectedSessionId;
              return (
                <button
                  key={s.sessionId}
                  type="button"
                  onClick={() => setSelectedSessionId(s.sessionId)}
                  className={`w-full text-left p-3.5 transition cursor-pointer ${
                    active ? 'bg-[#E6F4F4]/70 border-l-4 border-l-[#0D7A7E]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-[#0F2C3D] truncate">{s.senderName}</span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {s.lastMessageAt ? new Date(s.lastMessageAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-[#0D7A7E] mt-0.5">{s.senderPhone}</p>
                  <p className="text-[11px] text-slate-600 truncate mt-1">{s.lastMessage}</p>
                </button>
              );
            })}
          </div>

          {/* Active Chat Conversation */}
          <div className="md:col-span-8 flex flex-col justify-between bg-[#F4F7FA]">
            {activeSession ? (
              <>
                <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-[#0F2C3D]">{activeSession.senderName}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <Phone className="w-3 h-3 text-[#0D7A7E]" />
                      <span className="font-mono">{activeSession.senderPhone}</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {activeSession.lastDeliveryStatus === 'SENT_TO_WHATSAPP' ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Relayed to Clinic WhatsApp</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3" />
                        <span>Saved in Clinic Inbox</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="flex-1 p-4 space-y-2.5 overflow-y-auto max-h-[320px]">
                  {messages.map((m, idx) => {
                    const isClinic = m.senderRole === 'CLINIC';
                    return (
                      <div key={m._id || idx} className={`flex ${isClinic ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] rounded-xl px-3.5 py-2 text-xs shadow-sm ${
                            isClinic
                              ? 'bg-[#0F2C3D] text-white rounded-tr-none'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{m.message}</p>
                          <span className={`block text-[10px] mt-1 ${isClinic ? 'text-slate-300' : 'text-slate-400'}`}>
                            {m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleSendReply} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Reply to visitor on website chat..."
                    className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-[#F4F7FA] text-[#0F2C3D] focus:outline-none focus:ring-2 focus:ring-[#0D7A7E]"
                  />
                  <button
                    type="submit"
                    disabled={sending || !replyText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D7A7E] hover:bg-[#0A6266] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Reply</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">Select a conversation to view messages.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
