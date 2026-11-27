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
  HelpCircle,
  ArrowLeft,
  Clock,
  Sparkles,
  ShieldCheck,
  Bookmark,
  Wand2,
  FlaskConical,
  LayoutGrid
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { QuestionNavigatorPanel } from '../../../components/common/QuestionNavigatorPanel';
import { mapsApiService } from '../services/mapsApiService';
import { MAPS_QUESTIONS } from '../data/mapsQuestions';
import { SUPPORTED_LANGUAGES, UI_TRANSLATIONS, QUESTION_TRANSLATIONS } from '../data/mapsTranslations';
import { unscoredQuestionIds } from '../services/scoringEngine';

export const MapsAssessmentRunner = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { user, isMainAdmin, isStaff } = useAuth();

  // Development / Staff Testing Authorization
  const isDev = Boolean(import.meta.env.DEV);
  const canUseAutoAnswer = isDev || isMainAdmin || isStaff || user?.role === 'DOCTOR';

  // Core state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [language, setLanguage] = useState('en');
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showQuestionGrid, setShowQuestionGrid] = useState(false);

  // Marked for Review & Auto Answer state
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [autoAnswering, setAutoAnswering] = useState(false);
  const [autoAnswerNotice, setAutoAnswerNotice] = useState(null);

  // Load existing attempt or create new
  useEffect(() => {
    let isMounted = true;
    const fetchAttempt = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await mapsApiService.getAttempt(assignmentId);
        if (res?.success && isMounted) {
          setAttempt(res.data.attempt);
          setAssignment(res.data.assignment);
          let loadedAnswers = res.data.attempt.answers || {};
          try {
            const cached = localStorage.getItem(`bnh_maps_answers_${assignmentId}`);
            if (cached) {
              const parsed = JSON.parse(cached);
              loadedAnswers = { ...loadedAnswers, ...parsed };
            }
          } catch (_) {}
          setAnswers(loadedAnswers);
          // Resume at first unanswered question
          const answeredIds = new Set(Object.keys(loadedAnswers).map(Number));
          const firstUnanswered = MAPS_QUESTIONS.findIndex(q => !answeredIds.has(q.id));
          if (firstUnanswered >= 0) {
            setCurrentIndex(firstUnanswered);
          }
          if (res.data.attempt.status === 'completed') {
            navigate(`/portal/assessments/maps/success/${assignmentId}`, { replace: true });
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load MAPS attempt:', err);
          setError(err.message || 'Could not load MAPS assessment attempt.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAttempt();
    return () => {
      isMounted = false;
    };
  }, [assignmentId, navigate]);

  const currentQ = MAPS_QUESTIONS[currentIndex] || MAPS_QUESTIONS[0];
  const totalQuestions = MAPS_QUESTIONS.length;
  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);
  const isCurrentUnscored = unscoredQuestionIds.includes(currentQ.id);

  // Internationalization helper
  const ui = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  const getQuestionContent = useCallback((q) => {
    if (language === 'en') {
      return {
        text: q.text,
        options: q.options
      };
    }
    const translated = QUESTION_TRANSLATIONS[language]?.[String(q.id)];
    if (translated && translated.text) {
      return {
        text: translated.text,
        options: q.options.map((opt, idx) => ({
          ...opt,
          label: translated.options?.[idx] || opt.label
        }))
      };
    }
    return {
      text: q.text,
      options: q.options
    };
  }, [language]);

  const { text: displayText, options: displayOptions } = getQuestionContent(currentQ);

  // Debounced Autosave to batch rapid responses and eliminate unnecessary network overhead
  const pendingBatchRef = useRef({});
  const saveTimerRef = useRef(null);

  const flushSave = useCallback(async () => {
    const toSave = { ...pendingBatchRef.current };
    if (Object.keys(toSave).length === 0) return;
    pendingBatchRef.current = {};
    try {
      setSaving(true);
      await mapsApiService.saveProgress(assignmentId, toSave);
      setLastSaved(new Date());
    } catch (saveErr) {
      console.warn('Autosave warning:', saveErr);
    } finally {
      setSaving(false);
    }
  }, [assignmentId]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleSelectOption = (optionValue) => {
    const updated = { ...answers, [currentQ.id]: optionValue };
    setAnswers(updated);
    try {
      localStorage.setItem(`bnh_maps_answers_${assignmentId}`, JSON.stringify(updated));
    } catch (_) {}

    // Queue for debounced batch save (1200ms)
    pendingBatchRef.current[currentQ.id] = optionValue;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(flushSave, 1200);

    // Auto-advance if not on last question
    if (currentIndex < totalQuestions - 1) {
      setTimeout(() => {
        setCurrentIndex(prev => Math.min(totalQuestions - 1, prev + 1));
      }, 180);
    }
  };

  const toggleFlag = (qId) => {
    setFlaggedQuestions(prev => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  /**
   * Deterministic Testing Utility:
   * Selects valid option for every unanswered question.
   * Preserves manual user responses, unscored question rules, and never auto-submits.
   */
  const handleAutoAnswer = async () => {
    try {
      setAutoAnswering(true);
      setError(null);
      const updatedAnswers = { ...answers };
      const deltaToSave = {};
      let filledCount = 0;

      MAPS_QUESTIONS.forEach(q => {
        // Do not overwrite answers that have already been selected manually
        const existing = updatedAnswers[q.id];
        if (existing === undefined || existing === null || existing === '') {
          // Select deterministic valid option from that specific question's available options
          const optIndex = q.id % q.options.length;
          const chosenOpt = q.options[optIndex].value;
          updatedAnswers[q.id] = chosenOpt;
          deltaToSave[q.id] = chosenOpt;
          filledCount++;
        }
      });

      setAnswers(updatedAnswers);

      // Autosave delta to backend
      if (Object.keys(deltaToSave).length > 0) {
        setSaving(true);
        await mapsApiService.saveProgress(assignmentId, deltaToSave);
        setLastSaved(new Date());
        setSaving(false);
      }

      setAutoAnswerNotice(
        filledCount > 0
          ? `Auto Answer complete: ${filledCount} unanswered questions filled with valid test options. Review answers and click Submit when ready.`
          : 'All 147 questions were already answered. No changes made.'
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
      const res = await mapsApiService.submitAttempt(assignmentId, answers, language);
      if (res?.success) {
        try {
          localStorage.removeItem(`bnh_maps_answers_${assignmentId}`);
        } catch (_) {}
        navigate(`/portal/assessments/maps/success/${assignmentId}`);
      } else {
        setError(res?.error?.message || 'Submission failed. Please check unanswered questions.');
      }
    } catch (err) {
      console.error('Submit error:', err);
      setError(err.message || 'Error finalizing assessment submission.');
    } finally {
      setSubmitting(false);
      setShowConfirmModal(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7FBF8] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 border-4 border-[#00BFA6] border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-lg font-bold text-[#153C47]">Loading MAPS Adult Assessment...</h2>
        <p className="text-xs text-gray-500 mt-1">Preparing your psychometric evaluation battery</p>
      </div>
    );
  }

  if (error && !attempt) {
    return (
      <div className="min-h-screen bg-[#F7FBF8] flex flex-col items-center justify-center p-6">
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
    <div className="min-h-screen bg-[#F7FBF8] text-[#153C47] flex flex-col justify-between">
      {/* Top Header Bar */}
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
                  MAPS Adult Psychometry
                </span>
                <span className="text-xs text-gray-400">|</span>
                <span className="text-xs font-semibold text-[#153C47]">
                  Patient: {attempt?.patient?.fullName} ({attempt?.patient?.patientId})
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-[#153C47]">
                MAPS Adult Personality Assessment
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs">
              <Globe className="w-3.5 h-3.5 text-gray-500" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent font-medium text-xs text-[#153C47] focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Autosave Indicator */}
            <div className="text-[11px] text-gray-500 flex items-center gap-1">
              {saving ? (
                <>
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Saved</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Linear Progress Bar */}
        <div className="max-w-5xl mx-auto mt-3">
          <div className="flex items-center justify-between text-[11px] text-gray-500 font-medium mb-1">
            <span>Progress: {answeredCount} / {totalQuestions} answered</span>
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
        {/* Main Assessment Card */}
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

          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
            {/* Question Header & Controls */}
            <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-4 gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
                  {ui.question} {currentQ.id} {ui.of} {totalQuestions}
                </span>
                {isCurrentUnscored && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-medium">
                    {ui.unscoredNote}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* Mark for review toggle */}
                <button
                  type="button"
                  onClick={() => toggleFlag(currentQ.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                    flaggedQuestions.has(currentQ.id)
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                  }`}
                  title="Mark or unmark question for review"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${flaggedQuestions.has(currentQ.id) ? 'fill-amber-500 text-amber-600' : ''}`} />
                  <span>{flaggedQuestions.has(currentQ.id) ? 'Marked for Review' : 'Mark for Review'}</span>
                </button>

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
            </div>

          {/* Question Text */}
          <div className="py-2">
            <h2 key={`maps-q-text-${currentQ.id}-${language}`} className="text-lg sm:text-xl font-bold text-[#153C47] leading-relaxed">
              {displayText}
            </h2>
          </div>

          {/* Options List */}
          <div className="space-y-3" key={`maps-opts-${currentQ.id}-${language}`}>
            {displayOptions.map((opt, idx) => {
              const isSelected = answers[currentQ.id] === opt.value || answers[currentQ.id] === opt.label;
              return (
                <button
                  key={`maps-opt-${currentQ.id}-${language}-${opt.value}-${idx}`}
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
                      {String.fromCharCode(65 + idx)}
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
              <span>{ui.previous}</span>
            </button>

            {answeredCount === totalQuestions ? (
              <button
                onClick={() => setShowConfirmModal(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{ui.submit}</span>
              </button>
            ) : currentIndex === totalQuestions - 1 ? (
              <button
                onClick={() => setShowConfirmModal(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
              >
                <span>Review & Submit</span>
              </button>
            ) : (
              <button
                onClick={() => setCurrentIndex(prev => Math.min(totalQuestions - 1, prev + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-bold shadow-sm transition cursor-pointer"
              >
                <span>{ui.next}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </main>

        {/* Question Navigator Sidebar (Visible on desktop / laptop screens) */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 sticky top-24">
          <QuestionNavigatorPanel
            title="MAPS Question Navigator"
            items={MAPS_QUESTIONS}
            currentIndex={currentIndex}
            onSelectIndex={(idx) => setCurrentIndex(idx)}
            answers={answers}
            flaggedSet={flaggedQuestions}
            canUseAutoAnswer={canUseAutoAnswer}
            onAutoAnswer={handleAutoAnswer}
            autoAnswering={autoAnswering}
            getItemNumber={(q) => q.id}
          />
        </aside>
      </div>

      {/* Mobile Navigator Drawer Modal */}
      {showQuestionGrid && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 lg:hidden">
          <div className="w-full max-w-lg max-h-[85vh] overflow-hidden">
            <QuestionNavigatorPanel
              title="MAPS Question Navigator"
              items={MAPS_QUESTIONS}
              currentIndex={currentIndex}
              onSelectIndex={(idx) => setCurrentIndex(idx)}
              answers={answers}
              flaggedSet={flaggedQuestions}
              canUseAutoAnswer={canUseAutoAnswer}
              onAutoAnswer={handleAutoAnswer}
              autoAnswering={autoAnswering}
              getItemNumber={(q) => q.id}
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
                {ui.confirmSubmitTitle}
              </h3>
              <p className="text-xs text-gray-600 text-center leading-relaxed">
                {answeredCount < totalQuestions ? (
                  <span className="text-amber-600 font-semibold">
                    Warning: You have completed {answeredCount} of {totalQuestions} questions. All questions must be completed before submission.
                  </span>
                ) : (
                  <span>
                    You have completed all 147 questions. Once submitted, your answers will be securely transferred for clinical review by Dr. Parag Keshav Mahajan.
                  </span>
                )}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting || answeredCount < totalQuestions}
                  className="flex-1 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-extrabold shadow-sm transition disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Confirm & Submit</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-3 text-center text-[11px] text-gray-500">
        Bharti Neuropsychiatry Hospital &bull; The Mind Solutions Center &bull; Medical Director: Dr. Parag Keshav Mahajan
      </footer>
    </div>
  );
};
