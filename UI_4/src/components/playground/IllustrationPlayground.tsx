import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Download,
  Eye,
  EyeOff,
  Lock,
  Minus,
  MousePointer2,
  PenTool,
  RotateCcw,
  Square,
  Trash2,
  Type,
  Unlock,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

type ToolMode = 'select' | 'rect' | 'circle' | 'pen' | 'line' | 'text';

interface VectorElement {
  id: string;
  name: string;
  type: 'rect' | 'circle' | 'line' | 'path' | 'text';
  x: number;
  y: number;
  width: number;
  height: number;
  x2?: number;
  y2?: number;
  points?: { x: number; y: number }[];
  stroke: string;
  fill: string;
  strokeWidth: number;
  dashed?: boolean;
  text?: string;
  visible: boolean;
  locked: boolean;
  isInitial?: boolean;
}

const INITIAL_ELEMENTS: VectorElement[] = [
  {
    id: 'el-housing',
    name: 'Pump Housing',
    type: 'rect',
    x: 90,
    y: 120,
    width: 140,
    height: 140,
    stroke: '#633394',
    fill: 'rgba(124, 58, 237, 0.12)',
    strokeWidth: 2.5,
    visible: true,
    locked: false,
    isInitial: true,
  },
  {
    id: 'el-axis',
    name: 'Explosion Center Axis',
    type: 'line',
    x: 70,
    y: 190,
    width: 0,
    height: 0,
    x2: 590,
    y2: 190,
    stroke: '#06b6d4',
    fill: 'none',
    strokeWidth: 1.5,
    dashed: true,
    visible: true,
    locked: false,
    isInitial: true,
  },
  {
    id: 'el-gasket',
    name: 'EPDM Gasket Ring',
    type: 'circle',
    x: 320,
    y: 150,
    width: 80,
    height: 80,
    stroke: '#10b981',
    fill: 'rgba(16, 185, 129, 0.12)',
    strokeWidth: 2,
    visible: true,
    locked: false,
    isInitial: true,
  },
  {
    id: 'el-bolt',
    name: 'M8 Flange Fastener',
    type: 'rect',
    x: 470,
    y: 174,
    width: 56,
    height: 32,
    stroke: '#475569',
    fill: 'rgba(148, 163, 184, 0.2)',
    strokeWidth: 2,
    visible: true,
    locked: false,
    isInitial: true,
  },
  {
    id: 'el-callout-1',
    name: 'Callout 01',
    type: 'text',
    x: 118,
    y: 98,
    width: 90,
    height: 24,
    stroke: '#633394',
    fill: '#633394',
    strokeWidth: 1,
    text: '01 HOUSING',
    visible: true,
    locked: false,
    isInitial: true,
  },
];

