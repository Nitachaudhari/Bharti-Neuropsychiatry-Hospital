import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Brain,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Globe,
  Save,
  Send,
  ArrowLeft,
  Clock,
  Layers,
  Info,
  Bookmark,
  Wand2,
  FlaskConical,
  LayoutGrid
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { QuestionNavigatorPanel } from '../../../components/common/QuestionNavigatorPanel';
import { kieiApiService } from '../services/kieiApiService';
import { KIEI_QUESTIONS, BLOCK_METADATA } from '../data/kieiQuestions';
import {
  UI_TRANSLATIONS,
  BLOCK_GUIDES,
  STANDARD_OPTIONS,
  QUESTION_LOCALIZATION
} from '../data/kieiTranslations';

export const KieiAssessmentRunner = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { user, isMainAdmin, isStaff } = useAuth();

  // Development / Staff Testing Authorization
  const isDev = Boolean(import.meta.env.DEV);
  const canUseAutoAnswer = isDev || isMainAdmin || isStaff || user?.role === 'DOCTOR';

  // Core state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [session, setSession] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [language, setLanguage] = useState('en');
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showQuestionGrid, setShowQuestionGrid] = useState(false);

  // Marked for Review & Auto Answer state
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [autoAnswering, setAutoAnswering] = useState(false);
  const [autoAnswerNotice, setAutoAnswerNotice] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchSession = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await kieiApiService.getSession(assignmentId, language);
        if (res?.success && isMounted) {
          setSession(res.data.session);
          setAssignment(res.data.assignment);
          if (res.data.session.testLanguage && ['en', 'hi', 'mr'].includes(res.data.session.testLanguage)) {
            setLanguage(res.data.session.testLanguage);
          }
          let loadedAnswers = res.data.session.answers || {};
          try {
            const cached = localStorage.getItem(`bnh_kiei_answers_${assignmentId}`);
            if (cached) {
              const parsed = JSON.parse(cached);
              loadedAnswers = { ...loadedAnswers, ...parsed };
            }
          } catch (_) {}
          setAnswers(loadedAnswers);
          // Resume at first unanswered
          const answeredNums = new Set(Object.keys(loadedAnswers).map(Number));
          const firstUnanswered = KIEI_QUESTIONS.findIndex(q => !answeredNums.has(q.number));
          if (firstUnanswered >= 0) {
            setCurrentIndex(firstUnanswered);
          }
          if (res.data.session.status === 'completed') {
            navigate(`/portal/assessments/kiei/success/${assignmentId}`, { replace: true });
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load Introvert-Extrovert Test session:', err);
          setError(err.message || 'Could not load Introvert-Extrovert Test session.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSession();
    return () => {
      isMounted = false;
    };
  }, [assignmentId, navigate]);

  const currentQ = KIEI_QUESTIONS[currentIndex] || KIEI_QUESTIONS[0];
  const totalQuestions = KIEI_QUESTIONS.length;
  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);
  const blockMeta = BLOCK_METADATA[currentQ.block] || {};

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    // Persist language selection immediately
    kieiApiService.saveProgress(assignmentId, {}, newLang).catch((err) => {
      console.warn('Language preference save warning:', err);
    });
  };
  const ui = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;
  const guide = BLOCK_GUIDES[currentQ.block]?.[language] || {
    title: `${blockMeta.name}: ${blockMeta.description}`,
    instructions: blockMeta.instructions
  };

  // Localized Question & Options Resolver
  const getQuestionContent = useCallback((q) => {
    if (language === 'en') {
      return {
        text: q.text,
        options: q.options
      };
    }

    const loc = QUESTION_LOCALIZATION[q.number]?.[language];
    const text = loc?.text || q.text;

    let options = q.options;
    if (q.block === 'A') {
      options = loc?.options || q.options;
    } else if (STANDARD_OPTIONS[q.block]?.[language]) {
      options = STANDARD_OPTIONS[q.block][language];
    }

    return {
      text,
      options
    };
  }, [language]);

  const { text: displayText, options: displayOptions } = getQuestionContent(currentQ);

  // Debounced Autosave to batch rapid responses
  const pendingBatchRef = useRef({});
  const saveTimerRef = useRef(null);

  const flushSave = useCallback(async () => {
    const toSave = { ...pendingBatchRef.current };
    if (Object.keys(toSave).length === 0) return;
    pendingBatchRef.current = {};
    try {
      setSaving(true);
      await kieiApiService.saveProgress(assignmentId, toSave, language);
    } catch (saveErr) {
      console.warn('Autosave warning:', saveErr);
    } finally {
      setSaving(false);
    }
  }, [assignmentId, language]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleSelectOption = (optionValue) => {
    const updated = { ...answers, [currentQ.number]: optionValue };
    setAnswers(updated);
    try {
      localStorage.setItem(`bnh_kiei_answers_${assignmentId}`, JSON.stringify(updated));
    } catch (_) {}

    // Queue for debounced batch save (1200ms)
    pendingBatchRef.current[currentQ.number] = optionValue;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(flushSave, 1200);

    if (currentIndex < totalQuestions - 1) {
      setTimeout(() => {
        setCurrentIndex(prev => Math.min(totalQuestions - 1, prev + 1));
      }, 180);
    }
  };

  const toggleFlag = (qNum) => {
    setFlaggedQuestions(prev => {
      const next = new Set(prev);
      if (next.has(qNum)) next.delete(qNum);
      else next.add(qNum);
      return next;
    });
  };

  /**
   * Deterministic Testing Utility:
   * Selects valid option for every unanswered question.
   * Preserves manual user responses, block question rules, and never auto-submits.
   */
  const handleAutoAnswer = async () => {
    try {
      setAutoAnswering(true);
      setError(null);
      const updatedAnswers = { ...answers };
      const deltaToSave = {};
      let filledCount = 0;

      KIEI_QUESTIONS.forEach(q => {
        // Do not overwrite answers that have already been selected manually
        const existing = updatedAnswers[q.number];
        if (existing === undefined || existing === null || existing === '') {
          // Select deterministic valid option from that specific question's available options
          const optIndex = q.number % q.options.length;
          const chosenOpt = q.options[optIndex].value;
          updatedAnswers[q.number] = chosenOpt;
          deltaToSave[q.number] = chosenOpt;
          filledCount++;
        }
      });

      setAnswers(updatedAnswers);

      // Autosave delta to backend
      if (Object.keys(deltaToSave).length > 0) {
        setSaving(true);
        await kieiApiService.saveProgress(assignmentId, deltaToSave, language);
        setSaving(false);
      }

      setAutoAnswerNotice(
        filledCount > 0
          ? `Auto Answer complete: ${filledCount} unanswered items filled with valid test options. Review answers below and click Submit when ready.`
          : 'All 70 questions were already answered. No changes made.'
      );
      setTimeout(() => setAutoAnswerNotice(null), 8000);
    } catch (err) {
      console.error('Auto answer failed:', err);
      setError('Failed to auto-save test answers. Please try again.');
    } finally {
      setAutoAnswering(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError(null);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      const res = await kieiApiService.submitSession(assignmentId, answers, language);
      if (res?.success) {
        try {
          localStorage.removeItem(`bnh_kiei_answers_${assignmentId}`);
        } catch (_) {}
        navigate(`/portal/assessments/kiei/success/${assignmentId}`);
      } else {
        setError(res?.error?.message || 'Submission failed. Please answer all 70 questions.');
      }
    } catch (err) {
      console.error('Submit error:', err);
      setError(err.message || 'Error finalizing test submission.');
    } finally {
      setSubmitting(false);
      setShowConfirmModal(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7FA] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 border-4 border-[#00BFA6] border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-lg font-bold text-[#153C47]">Loading Introvert-Extrovert Test...</h2>
        <p className="text-xs text-gray-500 mt-1">Introvert-Extrovert Assessment (70-Item Battery)</p>
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="min-h-screen bg-[#F4F7FA] flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-red-200 shadow-sm text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-extrabold text-[#153C47]">Assessment Unavailable</h2>
          <p className="text-xs text-gray-600 leading-relaxed">{error}</p>
          <button
            onClick={() => navigate('/patient/dashboard')}
            className="w-full py-2.5 px-4 bg-[#00BFA6] text-white rounded-xl text-xs font-bold hover:bg-[#00a892] transition cursor-pointer"
          >
            Return to Patient Portal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#153C47] flex flex-col justify-between">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 py-3.5 shadow-xs">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/patient/dashboard')}
              title="Return to Dashboard"
              className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/30">
                  Introvert-Extrovert Test
                </span>
                <span className="text-xs text-gray-400">|</span>
                <span className="text-xs font-semibold text-[#153C47]">
                  {ui.candidate || 'Patient'}: {session?.patient?.fullName} ({session?.patient?.patientId})
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-[#153C47]">
                {ui.testTitle || 'Introvert-Extrovert Test'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs">
              <Globe className="w-3.5 h-3.5 text-gray-500" />
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-transparent font-medium text-xs text-[#153C47] focus:outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>

            <div className="text-[11px] text-gray-500 flex items-center gap-1">
              {saving ? (
                <>
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{ui.autoSaved || 'Saved'}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="max-w-5xl mx-auto mt-3">
          <div className="flex items-center justify-between text-[11px] text-gray-500 font-medium mb-1">
            <span>{ui.answered || 'Progress'}: {answeredCount} / {totalQuestions} ({ui.ofTotal || 'of 70'})</span>
            <span className="font-bold text-[#00BFA6]">{progressPercent}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#00BFA6] h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </header>

      {/* Main Assessment Body & Navigation Sidebar */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 lg:py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Runner Card */}
        <main className="lg:col-span-8 xl:col-span-9 w-full flex flex-col justify-center space-y-4">
          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {autoAnswerNotice && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{autoAnswerNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setAutoAnswerNotice(null)}
                className="text-amber-700 hover:text-amber-900 font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
            {/* Block Instructions Card */}
            <div className="p-4 rounded-2xl bg-[#E5F8F4]/40 border border-[#00BFA6]/20 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#008e7b] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{guide.title}</span>
                </span>
                {/* Mobile Navigator Drawer Toggle */}
                <button
                  type="button"
                  onClick={() => setShowQuestionGrid(true)}
                  className="lg:hidden text-xs text-[#00BFA6] hover:bg-[#E5F8F4] font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E5F8F4]/60 border border-[#00BFA6]/30 cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Navigator ({answeredCount}/{totalQuestions})</span>
                </button>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                {guide.instructions}
              </p>
            </div>

            {/* Question Header & Review Flag */}
            <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
                  {ui.questionOf || 'Item'} {currentQ.number} {ui.ofTotal ? `(${ui.ofTotal})` : `of ${totalQuestions}`}
                </span>
                <span className="text-xs text-gray-500 font-medium">
                  Block {currentQ.block}
                </span>
              </div>

              {/* Mark for review toggle */}
              <button
                type="button"
                onClick={() => toggleFlag(currentQ.number)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                  flaggedQuestions.has(currentQ.number)
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                }`}
                title="Mark or unmark question for review"
              >
                <Bookmark className={`w-3.5 h-3.5 ${flaggedQuestions.has(currentQ.number) ? 'fill-amber-500 text-amber-600' : ''}`} />
                <span>{flaggedQuestions.has(currentQ.number) ? 'Marked for Review' : 'Mark for Review'}</span>
              </button>
            </div>

            {/* Question Text */}
            <div className="py-2">
              <h2 key={`kiei-q-text-${currentQ.number}-${language}`} className="text-lg sm:text-xl font-bold text-[#153C47] leading-relaxed">
                {displayText}
              </h2>
            </div>

            {/* Options */}
            <div className="space-y-3" key={`kiei-opts-${currentQ.number}-${language}`}>
              {displayOptions.map((opt, idx) => {
                const isSelected = String(answers[currentQ.number]) === String(opt.value);
                return (
                  <button
                    key={`opt-${currentQ.number}-${language}-${opt.value}-${idx}`}
                    type="button"
                    onClick={() => handleSelectOption(opt.value)}
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-[#00BFA6] bg-[#E5F8F4]/50 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSelected
                            ? 'bg-[#00BFA6] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {opt.value}
                      </span>
                      <span className="text-sm font-semibold text-[#153C47]">
                        {opt.label}
                      </span>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        isSelected
                          ? 'border-[#00BFA6] bg-[#00BFA6]'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white"></div>}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <button
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{ui.previous || 'Previous'}</span>
              </button>

              {answeredCount === totalQuestions ? (
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{ui.submitReport || 'Submit Assessment'}</span>
                </button>
              ) : currentIndex === totalQuestions - 1 ? (
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
                >
                  <span>{ui.finishReview || 'Review & Submit'}</span>
                </button>
              ) : (
                <button
                  onClick={() => setCurrentIndex(prev => Math.min(totalQuestions - 1, prev + 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  <span>{ui.next || 'Next Item'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </main>

        {/* Question Navigator Sidebar (Visible on desktop / laptop screens) */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 sticky top-24">
          <QuestionNavigatorPanel
            title="Question Navigator"
            items={KIEI_QUESTIONS}
            currentIndex={currentIndex}
            onSelectIndex={(idx) => setCurrentIndex(idx)}
            answers={answers}
            flaggedSet={flaggedQuestions}
            canUseAutoAnswer={canUseAutoAnswer}
            onAutoAnswer={handleAutoAnswer}
            autoAnswering={autoAnswering}
            getItemNumber={(q) => q.number}
          />
        </aside>
      </div>

      {/* Mobile Navigator Drawer Modal */}
      {showQuestionGrid && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 lg:hidden">
          <div className="w-full max-w-lg max-h-[85vh] overflow-hidden">
            <QuestionNavigatorPanel
              title="Question Navigator"
              items={KIEI_QUESTIONS}
              currentIndex={currentIndex}
              onSelectIndex={(idx) => setCurrentIndex(idx)}
              answers={answers}
              flaggedSet={flaggedQuestions}
              canUseAutoAnswer={canUseAutoAnswer}
              onAutoAnswer={handleAutoAnswer}
              autoAnswering={autoAnswering}
              getItemNumber={(q) => q.number}
              isMobileDrawer={true}
              onCloseMobileDrawer={() => setShowQuestionGrid(false)}
            />
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E5F8F4] text-[#00BFA6] flex items-center justify-center mx-auto">
                <Send className="w-6 h-6" />
              </div>
              <h3 className="text-center font-extrabold text-[#153C47] text-lg">
                {ui.reviewTitle || 'Submit Introvert-Extrovert Test'}
              </h3>
              <p className="text-xs text-gray-600 text-center leading-relaxed">
                {answeredCount < totalQuestions ? (
                  <span className="text-amber-600 font-semibold">
                    {ui.remainingMsg ? ui.remainingMsg.replace('{count}', totalQuestions - answeredCount) : `Warning: ${totalQuestions - answeredCount} items remaining.`}
                  </span>
                ) : (
                  <span>
                    {ui.allAnswered || 'You have answered all 70 items across Blocks A to E.'}
                  </span>
                )}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  {ui.backToQuestions || 'Cancel'}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting || answeredCount < totalQuestions}
                  className="flex-1 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-extrabold shadow-sm transition disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>{ui.scoring || 'Submitting...'}</span>
                    </>
                  ) : (
                    <span>{ui.submitReport || 'Confirm & Submit'}</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-3 text-center text-[11px] text-gray-500">
        Bharti Neuropsychiatry Clinic &bull; The Mind Solutions Center &bull; Medical Director: Dr. Parag Keshav Mahajan
      </footer>
    </div>
  );
};
