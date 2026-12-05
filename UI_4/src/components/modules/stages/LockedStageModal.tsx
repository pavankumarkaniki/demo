import React from 'react';
import { Lock, RefreshCw, Scan, X } from 'lucide-react';

export interface LockedStageInfo {
  stageNumber: 5 | 6;
  title: string;
  subtitle: string;
  description: string;
}

interface LockedStageModalProps {
  stage: LockedStageInfo | null;
  onClose: () => void;
}

export const LockedStageModal: React.FC<LockedStageModalProps> = ({ stage, onClose }) => {
  const [previewActive, setPreviewActive] = React.useState(false);

  React.useEffect(() => {
    setPreviewActive(false);
  }, [stage?.stageNumber]);

  if (!stage) return null;

  const isAR = stage.stageNumber === 5;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="locked-stage-title"
    >
      <div
        className="x2-grad-surface rounded-3xl p-6 sm:p-8 max-w-md w-full text-center relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close locked stage dialog"
          className="absolute top-4 right-4 w-8 h-8 rounded-xl x2-btn-secondary flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 text-white mx-auto flex items-center justify-center mb-4 relative shadow-md">
          {isAR ? <Scan className="w-7 h-7" /> : <RefreshCw className="w-7 h-7" />}
          <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white text-purple-700 border border-purple-200 flex items-center justify-center shadow">
            <Lock className="w-3 h-3" />
          </span>
        </div>

        <span className="x2-badge-purple px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
          Stage {stage.stageNumber} · Upcoming Release
        </span>

        <h3 id="locked-stage-title" className="text-xl font-bold mt-3 text-slate-900">
          {stage.title}
        </h3>
        <p className="text-xs sm:text-sm x2-muted mt-2 leading-relaxed">{stage.description}</p>

        {/* Interactive Preview Widget */}
        <button
          type="button"
          onClick={() => setPreviewActive((p) => !p)}
          className="mt-4 w-full rounded-2xl p-3.5 text-left border border-purple-200 bg-gradient-to-r from-purple-50/90 via-white to-cyan-50/90 hover:border-purple-400 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-purple-700">
            <span>{isAR ? 'Interactive AR Spatial Preview' : 'Interactive Recall Flashcard Preview'}</span>
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[10px]">
              {previewActive ? 'Hide' : 'Try Preview'}
            </span>
          </div>
          {previewActive && (
            <div className="mt-2.5 pt-2.5 border-t border-purple-100 text-xs text-slate-700">
              {isAR
                ? 'Spatial anchor locked: Exploded BOM Callout #01 (Impeller Housing) · 18° isometric projection ready.'
                : 'Q: Why must WARNING blocks precede procedural steps? — A: Operators must see hazard controls before performing physical actions.'}
            </div>
          )}
        </button>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="x2-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            Continue Active Stages
          </button>
        </div>
      </div>
    </div>
  );
};