const COLOR_SWATCHES = ['#633394', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#334155'];

export const IllustrationPlayground: React.FC = () => {
  const [elements, setElements] = useState<VectorElement[]>(INITIAL_ELEMENTS);
  const [selectedId, setSelectedId] = useState<string | null>('el-gasket');
  const [tool, setTool] = useState<ToolMode>('select');
  const [activeStroke, setActiveStroke] = useState<string>('#633394');
  const [activeFill, setActiveFill] = useState<string>('rgba(124, 58, 237, 0.12)');
  const [activeWidth, setActiveWidth] = useState<number>(2);
  const [zoom, setZoom] = useState<number>(1);
  const [penPoints, setPenPoints] = useState<{ x: number; y: number }[]>([]);
  const [movedInitialCount, setMovedInitialCount] = useState(0);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragOffsetRef = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const selectedElement = useMemo(
    () => elements.find((e) => e.id === selectedId) ?? null,
    [elements, selectedId]
  );

  // Guided Exercise Completion Checks
  const exerciseChecks = useMemo(() => {
    const hasMovedComponent = movedInitialCount > 0;
    const hasAddedLine = elements.some((e) => !e.isInitial && (e.type === 'line' || e.type === 'path'));
    const hasAddedCallout = elements.some((e) => !e.isInitial && e.type === 'text');
    const hasAddedShape = elements.some((e) => !e.isInitial && (e.type === 'rect' || e.type === 'circle'));
    return [
      { id: 'move', label: 'Reposition an assembly component along the axis', done: hasMovedComponent },
      { id: 'shape', label: 'Add a mechanical shape (Rectangle or Circle)', done: hasAddedShape },
      { id: 'line', label: 'Draw a leader line or pen path', done: hasAddedLine },
      { id: 'callout', label: 'Place a numbered callout or label', done: hasAddedCallout },
    ];
  }, [elements, movedInitialCount]);

  const completedTasks = exerciseChecks.filter((c) => c.done).length;

  const getSvgCoords = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * 680),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 380),
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (tool === 'select') return;
    const pt = getSvgCoords(e);
    const id = `el-${Date.now()}`;

    if (tool === 'rect') {
      const next: VectorElement = {
        id,
        name: `Component ${elements.length + 1}`,
        type: 'rect',
        x: Math.max(10, pt.x - 35),
        y: Math.max(10, pt.y - 25),
        width: 70,
        height: 50,
        stroke: activeStroke,
        fill: activeFill,
        strokeWidth: activeWidth,
        visible: true,
        locked: false,
      };
      setElements((prev) => [...prev, next]);
      setSelectedId(id);
      setTool('select');
    } else if (tool === 'circle') {
      const next: VectorElement = {
        id,
        name: `Seal / Bore ${elements.length + 1}`,
        type: 'circle',
        x: Math.max(10, pt.x - 30),
        y: Math.max(10, pt.y - 30),
        width: 60,
        height: 60,
        stroke: activeStroke,
        fill: activeFill,
        strokeWidth: activeWidth,
        visible: true,
        locked: false,
      };
      setElements((prev) => [...prev, next]);
      setSelectedId(id);
      setTool('select');
    } else if (tool === 'line') {
      const next: VectorElement = {
        id,
        name: `Leader Line ${elements.length + 1}`,
        type: 'line',
        x: pt.x,
        y: pt.y,
        width: 0,
        height: 0,
        x2: Math.min(660, pt.x + 70),
        y2: Math.max(20, pt.y - 45),
        stroke: activeStroke,
        fill: 'none',
        strokeWidth: activeWidth,
        visible: true,
        locked: false,
      };
      setElements((prev) => [...prev, next]);
      setSelectedId(id);
      setTool('select');
    } else if (tool === 'text') {
      const calloutNum = String(elements.filter((el) => el.type === 'text').length + 1).padStart(2, '0');
      const next: VectorElement = {
        id,
        name: `Callout ${calloutNum}`,
        type: 'text',
        x: pt.x,
        y: pt.y,
        width: 90,
        height: 24,
        stroke: activeStroke,
        fill: activeStroke,
        strokeWidth: 1,
        text: `${calloutNum} LABEL`,
        visible: true,
        locked: false,
      };
      setElements((prev) => [...prev, next]);
      setSelectedId(id);
      setTool('select');
    } else if (tool === 'pen') {
      const nextPts = [...penPoints, pt];
      if (nextPts.length >= 3) {
        const next: VectorElement = {
          id,
          name: `Vector Path ${elements.length + 1}`,
          type: 'path',
          x: nextPts[0].x,
          y: nextPts[0].y,
          width: 0,
          height: 0,
          points: nextPts,
          stroke: activeStroke,
          fill: 'none',
          strokeWidth: activeWidth,
          visible: true,
          locked: false,
        };
        setElements((prev) => [...prev, next]);
        setSelectedId(id);
        setPenPoints([]);
        setTool('select');
      } else {
        setPenPoints(nextPts);
      }
    }
  };

  const handleMouseDownElement = (e: React.MouseEvent, el: VectorElement) => {
    if (tool !== 'select') return;
    e.stopPropagation();
    setSelectedId(el.id);
    if (el.locked) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 680;
    const my = ((e.clientY - rect.top) / rect.height) * 380;
    dragOffsetRef.current = { id: el.id, dx: mx - el.x, dy: my - el.y };
  };

  const handleMouseMoveCanvas = (e: React.MouseEvent<SVGSVGElement>) => {
    const drag = dragOffsetRef.current;
    if (!drag) return;
    const pt = getSvgCoords(e);
    setElements((prev) =>
      prev.map((el) => {
        if (el.id !== drag.id) return el;
        const nextX = Math.max(0, Math.min(640, Math.round(pt.x - drag.dx)));
        const nextY = Math.max(0, Math.min(350, Math.round(pt.y - drag.dy)));
        if (el.type === 'line' && el.x2 !== undefined && el.y2 !== undefined) {
          const deltaX = nextX - el.x;
          const deltaY = nextY - el.y;
          return { ...el, x: nextX, y: nextY, x2: el.x2 + deltaX, y2: el.y2 + deltaY };
        }
        return { ...el, x: nextX, y: nextY };
      })
    );
    setMovedInitialCount((c) => c + 1);
  };

  const handleMouseUpCanvas = () => {
    dragOffsetRef.current = null;
  };

  const updateSelected = (patch: Partial<VectorElement>) => {
    if (!selectedId) return;
    setElements((prev) => prev.map((el) => (el.id === selectedId ? { ...el, ...patch } : el)));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setElements((prev) => prev.filter((el) => el.id !== selectedId));
    setSelectedId(null);
  };

  const handleReset = () => {
    soundEngine.playClick();
    setElements(INITIAL_ELEMENTS);
    setSelectedId('el-gasket');
    setTool('select');
    setZoom(1);
    setPenPoints([]);
    setMovedInitialCount(0);
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    soundEngine.playClick();
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'x2-idoc-illustration.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const tools: { id: ToolMode; label: string; icon: React.ReactNode }[] = [
    { id: 'select', label: 'Select / Move (V)', icon: <MousePointer2 className="w-4 h-4" /> },
    { id: 'rect', label: 'Rectangle (M)', icon: <Square className="w-4 h-4" /> },
    { id: 'circle', label: 'Circle / Seal (L)', icon: <Circle className="w-4 h-4" /> },
    { id: 'pen', label: 'Pen Path (3 clicks)', icon: <PenTool className="w-4 h-4" /> },
    { id: 'line', label: 'Leader Line (\\)', icon: <Minus className="w-4 h-4 -rotate-45" /> },
    { id: 'text', label: 'Callout Label (T)', icon: <Type className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-4">
      {/* Top Studio Bar */}
      <div className="x2-grad-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {tools.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTool(t.id);
                setPenPoints([]);
              }}
              title={t.label}
              className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                tool === t.id ? 'border-purple-500 bg-purple-600 text-white' : 'x2-btn-secondary'
              }`}
            >
              {t.icon}
              <span className="hidden sm:inline">{t.label.split(' (')[0]}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            className="x2-btn-secondary p-2 rounded-lg cursor-pointer"
            title="Zoom Out"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold w-12 text-center">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            className="x2-btn-secondary p-2 rounded-lg cursor-pointer"
            title="Zoom In"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleExportSvg}
            className="x2-btn-primary px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export SVG
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="x2-btn-secondary px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Main 3-Column Illustrator-Style Workspace */}
      <div className="grid lg:grid-cols-[240px_1fr_270px] gap-4 items-start">
        {/* Left: Guided Exercise + Swatches */}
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
                Illustration Lab Complete!
              </div>
            )}
          </div>

          <div className="x2-grad-surface rounded-2xl p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider x2-muted">Stroke &amp; Line Weight</div>
            <div className="flex flex-wrap gap-2">
              {COLOR_SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setActiveStroke(c);
                    setActiveFill(`${c}22`);
                    if (selectedElement) updateSelected({ stroke: c });
                  }}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                    activeStroke === c ? 'border-white ring-2 ring-purple-500' : 'border-transparent'
                  }`}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              {[1, 2, 3].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => {
                    setActiveWidth(w);
                    if (selectedElement) updateSelected({ strokeWidth: w });
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    activeWidth === w ? 'border-purple-500 bg-purple-600 text-white' : 'x2-tile'
                  }`}
                >
                  {w}pt
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Center: Vector Canvas */}
        <div className="x2-grad-surface rounded-2xl p-4 overflow-auto">
          <div className="text-[11px] x2-muted font-semibold mb-2 flex items-center justify-between">
            <span>
              {tool === 'select'
                ? 'Click an element to select or drag to reposition'
                : tool === 'pen'
                  ? `Pen Tool: Click ${3 - penPoints.length} more point(s) on canvas`
                  : `Active Tool (${tool}): Click anywhere on the canvas to place`}
            </span>
            <span>680 × 380 px Artboard</span>
          </div>

          <div className="overflow-auto rounded-xl border x2-tile p-2 flex items-center justify-center">
            <svg
              ref={svgRef}
              viewBox="0 0 680 380"
              style={{ width: `${Math.round(680 * zoom)}px`, maxWidth: 'none' }}
              className="h-auto rounded-lg cursor-crosshair select-none"
              onClick={handleCanvasClick}
              onMouseMove={handleMouseMoveCanvas}
              onMouseUp={handleMouseUpCanvas}
              onMouseLeave={handleMouseUpCanvas}
            >
              <defs>
                <pattern id="pg-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="680" height="380" fill="url(#pg-grid)" />

              {elements.map((el) => {
                if (!el.visible) return null;
                const isSel = el.id === selectedId;
                return (
                  <g
                    key={el.id}
                    onMouseDown={(e) => handleMouseDownElement(e, el)}
                    className={tool === 'select' && !el.locked ? 'cursor-move' : 'cursor-pointer'}
                  >
                    {el.type === 'rect' && (
                      <rect
                        x={el.x}
                        y={el.y}
                        width={el.width}
                        height={el.height}
                        rx="4"
                        stroke={el.stroke}
                        fill={el.fill}
                        strokeWidth={el.strokeWidth}
                        strokeDasharray={el.dashed ? '6 4' : undefined}
                      />
                    )}
                    {el.type === 'circle' && (
                      <ellipse
                        cx={el.x + el.width / 2}
                        cy={el.y + el.height / 2}
                        rx={el.width / 2}
                        ry={el.height / 2}
                        stroke={el.stroke}
                        fill={el.fill}
                        strokeWidth={el.strokeWidth}
                      />
                    )}
                    {el.type === 'line' && (
                      <line
                        x1={el.x}
                        y1={el.y}
                        x2={el.x2 ?? el.x + 60}
                        y2={el.y2 ?? el.y}
                        stroke={el.stroke}
                        strokeWidth={el.strokeWidth}
                        strokeDasharray={el.dashed ? '8 4 2 4' : undefined}
                      />
                    )}
                    {el.type === 'path' && el.points && (
                      <polyline
                        points={el.points.map((p) => `${p.x},${p.y}`).join(' ')}
                        stroke={el.stroke}
                        fill="none"
                        strokeWidth={el.strokeWidth}
                      />
                    )}
                    {el.type === 'text' && (
                      <g>
                        <rect
                          x={el.x - 4}
                          y={el.y - 14}
                          width={Math.max(76, (el.text?.length ?? 6) * 7.5)}
                          height={20}
                          rx="4"
                          fill="rgba(124, 58, 237, 0.12)"
                          stroke={el.stroke}
                          strokeWidth="1"
                        />
                        <text x={el.x + 2} y={el.y} fontSize="11" fontWeight="700" fill={el.stroke}>
                          {el.text}
                        </text>
                      </g>
                    )}
                    {isSel && el.type !== 'line' && el.type !== 'path' && (
                      <rect
                        x={el.x - 4}
                        y={el.y - (el.type === 'text' ? 16 : 4)}
                        width={el.width + 8}
                        height={el.height + 8}
                        fill="none"
                        stroke="#8b5cf6"
                        strokeWidth="1.2"
                        strokeDasharray="4 2"
                      />
                    )}
                  </g>
                );
              })}

              {/* Pen preview points */}
              {penPoints.map((pt, i) => (
                <circle key={i} cx={pt.x} cy={pt.y} r="4" fill="#8b5cf6" />
              ))}
            </svg>
          </div>
        </div>

        {/* Right: Properties & Layers */}
        <aside className="space-y-4">
          {/* Properties */}
          <div className="x2-grad-surface rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider x2-muted">Properties</span>
              {selectedElement && (
                <button
                  type="button"
                  onClick={deleteSelected}
                  className="text-red-500 hover:text-red-600 p-1 rounded cursor-pointer"
                  title="Delete selected element"
                  aria-label="Delete selected element"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {selectedElement ? (
              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block x2-muted font-semibold mb-1">Layer Name</label>
                  <input
                    type="text"
                    value={selectedElement.name}
                    onChange={(e) => updateSelected({ name: e.target.value })}
                    className="w-full x2-tile rounded-lg px-2.5 py-1.5 font-semibold"
                  />
                </div>
                {selectedElement.type === 'text' && (
                  <div>
                    <label className="block x2-muted font-semibold mb-1">Callout Label</label>
                    <input
                      type="text"
                      value={selectedElement.text ?? ''}
                      onChange={(e) => updateSelected({ text: e.target.value })}
                      className="w-full x2-tile rounded-lg px-2.5 py-1.5 font-semibold"
                    />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block x2-muted font-semibold mb-1">X</label>
                    <input
                      type="number"
                      value={selectedElement.x}
                      onChange={(e) => updateSelected({ x: Number(e.target.value) })}
                      className="w-full x2-tile rounded-lg px-2 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block x2-muted font-semibold mb-1">Y</label>
                    <input
                      type="number"
                      value={selectedElement.y}
                      onChange={(e) => updateSelected({ y: Number(e.target.value) })}
                      className="w-full x2-tile rounded-lg px-2 py-1.5"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs x2-muted">Select an element on the canvas to edit its properties.</p>
            )}
          </div>

          {/* Layers */}
          <div className="x2-grad-surface rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider x2-muted">
              Layers ({elements.length})
            </div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {elements.map((el) => (
                <div
                  key={el.id}
                  onClick={() => setSelectedId(el.id)}
                  className={`rounded-lg px-2.5 py-2 text-xs flex items-center justify-between gap-2 border cursor-pointer ${
                    el.id === selectedId ? 'border-purple-500 bg-purple-600/10 font-bold' : 'x2-tile'
                  }`}
                >
                  <span className="truncate">{el.name}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setElements((prev) =>
                          prev.map((item) => (item.id === el.id ? { ...item, visible: !item.visible } : item))
                        );
                      }}
                      className="p-1 rounded hover:bg-purple-500/15 cursor-pointer"
                      aria-label="Toggle visibility"
                    >
                      {el.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 x2-muted" />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setElements((prev) =>
                          prev.map((item) => (item.id === el.id ? { ...item, locked: !item.locked } : item))
                        );
                      }}
                      className="p-1 rounded hover:bg-purple-500/15 cursor-pointer"
                      aria-label="Toggle lock"
                    >
                      {el.locked ? <Lock className="w-3.5 h-3.5 text-amber-500" /> : <Unlock className="w-3.5 h-3.5 x2-muted" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
