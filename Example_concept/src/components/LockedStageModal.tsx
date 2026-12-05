import React from 'react';
import { Lock, RefreshCw, Scan, X } from 'lucide-react';

interface LockedStageModalProps {
  stageNum: 5 | 6 | null;
  onClose: () => void;
}

export const LockedStageModal: React.FC<LockedStageModalProps> = ({ stageNum, onClose }) => {
  if (!stageNum) return null;

  const isAR = stageNum === 5;
  const title = isAR ? 'Stage 05 — AR Approach' : 'Stage 06 — Revision';
  const description = isAR
    ? 'Augmented Reality interactive service overlays for field inspection and maintenance guidance are currently locked and scheduled for an upcoming release.'
    : 'Guided key-concept recall, terminology flashcards, and adaptive revision checkpoints are currently locked until the revision module unlocks.';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="locked-stage-title"
    >
      <div
        className="surface-card-light rounded-3xl p-6 sm:p-8 max-w-md w-full text-center relative stage-transition"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          className="absolute top-4 right-4 w-8 h-8 rounded-xl border inner-tile flex items-center justify-center opacity-70 hover:opacity-100 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-purple-500/12 text-purple-600 mx-auto flex items-center justify-center mb-4 relative">
          {isAR ? <Scan className="w-7 h-7" /> : <RefreshCw className="w-7 h-7" />}
          <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center shadow">
            <Lock className="w-3 h-3" />
          </span>
        </div>

        <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-purple-500/12 text-purple-600 border border-purple-500/25">
          STAGE LOCKED • UPCOMING FEATURE
        </span>

        <h3 id="locked-stage-title" className="text-xl font-extrabold mt-3">
          {title}
        </h3>
        <p className="text-xs sm:text-sm opacity-75 mt-2 leading-relaxed">{description}</p>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="btn-brand-primary px-6 py-2.5 rounded-xl text-xs font-extrabold"
          >
            Continue Active Workspace
          </button>
        </div>
      </div>
    </div>
  );
};
