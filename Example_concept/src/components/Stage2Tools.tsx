import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  Box,
  CheckCircle2,
  Code2,
  FileCog,
  HelpCircle,
  Image,
  Layers,
  PenTool,
  PlayCircle,
  Sparkles,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react';
import { TOOL_READINESS_CHECK, TOOLS_DATA, ToolCategory, ToolItem } from '../data/moduleData';
import { soundEngine } from '../utils/soundEngine';

interface Stage2ToolsProps {
  onAddPoints: (pts: number, toastMsg?: string) => void;
  onCompleteStage: () => void;
}

const ToolGlyph: React.FC<{ icon: ToolItem['icon']; className?: string }> = ({ icon, className = 'w-4 h-4' }) => {
  switch (icon) {
    case 'pen-tool':
      return <PenTool className={className} />;
    case 'box':
      return <Box className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'play-circle':
      return <PlayCircle className={className} />;
    case 'vector':
      return <Sparkles className={className} />;
    case 'image':
      return <Image className={className} />;
    case 'file-cog':
      return <FileCog className={className} />;
    default:
      return <Code2 className={className} />;
  }
};

export const Stage2Tools: React.FC<Stage2ToolsProps> = ({ onAddPoints, onCompleteStage }) => {
  const [filter, setFilter] = useState<'all' | ToolCategory>('all');
  const [selectedToolId, setSelectedToolId] = useState<string>(TOOLS_DATA[0].id);
  const [selectedQuizOptId, setSelectedQuizOptId] = useState<string | null>(null);
  const [quizBonusAwarded, setQuizBonusAwarded] = useState(false);

  const filteredTools = useMemo(() => {
    return filter === 'all' ? TOOLS_DATA : TOOLS_DATA.filter((t) => t.category === filter);
  }, [filter]);

  // Ensure inspected tool stays in sync with active filter
  const activeTool = useMemo(() => {
    return filteredTools.find((t) => t.id === selectedToolId) || filteredTools[0] || TOOLS_DATA[0];
  }, [filteredTools, selectedToolId]);

  const filterButtons: { id: 'all' | ToolCategory; label: string; count: number }[] = [
    { id: 'all', label: 'All Tools', count: TOOLS_DATA.length },
    {
      id: 'cad-isodraw',
      label: '3D CAD & IsoDraw',
      count: TOOLS_DATA.filter((t) => t.category === 'cad-isodraw').length,
    },
    {
      id: 'vector-raster',
      label: 'Vector & Raster',
      count: TOOLS_DATA.filter((t) => t.category === 'vector-raster').length,
    },
    {
      id: 'html5-ste',
      label: 'HTML5 & STE',
      count: TOOLS_DATA.filter((t) => t.category === 'html5-ste').length,
    },
  ];

  const handleFilterSelect = (cat: 'all' | ToolCategory) => {
    soundEngine.playTabSwitch();
    setFilter(cat);
    const nextList = cat === 'all' ? TOOLS_DATA : TOOLS_DATA.filter((t) => t.category === cat);
    if (nextList.length > 0 && !nextList.some((t) => t.id === selectedToolId)) {
      setSelectedToolId(nextList[0].id);
    }
  };

  const handleSelectQuizOption = (optId: string, isCorrect: boolean) => {
    setSelectedQuizOptId(optId);
    if (isCorrect) {
      soundEngine.playBeepBeep();
      if (!quizBonusAwarded) {
        setQuizBonusAwarded(true);
        onAddPoints(25, 'Quick Tool Check verified! +25 PTS');
      }
    } else {
      soundEngine.playErrorBeepBeep();
    }
  };

  const selectedQuizChoice = TOOL_READINESS_CHECK.options.find((o) => o.id === selectedQuizOptId) || null;

  return (
    <div className="stage-transition space-y-6">
      {/* Main Stage 2 Workspace Card */}
      <div className="surface-card-light rounded-2xl p-6 sm:p-8 space-y-6">
        {/* Refined Header + Interactive Category Filters */}
        <div
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-wider text-purple-600">
              STAGE 02 • CONTENT-RELATED TOOLSET
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
              Content-Related Tools &amp; Authoring Ecosystem
            </h2>
            <p className="text-xs sm:text-sm opacity-75 mt-1.5 leading-relaxed">
              Explore the eight tools and formats used in Module 1 to transform 3D CAD geometry and engineering specs into clear manuals, illustrations, and digital guides.
            </p>
          </div>

          {/* Segmented Category Filter Bar */}
          <div className="flex flex-wrap gap-2 shrink-0" role="tablist" aria-label="Tool categories">
            {filterButtons.map((btn) => {
              const isActive = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleFilterSelect(btn.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'inner-tile border hover:border-purple-500'
                  }`}
                >
                  <span>{btn.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-purple-500/12 text-purple-600'
                    }`}
                  >
                    {btn.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Master-Detail Split: Left Tool Cards Grid + Right Selected Tool Details Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive Tool Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredTools.map((tool) => {
              const isSelected = activeTool.id === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedToolId(tool.id);
                  }}
                  className={`text-left p-4 sm:p-5 rounded-2xl border transition flex flex-col justify-between gap-3 group ${
                    isSelected
                      ? 'border-purple-600 bg-purple-500/[0.08] shadow-sm ring-1 ring-purple-600/30'
                      : 'inner-tile hover:border-purple-500/70'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                          isSelected
                            ? 'bg-purple-600 text-white shadow-xs'
                            : 'bg-purple-500/12 text-purple-600 group-hover:bg-purple-600 group-hover:text-white'
                        }`}
                      >
                        <ToolGlyph icon={tool.icon} className="w-4 h-4" />
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wide ${
                          isSelected ? 'bg-purple-600 text-white' : 'bg-purple-500/12 text-purple-600'
                        }`}
                      >
                        {tool.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold leading-snug">{tool.name}</h3>
                      <p className="text-xs opacity-75 mt-1 leading-relaxed line-clamp-3">{tool.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t text-[11px] font-extrabold" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span className="opacity-65">{tool.categoryLabel}</span>
                    <span className="text-purple-600 flex items-center gap-1">
                      {isSelected ? 'Inspecting' : 'Inspect'} <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Tool Details Panel */}
          <aside
            key={activeTool.id}
            aria-label="Selected Tool Details"
            className="lg:col-span-5 inner-tile rounded-2xl border border-purple-500/30 p-5 sm:p-6 space-y-5 stage-transition lg:sticky lg:top-24"
          >
            {/* Panel Top Identity */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-500/20">
                  <ToolGlyph icon={activeTool.icon} className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                    {activeTool.categoryLabel} • {activeTool.badge}
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold mt-0.5 leading-tight">{activeTool.name}</h3>
                </div>
              </div>
            </div>

            {/* Primary Users */}
            <div className="surface-card-light rounded-xl p-3.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-500/12 text-purple-600 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-65">Primary Users</p>
                <p className="text-xs sm:text-sm font-extrabold mt-0.5">{activeTool.primaryUsers}</p>
              </div>
            </div>

            {/* Summary */}
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-65 mb-1.5">Summary</p>
              <p className="text-xs sm:text-sm opacity-85 leading-relaxed">{activeTool.desc}</p>
            </div>

            {/* Inputs & Outputs Flow */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div className="surface-card-light rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
                  <ArrowDownToLine className="w-3.5 h-3.5" />
                  <span>Inputs</span>
                </div>
                <ul className="space-y-1.5">
                  {activeTool.inputs.map((inp) => (
                    <li key={inp} className="text-xs font-bold flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-600 shrink-0" />
                      <span>{inp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="surface-card-light rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
                  <ArrowUpFromLine className="w-3.5 h-3.5" />
                  <span>Outputs</span>
                </div>
                <ul className="space-y-1.5">
                  {activeTool.outputs.map((out) => (
                    <li key={out} className="text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Quick Tool Readiness Check */}
      <div className="surface-card-light rounded-2xl p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/12 text-purple-600 flex items-center justify-center shrink-0">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600">
                Quick Tool Readiness Check
              </span>
              <h3 className="text-sm sm:text-base font-extrabold leading-snug">{TOOL_READINESS_CHECK.question}</h3>
            </div>
          </div>
          {quizBonusAwarded && (
            <span className="px-3 py-1 rounded-lg bg-purple-600 text-white text-[11px] font-extrabold self-start sm:self-center shrink-0">
              Verified (+25 PTS)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {TOOL_READINESS_CHECK.options.map((opt) => {
            const isChosen = selectedQuizOptId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectQuizOption(opt.id, opt.isCorrect)}
                className={`p-4 rounded-xl border text-left text-xs font-extrabold transition flex items-center justify-between gap-2.5 ${
                  isChosen && opt.isCorrect
                    ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                    : isChosen && !opt.isCorrect
                    ? 'border-amber-600 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                    : 'inner-tile hover:border-purple-500'
                }`}
              >
                <span>{opt.label}</span>
                {isChosen && opt.isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                {isChosen && !opt.isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        {selectedQuizChoice && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5 stage-transition ${
              selectedQuizChoice.isCorrect
                ? 'bg-purple-500/10 border-purple-500/30 text-purple-700 dark:text-purple-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300'
            }`}
          >
            {selectedQuizChoice.isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-amber-600 shrink-0" />
            )}
            <span>{selectedQuizChoice.feedback}</span>
          </div>
        )}
      </div>

      {/* Stage 2 Completion Action Bar */}
      <div className="surface-card-light rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/12 text-purple-600 flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold">Ready for hands-on practice?</p>
            <p className="text-xs opacity-70">Earn +100 Points and proceed to Stage 3: Activity.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCompleteStage}
          className="btn-brand-primary w-full sm:w-auto px-6 py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
        >
          <span>Complete Stage 2 (+100 PTS) &amp; Next</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
