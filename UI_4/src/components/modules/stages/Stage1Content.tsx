import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Lightbulb,
  Sparkles,
  Table2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LearningModuleSpec, LearningTopic } from '../../../types/techPubs';
import { TechnicalDiagramRenderer } from '../../techpubs/TechnicalDiagrams';
import { soundEngine } from '../../../utils/soundEngine';

interface Stage1ContentProps {
  module: LearningModuleSpec;
  activeTopicIndex: number;
  exploredTopicIds: string[];
  isStageCompleted: boolean;
  rewardPoints: number;
  onSelectTopicIndex: (idx: number) => void;
  onExploreTopic: (topicId: string) => void;
  onCompleteStage: () => void;
  onNextStage: () => void;
}

type LearnSubTab = 'concepts' | 'glossary' | 'case-study';

export const Stage1Content: React.FC<Stage1ContentProps> = ({
  module,
  activeTopicIndex,
  exploredTopicIds,
  isStageCompleted,
  rewardPoints,
  onSelectTopicIndex,
  onExploreTopic,
  onCompleteStage,
  onNextStage,
}) => {
  const [subTab, setSubTab] = useState<LearnSubTab>('concepts');
  const [activeConceptIdx, setActiveConceptIdx] = useState(0);
  const [deepDiveOpen, setDeepDiveOpen] = useState(false);

  const topics = module.topics;
  const activeTopic: LearningTopic = topics[activeTopicIndex] ?? topics[0];
  const s1 = activeTopic.stage1;

  useEffect(() => {
    if (activeTopic) {
      onExploreTopic(activeTopic.id);
    }
    setActiveConceptIdx(0);
    setDeepDiveOpen(false);
    setSubTab('concepts');
  }, [activeTopic?.id]);

  const exploredCount = topics.filter((t) => exploredTopicIds.includes(t.id)).length;

  return (
    <div className="space-y-4">
      {/* Compact Topic & Definition Header */}
      <div className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">{activeTopic.title}</h2>
          </div>

          <span className="text-[11px] font-bold x2-badge-purple px-2.5 py-1 rounded-lg">
            {exploredCount}/{topics.length} Topics Explored
          </span>
        </div>

        {/* Interactive Topic Pill Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto x2-no-scrollbar pb-0.5">
          {topics.map((t, idx) => {
            const isSelected = idx === activeTopicIndex;
            const isExplored = exploredTopicIds.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTopicIndex(idx)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition inline-flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'x2-btn-primary'
                    : isExplored
                      ? 'border-emerald-500/35 bg-emerald-50/80 text-emerald-800 hover:border-emerald-500/60'
                      : 'x2-tile hover:border-purple-400'
                }`}
              >
                <span className="max-w-[180px] truncate">{t.title}</span>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl p-3.5 border border-purple-200 bg-gradient-to-r from-purple-50/90 via-white to-cyan-50/80 border-l-4 border-l-purple-600 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
            Core Engineering Definition
          </div>
          <p className="text-xs sm:text-sm font-semibold leading-relaxed text-slate-800">{s1.definition}</p>
        </div>

        {/* Sub-view Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl x2-tile" role="tablist">
            {(
              [
                { id: 'concepts', label: 'Visual & Concepts', icon: <Layers className="w-3.5 h-3.5" /> },
                { id: 'glossary', label: 'Terminology & Matrix', icon: <Table2 className="w-3.5 h-3.5" /> },
                { id: 'case-study', label: 'Industry Case & Takeaways', icon: <Lightbulb className="w-3.5 h-3.5" /> },
              ] as const
            ).map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    soundEngine.playTabSwitch();
                    setSubTab(tab.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    active ? 'x2-btn-primary' : 'x2-muted hover:text-purple-500'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[11px] x2-muted font-semibold hidden sm:inline">
            Goal: {activeTopic.learningObjective}
          </span>
        </div>
      </div>

      {/* Interactive Stage 1 Content Body */}
      <AnimatePresence mode="wait">
        {subTab === 'concepts' && (
          <motion.div
            key={`learn-concepts-${activeTopic.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            <div className="grid lg:grid-cols-[1fr_0.95fr] gap-3.5 items-start">
              <div className="x2-grad-surface rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> Engineering Breakdown
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                    {s1.explanation.length} Insights
                  </span>
                </div>
                <div className="space-y-2 text-xs text-slate-700 max-h-44 overflow-y-auto pr-1">
                  {s1.explanation.map((para, i) => (
                    <div
                      key={i}
                      className="rounded-lg p-2.5 border border-purple-100 bg-purple-50/40 flex items-start gap-2.5"
                    >
                      <span className="w-5 h-5 rounded-md bg-gradient-to-br from-purple-600 to-cyan-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <p className="leading-snug">{para}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="x2-grad-surface rounded-2xl p-3.5 sm:p-4 space-y-2.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700 truncate">
                    Concept Explorer ({s1.keyConcepts.length})
                  </div>
                  <span className="text-[10px] font-bold text-cyan-700 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-full shrink-0">
                    {activeConceptIdx + 1} / {s1.keyConcepts.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto x2-no-scrollbar pb-0.5">
                  {s1.keyConcepts.map((kc, idx) => {
                    const isExpanded = activeConceptIdx === idx;
                    return (
                      <button
                        key={kc.term}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setActiveConceptIdx(idx);
                        }}
                        className={`shrink-0 max-w-[190px] text-left rounded-lg px-2.5 py-1.5 border transition inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer ${
                          isExpanded
                            ? 'border-purple-500 bg-purple-600 text-white shadow-xs'
                            : 'x2-tile hover:border-purple-400 text-slate-700'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ${
                            isExpanded ? 'bg-white/20 text-white' : 'x2-badge-purple'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="truncate">{kc.term}</span>
                      </button>
                    );
                  })}
                </div>

                {s1.keyConcepts[activeConceptIdx] && (
                  <div className="rounded-xl p-3 border border-purple-300/70 bg-gradient-to-br from-purple-600 via-purple-700 to-cyan-700 text-white space-y-1 shadow-sm">
                    <h3 className="text-xs sm:text-sm font-bold truncate" title={s1.keyConcepts[activeConceptIdx].term}>
                      {s1.keyConcepts[activeConceptIdx].term}
                    </h3>
                    <p className="text-xs text-white/90 leading-snug max-h-20 overflow-y-auto pr-1">
                      {s1.keyConcepts[activeConceptIdx].detail}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {s1.diagrams.length > 0 && (
              <div className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" /> Visual Engineering Blueprints
                  </div>
                  <span className="text-[10px] font-bold x2-badge-purple px-2 py-0.5 rounded-full">
                    {s1.diagrams.length} Diagram{s1.diagrams.length > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="space-y-3">
                  {s1.diagrams.map((diag) => (
                    <TechnicalDiagramRenderer key={diag.id} spec={diag} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {subTab === 'glossary' && (
          <motion.div
            key={`learn-glossary-${activeTopic.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            <div className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                Approved Technical Terminology
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {s1.terminology.map((term, idx) => (
                  <div
                    key={term.term}
                    className="rounded-xl p-4 border border-purple-200/70 bg-gradient-to-br from-white via-purple-50/40 to-cyan-50/40 space-y-1.5 relative overflow-hidden"
                  >
                    <div className="h-1 w-12 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500" />
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs sm:text-sm font-bold text-slate-900">{term.term}</div>
                      <span className="text-[10px] font-bold text-purple-600">#{String(idx + 1).padStart(2, '0')}</span>
                    </div>
                    <p className="text-xs x2-muted leading-relaxed">{term.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {s1.comparisonTable && (
              <div className="x2-surface rounded-2xl p-4 sm:p-5 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider x2-muted">
                  {s1.comparisonTable.caption}
                </h3>
                <div className="overflow-x-auto x2-tile rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b" style={{ borderColor: 'var(--tp-border)' }}>
                        {s1.comparisonTable.headers.map((h) => (
                          <th key={h} scope="col" className="px-3.5 py-2.5 font-bold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s1.comparisonTable.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="border-b last:border-b-0"
                          style={{ borderColor: 'var(--tp-border)' }}
                        >
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3.5 py-2.5 x2-muted">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {subTab === 'case-study' && (
          <motion.div
            key={`learn-case-${activeTopic.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <div className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-purple-700">
                  <Lightbulb className="w-4 h-4" /> Real-World Industry Application
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">{s1.realWorldExample.title}</h3>
                <p className="text-xs x2-muted">{s1.realWorldExample.context}</p>
                <ul className="space-y-1.5 text-xs pt-1">
                  {s1.realWorldExample.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="text-purple-600 font-bold">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                  Key Engineering Takeaways
                </div>
                <ul className="space-y-2 text-xs sm:text-sm">
                  {s1.keyTakeaways.map((kt) => (
                    <li key={kt} className="flex items-start gap-2 x2-tile rounded-xl p-2.5">
                      <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                      <span>{kt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {s1.expandableDeepDive && (
              <div className="x2-grad-surface rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setDeepDiveOpen((prev) => !prev)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold cursor-pointer"
                >
                  <span>{s1.expandableDeepDive.title}</span>
                  {deepDiveOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {deepDiveOpen && (
                  <div className="px-4 pb-4 space-y-3 border-t pt-3" style={{ borderColor: 'var(--tp-border)' }}>
                    {s1.expandableDeepDive.sections.map((sec) => (
                      <div key={sec.heading} className="space-y-1">
                        <h4 className="text-xs font-bold text-purple-700">{sec.heading}</h4>
                        <ul className="space-y-1 text-xs x2-muted">
                          {sec.bullets.map((b) => (
                            <li key={b}>• {b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Topic & Stage Navigation */}
      <div className="x2-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={activeTopicIndex === 0}
            onClick={() => {
              soundEngine.playClick();
              onSelectTopicIndex(Math.max(0, activeTopicIndex - 1));
            }}
            className="x2-btn-secondary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Prev Topic
          </button>
          <button
            type="button"
            disabled={activeTopicIndex >= topics.length - 1}
            onClick={() => {
              soundEngine.playClick();
              onSelectTopicIndex(Math.min(topics.length - 1, activeTopicIndex + 1));
            }}
            className="x2-btn-secondary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            Next Topic <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {!isStageCompleted ? (
            <button
              type="button"
              onClick={() => {
                onCompleteStage();
                onNextStage();
              }}
              className="x2-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Stage 1 (+{rewardPoints} PTS) &amp; Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextStage}
              className="x2-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Next Stage: Tools Used</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
