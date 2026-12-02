import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Check, CheckCheck, User, Phone, MessageCircle } from 'lucide-react';
import { api } from '../../services/api';
import { APP_CONFIG } from '../../config/constants';

const STORAGE_SESSION_KEY = 'bnh_wa_chat_session_id';
const STORAGE_PROFILE_KEY = 'bnh_wa_chat_profile';

const getOrCreateSessionId = () => {
  try {
    let existing = localStorage.getItem(STORAGE_SESSION_KEY);
    if (!existing) {
      existing = `wa_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(STORAGE_SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return `wa_${Date.now().toString(36)}`;
  }
};

const loadSavedProfile = () => {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        name: parsed?.name || '',
        phone: parsed?.phone || ''
      };
    }
  } catch {
    // ignore storage errors
  }
  return { name: '', phone: '' };
};

const WhatsAppLogoIcon = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.2 28.8l6.58-1.72a12.74 12.74 0 0 0 6.22 1.61h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.004 3.2zm0 23.33h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-3.9 1.02 1.04-3.8-.25-.4a10.58 10.58 0 0 1-1.63-5.64c0-5.85 4.76-10.61 10.62-10.61 2.84 0 5.5 1.1 7.5 3.11a10.55 10.55 0 0 1 3.11 7.51c0 5.86-4.76 10.62-10.67 10.62zm5.82-7.95c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1 1.25-.19.21-.37.24-.69.08-.32-.16-1.34-.49-2.56-1.58-.95-.84-1.58-1.88-1.77-2.2-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65 0 1.56 1.14 3.07 1.3 3.28.16.21 2.24 3.42 5.42 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.15-1.51.26-.74.26-1.38.19-1.51-.08-.13-.29-.21-.61-.37z" />
  </svg>
);

export const WhatsAppChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId] = useState(getOrCreateSessionId);
  const [profile, setProfile] = useState(loadSavedProfile);
  const [isEditingProfile, setIsEditingProfile] = useState(() => {
    const saved = loadSavedProfile();
    return !(saved.name && saved.phone);
  });
  const [draftName, setDraftName] = useState(profile.name);
  const [draftPhone, setDraftPhone] = useState(profile.phone);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    'What are clinic OPD timings?',
    'Video consultation details',
    'Information about Personality Test'
  ];

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/whatsapp/messages/${encodeURIComponent(sessionId)}`);
      if (res?.success && Array.isArray(res.data)) {
        setMessages(res.data);
      }
    } catch {
      // keep existing UI state quietly
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    fetchMessages();
    const interval = setInterval(fetchMessages, 12000);
    return () => clearInterval(interval);
  }, [isOpen, sessionId]);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setError(null);
    const cleanName = draftName.trim();
    const cleanDigits = draftPhone.replace(/\D/g, '');
    if (cleanName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (cleanDigits.length < 10 || cleanDigits.length > 15) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    const nextProfile = { name: cleanName, phone: draftPhone.trim() };
    setProfile(nextProfile);
    setIsEditingProfile(false);
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextProfile));
    } catch {
      // ignore storage errors
    }
  };

  const handleSendMessage = async (e, overrideText = null) => {
    if (e) e.preventDefault();
    setError(null);

    const textToSend = (overrideText !== null ? overrideText : messageInput).trim();
    if (!textToSend) return;

    const activeName = (profile.name || draftName).trim();
    const activePhone = (profile.phone || draftPhone).trim();
    const digitsOnly = activePhone.replace(/\D/g, '');

    if (activeName.length < 2 || digitsOnly.length < 10) {
      setIsEditingProfile(true);
      setError('Please enter your Name and 10-digit Phone Number first.');
      return;
    }

    if (!profile.name || !profile.phone) {
      const nextProfile = { name: activeName, phone: activePhone };
      setProfile(nextProfile);
      setIsEditingProfile(false);
      try {
        localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextProfile));
      } catch {
        // ignore
      }
    }

    setSending(true);
    try {
      const res = await api.post('/whatsapp/messages', {
        sessionId,
        senderName: activeName,
        senderPhone: activePhone,
        message: textToSend
      });

      if (res?.success && res.data) {
        setMessages((prev) => [...prev, res.data]);
        setMessageInput('');
      }
    } catch (err) {
      setError(err.message || 'Could not send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const formatTime = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end print:hidden">
      {/* In-Website WhatsApp Chat Window (No external redirect) */}
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[375px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          {/* WhatsApp Header */}
          <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white p-1 flex items-center justify-center shrink-0">
                <img
                  src="/logo.png"
                  alt={APP_CONFIG.CLINIC_NAME}
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-extrabold truncate leading-tight">
                  {APP_CONFIG.CLINIC_NAME}
                </h3>
                <p className="text-[11px] text-emerald-100 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#25D366] inline-block"></span>
                  <span className="truncate">Clinic WhatsApp &bull; {APP_CONFIG.PHONE_DISPLAY}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/15 transition text-white cursor-pointer"
              aria-label="Close WhatsApp chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Messages Thread */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#ECE5DD] min-h-[240px] max-h-[340px]">
            {/* Welcome Message Bubble */}
            <div className="max-w-[90%] bg-white rounded-xl rounded-tl-none px-3.5 py-2.5 shadow-sm text-xs text-slate-800 space-y-1">
              <p className="font-bold text-[#075E54] text-[11px]">
                Dr. Parag Mahajan&apos;s Clinic Desk
              </p>
              <p className="leading-relaxed">
                Welcome! Send your message directly from the website — no redirect needed. Your message goes straight to our clinic WhatsApp desk.
              </p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                नमस्कार! तुम्ही थेट इथूनच मेसेज पाठवू शकता. तुमचा संदेश आमच्या क्लिनिक व्हॉट्सॲपवर पोहोचतो.
              </p>
            </div>

            {/* Quick Suggestion Chips (only before first user message) */}
            {messages.length === 0 && !isEditingProfile && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => handleSendMessage(null, prompt)}
                    className="text-[11px] font-semibold bg-white hover:bg-emerald-50 text-[#075E54] border border-emerald-200 px-2.5 py-1 rounded-full shadow-sm transition cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Dynamic Messages */}
            {messages.map((msg, idx) => {
              const isVisitor = msg.senderRole !== 'CLINIC';
              return (
                <div
                  key={msg._id || msg.id || idx}
                  className={`flex ${isVisitor ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 shadow-sm text-xs space-y-0.5 ${
                      isVisitor
                        ? 'bg-[#DCF8C6] text-slate-900 rounded-tr-none'
                        : 'bg-white text-slate-800 rounded-tl-none'
                    }`}
                  >
                    {!isVisitor && (
                      <p className="text-[10px] font-bold text-[#075E54]">
                        {msg.repliedByName || APP_CONFIG.CLINIC_NAME}
                      </p>
                    )}
                    <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.message}</p>
                    <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500 pt-0.5">
                      <span>{formatTime(msg.createdAt)}</span>
                      {isVisitor && (
                        msg.deliveryStatus === 'SENT_TO_WHATSAPP' ? (
                          <CheckCheck className="w-3.5 h-3.5 text-sky-600" title="Delivered to Clinic WhatsApp" />
                        ) : (
                          <Check className="w-3 h-3 text-emerald-700" title="Received by Clinic Desk" />
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Error Banner */}
          {error && (
            <div className="px-3 py-1.5 bg-rose-50 border-t border-rose-200 text-[11px] font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Profile Setup or Message Composer */}
          {isEditingProfile ? (
            <form onSubmit={handleSaveProfile} className="p-3 bg-white border-t border-slate-200 space-y-2">
              <p className="text-[11px] font-bold text-[#0F2C3D]">
                Enter your details to start chatting with the clinic:
              </p>
              <div className="grid grid-cols-1 gap-2">
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Your Full Name *"
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-300 bg-[#F4F7FA] text-[#0F2C3D] focus:outline-none focus:ring-2 focus:ring-[#25D366]"
                  />
                </div>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    required
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    placeholder="Your 10-Digit Mobile Number *"
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-300 bg-[#F4F7FA] text-[#0F2C3D] focus:outline-none focus:ring-2 focus:ring-[#25D366]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold transition shadow-sm cursor-pointer"
              >
                Start WhatsApp Chat
              </button>
            </form>
          ) : (
            <div className="bg-white border-t border-slate-200">
              <div className="px-3 py-1 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                <span className="truncate">
                  Chatting as <strong className="text-[#0F2C3D]">{profile.name}</strong> ({profile.phone})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(profile.name);
                    setDraftPhone(profile.phone);
                    setIsEditingProfile(true);
                  }}
                  className="text-[#0D7A7E] font-bold hover:underline shrink-0 ml-2 cursor-pointer"
                >
                  Change
                </button>
              </div>
              <form onSubmit={handleSendMessage} className="p-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type your message here..."
                  disabled={sending}
                  className="flex-1 px-3.5 py-2 text-xs rounded-full border border-slate-300 bg-[#F4F7FA] text-[#0F2C3D] focus:outline-none focus:ring-2 focus:ring-[#25D366]"
                />
                <button
                  type="submit"
                  disabled={sending || !messageInput.trim()}
                  className="w-9 h-9 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow-sm transition cursor-pointer"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Floating WhatsApp Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="group inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs sm:text-sm shadow-xl hover:shadow-2xl transition-all cursor-pointer border-2 border-white"
        aria-label="Open Clinic WhatsApp Chat"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <WhatsAppLogoIcon className="w-5 h-5" />
        )}
        <span className="hidden sm:inline">
          {isOpen ? 'Close Chat' : 'WhatsApp Chat'}
        </span>
      </button>
    </div>
  );
};
