import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Box,
  CheckCircle2,
  Cpu,
  Database,
  FileCode2,
  FileText,
  Globe,
  Layers,
  PenTool,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { LearningModuleSpec, LearningTopic, ToolReference } from '../../../types/techPubs';
import { TOOLS_CATALOG } from '../../../content/techpubs';
import { soundEngine } from '../../../utils/soundEngine';

interface Stage2ToolsProps {
  module: LearningModuleSpec;
  activeTopic: LearningTopic;
  exploredToolIds: string[];
  isStageCompleted: boolean;
  rewardPoints: number;
  onExploreTool: (toolId: string) => void;
  onCompleteStage: () => void;
  onNextStage: () => void;
}

function ToolCategoryIcon({ category }: { category: ToolReference['category'] }) {
  switch (category) {
    case 'Technical Illustration':
    case 'Vector & Raster':
      return <PenTool className="w-4 h-4" />;
    case '3D CAD & Viewing':
      return <Box className="w-4 h-4" />;
    case 'Authoring & DTP':
      return <FileText className="w-4 h-4" />;
    case 'XML & Structured Authoring':
      return <FileCode2 className="w-4 h-4" />;
    case 'CCMS & PLM':
      return <Database className="w-4 h-4" />;
    case 'Translation & Localization':
      return <Globe className="w-4 h-4" />;
    case 'AI Productivity':
      return <Bot className="w-4 h-4" />;
    default:
      return <Wrench className="w-4 h-4" />;
  }
}

function ToolWorkspacePreview({ tool }: { tool: ToolReference }) {
  const isIllustration =
    tool.category === 'Technical Illustration' ||
    tool.category === 'Vector & Raster' ||
    tool.category === '3D CAD & Viewing';

  return (
    <svg viewBox="0 0 280 108" className="w-full h-28 rounded-xl" aria-hidden="true">
      <rect x="0" y="0" width="280" height="108" rx="8" fill="currentColor" fillOpacity="0.04" />
      <rect x="0" y="0" width="280" height="18" rx="8" fill="currentColor" fillOpacity="0.08" />
      <circle cx="12" cy="9" r="3" fill="#633394" fillOpacity="0.85" />
      <circle cx="22" cy="9" r="3" fill="#8B5CF6" fillOpacity="0.75" />
      <circle cx="32" cy="9" r="3" fill="#06B6D4" fillOpacity="0.75" />
      <text x="46" y="12" fontSize="7" fontWeight="700" fill="currentColor" fillOpacity="0.75">
        {tool.name.slice(0, 34)}
      </text>

      <rect x="8" y="24" width="22" height="76" rx="4" fill="currentColor" fillOpacity="0.07" />
      <rect x="12" y="30" width="14" height="7" rx="2" fill="#7C3AED" fillOpacity="0.75" />
      <rect x="12" y="42" width="14" height="7" rx="2" fill="currentColor" fillOpacity="0.24" />
      <rect x="12" y="54" width="14" height="7" rx="2" fill="currentColor" fillOpacity="0.24" />

      <rect x="36" y="24" width="174" height="76" rx="4" stroke="currentColor" strokeOpacity="0.18" fill="none" />
      {isIllustration ? (
        <g>
          <path d="M62 66 L94 46 L126 66 L94 86 Z" stroke="#7C3AED" strokeWidth="1.7" fill="#7C3AED" fillOpacity="0.12" />
          <line x1="116" y1="54" x2="184" y2="54" stroke="#06B6D4" strokeDasharray="4 3" strokeWidth="1.4" />
          <circle cx="156" cy="54" r="11" stroke="#8B5CF6" strokeWidth="1.5" fill="none" />
          <circle cx="186" cy="36" r="7" fill="#7C3AED" fillOpacity="0.2" stroke="#7C3AED" />
          <text x="186" y="39" textAnchor="middle" fontSize="7" fontWeight="700" fill="#7C3AED">01</text>
        </g>
      ) : (
        <g>
          <rect x="46" y="32" width="66" height="7" rx="2" fill="#7C3AED" fillOpacity="0.7" />
          <rect x="46" y="44" width="148" height="4" rx="2" fill="currentColor" fillOpacity="0.28" />
          <rect x="46" y="52" width="126" height="4" rx="2" fill="currentColor" fillOpacity="0.22" />
          <rect x="46" y="63" width="150" height="26" rx="3" stroke="#7C3AED" strokeOpacity="0.65" fill="#7C3AED" fillOpacity="0.09" />
          <text x="54" y="79" fontSize="7" fontWeight="700" fill="#7C3AED">&lt;warning&gt; Isolate power before service</text>
        </g>
      )}

      <rect x="216" y="24" width="56" height="76" rx="4" fill="currentColor" fillOpacity="0.06" />
      <rect x="222" y="31" width="44" height="5" rx="1.5" fill="currentColor" fillOpacity="0.3" />
      <rect x="222" y="41" width="38" height="5" rx="1.5" fill="#7C3AED" fillOpacity="0.45" />
      <rect x="222" y="51" width="42" height="5" rx="1.5" fill="currentColor" fillOpacity="0.2" />
      <rect x="222" y="61" width="34" height="5" rx="1.5" fill="currentColor" fillOpacity="0.2" />
    </svg>
  );
}

