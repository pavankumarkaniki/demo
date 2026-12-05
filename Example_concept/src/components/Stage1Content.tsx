import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpenCheck,
  Box,
  Briefcase,
  Building2,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  Factory,
  FileCog,
  FileText,
  Flame,
  GitMerge,
  Globe2,
  HardHat,
  Headphones,
  HeartPulse,
  Info,
  Layers,
  ListTree,
  Plane,
  RefreshCw,
  Scale,
  SearchCheck,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Ship,
  Smile,
  Target,
  Tractor,
  TrendingDown,
  Wind,
  Wrench,
} from 'lucide-react';
import { DOC_TYPES_DATA, INDUSTRIES_DATA, LEARNING_OBJECTIVES, PIPELINE_NODES } from '../data/moduleData';
import { soundEngine } from '../utils/soundEngine';

export type TopicKey = '1-detail' | 2 | 3 | 4 | 5;

interface Stage1ContentProps {
  activeSubtopic: number | '1-detail';
  exploredTopics: Set<TopicKey>;
  onChangeSubtopic: (sub: number | '1-detail') => void;
  onCompleteStage: () => void;
}

const TOPIC_SEQUENCE: { key: TopicKey; code: string; shortTitle: string }[] = [
  { key: '1-detail', code: '01', shortTitle: 'What is Technical Documentation?' },
  { key: 2, code: '02', shortTitle: 'Why is It Important?' },
  { key: 3, code: '03', shortTitle: 'Where is It Used?' },
  { key: 4, code: '04', shortTitle: 'Types of Documentation' },
  { key: 5, code: '05', shortTitle: 'Career Benefits' },
];

const PIPELINE_ORDER = ['cad', 'bom', 'engine', 'user', 'service'] as const;
type PipelineKey = (typeof PIPELINE_ORDER)[number];

const PIPELINE_META: Record<PipelineKey, { role: string }> = {
  cad: { role: 'INPUT 01' },
  bom: { role: 'INPUT 02' },
  engine: { role: 'CONVERSION LAYER' },
  user: { role: 'OUTPUT 01' },
  service: { role: 'OUTPUT 02' },
};

const IndustryIcon: React.FC<{ name: string; active: boolean }> = ({ name, active }) => {
  const cls = `w-4 h-4 ${active ? 'text-white' : 'text-purple-600'}`;
  switch (name) {
    case 'car':
      return <Car className={cls} />;
    case 'plane':
      return <Plane className={cls} />;
    case 'hard-hat':
      return <HardHat className={cls} />;
    case 'tractor':
      return <Tractor className={cls} />;
    case 'heart-pulse':
      return <HeartPulse className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'ship':
      return <Ship className={cls} />;
    case 'wind':
      return <Wind className={cls} />;
    case 'building-2':
      return <Building2 className={cls} />;
    default:
      return <Cpu className={cls} />;
  }
};

const TopicCardIcon: React.FC<{ target: TopicKey; explored: boolean }> = ({ target, explored }) => {
  const cls = `w-4 h-4 ${explored ? 'text-white' : 'text-purple-600 group-hover:text-white transition-colors'}`;
  switch (target) {
    case '1-detail':
      return <FileText className={cls} />;
    case 2:
      return <ShieldAlert className={cls} />;
    case 3:
      return <Globe2 className={cls} />;
    case 4:
      return <Layers className={cls} />;
    case 5:
      return <Briefcase className={cls} />;
  }
};

