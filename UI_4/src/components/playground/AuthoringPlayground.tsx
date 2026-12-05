import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Heading2,
  Image as ImageIcon,
  ListOrdered,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

type DocBlockType = 'heading' | 'paragraph' | 'step' | 'warning' | 'image';
type SafetyLevel = 'DANGER' | 'WARNING' | 'CAUTION' | 'NOTICE';

interface DocBlock {
  id: string;
  type: DocBlockType;
  content: string;
  severity?: SafetyLevel;
  caption?: string;
}

const INITIAL_BLOCKS: DocBlock[] = [
  {
    id: 'blk-1',
    type: 'heading',
    content: '1. X2-PMP-1000 Impeller Inspection Procedure',
  },
  {
    id: 'blk-2',
    type: 'paragraph',
    content: 'Inspect the centrifugal impeller every 1,000 operating hours for cavitation wear or seal damage.',
  },
  {
    id: 'blk-3',
    type: 'warning',
    severity: 'WARNING',
    content: 'Disconnect electrical power, apply Lockout/Tagout (LOTO), and drain casing fluid before loosening bolts.',
  },
  {
    id: 'blk-4',
    type: 'step',
    content: 'Loosen and remove the four M8 front cover bolts (Item 04).',
  },
  {
    id: 'blk-5',
    type: 'step',
    content: 'Remove the volute front cover and inspect the EPDM O-ring seal (Item 03).',
  },
];

