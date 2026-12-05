import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  Link2,
  RotateCcw,
  Sparkles,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { LearningModuleSpec } from '../../../types/techPubs';
import {
  getModulePracticalActivity,
  type HotspotActivityData,
  type ModulePracticalActivity,
} from '../../../content/techpubs/moduleActivitiesData';
import { soundEngine } from '../../../utils/soundEngine';

interface Stage3ActivityProps {
  module: LearningModuleSpec;
  isStageCompleted: boolean;
  rewardPoints: number;
  initialAttempts: number;
  onAttempt: () => void;
  onCompleteStage: () => void;
  onNextStage: () => void;
}

function EngineeringHotspotDiagram({
  activity,
  answeredIds,
  activeHotspotId,
  onSelectHotspot,
}: {
  activity: HotspotActivityData;
  answeredIds: Record<string, boolean>;
  activeHotspotId: string;
  onSelectHotspot: (id: string) => void;
}) {
  return (
    <div className="x2-tile rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-purple-600 uppercase tracking-wider">
          {activity.diagramTitle}
        </span>
        <span className="x2-muted">Click hotspots to inspect</span>
      </div>

      <div
        className="relative w-full aspect-[16/7] min-h-[220px] rounded-xl border overflow-hidden"
        style={{ borderColor: 'var(--tp-border)' }}
      >
        <svg viewBox="0 0 800 350" className="w-full h-full" aria-label={activity.diagramTitle}>
          <defs>
            <pattern id="eng-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="800" height="350" fill="url(#eng-grid)" />

          {activity.diagramVariant === 'pump-exploded' && (
            <g stroke="currentColor" fill="none">
              <path d="M100 120 L185 85 L245 120 L245 230 L185 265 L100 230 Z" strokeWidth="2.5" fill="#7C3AED" fillOpacity="0.08" />
              <ellipse cx="172" cy="175" rx="34" ry="48" strokeWidth="1.8" strokeDasharray="5 4" />
              <line x1="210" y1="175" x2="660" y2="175" stroke="#7C3AED" strokeWidth="1.5" strokeDasharray="10 4 2 4" />
              <circle cx="375" cy="175" r="56" strokeWidth="2.2" fill="#8B5CF6" fillOpacity="0.1" />
              <circle cx="375" cy="175" r="18" strokeWidth="1.8" />
              <path d="M375 119 C395 145 395 155 375 175 M431 175 C405 195 395 195 375 175 M375 231 C355 205 355 195 375 175 M319 175 C345 155 355 155 375 175" strokeWidth="1.4" />
              <ellipse cx="505" cy="175" rx="14" ry="46" stroke="#06B6D4" strokeWidth="2" />
              <rect x="565" y="135" width="38" height="80" rx="6" strokeWidth="2" />
              <rect x="632" y="166" width="28" height="18" rx="3" strokeWidth="1.8" />
              <line x1="646" y1="166" x2="672" y2="95" stroke="#7C3AED" strokeWidth="1.5" />
            </g>
          )}

          {activity.diagramVariant === 'valve-section' && (
            <g stroke="currentColor" fill="none">
              <rect x="130" y="95" width="540" height="160" rx="14" strokeWidth="2.5" />
              <rect x="175" y="130" width="450" height="90" rx="6" strokeWidth="1.8" fill="currentColor" fillOpacity="0.03" />
              {Array.from({ length: 18 }).map((_, idx) => (
                <g key={idx} strokeOpacity="0.45" strokeWidth="1.2">
                  <line x1={145 + idx * 28} y1="95" x2={165 + idx * 28} y2="130" />
                  <line x1={145 + idx * 28} y1="220" x2={165 + idx * 28} y2="255" />
                </g>
              ))}
              <circle cx="400" cy="175" r="52" stroke="#7C3AED" strokeWidth="2.4" fill="#7C3AED" fillOpacity="0.1" />
              <rect x="348" y="158" width="104" height="34" strokeWidth="1.6" strokeDasharray="4 3" />
              <rect x="386" y="45" width="28" height="78" strokeWidth="2" />
              <line x1="400" y1="25" x2="400" y2="290" stroke="#06B6D4" strokeWidth="1.5" strokeDasharray="12 4 3 4" />
            </g>
          )}

          {activity.diagramVariant === 'pwp-wall-seal' && (
            <g stroke="currentColor" fill="none">
              <rect x="45" y="55" width="215" height="240" rx="10" strokeOpacity="0.35" strokeWidth="1.5" />
              <rect x="135" y="75" width="28" height="200" fill="currentColor" fillOpacity="0.12" strokeWidth="1.8" />
              <rect x="75" y="155" width="155" height="38" rx="4" stroke="#7C3AED" strokeWidth="2" />
              <rect x="163" y="135" width="20" height="20" stroke="#06B6D4" strokeWidth="1.5" />
              <text x="173" y="148" textAnchor="middle" fontSize="9" fontWeight="700" fill="#06B6D4">90°</text>

              <rect x="292" y="55" width="215" height="240" rx="10" strokeOpacity="0.35" strokeWidth="1.5" />
              <path d="M335 160 L355 182 L392 135" stroke="#7C3AED" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M430 140 L470 180 M470 140 L430 180" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />

              <rect x="540" y="55" width="215" height="240" rx="10" strokeOpacity="0.35" strokeWidth="1.5" />
              <circle cx="648" cy="165" r="46" stroke="#7C3AED" strokeWidth="2" fill="#7C3AED" fillOpacity="0.08" />
              <text x="648" y="160" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">Mmax 5/8 Nm</text>
              <text x="648" y="178" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D97706">+1xM &gt; 0.5 h</text>
            </g>
          )}
        </svg>

        {activity.hotspots.map((hs) => {
          const isActive = hs.id === activeHotspotId;
          const isSolved = answeredIds[hs.id] === true;
          return (
            <button
              key={hs.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectHotspot(hs.id);
              }}
              style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center transition shadow-md cursor-pointer border-2 ${
                isSolved
                  ? 'bg-purple-700 text-white border-white'
                  : isActive
                    ? 'bg-purple-600 text-white border-white scale-115 x2-pulse-ring'
                    : 'bg-white text-purple-700 border-purple-600 hover:scale-110'
              }`}
              aria-label={`Inspect hotspot ${hs.badge}`}
            >
              {isSolved ? '✓' : hs.badge}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const ACTIVITY_TYPE_LABELS: Record<ModulePracticalActivity['type'], string> = {
  sequence: 'Sequence Builder (Drag & Drop)',
  classify: 'Category Classification (Drag & Drop)',
  match: 'Two-Column Interactive Pairing',
  hotspot: 'Engineering Diagram Hotspot Lab',
  audit: 'Pre-Release Error Audit',
};

export const Stage3Activity: React.FC<Stage3ActivityProps> = ({
  module,
  isStageCompleted,
  rewardPoints,
  initialAttempts,
  onAttempt,
  onCompleteStage,
  onNextStage,
}) => {
  const activity = useMemo(() => getModulePracticalActivity(module.id), [module.id]);
  const [attempts, setAttempts] = useState(initialAttempts);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // SEQUENCE STATE
  const [seqOrder, setSeqOrder] = useState<string[]>([]);
  const [draggedSeqId, setDraggedSeqId] = useState<string | null>(null);
  const [dragOverSeqId, setDragOverSeqId] = useState<string | null>(null);
  const [seqChecked, setSeqChecked] = useState(false);

  // CLASSIFY STATE
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [dragOverCatId, setDragOverCatId] = useState<string | null>(null);
  const [classifyChecked, setClassifyChecked] = useState(false);

  // MATCH STATE
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [matchChecked, setMatchChecked] = useState(false);

  // HOTSPOT STATE
  const [activeHotspotId, setActiveHotspotId] = useState<string>('');
  const [hotspotSelections, setHotspotSelections] = useState<Record<string, string>>({});
  const [hotspotCorrect, setHotspotCorrect] = useState<Record<string, boolean>>({});

  // AUDIT STATE
  const [flaggedLines, setFlaggedLines] = useState<Record<string, boolean>>({});

  const resetActivityState = () => {
    setFeedback(null);
    setDraggedSeqId(null);
    setDragOverSeqId(null);
    setSeqChecked(false);
    setAssignments({});
    setSelectedItemId(null);
    setDragOverCatId(null);
    setClassifyChecked(false);
    setSelectedLeftId(null);
    setMatchedPairs({});
    setMatchChecked(false);
    setHotspotSelections({});
    setHotspotCorrect({});
    setFlaggedLines({});
    if (activity.type === 'sequence') {
      setSeqOrder(activity.items.map((i) => i.id));
    } else {
      setSeqOrder([]);
    }
    if (activity.type === 'hotspot') {
      setActiveHotspotId(activity.hotspots[0]?.id ?? '');
    } else {
      setActiveHotspotId('');
    }
  };

  useEffect(() => {
    resetActivityState();
  }, [module.id, activity]);

  const shuffledRightLabels = useMemo(() => {
    if (activity.type !== 'match') return [];
    const labels = activity.pairs.map((p) => p.rightLabel);
    return labels.length > 1 ? [...labels.slice(1), labels[0]] : labels;
  }, [activity]);

  const recordAttempt = () => {
    setAttempts((a) => a + 1);
    onAttempt();
  };

  const handleSuccess = (message: string) => {
    soundEngine.playSuccessChime();
    setFeedback({ ok: true, message });
    onCompleteStage();
  };

  const handleError = (message: string) => {
    soundEngine.playErrorBeepBeep();
    setFeedback({ ok: false, message });
  };

  // --- Sequence Handlers ---
  const moveSeqItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= seqOrder.length) return;
    soundEngine.playClick();
    const copy = [...seqOrder];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setSeqOrder(copy);
    setSeqChecked(false);
    setFeedback(null);
  };

  const handleSeqDrop = (targetId: string) => {
    setDragOverSeqId(null);
    if (!draggedSeqId || draggedSeqId === targetId) return;
    const fromIdx = seqOrder.indexOf(draggedSeqId);
    const toIdx = seqOrder.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    soundEngine.playClick();
    const copy = [...seqOrder];
    const [removed] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, removed);
    setSeqOrder(copy);
    setDraggedSeqId(null);
    setSeqChecked(false);
    setFeedback(null);
  };

  const verifySequence = () => {
    if (activity.type !== 'sequence') return;
    recordAttempt();
    setSeqChecked(true);
    const isCorrect = seqOrder.every((id, idx) => id === activity.correctOrder[idx]);
    if (isCorrect) {
      handleSuccess(activity.successFeedback);
    } else {
      const firstWrong = seqOrder.findIndex((id, idx) => id !== activity.correctOrder[idx]);
      handleError(`Step ${firstWrong + 1} is out of sequence. Drag or use arrows to reorder.`);
    }
  };

  // --- Classify Handlers ---
  const assignToCategory = (itemId: string, categoryId: string) => {
    soundEngine.playClick();
    setAssignments((prev) => ({ ...prev, [itemId]: categoryId }));
    setSelectedItemId(null);
    setDragOverCatId(null);
    setClassifyChecked(false);
    setFeedback(null);
  };

  const removeFromCategory = (itemId: string) => {
    soundEngine.playClick();
    setAssignments((prev) => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
    setClassifyChecked(false);
    setFeedback(null);
  };

  const verifyClassify = () => {
    if (activity.type !== 'classify') return;
    recordAttempt();
    const unassigned = activity.items.filter((i) => !assignments[i.id]);
    if (unassigned.length > 0) {
      handleError(`Assign all ${activity.items.length} items into category buckets first.`);
      return;
    }
    setClassifyChecked(true);
    const wrong = activity.items.filter((i) => assignments[i.id] !== i.correctCategoryId);
    if (wrong.length === 0) {
      handleSuccess('All items classified accurately! Activity completed.');
    } else {
      handleError(`${wrong.length} item(s) misplaced — "${wrong[0].label}": ${wrong[0].explanation}`);
    }
  };

  // --- Match Handlers ---
  const handleSelectRightMatch = (rightLabel: string) => {
    if (!selectedLeftId) return;
    soundEngine.playClick();
    setMatchedPairs((prev) => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(next)) {
        if (v === rightLabel) delete next[k];
      }
      next[selectedLeftId] = rightLabel;
      return next;
    });
    setSelectedLeftId(null);
    setMatchChecked(false);
    setFeedback(null);
  };

  const verifyMatch = () => {
    if (activity.type !== 'match') return;
    recordAttempt();
    const missing = activity.pairs.filter((p) => !matchedPairs[p.id]);
    if (missing.length > 0) {
      handleError(`Pair all ${activity.pairs.length} items before verifying.`);
      return;
    }
    setMatchChecked(true);
    const wrong = activity.pairs.filter((p) => matchedPairs[p.id] !== p.rightLabel);
    if (wrong.length === 0) {
      handleSuccess('100% accurate engineering pairing! Activity completed.');
    } else {
      handleError(`${wrong.length} pair(s) mismatched — check "${wrong[0].leftLabel}": ${wrong[0].explanation}`);
    }
  };

  // --- Hotspot Handlers ---
  const handleHotspotAnswer = (hsId: string, option: string) => {
    if (activity.type !== 'hotspot') return;
    const hs = activity.hotspots.find((h) => h.id === hsId);
    if (!hs) return;
    recordAttempt();
    const isRight = option === hs.correctOption;
    setHotspotSelections((prev) => ({ ...prev, [hsId]: option }));
    setHotspotCorrect((prev) => ({ ...prev, [hsId]: isRight }));

    const allSolved = activity.hotspots.every((h) =>
      h.id === hsId ? isRight : hotspotCorrect[h.id] === true
    );
    if (allSolved) {
      handleSuccess('All engineering hotspots verified accurately!');
    } else if (isRight) {
      soundEngine.playQuizSelect();
      setFeedback({ ok: true, message: `Hotspot ${hs.badge} verified! ${hs.explanation}` });
      const nextUnsolved = activity.hotspots.find(
        (h) => h.id !== hsId && hotspotCorrect[h.id] !== true
      );
      if (nextUnsolved) {
        setTimeout(() => setActiveHotspotId(nextUnsolved.id), 450);
      }
    } else {
      handleError(`Hotspot ${hs.badge} needs another look. Review the diagram cue and try again.`);
    }
  };

  // --- Audit Handlers ---
  const toggleFlagLine = (lineId: string) => {
    soundEngine.playClick();
    setFlaggedLines((prev) => ({ ...prev, [lineId]: !prev[lineId] }));
    setFeedback(null);
  };

  const verifyAudit = () => {
    if (activity.type !== 'audit') return;
    recordAttempt();
    const missed = activity.lines.filter((l) => l.hasError && !flaggedLines[l.id]);
    const falsePos = activity.lines.filter((l) => !l.hasError && flaggedLines[l.id]);
    if (missed.length === 0 && falsePos.length === 0) {
      handleSuccess('All defects flagged with zero false positives! Review the corrections below.');
    } else {
      handleError(`Audit mismatch: ${missed.length} defect(s) missed, ${falsePos.length} compliant line(s) flagged.`);
    }
  };

  const progressStats = useMemo(() => {
    if (activity.type === 'sequence') {
      const aligned = seqOrder.filter((id, idx) => id === activity.correctOrder[idx]).length;
      return {
        done: seqChecked ? aligned : 0,
        total: activity.items.length,
        label: seqChecked
          ? `${aligned}/${activity.items.length} in position`
          : `${activity.items.length} steps to order`,
      };
    }
    if (activity.type === 'classify') {
      const assigned = Object.keys(assignments).length;
      return {
        done: assigned,
        total: activity.items.length,
        label: `${assigned}/${activity.items.length} assigned`,
      };
    }
    if (activity.type === 'match') {
      const paired = Object.keys(matchedPairs).length;
      return {
        done: paired,
        total: activity.pairs.length,
        label: `${paired}/${activity.pairs.length} paired`,
      };
    }
    if (activity.type === 'hotspot') {
      const solved = Object.values(hotspotCorrect).filter(Boolean).length;
      return {
        done: solved,
        total: activity.hotspots.length,
        label: `${solved}/${activity.hotspots.length} hotspots verified`,
      };
    }
    const flagged = Object.values(flaggedLines).filter(Boolean).length;
    const totalErrors = activity.lines.filter((l) => l.hasError).length;
    return {
      done: Math.min(flagged, totalErrors),
      total: totalErrors,
      label: `${flagged} flagged (${totalErrors} defects expected)`,
    };
  }, [activity, seqOrder, seqChecked, assignments, matchedPairs, hotspotCorrect, flaggedLines]);

  const progressPct =
    progressStats.total > 0
      ? Math.round((progressStats.done / progressStats.total) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* Activity Header */}
      <section className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-purple-600">
              <span>{module.code} • Practical Activity</span>
              <span className="x2-badge-purple px-2 py-0.5 rounded">{ACTIVITY_TYPE_LABELS[activity.type]}</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold mt-1">{activity.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="x2-badge-purple px-2.5 py-1 rounded-lg text-[11px] font-bold">
              {progressStats.label}
            </span>
            <span className="x2-tile px-3 py-1 rounded-lg text-[11px] font-bold x2-muted">
              Attempts: {attempts}
            </span>
          </div>
        </div>

        <p className="text-xs sm:text-sm x2-muted">{activity.instructions}</p>

        <div className="w-full h-1.5 rounded-full bg-purple-500/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Interactive Workspace */}
      <section className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-4">
        {/* 1. SEQUENCE */}
        {activity.type === 'sequence' && (
          <div className="space-y-3">
            <div className="x2-tile rounded-xl px-3.5 py-2 text-xs font-bold text-purple-600">
              Target Flow: {activity.visualCaption}
            </div>
            <div className="space-y-2">
              {seqOrder.map((id, idx) => {
                const item = activity.items.find((i) => i.id === id);
                if (!item) return null;
                const isPosRight = seqChecked && activity.correctOrder[idx] === id;
                const isPosWrong = seqChecked && activity.correctOrder[idx] !== id;
                return (
                  <div
                    key={id}
                    draggable
                    onDragStart={() => setDraggedSeqId(id)}
                    onDragEnd={() => {
                      setDraggedSeqId(null);
                      setDragOverSeqId(null);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (draggedSeqId && draggedSeqId !== id) setDragOverSeqId(id);
                    }}
                    onDrop={() => handleSeqDrop(id)}
                    className={`x2-tile rounded-xl p-3 flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing transition-all border ${
                      draggedSeqId === id
                        ? 'border-purple-600 opacity-50 scale-[0.99]'
                        : dragOverSeqId === id
                          ? 'border-purple-500 ring-2 ring-purple-500/30 bg-purple-500/8'
                          : isPosRight
                            ? 'border-emerald-500/70 bg-emerald-500/8'
                            : isPosWrong
                              ? 'border-amber-500/70 bg-amber-500/8'
                              : 'hover:border-purple-500/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <GripVertical className="w-4 h-4 x2-muted shrink-0" />
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          isPosRight
                            ? 'bg-emerald-600 text-white'
                            : isPosWrong
                              ? 'bg-amber-500 text-white'
                              : 'x2-badge-purple'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold">{item.label}</div>
                        <div className="text-[11px] x2-muted">{item.detail}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveSeqItem(idx, -1)}
                        disabled={idx === 0}
                        className="x2-btn-secondary p-1.5 rounded-lg cursor-pointer"
                        aria-label="Move step up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSeqItem(idx, 1)}
                        disabled={idx === seqOrder.length - 1}
                        className="x2-btn-secondary p-1.5 rounded-lg cursor-pointer"
                        aria-label="Move step down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. CLASSIFY */}
        {activity.type === 'classify' && (
          <div className="space-y-4">
            <div className="text-[11px] font-bold uppercase tracking-wider x2-muted">
              Drag an item into a bucket, or click an item then click a bucket
            </div>
            <div className="flex flex-wrap gap-2">
              {activity.items.map((item) => {
                const assignedCat = activity.categories.find((c) => c.id === assignments[item.id]);
                const isSelected = selectedItemId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    draggable
                    onDragStart={() => setSelectedItemId(item.id)}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedItemId(isSelected ? null : item.id);
                    }}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold border text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                        : assignedCat
                          ? 'border-purple-500/60 bg-purple-500/12'
                          : 'x2-tile hover:border-purple-500/60'
                    }`}
                  >
                    <div>{item.label}</div>
                    {assignedCat && (
                      <div className="text-[10px] text-purple-600 font-bold mt-0.5">
                        → {assignedCat.label}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activity.categories.map((cat) => {
                const catItems = activity.items.filter((i) => assignments[i.id] === cat.id);
                const isDragOver = dragOverCatId === cat.id;
                return (
                  <div
                    key={cat.id}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverCatId(cat.id);
                    }}
                    onDragLeave={() => setDragOverCatId((prev) => (prev === cat.id ? null : prev))}
                    onDrop={() => {
                      if (selectedItemId) assignToCategory(selectedItemId, cat.id);
                    }}
                    onClick={() => {
                      if (selectedItemId) assignToCategory(selectedItemId, cat.id);
                    }}
                    className={`x2-tile rounded-xl p-3.5 space-y-2.5 border-2 border-dashed transition-all ${
                      isDragOver
                        ? 'border-purple-600 ring-2 ring-purple-500/30 bg-purple-500/12 scale-[1.01]'
                        : selectedItemId
                          ? 'border-purple-500 cursor-pointer bg-purple-500/8'
                          : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-purple-600">{cat.label}</div>
                        <div className="text-[11px] x2-muted">{cat.description}</div>
                      </div>
                      <span className="x2-badge-purple px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0">
                        {catItems.length}
                      </span>
                    </div>
                    <div className="space-y-1.5 min-h-[44px]">
                      {catItems.map((ci) => {
                        const isItemRight = classifyChecked && ci.correctCategoryId === cat.id;
                        const isItemWrong = classifyChecked && ci.correctCategoryId !== cat.id;
                        return (
                        <div
                          key={ci.id}
                          onClick={(e) => e.stopPropagation()}
                          className={`x2-grad-surface rounded-lg px-2.5 py-1.5 text-xs font-medium flex items-center justify-between gap-2 border ${
                            isItemRight
                              ? 'border-emerald-500/70 bg-emerald-500/10'
                              : isItemWrong
                                ? 'border-amber-500/70 bg-amber-500/10'
                                : 'border-transparent'
                          }`}
                        >
                          <span>{ci.label}</span>
                          <button
                            type="button"
                            onClick={() => removeFromCategory(ci.id)}
                            className="p-0.5 rounded hover:bg-purple-500/15 x2-muted cursor-pointer"
                            aria-label={`Remove ${ci.label}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. MATCH */}
        {activity.type === 'match' && (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider x2-muted flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-purple-500" /> 1. Select Source Item
              </div>
              {activity.pairs.map((p, idx) => {
                const isSelected = selectedLeftId === p.id;
                const matchedRight = matchedPairs[p.id];
                const isPairRight = matchChecked && matchedRight === p.rightLabel;
                const isPairWrong = matchChecked && matchedRight && matchedRight !== p.rightLabel;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedLeftId(isSelected ? null : p.id);
                    }}
                    className={`w-full text-left rounded-xl p-3 border transition cursor-pointer flex items-start gap-2.5 ${
                      isSelected
                        ? 'border-purple-600 bg-purple-600/14 ring-2 ring-purple-500/25'
                        : isPairRight
                          ? 'border-emerald-500/70 bg-emerald-500/10'
                          : isPairWrong
                            ? 'border-amber-500/70 bg-amber-500/10'
                            : matchedRight
                              ? 'border-purple-500/60 bg-purple-500/10'
                              : 'x2-tile hover:border-purple-500/60'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-lg x2-badge-purple flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-bold">{p.leftLabel}</div>
                      {p.leftSub && <div className="text-[11px] x2-muted">{p.leftSub}</div>}
                      {matchedRight && (
                        <div className="text-[11px] text-purple-600 mt-1 font-bold">
                          Paired → {matchedRight}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider x2-muted">
                2. Click Target Role to Pair
              </div>
              {shuffledRightLabels.map((rightLabel) => {
                const pairedLeftIdx = activity.pairs.findIndex(
                  (p) => matchedPairs[p.id] === rightLabel
                );
                const isUsed = pairedLeftIdx !== -1;
                return (
                  <button
                    key={rightLabel}
                    type="button"
                    disabled={!selectedLeftId}
                    onClick={() => handleSelectRightMatch(rightLabel)}
                    className={`w-full text-left rounded-xl p-3 border text-xs sm:text-sm transition cursor-pointer disabled:cursor-default flex items-center justify-between gap-2 ${
                      selectedLeftId
                        ? 'x2-tile hover:border-purple-600 hover:bg-purple-500/10'
                        : isUsed
                          ? 'x2-tile border-purple-500/60 bg-purple-500/8'
                          : 'x2-tile'
                    }`}
                  >
                    <span>{rightLabel}</span>
                    {isUsed && (
                      <span className="w-6 h-6 rounded-lg x2-badge-purple flex items-center justify-center text-[11px] font-bold shrink-0">
                        {pairedLeftIdx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. HOTSPOT */}
        {activity.type === 'hotspot' && (
          <div className="space-y-4">
            <EngineeringHotspotDiagram
              activity={activity}
              answeredIds={hotspotCorrect}
              activeHotspotId={activeHotspotId}
              onSelectHotspot={setActiveHotspotId}
            />

            <div className="flex flex-wrap items-center gap-2">
              {activity.hotspots.map((hs) => {
                const isSolved = hotspotCorrect[hs.id] === true;
                const isActive = hs.id === activeHotspotId;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveHotspotId(hs.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                      isSolved
                        ? 'border-emerald-500/60 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : isActive
                          ? 'border-purple-600 bg-purple-600 text-white'
                          : 'x2-tile hover:border-purple-500/60'
                    }`}
                  >
                    <span>{isSolved ? '✓' : hs.badge}</span>
                    <span>Hotspot {hs.badge}</span>
                  </button>
                );
              })}
            </div>

            {(() => {
              const hs =
                activity.hotspots.find((h) => h.id === activeHotspotId) ?? activity.hotspots[0];
              if (!hs) return null;
              const picked = hotspotSelections[hs.id];
              return (
                <div className="x2-tile rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-600">
                    <Target className="w-4 h-4" /> Hotspot {hs.badge} Inspection
                  </div>
                  <p className="text-xs sm:text-sm font-bold">{hs.question}</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {hs.options.map((opt) => {
                      const isPicked = picked === opt;
                      const isRight = opt === hs.correctOption;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleHotspotAnswer(hs.id, opt)}
                          className={`text-left rounded-xl px-3 py-2.5 text-xs border transition cursor-pointer ${
                            isPicked
                              ? isRight
                                ? 'border-purple-600 bg-purple-600/15 font-bold'
                                : 'border-red-500 bg-red-500/15 font-bold'
                              : 'x2-grad-surface hover:border-purple-500/60'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* 5. AUDIT */}
        {activity.type === 'audit' && (
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider x2-muted">
              {activity.artifactTitle} — Click to flag lines containing errors
            </div>
            <div className="space-y-2">
              {activity.lines.map((line, lineIdx) => {
                const flagged = Boolean(flaggedLines[line.id]);
                return (
                  <div
                    key={line.id}
                    className={`x2-tile rounded-xl p-3.5 space-y-2 border-l-4 transition ${
                      flagged
                        ? 'border-l-amber-500 bg-amber-500/6'
                        : 'border-l-transparent'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-[200px]">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono x2-muted">#{lineIdx + 1}</span>
                          <span className="x2-badge-purple px-2 py-0.5 rounded text-[10px] font-bold font-mono">
                            {line.code}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-medium">{line.content}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFlagLine(line.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer shrink-0 inline-flex items-center gap-1.5 ${
                          flagged
                            ? 'border-amber-500 bg-amber-500/15 text-amber-600'
                            : 'x2-btn-secondary'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {flagged ? 'Flagged as Defect' : 'Flag Error'}
                      </button>
                    </div>
                    {feedback?.ok && (
                      <div className="text-xs text-purple-700 font-semibold">
                        {line.hasError && line.errorCategory ? `[${line.errorCategory}] ` : ''}
                        {line.correction}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Feedback Banner (Brand Purple for success, Amber for retry) */}
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className={`rounded-xl p-3.5 border flex items-start gap-2.5 text-xs sm:text-sm ${
              feedback.ok
                ? 'border-purple-500/60 bg-purple-500/12 text-purple-800 dark:text-purple-200'
                : 'border-amber-500/50 bg-amber-500/12 text-amber-800 dark:text-amber-200'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span className="font-semibold">{feedback.message}</span>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t"
          style={{ borderColor: 'var(--tp-border)' }}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              resetActivityState();
            }}
            className="x2-btn-secondary px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Activity
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {activity.type !== 'hotspot' && (
              <button
                type="button"
                onClick={
                  activity.type === 'sequence'
                    ? verifySequence
                    : activity.type === 'classify'
                      ? verifyClassify
                      : activity.type === 'match'
                        ? verifyMatch
                        : verifyAudit
                }
                className="x2-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Verify &amp; Submit (+{rewardPoints} PTS)</span>
              </button>
            )}

            {isStageCompleted && (
              <button
                type="button"
                onClick={onNextStage}
                className="x2-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Next Stage: Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