export const Stage1Content: React.FC<Stage1ContentProps> = ({
  activeSubtopic,
  exploredTopics,
  onChangeSubtopic,
  onCompleteStage,
}) => {
  // Pipeline state
  const [selectedPipelineKey, setSelectedPipelineKey] = useState<PipelineKey>('cad');
  const [inspectedNodes, setInspectedNodes] = useState<Set<PipelineKey>>(() => new Set(['cad']));

  // Topic 01 interactive states
  const [activeBridgeStep, setActiveBridgeStep] = useState<'inputs' | 'process' | 'audience'>('process');
  const [expandedPillar, setExpandedPillar] = useState<'goal' | 'lifecycle' | 'bridge'>('goal');
  const [activeLifecycleVerb, setActiveLifecycleVerb] = useState<'Install' | 'Operate' | 'Maintain' | 'Repair'>('Install');

  // Topic 02-04 states
  const [tractorWithDocs, setTractorWithDocs] = useState(false);
  const [selectedIndustryIdx, setSelectedIndustryIdx] = useState(0);
  const [selectedDocTypeIdx, setSelectedDocTypeIdx] = useState(0);

  const pipelineInfo = PIPELINE_NODES[selectedPipelineKey] || PIPELINE_NODES.cad;
  const currentIndustry = INDUSTRIES_DATA[selectedIndustryIdx];
  const currentDocType = DOC_TYPES_DATA[selectedDocTypeIdx];

  const handleSelectPipelineNode = (key: PipelineKey) => {
    soundEngine.playClick();
    setSelectedPipelineKey(key);
    setInspectedNodes((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const handleNextPipelineNode = () => {
    const idx = PIPELINE_ORDER.indexOf(selectedPipelineKey);
    const nextKey = PIPELINE_ORDER[(idx + 1) % PIPELINE_ORDER.length];
    handleSelectPipelineNode(nextKey);
  };

  const exploredCount = exploredTopics.size;
  const exploredPct = Math.round((exploredCount / 5) * 100);
  const nextUnexploredTopic = TOPIC_SEQUENCE.find((t) => !exploredTopics.has(t.key)) || TOPIC_SEQUENCE[0];

  const renderDetailHeader = (currentKey: TopicKey, eyebrow: string, title: string, subtitle: string) => {
    const currentIdx = TOPIC_SEQUENCE.findIndex((t) => t.key === currentKey);
    return (
      <div className="space-y-4 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onChangeSubtopic(1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-purple-500/30 bg-purple-500/8 text-purple-600 text-xs font-extrabold hover:bg-purple-600 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Topics</span>
          </button>

          {/* Compact 5-Topic Indicator & Quick Switcher */}
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Topic progress switcher">
            <span className="text-[11px] font-bold opacity-65 mr-1">
              Topic {String(currentIdx + 1).padStart(2, '0')} of 05
            </span>
            {TOPIC_SEQUENCE.map((t) => {
              const isCurrent = t.key === currentKey;
              const isDone = exploredTopics.has(t.key);
              return (
                <button
                  key={String(t.key)}
                  type="button"
                  title={t.shortTitle}
                  onClick={() => onChangeSubtopic(t.key)}
                  className={`h-8 px-2.5 rounded-lg border text-xs font-extrabold transition flex items-center gap-1 ${
                    isCurrent
                      ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                      : isDone
                      ? 'border-purple-500/35 bg-purple-500/10 text-purple-600 hover:border-purple-500'
                      : 'inner-tile hover:border-purple-500'
                  }`}
                >
                  <span>{t.code}</span>
                  {isDone && !isCurrent && <CheckCircle2 className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="text-xs font-extrabold uppercase tracking-wider text-purple-600">{eyebrow}</span>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-1">{title}</h2>
          <p className="text-xs sm:text-sm opacity-75 mt-1 leading-relaxed">{subtitle}</p>
        </div>
      </div>
    );
  };

  const renderDetailFooterNav = (currentKey: TopicKey) => {
    const idx = TOPIC_SEQUENCE.findIndex((t) => t.key === currentKey);
    const prevTopic = idx > 0 ? TOPIC_SEQUENCE[idx - 1] : null;
    const nextTopic = idx < TOPIC_SEQUENCE.length - 1 ? TOPIC_SEQUENCE[idx + 1] : null;

    return (
      <div
        className="mt-7 pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          {prevTopic ? (
            <button
              type="button"
              onClick={() => onChangeSubtopic(prevTopic.key)}
              className="px-4 py-2.5 rounded-xl border inner-tile hover:border-purple-500 text-xs font-extrabold transition inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-purple-600" />
              <span>
                Topic {prevTopic.code}: {prevTopic.shortTitle}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onChangeSubtopic(1)}
              className="px-4 py-2.5 rounded-xl border inner-tile hover:border-purple-500 text-xs font-extrabold transition inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-purple-600" />
              <span>All Core Topics</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {nextTopic ? (
            <button
              type="button"
              onClick={() => onChangeSubtopic(nextTopic.key)}
              className="btn-brand-primary px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2"
            >
              <span>
                Next: Topic {nextTopic.code} — {nextTopic.shortTitle}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onChangeSubtopic(1)}
              className="btn-brand-primary px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2"
            >
              <span>Review All 5 Topics</span>
              <BookOpenCheck className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  };

  const lifecycleVerbDetails: Record<'Install' | 'Operate' | 'Maintain' | 'Repair', string> = {
    Install: 'Guides initial setup and safe installation before first use.',
    Operate: 'Explains everyday controls, startup sequences, and safe operation.',
    Maintain: 'Defines scheduled servicing and preventive inspection intervals.',
    Repair: 'Supports service engineers during troubleshooting and component replacement.',
  };

  return (
    <div className="stage-transition space-y-6">
      {/* =================================================================
          TOPIC HUB OVERVIEW
      ================================================================== */}
      {activeSubtopic === 1 && (
        <div className="space-y-6">
          <div className="surface-card-light rounded-2xl p-6 sm:p-8">
            {/* Overview Header + Topic Exploration Progress */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold">Learning Objectives — Core Topics Overview</h2>
                <p className="text-xs sm:text-sm opacity-75 mt-1">
                  Select any of the 5 core topics below to explore its detailed breakdown and interactive visual.
                </p>
              </div>

              <div className="inner-tile rounded-xl border px-4 py-3 flex items-center gap-4 shrink-0">
                <div className="min-w-[140px]">
                  <div className="flex items-center justify-between text-[11px] font-extrabold mb-1.5">
                    <span className="opacity-70 uppercase tracking-wider">Topics Explored</span>
                    <span className="text-purple-600 tabular-nums">{exploredCount} / 5</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-purple-500/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-600 to-violet-500 transition-all duration-300"
                      style={{ width: `${exploredPct}%` }}
                    />
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-purple-500/12 text-purple-600 text-[11px] font-extrabold whitespace-nowrap">
                  5 Core Topics
                </span>
              </div>
            </div>

            {/* Interactive Engineering-to-User Information Pipeline */}
            <div className="rounded-2xl border inner-tile p-5 sm:p-6 mb-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                    Engineering-to-User Information Pipeline
                  </span>
                  <span className="text-[11px] font-bold text-purple-600 tabular-nums">
                    · {inspectedNodes.size}/5 nodes inspected
                  </span>
                </div>
                <span className="text-[11px] text-purple-600 font-semibold">Click any node to inspect</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
                {/* INPUT */}
                <div className="lg:col-span-3 space-y-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-60 px-1">Input</p>
                  <button
                    type="button"
                    onClick={() => handleSelectPipelineNode('cad')}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-center gap-3 ${
                      selectedPipelineKey === 'cad'
                        ? 'border-purple-600 bg-purple-500/[0.1] ring-1 ring-purple-500/30 shadow-xs'
                        : 'surface-card-light hover:border-purple-500'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition ${
                        selectedPipelineKey === 'cad'
                          ? 'bg-purple-600 text-white'
                          : 'bg-purple-500/12 text-purple-600'
                      }`}
                    >
                      <Box className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold">3D CAD &amp; STEP Files</p>
                      <p className="text-[11px] opacity-65">Geometry &amp; assemblies</p>
                    </div>
                    {inspectedNodes.has('cad') && <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectPipelineNode('bom')}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-center gap-3 ${
                      selectedPipelineKey === 'bom'
                        ? 'border-purple-600 bg-purple-500/[0.1] ring-1 ring-purple-500/30 shadow-xs'
                        : 'surface-card-light hover:border-purple-500'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition ${
                        selectedPipelineKey === 'bom'
                          ? 'bg-purple-600 text-white'
                          : 'bg-purple-500/12 text-purple-600'
                      }`}
                    >
                      <ListTree className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold">Engineering BOM &amp; Specs</p>
                      <p className="text-[11px] opacity-65">Part numbers &amp; tolerances</p>
                    </div>
                    {inspectedNodes.has('bom') && <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
                  </button>
                </div>

                {/* Flow Arrow 1 */}
                <div className="lg:col-span-1 flex justify-center">
                  <svg className="w-8 h-8 lg:w-full lg:h-8 rotate-90 lg:rotate-0" viewBox="0 0 60 24">
                    <line
                      x1="2"
                      y1="12"
                      x2="52"
                      y2="12"
                      stroke={selectedPipelineKey === 'cad' || selectedPipelineKey === 'bom' || selectedPipelineKey === 'engine' ? '#7C3AED' : '#8b5cf6'}
                      strokeWidth="2.5"
                      className="animate-flow"
                    />
                    <polygon points="50,7 58,12 50,17" fill="#7C3AED" />
                  </svg>
                </div>

                {/* CONVERSION LAYER (Visually Prominent) */}
                <div className="lg:col-span-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600 text-center mb-1.5">
                    Conversion Layer
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectPipelineNode('engine')}
                    className={`w-full p-5 rounded-2xl bg-gradient-to-br from-purple-600 to-violet-800 text-white shadow-lg text-center hover:scale-[1.02] transition ${
                      selectedPipelineKey === 'engine' ? 'ring-4 ring-purple-400/45' : ''
                    }`}
                  >
                    <div className="w-11 h-11 rounded-xl bg-white/15 mx-auto flex items-center justify-center mb-2.5">
                      <FileCog className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-purple-200">Conversion Layer</p>
                    <p className="text-base font-extrabold mt-0.5">Tech Doc Engineer</p>
                    <p className="text-[11px] text-purple-100 mt-1">Clarifies, structures &amp; standardizes</p>
                  </button>
                </div>

                {/* Flow Arrow 2 */}
                <div className="lg:col-span-1 flex justify-center">
                  <svg className="w-8 h-8 lg:w-full lg:h-8 rotate-90 lg:rotate-0" viewBox="0 0 60 24">
                    <line
                      x1="2"
                      y1="12"
                      x2="52"
                      y2="12"
                      stroke={selectedPipelineKey === 'user' || selectedPipelineKey === 'service' || selectedPipelineKey === 'engine' ? '#7C3AED' : '#8b5cf6'}
                      strokeWidth="2.5"
                      className="animate-flow"
                    />
                    <polygon points="50,7 58,12 50,17" fill="#7C3AED" />
                  </svg>
                </div>

                {/* OUTPUT */}
                <div className="lg:col-span-3 space-y-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-60 px-1">Output</p>
                  <button
                    type="button"
                    onClick={() => handleSelectPipelineNode('user')}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-center gap-3 ${
                      selectedPipelineKey === 'user'
                        ? 'border-purple-600 bg-purple-500/[0.1] ring-1 ring-purple-500/30 shadow-xs'
                        : 'surface-card-light hover:border-purple-500'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition ${
                        selectedPipelineKey === 'user'
                          ? 'bg-purple-600 text-white'
                          : 'bg-purple-500/12 text-purple-600'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold">Safe Operation &amp; Setup</p>
                      <p className="text-[11px] opacity-65">Operators &amp; end users</p>
                    </div>
                    {inspectedNodes.has('user') && <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectPipelineNode('service')}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-center gap-3 ${
                      selectedPipelineKey === 'service'
                        ? 'border-purple-600 bg-purple-500/[0.1] ring-1 ring-purple-500/30 shadow-xs'
                        : 'surface-card-light hover:border-purple-500'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition ${
                        selectedPipelineKey === 'service'
                          ? 'bg-purple-600 text-white'
                          : 'bg-purple-500/12 text-purple-600'
                      }`}
                    >
                      <Wrench className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold">Maintenance &amp; Spare Parts</p>
                      <p className="text-[11px] opacity-65">Technicians &amp; IPCs</p>
                    </div>
                    {inspectedNodes.has('service') && <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
                  </button>
                </div>
              </div>

              {/* Pipeline Inspector Explanation Banner */}
              <div
                key={selectedPipelineKey}
                className="mt-5 p-4 rounded-xl bg-purple-500/10 border border-purple-500/25 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 stage-transition"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5 sm:mt-0" />
                  <p className="leading-relaxed">
                    <span className="font-extrabold text-purple-600 uppercase text-[10px] tracking-wider mr-2">
                      {PIPELINE_META[selectedPipelineKey].role}
                    </span>
                    <strong>{pipelineInfo.title}:</strong> {pipelineInfo.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleNextPipelineNode}
                  className="px-3 py-1.5 rounded-lg surface-card-light border hover:border-purple-500 text-[11px] font-extrabold text-purple-600 inline-flex items-center gap-1 self-start sm:self-center shrink-0 transition"
                >
                  <span>Next Node</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* 5 Interactive Core Topic Cards + Progress Summary Tile */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {LEARNING_OBJECTIVES.map((obj) => {
                const isExplored = exploredTopics.has(obj.targetSubtopic);
                return (
                  <button
                    key={obj.badge}
                    type="button"
                    onClick={() => onChangeSubtopic(obj.targetSubtopic)}
                    className={`p-5 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between gap-4 group hover:-translate-y-0.5 ${
                      isExplored
                        ? 'surface-card-light border-purple-500/40 hover:border-purple-600'
                        : 'inner-tile hover:border-purple-500'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                              isExplored
                                ? 'bg-purple-600 text-white'
                                : 'bg-purple-500/12 text-purple-600 group-hover:bg-purple-600 group-hover:text-white'
                            }`}
                          >
                            <TopicCardIcon target={obj.targetSubtopic} explored={isExplored} />
                          </div>
                          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-purple-500/12 text-purple-600">
                            {obj.badge}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                          {isExplored ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Explored</span>
                            </>
                          ) : (
                            <ArrowUpRight className="w-4 h-4 opacity-70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          )}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold leading-snug group-hover:text-purple-600 transition-colors">
                          {obj.title}
                        </h3>
                        <p className="text-xs opacity-75 mt-1.5 leading-relaxed">{obj.whatIsIt}</p>
                      </div>
                    </div>

                    <div
                      className="pt-3 border-t flex items-center justify-between text-[11px] font-extrabold text-purple-600"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <span>{isExplored ? 'Revisit Topic' : 'Explore Topic'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}

              {/* 6th Grid Card: Interactive Topic Exploration Guide */}
              <div className="rounded-2xl border border-dashed border-purple-500/35 bg-purple-500/[0.04] p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                    EXPLORATION GUIDE
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold leading-snug">
                    {exploredCount === 5
                      ? 'All 5 Core Topics Explored'
                      : `Continue with Topic ${nextUnexploredTopic.code}`}
                  </h3>
                  <p className="text-xs opacity-75 leading-relaxed">
                    {exploredCount === 5
                      ? 'You have explored every core topic in Stage 1. Review any topic or proceed to Stage 2.'
                      : `Next up: ${nextUnexploredTopic.shortTitle}. Open each topic to inspect its interactive visuals.`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onChangeSubtopic(nextUnexploredTopic.key)}
                  className="btn-brand-primary w-full py-2.5 px-4 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2"
                >
                  <span>{exploredCount === 5 ? 'Review Topic 01' : `Open Topic ${nextUnexploredTopic.code}`}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          TOPIC 01 DETAIL VIEW: WHAT IS TECHNICAL DOCUMENTATION?
      ================================================================== */}
      {activeSubtopic === '1-detail' && (
        <div className="surface-card-light rounded-2xl p-6 sm:p-8 stage-transition">
          {renderDetailHeader(
            '1-detail',
            'Topic 01 • Core Concept',
            'What is Technical Documentation?',
            'Technical Documentation is the process of creating clear, accurate, and structured information that explains how a product, system, or equipment should be installed, operated, maintained, repaired, or manufactured.'
          )}

          {/* Prominent Definition Card */}
          <div className="rounded-2xl border border-purple-500/30 bg-purple-500/[0.06] p-5 sm:p-6 mb-6">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-purple-600">Definition</span>
            </div>
            <p className="text-sm sm:text-base font-bold leading-relaxed">
              Technical Documentation is the process of creating clear, accurate, and structured information that explains how a product, system, or equipment should be installed, operated, maintained, repaired, or manufactured.
            </p>
          </div>

          {/* Interactive Visual Bridge: Engineering Data -> Technical Documentation -> Audience */}
          <div className="inner-tile rounded-2xl border p-5 mb-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-purple-600">
                Visual Bridge: From Engineering Data to Field Usability
              </span>
              <span className="text-[11px] opacity-65 font-semibold">Click each step to trace the flow</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTabSwitch();
                  setActiveBridgeStep('inputs');
                }}
                className={`p-4 rounded-xl border text-left transition ${
                  activeBridgeStep === 'inputs'
                    ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                    : 'surface-card-light hover:border-purple-500'
                }`}
              >
                <span className={`text-[10px] font-extrabold uppercase tracking-wider ${activeBridgeStep === 'inputs' ? 'text-purple-200' : 'text-purple-600'}`}>
                  01. Engineering Source
                </span>
                <p className="text-xs sm:text-sm font-extrabold mt-1">Complex Engineering Data</p>
                <p className={`text-[11px] mt-1 ${activeBridgeStep === 'inputs' ? 'text-purple-100' : 'opacity-70'}`}>
                  CAD assemblies, engineering drawings &amp; technical specifications
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTabSwitch();
                  setActiveBridgeStep('process');
                }}
                className={`p-4 rounded-xl border text-left transition ${
                  activeBridgeStep === 'process'
                    ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                    : 'surface-card-light hover:border-purple-500'
                }`}
              >
                <span className={`text-[10px] font-extrabold uppercase tracking-wider ${activeBridgeStep === 'process' ? 'text-purple-200' : 'text-purple-600'}`}>
                  02. Translation Layer
                </span>
                <p className="text-xs sm:text-sm font-extrabold mt-1">Structured Information</p>
                <p className={`text-[11px] mt-1 ${activeBridgeStep === 'process' ? 'text-purple-100' : 'opacity-70'}`}>
                  Clear, accurate, structured, readable &amp; safe guidance
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTabSwitch();
                  setActiveBridgeStep('audience');
                }}
                className={`p-4 rounded-xl border text-left transition ${
                  activeBridgeStep === 'audience'
                    ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                    : 'surface-card-light hover:border-purple-500'
                }`}
              >
                <span className={`text-[10px] font-extrabold uppercase tracking-wider ${activeBridgeStep === 'audience' ? 'text-purple-200' : 'text-purple-600'}`}>
                  03. Intended Audience
                </span>
                <p className="text-xs sm:text-sm font-extrabold mt-1">Actionable Field Use</p>
                <p className={`text-[11px] mt-1 ${activeBridgeStep === 'audience' ? 'text-purple-100' : 'opacity-70'}`}>
                  Manufacturing teams, end users &amp; service engineers
                </p>
              </button>
            </div>

            <div
              key={activeBridgeStep}
              className="mt-3.5 p-3.5 rounded-xl surface-card-light border text-xs flex items-center gap-2.5 stage-transition"
            >
              <Info className="w-4 h-4 text-purple-600 shrink-0" />
              <p className="font-medium leading-relaxed">
                {activeBridgeStep === 'inputs' &&
                  'Translates CAD assemblies, engineering drawings, and technical specifications into clear information for the intended audience.'}
                {activeBridgeStep === 'process' &&
                  'Ensures technical accuracy while keeping instructions structured, readable, and safe in everyday field use.'}
                {activeBridgeStep === 'audience' &&
                  'Guides manufacturing teams, end users, and service engineers from initial setup through routine maintenance and troubleshooting.'}
              </p>
            </div>
          </div>

          {/* Interactive Expandable Content Pillars: Primary Goal, Lifecycle Coverage, Engineering Bridge */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-600">
                Core Pillars — Click Any Pillar to Expand
              </h3>
              <span className="text-[11px] opacity-65">3 Interactive Pillars</span>
            </div>

            {/* Pillar 1: Primary Goal */}
            <div
              className={`rounded-2xl border transition ${
                expandedPillar === 'goal' ? 'border-purple-600 bg-purple-500/[0.05]' : 'inner-tile hover:border-purple-500/60'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setExpandedPillar('goal');
                }}
                aria-expanded={expandedPillar === 'goal'}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition ${
                      expandedPillar === 'goal' ? 'bg-purple-600 text-white' : 'bg-purple-500/12 text-purple-600'
                    }`}
                  >
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                      Primary Goal
                    </span>
                    <p className="text-sm sm:text-base font-extrabold">Convert Complex Engineering Data</p>
                  </div>
                </div>
                {expandedPillar === 'goal' ? (
                  <ChevronUp className="w-4 h-4 text-purple-600 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 opacity-60 shrink-0" />
                )}
              </button>

              {expandedPillar === 'goal' && (
                <div className="px-4 sm:px-5 pb-5 pt-1 stage-transition">
                  <div className="surface-card-light rounded-xl p-4 text-xs sm:text-sm opacity-85 leading-relaxed">
                    Translates CAD assemblies, engineering drawings, and technical specifications into clear information for the intended audience.
                  </div>
                </div>
              )}
            </div>

            {/* Pillar 2: Lifecycle Coverage */}
            <div
              className={`rounded-2xl border transition ${
                expandedPillar === 'lifecycle'
                  ? 'border-purple-600 bg-purple-500/[0.05]'
                  : 'inner-tile hover:border-purple-500/60'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setExpandedPillar('lifecycle');
                }}
                aria-expanded={expandedPillar === 'lifecycle'}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition ${
                      expandedPillar === 'lifecycle' ? 'bg-purple-600 text-white' : 'bg-purple-500/12 text-purple-600'
                    }`}
                  >
                    <RefreshCw className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                      Lifecycle Coverage
                    </span>
                    <p className="text-sm sm:text-base font-extrabold">Install, Operate, Maintain &amp; Repair</p>
                  </div>
                </div>
                {expandedPillar === 'lifecycle' ? (
                  <ChevronUp className="w-4 h-4 text-purple-600 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 opacity-60 shrink-0" />
                )}
              </button>

              {expandedPillar === 'lifecycle' && (
                <div className="px-4 sm:px-5 pb-5 pt-1 space-y-3 stage-transition">
                  <div className="surface-card-light rounded-xl p-4 text-xs sm:text-sm opacity-85 leading-relaxed">
                    Guides manufacturing teams, end users, and service engineers from initial setup through routine maintenance and troubleshooting.
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['Install', 'Operate', 'Maintain', 'Repair'] as const).map((verb) => {
                      const active = activeLifecycleVerb === verb;
                      return (
                        <button
                          key={verb}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setActiveLifecycleVerb(verb);
                          }}
                          className={`px-3 py-2 rounded-xl border text-xs font-extrabold transition ${
                            active
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'surface-card-light hover:border-purple-500'
                          }`}
                        >
                          {verb}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs font-semibold text-purple-600 px-1">
                    {activeLifecycleVerb}: <span className="opacity-85 font-normal text-[var(--text-main)]">{lifecycleVerbDetails[activeLifecycleVerb]}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Pillar 3: Engineering Bridge */}
            <div
              className={`rounded-2xl border transition ${
                expandedPillar === 'bridge' ? 'border-purple-600 bg-purple-500/[0.05]' : 'inner-tile hover:border-purple-500/60'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setExpandedPillar('bridge');
                }}
                aria-expanded={expandedPillar === 'bridge'}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition ${
                      expandedPillar === 'bridge' ? 'bg-purple-600 text-white' : 'bg-purple-500/12 text-purple-600'
                    }`}
                  >
                    <GitMerge className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                      Engineering Bridge
                    </span>
                    <p className="text-sm sm:text-base font-extrabold">Precision + Usability</p>
                  </div>
                </div>
                {expandedPillar === 'bridge' ? (
                  <ChevronUp className="w-4 h-4 text-purple-600 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 opacity-60 shrink-0" />
                )}
              </button>

              {expandedPillar === 'bridge' && (
                <div className="px-4 sm:px-5 pb-5 pt-1 stage-transition">
                  <div className="surface-card-light rounded-xl p-4 text-xs sm:text-sm opacity-85 leading-relaxed">
                    Ensures technical accuracy while keeping instructions structured, readable, and safe in everyday field use.
                  </div>
                </div>
              )}
            </div>
          </div>

          {renderDetailFooterNav('1-detail')}
        </div>
      )}

      {/* =================================================================
          TOPIC 02 DETAIL VIEW: TRACTOR CASE STUDY
      ================================================================== */}
      {activeSubtopic === 2 && (
        <div className="surface-card-light rounded-2xl p-6 sm:p-8 stage-transition">
          {renderDetailHeader(
            2,
            'Topic 02 • Case Study',
            'Why is Technical Documentation Important?',
            "Compare operating a new tractor without an operator's manual versus with complete technical documentation."
          )}

          <div className="flex justify-end mb-5">
            <div className="inline-flex p-1 rounded-xl inner-tile border">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTabSwitch();
                  setTractorWithDocs(false);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-extrabold transition ${
                  !tractorWithDocs ? 'bg-purple-600 text-white' : 'opacity-75 hover:opacity-100'
                }`}
              >
                Without Manual
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTabSwitch();
                  setTractorWithDocs(true);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-extrabold transition ${
                  tractorWithDocs ? 'bg-purple-600 text-white' : 'opacity-75 hover:opacity-100'
                }`}
              >
                With Documentation
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 rounded-2xl border border-purple-500/25 bg-purple-500/[0.03] p-5 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase ${
                    tractorWithDocs ? 'bg-purple-600 text-white' : 'bg-purple-500/12 text-purple-600'
                  }`}
                >
                  {tractorWithDocs ? 'WITH DOCUMENTATION • SAFE & STRUCTURED' : 'WITHOUT MANUAL • OPERATIONAL RISK'}
                </span>
                <span className="text-[11px] font-mono opacity-60">FIG 1.2 — AGRI-TRAC X2</span>
              </div>

              <svg viewBox="0 0 420 230" className="w-full h-auto my-2">
                <line x1="20" y1="200" x2="400" y2="200" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 4" />
                <path d="M135 55 L210 55 L222 115 L130 115 Z" fill="#8B5CF6" fillOpacity="0.16" stroke="#7C3AED" strokeWidth="2.2" />
                <rect x="145" y="65" width="55" height="42" rx="4" fill="#64748B" fillOpacity="0.14" stroke="#64748B" strokeWidth="1.5" />
                <path d="M222 88 L325 96 L332 145 L222 145 Z" fill="#8B5CF6" fillOpacity="0.22" stroke="#7C3AED" strokeWidth="2.2" />
                <rect x="295" y="48" width="9" height="44" rx="3" fill="#475569" />
                <path d="M295 48 L308 40" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
                <rect x="115" y="135" width="225" height="22" rx="5" fill="#334155" />
                <circle cx="155" cy="160" r="40" fill="#1E293B" stroke="#475569" strokeWidth="4" />
                <circle cx="155" cy="160" r="18" fill="#7C3AED" />
                <circle cx="155" cy="160" r="6" fill="#F8FAFC" />
                <circle cx="310" cy="174" r="26" fill="#1E293B" stroke="#475569" strokeWidth="3.5" />
                <circle cx="310" cy="174" r="11" fill="#7C3AED" />
                <circle cx="310" cy="174" r="4" fill="#F8FAFC" />

                <g>
                  <line x1="172" y1="88" x2="95" y2="55" stroke="#7C3AED" strokeWidth="1.8" />
                  <circle cx="85" cy="52" r="13" fill="#6D28D9" />
                  <text x="85" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">
                    1
                  </text>

                  <line x1="275" y1="115" x2="355" y2="62" stroke="#7C3AED" strokeWidth="1.8" />
                  <circle cx="365" cy="56" r="13" fill="#6D28D9" />
                  <text x="365" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">
                    2
                  </text>

                  <line x1="210" y1="102" x2="88" y2="112" stroke="#7C3AED" strokeWidth="1.8" />
                  <circle cx="76" cy="112" r="13" fill="#6D28D9" />
                  <text x="76" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">
                    3
                  </text>

                  <line x1="310" y1="160" x2="375" y2="132" stroke="#7C3AED" strokeWidth="1.8" />
                  <circle cx="385" cy="126" r="13" fill="#6D28D9" />
                  <text x="385" y="130" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">
                    4
                  </text>
                </g>
              </svg>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                {(tractorWithDocs
                  ? [
                      '1. Step-by-step ignition & startup guide.',
                      '2. Scheduled maintenance intervals clear.',
                      '3. Warning symbols clearly explained.',
                      '4. Spare parts identified via catalogue.',
                    ]
                  : [
                      "1. You don't know how to start it safely.",
                      '2. Maintenance intervals are unknown.',
                      '3. Warning symbols are not understood.',
                      '4. Spare parts cannot be identified.',
                    ]
                ).map((item) => (
                  <div
                    key={item}
                    className={`inner-tile p-2.5 rounded-xl border text-[11px] font-bold ${
                      tractorWithDocs ? 'border-purple-500/30 text-purple-600' : ''
                    }`}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-purple-600">
                8 Core Reasons Technical Documentation Is Essential
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="inner-tile p-3.5 rounded-xl border flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold">Ensures safe product usage</span>
                </div>
                <div className="inner-tile p-3.5 rounded-xl border flex items-center gap-2.5">
                  <TrendingDown className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold">Reduces service &amp; repair costs</span>
                </div>
                <div className="inner-tile p-3.5 rounded-xl border flex items-center gap-2.5">
                  <Factory className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold">Supports manufacturing processes</span>
                </div>
                <div className="inner-tile p-3.5 rounded-xl border flex items-center gap-2.5">
                  <SearchCheck className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold">Helps technicians troubleshoot</span>
                </div>
                <div className="inner-tile p-3.5 rounded-xl border flex items-center gap-2.5">
                  <Headphones className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold">Reduces customer support calls</span>
                </div>
                <div className="inner-tile p-3.5 rounded-xl border flex items-center gap-2.5">
                  <Scale className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold">Meets legal &amp; regulatory rules</span>
                </div>
                <div className="inner-tile p-3.5 rounded-xl border flex items-center gap-2.5">
                  <Smile className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold">Improves customer satisfaction</span>
                </div>
                <div className="inner-tile p-3.5 rounded-xl border flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold">Preserves company knowledge</span>
                </div>
              </div>
            </div>
          </div>

          {renderDetailFooterNav(2)}
        </div>
      )}

      {/* =================================================================
          TOPIC 03 DETAIL VIEW: 10 ENGINEERING INDUSTRIES
      ================================================================== */}
      {activeSubtopic === 3 && (
        <div className="surface-card-light rounded-2xl p-6 sm:p-8 stage-transition">
          {renderDetailHeader(
            3,
            'Topic 03 • Industry Applications',
            'Where is Technical Documentation Used?',
            'Select any of the 10 engineering industries to inspect product examples and key documentation deliverables.'
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-5">
            {INDUSTRIES_DATA.map((ind, idx) => {
              const active = idx === selectedIndustryIdx;
              return (
                <button
                  key={ind.name}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedIndustryIdx(idx);
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition flex flex-col gap-2 ${
                    active ? 'border-purple-600 bg-purple-600 text-white shadow-md' : 'inner-tile hover:border-purple-500'
                  }`}
                >
                  <IndustryIcon name={ind.icon} active={active} />
                  <span className="text-xs font-extrabold leading-tight">{ind.name}</span>
                </button>
              );
            })}
          </div>

          <div
            key={selectedIndustryIdx}
            className="p-5 rounded-2xl bg-purple-500/[0.06] border border-purple-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4 stage-transition"
          >
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                Industry {String(selectedIndustryIdx + 1).padStart(2, '0')} of 10
              </span>
              <h3 className="text-lg font-extrabold mt-0.5">{currentIndustry.name}</h3>
              <p className="text-xs opacity-75 mt-1">
                <strong>Typical Products:</strong> {currentIndustry.examples}
              </p>
              <p className="text-xs opacity-80 mt-1">
                <strong>Key Documentation:</strong> {currentIndustry.docs}
              </p>
            </div>
          </div>

          {renderDetailFooterNav(3)}
        </div>
      )}

      {/* =================================================================
          TOPIC 04 DETAIL VIEW: 7 TYPES OF TECHNICAL DOCUMENTATION
      ================================================================== */}
      {activeSubtopic === 4 && (
        <div className="surface-card-light rounded-2xl p-6 sm:p-8 stage-transition">
          {renderDetailHeader(
            4,
            'Topic 04 • Deliverable Taxonomy',
            '7 Core Types of Technical Documentation',
            'Select a document category to view its audience, purpose, and real-world examples.'
          )}

          <div className="flex flex-wrap gap-2 mb-5">
            {DOC_TYPES_DATA.map((dt, idx) => {
              const active = idx === selectedDocTypeIdx;
              return (
                <button
                  key={dt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playTabSwitch();
                    setSelectedDocTypeIdx(idx);
                  }}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold transition ${
                    active ? 'border-purple-600 bg-purple-600 text-white shadow-sm' : 'inner-tile hover:border-purple-500'
                  }`}
                >
                  {dt.label}
                </button>
              );
            })}
          </div>

          <div key={currentDocType.id} className="inner-tile rounded-2xl border p-5 sm:p-6 stage-transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <h3 className="text-lg font-extrabold text-purple-600">{currentDocType.label}</h3>
              <span className="px-3 py-1 rounded-lg bg-purple-500/12 text-purple-600 text-xs font-extrabold self-start">
                Target Audience: {currentDocType.audience}
              </span>
            </div>
            <p className="text-xs sm:text-sm opacity-80 leading-relaxed mb-4">{currentDocType.summary}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentDocType.examples.map((ex) => (
                <div key={ex} className="surface-card-light p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>{ex}</span>
                </div>
              ))}
            </div>
          </div>

          {renderDetailFooterNav(4)}
        </div>
      )}

      {/* =================================================================
          TOPIC 05 DETAIL VIEW: CAREER PATHWAYS
      ================================================================== */}
      {activeSubtopic === 5 && (
        <div className="surface-card-light rounded-2xl p-6 sm:p-8 stage-transition">
          {renderDetailHeader(
            5,
            'Topic 05 • Career Growth',
            'Career Benefits for Technical Illustrators & Writers',
            'Explore progression ladders, core skills, and shared global career advantages.'
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="inner-tile rounded-2xl border p-5">
              <h3 className="text-base font-extrabold text-purple-600 mb-2">Technical Illustrator Track</h3>
              <p className="text-xs opacity-75 mb-4">
                Converts 3D CAD, STEP files, SolidWorks, Creo, CATIA, and Siemens NX assemblies into exploded views, callouts, and clear visuals.
              </p>
              <div className="space-y-2 text-xs font-bold">
                <div className="p-2.5 rounded-xl surface-card-light">1. Junior Technical Illustrator</div>
                <div className="p-2.5 rounded-xl surface-card-light">2. Technical Illustrator</div>
                <div className="p-2.5 rounded-xl surface-card-light">3. Senior Technical Illustrator</div>
                <div className="p-2.5 rounded-xl surface-card-light">4. Illustration Lead</div>
                <div className="p-2.5 rounded-xl surface-card-light">5. Technical Documentation Specialist / Manager</div>
              </div>
            </div>

            <div className="inner-tile rounded-2xl border p-5">
              <h3 className="text-base font-extrabold text-purple-600 mb-2">Technical Writer Track</h3>
              <p className="text-xs opacity-75 mb-4">
                Transforms engineering specifications and procedures into structured manuals, STE instructions, HTML5/interactive guides, and AR/AI-assisted content.
              </p>
              <div className="space-y-2 text-xs font-bold">
                <div className="p-2.5 rounded-xl surface-card-light">1. Technical Writer</div>
                <div className="p-2.5 rounded-xl surface-card-light">2. Senior Technical Writer</div>
                <div className="p-2.5 rounded-xl surface-card-light">3. Documentation Specialist / Content Strategist</div>
                <div className="p-2.5 rounded-xl surface-card-light">4. Information Architect / Quality Reviewer</div>
                <div className="p-2.5 rounded-xl surface-card-light">5. Documentation Manager / Project Manager</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="inner-tile p-3.5 rounded-xl border">
              <p className="text-xs font-extrabold text-purple-600">Job Security</p>
              <p className="text-[11px] opacity-75 mt-1">Essential across product lifecycles &amp; regulations.</p>
            </div>
            <div className="inner-tile p-3.5 rounded-xl border">
              <p className="text-xs font-extrabold text-purple-600">Global Reach</p>
              <p className="text-[11px] opacity-75 mt-1">Collaborate with international engineering teams.</p>
            </div>
            <div className="inner-tile p-3.5 rounded-xl border">
              <p className="text-xs font-extrabold text-purple-600">Multi-Industry</p>
              <p className="text-[11px] opacity-75 mt-1">Automotive, aerospace, energy, medical &amp; more.</p>
            </div>
            <div className="inner-tile p-3.5 rounded-xl border">
              <p className="text-xs font-extrabold text-purple-600">Modern Tech</p>
              <p className="text-[11px] opacity-75 mt-1">CAD, PLM, HTML5, AR/VR &amp; AI workflows.</p>
            </div>
          </div>

          {renderDetailFooterNav(5)}
        </div>
      )}

      {/* Stage 1 Bottom Action Bar */}
      <div className="surface-card-light rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/12 text-purple-600 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold">Completed Stage 1 Content Showcase?</p>
            <p className="text-xs opacity-70">Earn +100 Points and move to Stage 2: Tools.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCompleteStage}
          className="btn-brand-primary w-full sm:w-auto px-6 py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
        >
          <span>Complete Stage 1 (+100 PTS) &amp; Next</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