export const AuthoringPlayground: React.FC = () => {
  const [blocks, setBlocks] = useState<DocBlock[]>(INITIAL_BLOCKS);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [hasReordered, setHasReordered] = useState<boolean>(false);

  const exerciseChecks = useMemo(() => {
    const hasWarningBeforeStep = (() => {
      const firstWarn = blocks.findIndex((b) => b.type === 'warning');
      const firstStep = blocks.findIndex((b) => b.type === 'step');
      return firstWarn !== -1 && (firstStep === -1 || firstWarn < firstStep);
    })();
    const stepCount = blocks.filter((b) => b.type === 'step').length;
    const hasImage = blocks.some((b) => b.type === 'image');
    return [
      { id: 'warn', label: 'Place a Safety Warning before procedural steps', done: hasWarningBeforeStep },
      { id: 'steps', label: 'Author at least 3 numbered procedural steps', done: stepCount >= 3 },
      { id: 'img', label: 'Insert an engineering diagram / image placeholder', done: hasImage },
      { id: 'order', label: 'Reorder or restructure a document block', done: hasReordered },
    ];
  }, [blocks, hasReordered]);

  const completedTasks = exerciseChecks.filter((c) => c.done).length;

  const addBlock = (type: DocBlockType) => {
    const id = `blk-${Date.now()}`;
    const defaults: Record<DocBlockType, DocBlock> = {
      heading: { id, type: 'heading', content: '2. Reassembly & Torque Verification' },
      paragraph: { id, type: 'paragraph', content: 'Verify all mating surfaces are clean and dry before installation.' },
      step: { id, type: 'step', content: 'Tighten the four M8 cover bolts to 8 Nm in a cross pattern.' },
      warning: {
        id,
        type: 'warning',
        severity: 'CAUTION',
        content: 'Allow pump housing to cool below 40°C before handling.',
      },
      image: {
        id,
        type: 'image',
        content: 'Figure 2 — Exploded Impeller & O-Ring Seal Assembly',
        caption: 'Reference BOM Items 01–04 (Scale 1:2)',
      },
    };
    setBlocks((prev) => [...prev, defaults[type]]);
  };

  const updateBlock = (id: string, patch: Partial<DocBlock>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setBlocks(copy);
    setHasReordered(true);
  };

  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleReset = () => {
    soundEngine.playClick();
    setBlocks(INITIAL_BLOCKS);
    setHasReordered(false);
  };

  const handleExportMarkdown = () => {
    soundEngine.playClick();
    let stepNum = 0;
    const md = blocks
      .map((blk) => {
        if (blk.type === 'heading') {
          stepNum = 0;
          return `## ${blk.content}`;
        }
        if (blk.type === 'step') {
          stepNum += 1;
          return `${stepNum}. ${blk.content}`;
        }
        if (blk.type === 'warning') {
          return `> **${blk.severity ?? 'WARNING'}:** ${blk.content}`;
        }
        if (blk.type === 'image') {
          return `![${blk.content}](figure.svg)\n*${blk.caption ?? ''}*`;
        }
        return blk.content;
      })
      .join('\n\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'x2-idoc-manual-draft.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const headings = blocks.filter((b) => b.type === 'heading');

  // Compute sequential step numbers for preview
  let stepCounter = 0;

  return (
    <div className="space-y-4">
      {/* Top Authoring Toolbar */}
      <div className="x2-grad-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addBlock('heading')}
            className="x2-btn-secondary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Heading2 className="w-3.5 h-3.5" /> + Heading
          </button>
          <button
            type="button"
            onClick={() => addBlock('paragraph')}
            className="x2-btn-secondary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" /> + Paragraph
          </button>
          <button
            type="button"
            onClick={() => addBlock('step')}
            className="x2-btn-secondary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ListOrdered className="w-3.5 h-3.5" /> + Step
          </button>
          <button
            type="button"
            onClick={() => addBlock('warning')}
            className="x2-btn-secondary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> + Safety Alert
          </button>
          <button
            type="button"
            onClick={() => addBlock('image')}
            className="x2-btn-secondary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" /> + Diagram
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer ${
              showPreview ? 'border-purple-500 bg-purple-600 text-white' : 'x2-btn-secondary'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> {showPreview ? 'Split Preview On' : 'Show Preview'}
          </button>
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="x2-btn-primary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export MD
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="x2-btn-secondary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className={`grid gap-4 items-start ${showPreview ? 'lg:grid-cols-[230px_1fr_1fr]' : 'lg:grid-cols-[230px_1fr]'}`}>
        {/* Left: Document Outline + Guided Exercise */}
        <aside className="space-y-4">
          <div className="x2-grad-surface rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-purple-600 uppercase tracking-wider">
                Guided Exercise
              </span>
              <span className="x2-badge-purple px-2 py-0.5 rounded">
                {completedTasks}/{exerciseChecks.length}
              </span>
            </div>
            <ul className="space-y-2 text-xs">
              {exerciseChecks.map((chk) => (
                <li key={chk.id} className="flex items-start gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      chk.done ? 'text-emerald-500' : 'x2-muted opacity-40'
                    }`}
                  />
                  <span className={chk.done ? 'font-semibold' : 'x2-muted'}>{chk.label}</span>
                </li>
              ))}
            </ul>
            {completedTasks === exerciseChecks.length && (
              <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 px-3 py-2 text-xs font-bold text-emerald-600">
                Authoring Lab Complete!
              </div>
            )}
          </div>

          <div className="x2-grad-surface rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider x2-muted">Document Outline</div>
            {headings.length > 0 ? (
              <ul className="space-y-1.5 text-xs">
                {headings.map((h) => (
                  <li key={h.id} className="x2-tile rounded-lg px-2.5 py-1.5 font-semibold truncate">
                    {h.content || 'Untitled Heading'}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs x2-muted">Add a heading block to populate the outline.</p>
            )}
          </div>
        </aside>

        {/* Center: Block Editor */}
        <section className="x2-grad-surface rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider x2-muted">
            Structured Block Editor ({blocks.length} blocks)
          </div>

          <div className="space-y-3">
            {blocks.map((blk, idx) => (
              <div key={blk.id} className="x2-tile rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="x2-badge-purple px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                      {blk.type}
                    </span>
                    {blk.type === 'warning' && (
                      <select
                        value={blk.severity ?? 'WARNING'}
                        onChange={(e) => updateBlock(blk.id, { severity: e.target.value as SafetyLevel })}
                        className="x2-grad-surface rounded-md px-2 py-0.5 text-[11px] font-bold"
                      >
                        <option value="DANGER">DANGER</option>
                        <option value="WARNING">WARNING</option>
                        <option value="CAUTION">CAUTION</option>
                        <option value="NOTICE">NOTICE</option>
                      </select>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      className="x2-btn-secondary p-1 rounded disabled:opacity-30 cursor-pointer"
                      aria-label="Move block up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === blocks.length - 1}
                      className="x2-btn-secondary p-1 rounded disabled:opacity-30 cursor-pointer"
                      aria-label="Move block down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBlock(blk.id)}
                      className="p-1 rounded text-red-500 hover:bg-red-500/10 cursor-pointer"
                      aria-label="Delete block"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={blk.type === 'heading' ? 1 : 2}
                  value={blk.content}
                  onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                  className="w-full x2-grad-surface rounded-lg px-3 py-2 text-xs sm:text-sm font-medium resize-y"
                />

                {blk.type === 'image' && (
                  <input
                    type="text"
                    value={blk.caption ?? ''}
                    onChange={(e) => updateBlock(blk.id, { caption: e.target.value })}
                    placeholder="Figure caption / BOM reference..."
                    className="w-full x2-grad-surface rounded-lg px-3 py-1.5 text-xs x2-muted"
                  />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Right: Live Manual Preview */}
        {showPreview && (
          <section className="x2-grad-surface rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--tp-border)' }}>
              <span className="text-xs font-bold uppercase tracking-wider text-purple-600">
                Live Manual Preview
              </span>
              <span className="text-[11px] x2-muted font-semibold">DOC-SM-10025 • Rev.01</span>
            </div>

            <div className="space-y-3.5">
              {blocks.map((blk) => {
                if (blk.type === 'heading') {
                  stepCounter = 0;
                  return (
                    <h3 key={blk.id} className="text-base sm:text-lg font-bold pt-1">
                      {blk.content}
                    </h3>
                  );
                }
                if (blk.type === 'paragraph') {
                  return (
                    <p key={blk.id} className="text-xs sm:text-sm x2-muted leading-relaxed">
                      {blk.content}
                    </p>
                  );
                }
                if (blk.type === 'step') {
                  stepCounter += 1;
                  return (
                    <div key={blk.id} className="flex items-start gap-2.5 text-xs sm:text-sm">
                      <span className="x2-badge-purple px-2 py-0.5 rounded font-bold shrink-0">
                        {stepCounter}
                      </span>
                      <span className="leading-relaxed">{blk.content}</span>
                    </div>
                  );
                }
                if (blk.type === 'warning') {
                  const sev = blk.severity ?? 'WARNING';
                  const colorClass =
                    sev === 'DANGER'
                      ? 'border-red-500 bg-red-500/10 text-red-700'
                      : sev === 'CAUTION'
                        ? 'border-yellow-500 bg-yellow-500/10 text-yellow-700'
                        : sev === 'NOTICE'
                          ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700'
                          : 'border-amber-500 bg-amber-500/10 text-amber-700';
                  return (
                    <div key={blk.id} className={`rounded-xl border-l-4 p-3.5 text-xs sm:text-sm space-y-1 ${colorClass}`}>
                      <div className="font-bold flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" /> {sev}
                      </div>
                      <p>{blk.content}</p>
                    </div>
                  );
                }
                return (
                  <figure key={blk.id} className="x2-tile rounded-xl p-4 text-center space-y-2 border border-dashed">
                    <ImageIcon className="w-6 h-6 mx-auto text-purple-600" />
                    <figcaption className="text-xs font-bold">{blk.content}</figcaption>
                    {blk.caption && <p className="text-[11px] x2-muted">{blk.caption}</p>}
                  </figure>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