export const Stage2Tools: React.FC<Stage2ToolsProps> = ({
  module,
  activeTopic,
  exploredToolIds,
  isStageCompleted,
  rewardPoints,
  onExploreTool,
  onCompleteStage,
  onNextStage,
}) => {
  const topicToolIds = activeTopic.stage2.toolIds;

  const moduleTools = useMemo(() => {
    const idSet = new Set<string>(topicToolIds);
    module.topics.forEach((topic) => {
      topic.stage2.toolIds.forEach((id) => idSet.add(id));
    });
    const list = Array.from(idSet)
      .map((id) => TOOLS_CATALOG[id])
      .filter((t): t is ToolReference => Boolean(t));

    return list.length > 0 ? list : Object.values(TOOLS_CATALOG).slice(0, 4);
  }, [module, topicToolIds]);

  const [selectedToolId, setSelectedToolId] = useState<string>(() => moduleTools[0]?.id ?? '');
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(0);

  useEffect(() => {
    const firstTopicTool = topicToolIds.find((id) => TOOLS_CATALOG[id]) ?? moduleTools[0]?.id ?? '';
    setSelectedToolId(firstTopicTool);
    setActiveWorkflowStep(0);
    if (firstTopicTool) {
      onExploreTool(firstTopicTool);
    }
  }, [activeTopic.id]);

  const activeTool = moduleTools.find((t) => t.id === selectedToolId) ?? moduleTools[0];
  const stage2Data = activeTopic.stage2;

  const handleSelectTool = (tool: ToolReference) => {
    soundEngine.playClick();
    setSelectedToolId(tool.id);
    onExploreTool(tool.id);
  };

  return (
    <div className="space-y-4">
      {/* Topic-Specific Input -> Process -> Output Pipeline */}
      <section className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
              Software &amp; Toolchain Pipeline
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">{activeTopic.title} — Tools Used</h2>
          </div>
          <span className="x2-badge-purple px-2.5 py-1 rounded-lg text-[11px] font-bold">
            {moduleTools.filter((t) => exploredToolIds.includes(t.id)).length}/{moduleTools.length} Inspected
          </span>
        </div>

        <p className="text-xs sm:text-sm x2-muted leading-relaxed">{stage2Data.overview}</p>

        <div className="grid md:grid-cols-3 gap-3">
          <div className="rounded-xl p-3.5 border border-purple-200/80 bg-gradient-to-br from-white to-purple-50/70">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">1. Source Input</div>
            <div className="text-xs font-semibold mt-1 text-slate-800">{stage2Data.inputOutputExample.input}</div>
          </div>
          <div className="rounded-xl p-3.5 border border-purple-300 bg-gradient-to-br from-purple-50/90 to-white">
            <div className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
              2. Tool Processing
            </div>
            <div className="text-xs font-semibold mt-1 text-slate-800">{stage2Data.inputOutputExample.process}</div>
          </div>
          <div className="rounded-xl p-3.5 border border-cyan-300/80 bg-gradient-to-br from-cyan-50/70 to-white">
            <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-700">
              3. Controlled Output
            </div>
            <div className="text-xs font-semibold mt-1 text-slate-800">{stage2Data.inputOutputExample.output}</div>
          </div>
        </div>
      </section>

      {/* Master-Detail Interactive Tool Workbench */}
      <div className="grid lg:grid-cols-[290px_1fr] gap-4 items-start">
        <aside className="x2-grad-surface rounded-2xl p-3.5 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider x2-muted px-1">
            Select Tool to Inspect
          </div>
          <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
            {moduleTools.map((tool) => {
              const isSelected = activeTool?.id === tool.id;
              const isTopicPrimary = topicToolIds.includes(tool.id);
              const isReviewed = exploredToolIds.includes(tool.id);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleSelectTool(tool)}
                  className={`w-full text-left rounded-xl p-3 border transition flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'border-purple-500 bg-purple-600/12'
                      : 'x2-tile hover:border-purple-500/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`p-1.5 rounded-lg shrink-0 ${
                        isSelected ? 'bg-purple-600 text-white' : 'x2-badge-purple'
                      }`}
                    >
                      <ToolCategoryIcon category={tool.category} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{tool.name}</div>
                      <div className="text-[10px] x2-muted flex items-center gap-1.5">
                        <span>{tool.category}</span>
                        {isTopicPrimary && (
                          <span className="text-purple-700 font-bold">• Primary</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {isReviewed && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {activeTool && (
          <motion.section
            key={activeTool.id}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.18 }}
            className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-4"
          >
            <div>
              <span className="x2-badge-purple px-2.5 py-0.5 rounded-md text-[10px] font-bold inline-flex items-center gap-1.5">
                <ToolCategoryIcon category={activeTool.category} />
                {activeTool.category}
              </span>
              <h3 className="text-lg sm:text-xl font-bold mt-1.5 text-slate-900">{activeTool.name}</h3>
              <p className="text-xs sm:text-sm x2-muted mt-1 leading-relaxed">{activeTool.purpose}</p>
            </div>

            <div className="x2-tile rounded-xl p-3 text-slate-700">
              <ToolWorkspacePreview tool={activeTool} />
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="x2-tile rounded-xl p-3 space-y-1">
                <div className="font-bold uppercase tracking-wider text-[10px] text-purple-700">
                  Accepted Inputs
                </div>
                <p className="x2-muted leading-relaxed">{activeTool.inputs}</p>
              </div>
              <div className="x2-tile rounded-xl p-3 space-y-1">
                <div className="font-bold uppercase tracking-wider text-[10px] text-purple-700">
                  Generated Outputs
                </div>
                <p className="x2-muted leading-relaxed">{activeTool.outputs}</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="x2-tile rounded-xl p-3 space-y-1.5">
                <div className="font-bold uppercase tracking-wider text-[10px] text-purple-700 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" /> Pipeline Role
                </div>
                <p className="x2-muted leading-relaxed">{activeTool.workflowRole}</p>
              </div>

              <div className="x2-tile rounded-xl p-3 space-y-1.5">
                <div className="font-bold uppercase tracking-wider text-[10px] x2-muted flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5" /> Industry Use Cases
                </div>
                <ul className="space-y-1">
                  {activeTool.industryUseCases.map((uc) => (
                    <li key={uc} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                      <span>{uc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {stage2Data.workflowSteps.length > 0 && (
              <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--tp-border)' }}>
                <div className="text-[11px] font-bold uppercase tracking-wider x2-muted">
                  Interactive Execution Workflow
                </div>
                <div className="grid sm:grid-cols-3 gap-2">
                  {stage2Data.workflowSteps.map((step, idx) => {
                    const active = idx === activeWorkflowStep;
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setActiveWorkflowStep(idx);
                        }}
                        className={`text-left rounded-xl p-2.5 border text-xs transition cursor-pointer ${
                          active
                            ? 'border-purple-500 bg-purple-600/12 font-semibold'
                            : 'x2-tile hover:border-purple-500/40'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                          STEP 0{idx + 1}
                        </span>
                        <p className="mt-0.5 leading-snug">{step}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.section>
        )}
      </div>

      {/* Stage 2 Completion Footer */}
      <div className="x2-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs x2-muted">
          References: <strong className="text-current">{stage2Data.engineeringReferences.join(' • ')}</strong>
        </div>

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
            <span>Complete Stage 2 (+{rewardPoints} PTS) &amp; Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onNextStage}
            className="x2-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Next Stage: Activity</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
