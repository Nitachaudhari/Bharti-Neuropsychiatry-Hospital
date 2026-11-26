import React from 'react';
import {
  Layers,
  FlaskConical,
  Wand2,
  CheckCircle2,
  Bookmark,
  X
} from 'lucide-react';

/**
 * Reusable Question Number Navigation Panel & Status Sidebar
 * 
 * Supports:
 * - MAPS (147 items) & KIEI (70 items)
 * - Status Color System:
 *   - Green: Answered
 *   - Blue: Current Question (with answered/flagged indicators retained)
 *   - Grey: Not Answered
 *   - Yellow: Marked for Review
 * - Synchronized navigation when clicking any question number
 * - Development/testing-only Auto Answer button
 * - Responsive desktop sidebar and mobile slide-over drawer
 */
export const QuestionNavigatorPanel = ({
  title = 'Question Navigator',
  items = [],
  currentIndex = 0,
  onSelectIndex,
  answers = {},
  flaggedSet = new Set(),
  canUseAutoAnswer = false,
  onAutoAnswer,
  autoAnswering = false,
  getItemNumber = (q) => q.id || q.number,
  isMobileDrawer = false,
  onCloseMobileDrawer
}) => {
  const totalCount = items.length;
  const answeredCount = Object.keys(answers).length;
  const pendingCount = Math.max(0, totalCount - answeredCount);
  const flaggedCount = flaggedSet.size;

  return (
    <div className={`flex flex-col bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4 ${isMobileDrawer ? 'h-full max-h-[90vh]' : 'w-full'}`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#00BFA6]" />
            <h3 className="font-extrabold text-[#153C47] text-sm sm:text-base">
              {title}
            </h3>
          </div>
          <div className="text-[11px] text-gray-500 font-medium mt-0.5">
            {answeredCount} of {totalCount} completed ({pendingCount} pending)
          </div>
        </div>

        {isMobileDrawer && onCloseMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition cursor-pointer"
            title="Close Panel"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Testing-Only Auto Answer Button */}
      {canUseAutoAnswer && (
        <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/90 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
              Testing Utility
            </span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-200/80 text-amber-900">
              DEV ONLY
            </span>
          </div>
          <p className="text-[11px] text-amber-800/90 leading-snug">
            Fills only unanswered questions with deterministic valid options. Existing answers are preserved.
          </p>
          <button
            type="button"
            onClick={onAutoAnswer}
            disabled={autoAnswering}
            className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {autoAnswering ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Auto-filling answers...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-3.5 h-3.5" />
                <span>Auto Answer — Testing Only</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Status Legend */}
      <div className="bg-slate-50/90 rounded-2xl p-3 border border-slate-200/70 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
          <span>Question Status Legend</span>
          {flaggedCount > 0 && (
            <span className="text-amber-700 font-bold lowercase">
              {flaggedCount} flagged
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-700">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-emerald-500 border border-emerald-600 shrink-0"></span>
            <span>Answered</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-blue-600 ring-1 ring-blue-400 shrink-0"></span>
            <span>Current Question</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-slate-100 border border-slate-300 shrink-0"></span>
            <span>Not Answered</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-amber-400 border border-amber-500 shrink-0"></span>
            <span>Marked for Review</span>
          </div>
        </div>
      </div>

      {/* Question Number Compact Grid */}
      <div className="flex-1 overflow-hidden flex flex-col space-y-2">
        <div className="text-[11px] font-bold text-slate-600 flex items-center justify-between">
          <span>All Questions (Click to jump):</span>
          <span className="text-slate-400 text-[10px]">Total: {totalCount}</span>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-8 md:grid-cols-7 lg:grid-cols-7 xl:grid-cols-8 gap-1.5 overflow-y-auto p-1 max-h-[340px] lg:max-h-[calc(100vh-420px)] rounded-xl border border-slate-100 bg-slate-50/40">
          {items.map((q, idx) => {
            const itemNum = getItemNumber(q);
            const isCurrent = idx === currentIndex;
            const isAnswered = answers[itemNum] !== undefined && answers[itemNum] !== null && answers[itemNum] !== '';
            const isFlagged = flaggedSet.has(itemNum);

            let bgClass = 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200';
            if (isCurrent) {
              bgClass = 'bg-blue-600 text-white font-black ring-2 ring-blue-500 ring-offset-1 shadow-xs';
            } else if (isFlagged) {
              bgClass = 'bg-amber-400 text-amber-950 font-bold border border-amber-500 hover:bg-amber-300 shadow-xs';
            } else if (isAnswered) {
              bgClass = 'bg-emerald-500 text-white font-bold border border-emerald-600 hover:bg-emerald-600 shadow-xs';
            }

            return (
              <button
                key={itemNum}
                type="button"
                onClick={() => {
                  onSelectIndex(idx);
                  if (isMobileDrawer && onCloseMobileDrawer) {
                    onCloseMobileDrawer();
                  }
                }}
                className={`relative h-8 rounded-lg font-bold text-xs flex items-center justify-center transition cursor-pointer select-none ${bgClass}`}
                title={`Question ${itemNum}: ${isAnswered ? 'Answered' : 'Not Answered'}${isFlagged ? ' (Marked for review)' : ''}${isCurrent ? ' (Current)' : ''}`}
              >
                <span>{itemNum}</span>

                {/* Retain answered indicator on current question */}
                {isCurrent && isAnswered && (
                  <span
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-blue-600"
                    title="Answered"
                  />
                )}

                {/* Retain marked-for-review indicator on current question */}
                {isCurrent && isFlagged && (
                  <span
                    className="absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-300 ring-2 ring-blue-600"
                    title="Marked for review"
                  />
                )}

                {/* Retain answered indicator on non-current flagged question */}
                {!isCurrent && isFlagged && isAnswered && (
                  <span
                    className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-600 ring-1 ring-white"
                    title="Answered"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
