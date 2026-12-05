import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CheckSquare,
  Compass,
  Cpu,
  Factory,
  FileText,
  Pause,
  Play,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Square,
  UserCheck,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  AUDIT_HOTSPOTS,
  EVOLVE_QUESTIONS,
  HARVESTER_GHOST_STEPS,
  INSTRUCTION_BLOCKS,
  InstructionBlockId,
  WORKBENCH_STATIONS,
} from '../data/moduleData';
import { soundEngine } from '../utils/soundEngine';

interface Stage3ActivityProps {
  onAddPoints: (pts: number, toastMsg?: string) => void;
  onCompleteStage: () => void;
}

type LabMode = 'harvester' | 'routing';
type HarvesterPhase = 1 | 2 | 3;

export const Stage3Activity: React.FC<Stage3ActivityProps> = ({ onAddPoints, onCompleteStage }) => {
  const [labMode, setLabMode] = useState<LabMode>('harvester');

  // === Harvester Simulation State ===
  const [phase, setPhase] = useState<HarvesterPhase>(1);
  const [tries, setTries] = useState(0);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  // Phase 1: Observation
  const [isScanning, setIsScanning] = useState(false);
  const [scanStepIdx, setScanStepIdx] = useState<number | null>(null); // 0, 1, 2 during playback
  const [observedCount, setObservedCount] = useState(0);

  // Phase 2: Build Sequence
  const [slots, setSlots] = useState<(InstructionBlockId | null)[]>([null, null, null]);
  const [selectedBlock, setSelectedBlock] = useState<InstructionBlockId | null>(null);
  const [draggedBlock, setDraggedBlock] = useState<InstructionBlockId | null>(null);
  const [isRunningSeq, setIsRunningSeq] = useState(false);
  const [runningSlotIdx, setRunningSlotIdx] = useState<number | null>(null);
  const [errorSlotIdx, setErrorSlotIdx] = useState<number | null>(null);
  const [buildSuccess, setBuildSuccess] = useState(false);

  // Visual Machine State
  const [powerConnected, setPowerConnected] = useState(false);
  const [leverPrimed, setLeverPrimed] = useState(false);
  const [engineRunning, setEngineRunning] = useState(false);
  const [cropsHarvested, setCropsHarvested] = useState(false);
  const [machineMessage, setMachineMessage] = useState(
    'Broken Mechanical Harvester detected. Click "Scan Harvester" to observe its original startup record.'
  );

  // Phase 3: Evolve SOP
  const [activeEvolveStep, setActiveEvolveStep] = useState<0 | 1 | 2>(0);
  const [evolveAnswers, setEvolveAnswers] = useState<Record<string, string>>({});
  const [evolveCompleted, setEvolveCompleted] = useState(false);
  const [isPreviewingSop, setIsPreviewingSop] = useState(false);
  const [harvesterRewardedBuild, setHarvesterRewardedBuild] = useState(false);
  const [harvesterRewardedEvolve, setHarvesterRewardedEvolve] = useState(false);

  // === Existing Lab 2 (Lifecycle Routing + Callout Inspection) State ===
  const [activeWorkbenchIdx, setActiveWorkbenchIdx] = useState(0);
  const [workbenchSelected, setWorkbenchSelected] = useState<Record<number, string[]>>({});
  const [workbenchCleared, setWorkbenchCleared] = useState<Set<number>>(new Set());
  const [workbenchFeedback, setWorkbenchFeedback] = useState<string>('');

  const [activeAuditIdx, setActiveAuditIdx] = useState(0);
  const [auditResolved, setAuditResolved] = useState<Record<number, string>>({});
  const [auditFeedback, setAuditFeedback] = useState<string>('');

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const clearSimTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearSimTimers();
  }, []);

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.playBeepBeep();
    }
  };

  // Helper that waits `ms` while respecting Pause state
  const waitPausable = (ms: number) =>
    new Promise<void>((resolve) => {
      let elapsed = 0;
      const tick = 50;
      const step = () => {
        if (!pausedRef.current) {
          elapsed += tick;
        }
        if (elapsed >= ms) {
          resolve();
        } else {
          const id = window.setTimeout(step, tick);
          timersRef.current.push(id);
        }
      };
      const id = window.setTimeout(step, tick);
      timersRef.current.push(id);
    });

  const resetMachineVisuals = () => {
    setPowerConnected(false);
    setLeverPrimed(false);
    setEngineRunning(false);
    setCropsHarvested(false);
    setErrorSlotIdx(null);
    setRunningSlotIdx(null);
  };

  const handleResetSimulation = () => {
    clearSimTimers();
    soundEngine.playClick();
    setPaused(false);
    setIsScanning(false);
    setScanStepIdx(null);
    setIsRunningSeq(false);
    resetMachineVisuals();

    if (phase === 1) {
      setObservedCount(0);
      setMachineMessage(
        'Broken Mechanical Harvester detected. Click "Scan Harvester" to observe its original startup record.'
      );
    } else if (phase === 2) {
      setSlots([null, null, null]);
      setSelectedBlock(null);
      setBuildSuccess(false);
      setMachineMessage('Harvester awaiting procedural manual. Connect Power first to drop the overhead power supply cable.');
    } else {
      setActiveEvolveStep(0);
      setEvolveAnswers({});
      setEvolveCompleted(false);
      setIsPreviewingSop(false);
      setPowerConnected(true);
      setLeverPrimed(true);
      setEngineRunning(true);
      setCropsHarvested(true);
      setMachineMessage('Procedure verified! Standardize safety callouts and technical phrasing to publish the Operator Manual.');
    }
  };

  // Phase 1: Scan Harvester (Ghost Record Holographic Playback)
  const runGhostRecord = async () => {
    if (isScanning || isRunningSeq) return;
    clearSimTimers();
    setPaused(false);
    setIsScanning(true);
    setObservedCount(0);
    resetMachineVisuals();
    soundEngine.playScanSweep();
    setMachineMessage('Scanning unit... Replaying 100-year-old Ghost Record of engineer startup.');

    // Step 1: Insert Battery
    setScanStepIdx(0);
    await waitPausable(500);
    soundEngine.playPowerConnect();
    setPowerConnected(true);
    setObservedCount(1);
    setMachineMessage('Step 01 observed: Engineer seats square power cell into side chassis bay.');
    await waitPausable(1250);

    // Step 2: Prime Lever
    setScanStepIdx(1);
    soundEngine.playLeverPrime();
    setLeverPrimed(true);
    setObservedCount(2);
    setMachineMessage('Step 02 observed: Hydraulic priming lever pulled down to pressurize the reel.');
    await waitPausable(1250);

    // Step 3: Press Start
    setScanStepIdx(2);
    soundEngine.playEngineStart();
    setEngineRunning(true);
    setCropsHarvested(true);
    setObservedCount(3);
    setMachineMessage('Step 03 observed: Ignition switch engaged. Harvester sweeps the crop row cleanly.');
    await waitPausable(1400);

    soundEngine.playBeepBeep();
    setIsScanning(false);
    setScanStepIdx(null);
    setMachineMessage('Ghost Record complete (3/3 steps observed). Continue to Build Manual to assemble the sequence.');
  };

  const goToPhase = (targetPhase: HarvesterPhase) => {
    if (isScanning || isRunningSeq) return;
    if (targetPhase === 2 && observedCount < 3) return;
    if (targetPhase === 3 && !buildSuccess) return;

    soundEngine.playClick();
    setPhase(targetPhase);
    setPaused(false);

    if (targetPhase === 1) {
      resetMachineVisuals();
      setMachineMessage(
        observedCount === 3
          ? 'Ghost Record observed (3/3). Replay anytime or continue to Build Manual.'
          : 'Broken Mechanical Harvester detected. Click "Scan Harvester" to observe its original startup record.'
      );
    } else if (targetPhase === 2) {
      if (!buildSuccess) {
        resetMachineVisuals();
        setMachineMessage('Harvester awaiting procedural manual. Connect Power first to drop the overhead power supply cable.');
      } else {
        setPowerConnected(true);
        setLeverPrimed(true);
        setEngineRunning(true);
        setCropsHarvested(true);
        setMachineMessage('Manual sequence verified! You can re-test or continue to Phase 03: Evolve.');
      }
    } else if (targetPhase === 3) {
      setPowerConnected(true);
      setLeverPrimed(true);
      setEngineRunning(true);
      setCropsHarvested(true);
      setMachineMessage('Sequence verified! Now standardize this procedure into a production-ready Operator Manual.');
    }
  };

  // Phase 2: Drag & Drop + Click-to-Place handlers
  const usedBlocks = new Set(slots.filter(Boolean) as InstructionBlockId[]);
  const availableBlocks = INSTRUCTION_BLOCKS.filter((b) => !usedBlocks.has(b.id));

  const placeBlockInSlot = (blockId: InstructionBlockId, slotIdx: number) => {
    if (isRunningSeq) return;
    soundEngine.playClick();
    setErrorSlotIdx(null);
    setBuildSuccess(false);
    setSlots((prev) => {
      const next = prev.map((item) => (item === blockId ? null : item));
      next[slotIdx] = blockId;
      return next;
    });
    setSelectedBlock(null);
  };

  const handleSlotClick = (slotIdx: number) => {
    if (isRunningSeq) return;
    if (selectedBlock) {
      placeBlockInSlot(selectedBlock, slotIdx);
      return;
    }
    if (slots[slotIdx]) {
      soundEngine.playClick();
      setErrorSlotIdx(null);
      setBuildSuccess(false);
      setSlots((prev) => {
        const next = [...prev];
        next[slotIdx] = null;
        return next;
      });
    }
  };

  const runAssembledSequence = async () => {
    if (isRunningSeq || slots.some((s) => s === null)) return;
    clearSimTimers();
    setPaused(false);
    setIsRunningSeq(true);
    setBuildSuccess(false);
    resetMachineVisuals();
    soundEngine.playBeepBeep();
    setMachineMessage('Executing assembled manual sequence...');

    const expectedOrder: InstructionBlockId[] = ['power', 'lever', 'start'];

    for (let i = 0; i < 3; i++) {
      const block = slots[i];
      setRunningSlotIdx(i);
      await waitPausable(450);

      if (block !== expectedOrder[i]) {
        setTries((t) => t + 1);
        setErrorSlotIdx(i);
        setRunningSlotIdx(null);
        setIsRunningSeq(false);
        soundEngine.playErrorBeepBeep();

        if (i === 0 && block === 'lever') {
          setMachineMessage('Error at Step 1: Cannot prime hydraulic lever before connecting power!');
        } else if (i === 0 && block === 'start') {
          setMachineMessage('Error at Step 1: Harvester is unpowered! Connect Power first to energize the unit.');
        } else if (i === 1 && block === 'start') {
          setMachineMessage('Error at Step 2: Hydraulic reel is not pressurized! Prime the lever before pressing Start.');
        } else {
          setMachineMessage(`Error at Step ${i + 1}: Out-of-sequence instruction. Check the Ghost Record order.`);
        }
        return;
      }

      if (block === 'power') {
        soundEngine.playPowerConnect();
        setPowerConnected(true);
        setMachineMessage('Step 1 OK: Overhead power cable dropped and battery bay energized.');
      } else if (block === 'lever') {
        soundEngine.playLeverPrime();
        setLeverPrimed(true);
        setMachineMessage('Step 2 OK: Hydraulic priming lever pulled down — reel pressurized.');
      } else if (block === 'start') {
        soundEngine.playEngineStart();
        setEngineRunning(true);
        setCropsHarvested(true);
        setMachineMessage('Step 3 OK: Ignition engaged! Harvester operational and sweeping crop row.');
      }
      await waitPausable(900);
    }

    setRunningSlotIdx(null);
    setIsRunningSeq(false);
    setBuildSuccess(true);
    soundEngine.playSuccessChime();
    setMachineMessage('Manual sequence verified! All 3 steps executed in exact engineering order.');

    if (!harvesterRewardedBuild) {
      setHarvesterRewardedBuild(true);
      onAddPoints(50, 'Harvester manual sequence verified! +50 PTS');
    }
  };

  // Phase 3: Derived step verification state
  const isEvolveStepCorrect = (qIdx: number) => {
    const q = EVOLVE_QUESTIONS[qIdx];
    if (!q) return false;
    const chosen = evolveAnswers[q.id];
    return Boolean(q.options.find((o) => o.id === chosen)?.isCorrect);
  };
  const safetyVerified = isEvolveStepCorrect(0);
  const steVerified = isEvolveStepCorrect(1);
  const deliverableVerified = isEvolveStepCorrect(2);
  const evolveVerifiedCount = [safetyVerified, steVerified, deliverableVerified].filter(Boolean).length;

  // Phase 3: Evolve handlers
  const handleSelectEvolveOption = (qId: string, optionId: string, isCorrect: boolean, feedback: string) => {
    soundEngine.playClick();
    const next = { ...evolveAnswers, [qId]: optionId };
    setEvolveAnswers(next);

    if (!isCorrect) {
      soundEngine.playErrorBeepBeep();
      setMachineMessage(feedback);
      return;
    }

    soundEngine.playBeepBeep();
    setMachineMessage(feedback);

    const allCorrect = EVOLVE_QUESTIONS.every((q) => {
      const chosen = next[q.id];
      return q.options.find((o) => o.id === chosen)?.isCorrect;
    });

    if (allCorrect) {
      setEvolveCompleted(true);
      soundEngine.playSuccessChime();
      setMachineMessage('Standard Operating Procedure published! Operator Manual Rev 1.0 verified on Harvester.');
      if (!harvesterRewardedEvolve) {
        setHarvesterRewardedEvolve(true);
        onAddPoints(50, 'SOP evolved & standardized! +50 PTS');
      }
    } else {
      const currentStepIndex = EVOLVE_QUESTIONS.findIndex((q) => q.id === qId);
      if (currentStepIndex >= 0 && currentStepIndex < 2) {
        const timerId = window.setTimeout(() => {
          setActiveEvolveStep((currentStepIndex + 1) as 0 | 1 | 2);
        }, 480);
        timersRef.current.push(timerId);
      }
    }
  };

  const runPublishedSopPreview = async () => {
    if (isPreviewingSop || isScanning || isRunningSeq) return;
    clearSimTimers();
    setIsPreviewingSop(true);
    resetMachineVisuals();
    soundEngine.playBeepBeep();
    setMachineMessage('SOP Verification: Displaying pre-start WARNING before energizing battery bay...');
    await waitPausable(650);

    soundEngine.playPowerConnect();
    setPowerConnected(true);
    setMachineMessage('SOP Step 01: Connect Power — Battery seated cleanly in dry bay.');
    await waitPausable(750);

    soundEngine.playLeverPrime();
    setLeverPrimed(true);
    setMachineMessage('SOP Step 02 (STE): Pull down the hydraulic priming lever to pressurize the reel.');
    await waitPausable(750);

    soundEngine.playEngineStart();
    setEngineRunning(true);
    setCropsHarvested(true);
    setMachineMessage('SOP Step 03: Press Start — Operator Manual Rev 1.0 validated cleanly!');
    await waitPausable(700);

    soundEngine.playSuccessChime();
    setIsPreviewingSop(false);
  };

  // === Existing Lab 2 Handlers ===
  const activeStation = WORKBENCH_STATIONS[activeWorkbenchIdx];
  const currentStationChoices = workbenchSelected[activeWorkbenchIdx] || [];
  const isStationCleared = workbenchCleared.has(activeWorkbenchIdx);

  const toggleWorkbenchDoc = (docName: string) => {
    soundEngine.playClick();
    setWorkbenchFeedback('');
    setWorkbenchSelected((prev) => {
      const cur = prev[activeWorkbenchIdx] ? [...prev[activeWorkbenchIdx]] : [];
      if (cur.includes(docName)) {
        return { ...prev, [activeWorkbenchIdx]: cur.filter((x) => x !== docName) };
      }
      if (cur.length >= 3) cur.shift();
      cur.push(docName);
      return { ...prev, [activeWorkbenchIdx]: cur };
    });
  };

  const verifyWorkbenchStation = () => {
    if (currentStationChoices.length !== 3) {
      soundEngine.playErrorBeepBeep();
      setWorkbenchFeedback(`Please select 3 documents (${currentStationChoices.length}/3 selected).`);
      return;
    }
    const matchesAll = activeStation.required.every((req) => currentStationChoices.includes(req));
    if (matchesAll) {
      const firstTime = !workbenchCleared.has(activeWorkbenchIdx);
      const nextCleared = new Set(workbenchCleared);
      nextCleared.add(activeWorkbenchIdx);
      setWorkbenchCleared(nextCleared);
      setWorkbenchFeedback(`Required deliverables verified for ${activeStation.role}.`);
      soundEngine.playSuccessChime();
      if (firstTime) {
        onAddPoints(25, `${activeStation.role} deliverables verified! +25 PTS`);
      }
    } else {
      soundEngine.playErrorBeepBeep();
      setWorkbenchFeedback('One or more selections do not match this lifecycle phase. Adjust and verify again.');
    }
  };

  const activeSpot = AUDIT_HOTSPOTS[activeAuditIdx];
  const isSpotSolved = Boolean(auditResolved[activeAuditIdx]);

  const resolveAuditHotspot = (opt: string) => {
    if (opt === activeSpot.correct) {
      const firstTime = !auditResolved[activeAuditIdx];
      setAuditResolved((prev) => ({ ...prev, [activeAuditIdx]: opt }));
      setAuditFeedback('Mapped! Select another callout marker (H1–H4) on the drawing.');
      soundEngine.playSuccessChime();
      if (firstTime) {
        onAddPoints(20, `Callout ${activeSpot.pin} mapped! +20 PTS`);
      }
    } else {
      soundEngine.playErrorBeepBeep();
      setAuditFeedback('Not quite—check which document best addresses this specific field requirement.');
    }
  };

  const renderStationIcon = (iconName: string) => {
    const cls = 'w-3.5 h-3.5 opacity-75';
    switch (iconName) {
      case 'compass':
        return <Compass className={cls} />;
      case 'factory':
        return <Factory className={cls} />;
      case 'user-check':
        return <UserCheck className={cls} />;
      case 'wrench':
        return <Wrench className={cls} />;
      default:
        return <ShieldCheck className={cls} />;
    }
  };

  // Determine Machine Visual Status Label
  const getUnitStatusBadge = () => {
    if (isScanning) {
      return {
        label: 'GHOST RECORD · HOLOGRAPHIC PLAYBACK',
        cls: 'bg-purple-600 text-white border-purple-500',
      };
    }
    if (engineRunning) {
      return {
        label: 'UNIT STATUS · RUNNING (HARVESTING)',
        cls: 'bg-emerald-600 text-white border-emerald-500',
      };
    }
    if (leverPrimed) {
      return {
        label: 'UNIT STATUS · HYDRAULICS PRIMED',
        cls: 'bg-purple-600 text-white border-purple-500',
      };
    }
    if (powerConnected) {
      return {
        label: 'UNIT STATUS · POWERED (HUMMING)',
        cls: 'bg-purple-500/15 text-purple-600 border-purple-500/35',
      };
    }
    return {
      label: 'UNIT STATUS · ERROR (UNPOWERED)',
      cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/35',
    };
  };

  const statusBadge = getUnitStatusBadge();

  return (
    <div className="stage-transition space-y-6">
      {/* Stage 3 Lab Mode Switcher */}
      <div className="surface-card-light rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
            STAGE 03 • INTERACTIVE ACTIVITY WORKBENCH
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold mt-0.5">Hands-On Technical Documentation Labs</h2>
        </div>

        <div className="inline-flex p-1 rounded-xl inner-tile border self-start sm:self-center">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLabMode('harvester');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition flex items-center gap-1.5 whitespace-nowrap ${
              labMode === 'harvester' ? 'bg-purple-600 text-white shadow-sm' : 'opacity-75 hover:opacity-100'
            }`}
          >
            <ScanLine className="w-3.5 h-3.5" />
            <span>Harvester Procedure Lab</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLabMode('routing');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition flex items-center gap-1.5 whitespace-nowrap ${
              labMode === 'routing' ? 'bg-purple-600 text-white shadow-sm' : 'opacity-75 hover:opacity-100'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Lifecycle &amp; Callouts</span>
          </button>
        </div>
      </div>

      {/* =================================================================
          LAB 1: MECHANICAL HARVESTER SIMULATION (01. Learn / 02. Build / 03. Evolve)
      ================================================================== */}
      {labMode === 'harvester' && (
        <div className="surface-card-light rounded-2xl p-5 sm:p-7 space-y-5">
          {/* Top Simulation Control Bar (matching colleague's Learn / Build / Evolve + Tries / Sound / Pause / Reset) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            {/* Phase Stepper */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => goToPhase(1)}
                className={`px-3 py-1.5 rounded-xl border transition flex items-center gap-1.5 whitespace-nowrap ${
                  phase === 1
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : observedCount === 3
                    ? 'border-purple-500/35 bg-purple-500/10 text-purple-600 hover:border-purple-500'
                    : 'inner-tile opacity-75'
                }`}
              >
                <span>01. Learn</span>
                {observedCount === 3 && <Check className="w-3.5 h-3.5" />}
              </button>
              <span className="opacity-40">/</span>
              <button
                type="button"
                disabled={observedCount < 3}
                onClick={() => goToPhase(2)}
                className={`px-3 py-1.5 rounded-xl border transition flex items-center gap-1.5 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                  phase === 2
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : buildSuccess
                    ? 'border-purple-500/35 bg-purple-500/10 text-purple-600 hover:border-purple-500'
                    : 'inner-tile hover:border-purple-500'
                }`}
              >
                <span>02. Build</span>
                {buildSuccess && <Check className="w-3.5 h-3.5" />}
              </button>
              <span className="opacity-40">/</span>
              <button
                type="button"
                disabled={!buildSuccess}
                onClick={() => goToPhase(3)}
                className={`px-3 py-1.5 rounded-xl border transition flex items-center gap-1.5 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                  phase === 3
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : evolveCompleted
                    ? 'border-purple-500/35 bg-purple-500/10 text-purple-600 hover:border-purple-500'
                    : 'inner-tile hover:border-purple-500'
                }`}
              >
                <span>03. Evolve</span>
                {evolveCompleted && <Check className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Right Controls: Tries, Sound (Beep), Pause, Reset */}
            <div className="flex items-center gap-2 self-start md:self-center">
              <div className="px-3 py-1.5 rounded-xl inner-tile border text-xs font-extrabold font-mono tabular-nums">
                TRIES <span className="text-purple-600 ml-1">{tries}</span>
              </div>

              <button
                type="button"
                onClick={toggleSound}
                title={muted ? 'Unmute Beep & Machine Audio' : 'Mute Audio'}
                className={`h-9 px-3 rounded-xl border flex items-center gap-1.5 text-xs font-extrabold transition ${
                  !muted
                    ? 'border-purple-500/35 bg-purple-500/10 text-purple-600 hover:bg-purple-600 hover:text-white'
                    : 'inner-tile opacity-70 hover:opacity-100'
                }`}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound On'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPaused((p) => !p);
                }}
                disabled={!isScanning && !isRunningSeq}
                title={paused ? 'Resume Simulation' : 'Pause Simulation'}
                className="w-9 h-9 rounded-xl border inner-tile flex items-center justify-center hover:border-purple-500 transition disabled:opacity-40"
              >
                {paused ? <Play className="w-4 h-4 text-purple-600" /> : <Pause className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleResetSimulation}
                title="Reset Current Phase"
                className="w-9 h-9 rounded-xl border inner-tile flex items-center justify-center hover:border-purple-500 transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Two-Zone Split Simulation Sandbox */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* LEFT ZONE: Interactive Mechanical Harvester Viewport */}
            <div className="lg:col-span-7 flex flex-col justify-between inner-tile rounded-2xl border p-4 sm:p-5">
              {/* Top Status Pill */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className={`px-2.5 py-1 rounded-lg border text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 ${statusBadge.cls}`}
                >
                  {!powerConnected && !isScanning ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : engineRunning ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Zap className="w-3.5 h-3.5" />
                  )}
                  <span>{statusBadge.label}</span>
                </span>
                <span className="text-[10px] font-mono opacity-60 hidden sm:inline">UNIT: HARVESTER-M1</span>
              </div>

              {/* Interactive SVG Simulation Canvas */}
              <div className="relative rounded-xl border overflow-hidden my-1" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                <svg viewBox="0 0 640 310" className="w-full h-auto block">
                  <defs>
                    <pattern id="harvesterGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(139, 92, 246, 0.1)" strokeWidth="1" />
                    </pattern>
                    <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
                      <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  <rect width="640" height="310" fill="url(#harvesterGrid)" />

                  {/* Blueprint Corner Brackets */}
                  <path d="M12 24 L12 12 L24 12" fill="none" stroke="#8B5CF6" strokeOpacity="0.45" strokeWidth="1.5" />
                  <path d="M616 12 L628 12 L628 24" fill="none" stroke="#8B5CF6" strokeOpacity="0.45" strokeWidth="1.5" />
                  <path d="M12 286 L12 298 L24 298" fill="none" stroke="#8B5CF6" strokeOpacity="0.45" strokeWidth="1.5" />
                  <path d="M616 298 L628 298 L628 286" fill="none" stroke="#8B5CF6" strokeOpacity="0.45" strokeWidth="1.5" />

                  {/* Ground Floor Line */}
                  <line x1="24" y1="264" x2="616" y2="264" stroke="#94A3B8" strokeOpacity="0.45" strokeWidth="1.5" />

                  {/* Overhead Power Supply Unit (Visible in Phase 2 & 3, or when powered) */}
                  {(phase >= 2 || powerConnected) && (
                    <g>
                      <line x1="125" y1="0" x2="125" y2="48" stroke="#64748B" strokeWidth="2" />
                      <line x1="165" y1="0" x2="165" y2="48" stroke="#64748B" strokeWidth="2" />
                      <rect
                        x="92"
                        y="48"
                        width="106"
                        height="26"
                        rx="6"
                        fill={powerConnected ? '#7C3AED' : 'var(--bg-tile)'}
                        stroke={powerConnected ? '#7C3AED' : '#94A3B8'}
                        strokeWidth="1.5"
                      />
                      <text
                        x="145"
                        y="64"
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="800"
                        fill={powerConnected ? '#FFFFFF' : '#64748B'}
                        fontFamily="monospace"
                      >
                        {powerConnected ? 'POWER SUPPLY • ON' : 'POWER SUPPLY • OFF'}
                      </text>

                      {/* Dropping Power Cable */}
                      <line
                        x1="145"
                        y1="74"
                        x2="145"
                        y2={powerConnected ? 158 : 112}
                        stroke={powerConnected ? '#7C3AED' : '#94A3B8'}
                        strokeWidth="2.5"
                        strokeDasharray={powerConnected ? 'none' : '4 4'}
                        style={{ transition: 'all 0.45s ease' }}
                      />
                      {/* Plug Head */}
                      <g
                        transform={`translate(145, ${powerConnected ? 158 : 112})`}
                        style={{ transition: 'transform 0.45s ease' }}
                      >
                        <rect x="-7" y="-8" width="14" height="10" rx="2" fill={powerConnected ? '#7C3AED' : '#64748B'} />
                        <line x1="-3" y1="2" x2="-3" y2="7" stroke={powerConnected ? '#10B981' : '#94A3B8'} strokeWidth="2" />
                        <line x1="3" y1="2" x2="3" y2="7" stroke={powerConnected ? '#10B981' : '#94A3B8'} strokeWidth="2" />
                      </g>
                    </g>
                  )}

                  {/* Holographic Ghost Engineer Figure during Scan */}
                  {isScanning && (
                    <g opacity="0.85">
                      <circle cx="72" cy="182" r="10" fill="none" stroke="#8B5CF6" strokeWidth="2" />
                      <rect x="62" y="196" width="20" height="36" rx="6" fill="#8B5CF6" fillOpacity="0.12" stroke="#8B5CF6" strokeWidth="1.8" />
                      <line x1="67" y1="232" x2="67" y2="262" stroke="#8B5CF6" strokeWidth="2" />
                      <line x1="77" y1="232" x2="77" y2="262" stroke="#8B5CF6" strokeWidth="2" />
                      <line x1="82" y1="208" x2="128" y2="208" stroke="#8B5CF6" strokeWidth="1.8" strokeDasharray="3 3" />
                    </g>
                  )}

                  {/* Step Callout Bubble during Ghost Record Playback */}
                  {isScanning && scanStepIdx !== null && (
                    <g transform="translate(115, 86)">
                      <rect x="0" y="0" width="145" height="28" rx="8" fill="#7C3AED" />
                      <text x="72.5" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
                        {HARVESTER_GHOST_STEPS[scanStepIdx].calloutLabel}
                      </text>
                      <line x1="72.5" y1="28" x2="72.5" y2="60" stroke="#7C3AED" strokeWidth="1.5" strokeDasharray="3 2" />
                    </g>
                  )}

                  {/* MECHANICAL HARVESTER ASSEMBLY */}
                  <g
                    className={!powerConnected && !isScanning ? 'animate-vibrate' : ''}
                    transform={`translate(${cropsHarvested ? 22 : 0}, 0)`}
                    style={{ transition: 'transform 0.8s ease-out' }}
                  >
                    {/* Warning Triangle when Unpowered */}
                    {!powerConnected && !isScanning && (
                      <g transform="translate(174, 102)">
                        <polygon points="0,-16 15,12 -15,12" fill="#F59E0B" fillOpacity="0.18" stroke="#D97706" strokeWidth="2" />
                        <text x="0" y="7" textAnchor="middle" fill="#D97706" fontSize="14" fontWeight="900">
                          !
                        </text>
                      </g>
                    )}

                    {/* Top Status Display Box (ERR ! / HUM / RUN) */}
                    <rect
                      x="148"
                      y="128"
                      width="52"
                      height="24"
                      rx="5"
                      fill={engineRunning ? '#10B981' : powerConnected ? '#7C3AED' : '#D97706'}
                      fillOpacity="0.16"
                      stroke={engineRunning ? '#10B981' : powerConnected ? '#7C3AED' : '#D97706'}
                      strokeWidth="2"
                    />
                    <text
                      x="174"
                      y="144"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="800"
                      fontFamily="monospace"
                      fill={engineRunning ? '#059669' : powerConnected ? '#7C3AED' : '#D97706'}
                    >
                      {engineRunning ? 'RUN' : powerConnected ? 'HUM' : 'ERR !'}
                    </text>

                    {/* Harvester Main Chassis */}
                    <path
                      d="M118 228 L118 176 L142 158 L206 158 L224 182 L224 228 Z"
                      fill={engineRunning ? '#10B981' : powerConnected ? '#8B5CF6' : '#F59E0B'}
                      fillOpacity="0.12"
                      stroke={engineRunning ? '#10B981' : powerConnected ? '#7C3AED' : '#D97706'}
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />

                    {/* Square Battery Bay */}
                    <rect
                      x="130"
                      y="190"
                      width="26"
                      height="26"
                      rx="4"
                      fill={powerConnected ? '#7C3AED' : 'transparent'}
                      fillOpacity={powerConnected ? 0.25 : 0}
                      stroke={powerConnected ? '#7C3AED' : '#D97706'}
                      strokeWidth="2"
                    />
                    {powerConnected && (
                      <path
                        d="M145 196 L139 204 L144 204 L141 211 L148 202 L143 202 Z"
                        fill="#7C3AED"
                      />
                    )}

                    {/* Hydraulic Priming Lever */}
                    <rect x="167" y="190" width="8" height="26" rx="3" fill="none" stroke="#64748B" strokeWidth="1.5" />
                    <g transform="translate(171, 203)">
                      <line
                        x1="0"
                        y1="0"
                        x2="20"
                        y2={leverPrimed ? 11 : -11}
                        stroke={leverPrimed ? '#10B981' : '#7C3AED'}
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        style={{ transition: 'all 0.35s ease' }}
                      />
                      <circle
                        cx="20"
                        cy={leverPrimed ? 11 : -11}
                        r="4.5"
                        fill={leverPrimed ? '#10B981' : '#F59E0B'}
                        style={{ transition: 'all 0.35s ease' }}
                      />
                    </g>

                    {/* GO Ignition Button */}
                    <circle
                      cx="204"
                      cy="204"
                      r="11"
                      fill={engineRunning ? '#10B981' : '#475569'}
                      stroke={engineRunning ? '#059669' : '#94A3B8'}
                      strokeWidth="2"
                    />
                    <text x="204" y="207.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">
                      GO
                    </text>

                    {/* Track Assembly & 4 Rollers */}
                    <rect
                      x="104"
                      y="230"
                      width="126"
                      height="28"
                      rx="14"
                      fill="#1E293B"
                      fillOpacity="0.15"
                      stroke="#475569"
                      strokeWidth="2.2"
                    />
                    {[122, 150, 178, 206].map((cx) => (
                      <g key={cx} className={engineRunning ? 'animate-reel' : ''}>
                        <circle cx={cx} cy="244" r="9.5" fill="none" stroke="#475569" strokeWidth="1.8" />
                        <line x1={cx - 4} y1="244" x2={cx + 4} y2="244" stroke="#64748B" strokeWidth="1.5" />
                      </g>
                    ))}

                    {/* Front Reel Arm & Rotating Reel */}
                    <line
                      x1="212"
                      y1="218"
                      x2="262"
                      y2="238"
                      stroke={engineRunning ? '#10B981' : '#D97706'}
                      strokeWidth="2.6"
                    />
                    <line
                      x1="212"
                      y1="234"
                      x2="262"
                      y2="238"
                      stroke={engineRunning ? '#10B981' : '#D97706'}
                      strokeWidth="2.6"
                    />
                    <g className={engineRunning ? 'animate-reel' : ''}>
                      <circle
                        cx="264"
                        cy="238"
                        r="18"
                        fill={engineRunning ? '#10B981' : '#64748B'}
                        fillOpacity="0.12"
                        stroke={engineRunning ? '#10B981' : '#64748B'}
                        strokeWidth="2.5"
                      />
                      <line x1="246" y1="238" x2="282" y2="238" stroke={engineRunning ? '#10B981' : '#64748B'} strokeWidth="2" />
                      <line x1="264" y1="220" x2="264" y2="256" stroke={engineRunning ? '#10B981' : '#64748B'} strokeWidth="2" />
                      <line x1="251" y1="225" x2="277" y2="251" stroke={engineRunning ? '#10B981' : '#64748B'} strokeWidth="1.6" />
                      <line x1="277" y1="225" x2="251" y2="251" stroke={engineRunning ? '#10B981' : '#64748B'} strokeWidth="1.6" />
                    </g>
                  </g>

                  {/* Crop Row Bed */}
                  <rect x="315" y="254" width="275" height="9" rx="4.5" fill="#475569" fillOpacity="0.22" stroke="#64748B" strokeOpacity="0.5" />
                  {Array.from({ length: 18 }, (_, i) => {
                    const x = 328 + i * 14.5;
                    const harvested = cropsHarvested && i < 10;
                    const topY = harvested ? 240 : 210 + (i % 3) * 3;
                    return (
                      <g key={i} style={{ transition: 'all 0.55s ease' }}>
                        <line
                          x1={x}
                          y1="254"
                          x2={harvested ? x + 5 : x}
                          y2={topY}
                          stroke={harvested ? '#10B981' : '#D97706'}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        {!harvested && <ellipse cx={x} cy={topY - 2} rx="2.8" ry="5" fill="#F59E0B" />}
                      </g>
                    );
                  })}

                  {/* Sweeping Holographic Scan Line */}
                  {isScanning && (
                    <rect x="20" y="120" width="600" height="44" fill="url(#scanGradient)" className="animate-scan-beam" />
                  )}

                  {/* PHASE 3: LIVE TECHNICAL SOP & SAFETY CALLOUT OVERLAYS */}
                  {phase === 3 && (
                    <g>
                      {/* Active Focus Zone Highlight on SVG */}
                      {activeEvolveStep === 0 && !safetyVerified && (
                        <g>
                          <rect
                            x="122"
                            y="182"
                            width="164"
                            height="80"
                            rx="10"
                            fill="#F59E0B"
                            fillOpacity="0.08"
                            stroke="#D97706"
                            strokeWidth="1.6"
                            strokeDasharray="4 3"
                          />
                          <text x="204" y="176" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#D97706">
                            HAZARD ZONE: BATTERY BAY &amp; ROTATING REEL
                          </text>
                        </g>
                      )}

                      {activeEvolveStep === 1 && !steVerified && (
                        <g>
                          <circle
                            cx="181"
                            cy="203"
                            r="24"
                            fill="#7C3AED"
                            fillOpacity="0.1"
                            stroke="#7C3AED"
                            strokeWidth="1.6"
                            strokeDasharray="4 3"
                          />
                          <text x="181" y="172" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#7C3AED">
                            STEP 02: HYDRAULIC PRIMING LEVER
                          </text>
                        </g>
                      )}

                      {/* Verified Safety Callout Plaque + Leader Line */}
                      {safetyVerified && (
                        <g
                          className="cursor-pointer"
                          onClick={() => {
                            soundEngine.playClick();
                            setActiveEvolveStep(0);
                            setMachineMessage('WARNING Callout active before Step 01: Keep hands clear of reel & verify dry bay.');
                          }}
                        >
                          <rect x="258" y="88" width="218" height="38" rx="8" fill="#D97706" />
                          <polygon points="274,98 282,114 266,114" fill="#FFFFFF" />
                          <text x="274" y="112" textAnchor="middle" fontSize="9" fontWeight="900" fill="#D97706">
                            !
                          </text>
                          <text x="290" y="104" fontSize="9" fontWeight="900" fill="#FFFFFF">
                            WARNING • PRE-START HAZARD
                          </text>
                          <text x="290" y="116" fontSize="7.5" fontWeight="700" fill="#FEF3C7">
                            Keep hands clear of reel &amp; verify dry bay
                          </text>
                          <line x1="286" y1="126" x2="286" y2="218" stroke="#D97706" strokeWidth="1.6" strokeDasharray="3 2" />
                          <circle cx="286" cy="222" r="3.5" fill="#D97706" />
                        </g>
                      )}

                      {/* Verified STE Callout Balloons (01 / 02 / 03) */}
                      {steVerified && (
                        <g
                          className="cursor-pointer"
                          onClick={() => {
                            soundEngine.playClick();
                            setActiveEvolveStep(1);
                            setMachineMessage('STE Callouts standardized: 01 Connect Power, 02 Pull down lever, 03 Press Start.');
                          }}
                        >
                          {/* Callout 01 */}
                          <line x1="143" y1="190" x2="108" y2="146" stroke="#7C3AED" strokeWidth="1.5" />
                          <circle cx="102" cy="140" r="10" fill="#7C3AED" />
                          <text x="102" y="143.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FFFFFF">
                            01
                          </text>
                          {/* Callout 02 */}
                          <line x1="181" y1="192" x2="225" y2="146" stroke="#7C3AED" strokeWidth="1.5" />
                          <circle cx="231" cy="140" r="10" fill="#7C3AED" />
                          <text x="231" y="143.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FFFFFF">
                            02
                          </text>
                          {/* Callout 03 */}
                          <line x1="212" y1="196" x2="255" y2="170" stroke="#7C3AED" strokeWidth="1.5" />
                          <circle cx="264" cy="166" r="10" fill="#7C3AED" />
                          <text x="264" y="169.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FFFFFF">
                            03
                          </text>
                        </g>
                      )}

                      {/* Published Operator Manual Stamp */}
                      {deliverableVerified && (
                        <g transform="translate(440, 22)">
                          <rect x="0" y="0" width="174" height="36" rx="8" fill="#7C3AED" />
                          <text x="87" y="15.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FFFFFF">
                            OPERATOR MANUAL • REV 1.0
                          </text>
                          <text x="87" y="27.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#DDD6FE">
                            SAFETY + STE CALLOUTS VERIFIED
                          </text>
                        </g>
                      )}
                    </g>
                  )}
                </svg>
              </div>

              {/* Bottom Machine Diagnostic Prompt */}
              <div
                className="mt-3 p-3 rounded-xl border text-xs font-semibold flex items-center gap-2.5"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                <span>{machineMessage}</span>
              </div>
            </div>

            {/* RIGHT ZONE: Phase Control & Interaction Deck */}
            <div className="lg:col-span-5 flex flex-col justify-between inner-tile rounded-2xl border p-5 space-y-4">
              {/* PHASE 01: OBSERVE THE GHOST RECORD */}
              {phase === 1 && (
                <>
                  <div className="space-y-4">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
                        Phase 1 • Observation
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold mt-0.5">Observe the Ghost Record</h3>
                      <p className="text-xs opacity-75 mt-1 leading-relaxed">
                        The Mechanical Harvester is vibrating with an error. Scan the unit to replay an archived Ghost Record of an engineer starting it properly.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isScanning}
                      onClick={runGhostRecord}
                      className="btn-brand-primary w-full py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
                    >
                      <ScanLine className="w-4 h-4" />
                      <span>
                        {isScanning ? 'Scanning Holographic Record...' : observedCount === 3 ? 'Replay Ghost Record' : 'Scan Harvester'}
                      </span>
                    </button>

                    <div>
                      <div className="flex items-center justify-between text-xs font-extrabold mb-2">
                        <span>Observed Procedure</span>
                        <span className="text-purple-600 tabular-nums">{observedCount}/3 Observed</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-purple-500/15 overflow-hidden mb-3">
                        <div
                          className="h-full rounded-full bg-purple-600 transition-all duration-300"
                          style={{ width: `${(observedCount / 3) * 100}%` }}
                        />
                      </div>

                      <div className="space-y-2.5">
                        {HARVESTER_GHOST_STEPS.map((step, idx) => {
                          const unlocked = observedCount > idx;
                          const active = scanStepIdx === idx;
                          return (
                            <div
                              key={step.stepNumber}
                              className={`p-3 rounded-xl border transition ${
                                active
                                  ? 'border-purple-600 bg-purple-500/10'
                                  : unlocked
                                  ? 'surface-card-light border-purple-500/35'
                                  : 'surface-card-light opacity-60'
                              }`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span className="text-xs font-extrabold font-mono text-purple-600 mt-0.5">
                                  {step.stepNumber}.
                                </span>
                                <div>
                                  <p className="text-xs font-extrabold">
                                    {unlocked ? step.title : 'Awaiting holographic scan'}
                                  </p>
                                  {unlocked && (
                                    <p className="text-[11px] opacity-75 mt-0.5 leading-relaxed">{step.description}</p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <p className="text-[11px] opacity-75 leading-relaxed">
                      <strong>Core Principle:</strong> Technical writers observe domain experts first so every written instruction reflects how the machine actually works.
                    </p>
                    <button
                      type="button"
                      disabled={observedCount < 3 || isScanning}
                      onClick={() => goToPhase(2)}
                      className="btn-brand-primary w-full py-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2"
                    >
                      <span>Continue to Build Manual</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}

              {/* PHASE 02: ASSEMBLE THE INSTRUCTION MANUAL */}
              {phase === 2 && (
                <>
                  <div className="space-y-4">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
                        Phase 2 • Sequence &amp; Logic
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold mt-0.5">Assemble the Instruction Manual</h3>
                      <p className="text-xs opacity-75 mt-1 leading-relaxed">
                        Drag each instruction block into Steps 1 to 3 — or click a block, then click a step slot.
                      </p>
                    </div>

                    {/* Available Instruction Blocks */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-extrabold mb-2">
                        <span>Available Instruction Blocks</span>
                        <span className="opacity-65 tabular-nums">{availableBlocks.length} left</span>
                      </div>
                      <div className="space-y-2 min-h-[120px]">
                        {availableBlocks.length === 0 ? (
                          <div className="p-3.5 rounded-xl border border-dashed text-center text-xs opacity-65" style={{ borderColor: 'var(--border-subtle)' }}>
                            All blocks placed in Target Sequence. Click any slot to remove or click Run Sequence.
                          </div>
                        ) : (
                          availableBlocks.map((block) => {
                            const isPicked = selectedBlock === block.id;
                            return (
                              <div
                                key={block.id}
                                draggable={!isRunningSeq}
                                onDragStart={() => {
                                  setDraggedBlock(block.id);
                                  setSelectedBlock(block.id);
                                  soundEngine.playClick();
                                }}
                                onDragEnd={() => setDraggedBlock(null)}
                                onClick={() => {
                                  soundEngine.playClick();
                                  setSelectedBlock((cur) => (cur === block.id ? null : block.id));
                                }}
                                className={`p-3 rounded-xl border cursor-grab active:cursor-grabbing transition flex items-center justify-between gap-3 ${
                                  isPicked
                                    ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                                    : 'surface-card-light hover:border-purple-500'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <div
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                      isPicked ? 'bg-white text-purple-600' : 'bg-purple-500/12 text-purple-600'
                                    }`}
                                  >
                                    {block.icon === 'zap' ? (
                                      <Zap className="w-4 h-4" />
                                    ) : block.icon === 'wrench' ? (
                                      <Wrench className="w-4 h-4" />
                                    ) : (
                                      <Play className="w-4 h-4" />
                                    )}
                                  </div>
                                  <div>
                                    <p className="text-xs font-extrabold">{block.title}</p>
                                    <p className={`text-[11px] ${isPicked ? 'text-purple-100' : 'opacity-65'}`}>
                                      {block.subtitle}
                                    </p>
                                  </div>
                                </div>
                                <span className={`text-[11px] font-bold ${isPicked ? 'text-white' : 'opacity-60'}`}>
                                  {isPicked ? 'Selected' : 'Drag / Select'}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Target Sequence Slots (Steps 1-3) */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-extrabold mb-2">
                        <span>Target Sequence</span>
                        <span className="text-purple-600 tabular-nums">{usedBlocks.size}/3</span>
                      </div>
                      <div className="space-y-2">
                        {[0, 1, 2].map((slotIdx) => {
                          const blockId = slots[slotIdx];
                          const blockObj = blockId ? INSTRUCTION_BLOCKS.find((b) => b.id === blockId) : null;
                          const isRunningThis = runningSlotIdx === slotIdx;
                          const isErrorThis = errorSlotIdx === slotIdx;

                          return (
                            <button
                              key={slotIdx}
                              type="button"
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                if (draggedBlock) {
                                  placeBlockInSlot(draggedBlock, slotIdx);
                                  setDraggedBlock(null);
                                }
                              }}
                              onClick={() => handleSlotClick(slotIdx)}
                              className={`w-full p-3 rounded-xl border text-left transition flex items-center justify-between gap-3 ${
                                isErrorThis
                                  ? 'border-amber-600 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                                  : isRunningThis
                                  ? 'border-purple-600 bg-purple-600 text-white shadow-md'
                                  : blockObj
                                  ? 'surface-card-light border-purple-500/45 hover:border-purple-600'
                                  : 'border-dashed hover:border-purple-500'
                              }`}
                              style={!blockObj && !isErrorThis && !isRunningThis ? { borderColor: 'var(--border-subtle)' } : undefined}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={`text-xs font-extrabold font-mono ${
                                    isRunningThis ? 'text-white' : 'text-purple-600'
                                  }`}
                                >
                                  Step {slotIdx + 1}
                                </span>
                                <span className="text-xs font-bold">
                                  {blockObj ? `${blockObj.title} (${blockObj.subtitle})` : 'Drop instruction block here'}
                                </span>
                              </div>
                              {blockObj && (
                                <span className={`text-[10px] font-bold ${isRunningThis ? 'text-purple-100' : 'opacity-55'}`}>
                                  Click to remove
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    {!buildSuccess ? (
                      <button
                        type="button"
                        disabled={slots.some((s) => s === null) || isRunningSeq}
                        onClick={runAssembledSequence}
                        className="btn-brand-primary w-full py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4" />
                        <span>{isRunningSeq ? 'Testing Manual Sequence...' : 'Run Sequence & Test Machine'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => goToPhase(3)}
                        className="btn-brand-primary w-full py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
                      >
                        <span>Continue to 03. Evolve SOP</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </>
              )}

              {/* PHASE 03: EVOLVE & STANDARDIZE */}
              {phase === 3 && (
                <>
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
                          Phase 3 • Interactive SOP Studio
                        </span>
                        <h3 className="text-lg sm:text-xl font-extrabold mt-0.5">Publish Technical SOP</h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-purple-500/12 text-purple-600 border border-purple-500/25 text-[10px] font-extrabold tabular-nums shrink-0">
                        {evolveVerifiedCount}/3 Verified
                      </span>
                    </div>

                    {/* Interactive 3-Step Evolve Stepper */}
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl surface-card-light border">
                      {[
                        { idx: 0 as const, label: '01 Safety', done: safetyVerified },
                        { idx: 1 as const, label: '02 STE Text', done: steVerified },
                        { idx: 2 as const, label: '03 Publish', done: deliverableVerified },
                      ].map((tab) => {
                        const isActive = activeEvolveStep === tab.idx;
                        return (
                          <button
                            key={tab.idx}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setActiveEvolveStep(tab.idx);
                            }}
                            className={`py-2 px-2 rounded-lg text-[11px] font-extrabold transition flex items-center justify-center gap-1 cursor-pointer ${
                              isActive
                                ? 'bg-purple-600 text-white shadow-sm'
                                : tab.done
                                  ? 'bg-purple-500/10 text-purple-600 hover:bg-purple-500/15'
                                  : 'opacity-75 hover:opacity-100'
                            }`}
                          >
                            <span>{tab.label}</span>
                            {tab.done && <Check className="w-3 h-3 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Evolve Step Panel */}
                    {EVOLVE_QUESTIONS[activeEvolveStep] && (() => {
                      const q = EVOLVE_QUESTIONS[activeEvolveStep];
                      const selectedId = evolveAnswers[q.id];
                      const isStepDone = isEvolveStepCorrect(activeEvolveStep);

                      return (
                        <div className="surface-card-light p-4 rounded-2xl border space-y-3">
                          {activeEvolveStep === 0 && (
                            <div className="p-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 flex items-center gap-2 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                              <AlertTriangle className="w-4 h-4 shrink-0" />
                              <span>Attach a pre-operation safety plaque to the Harvester diagram before Step 01.</span>
                            </div>
                          )}

                          {activeEvolveStep === 1 && (
                            <div className="p-2.5 rounded-xl inner-tile border space-y-1">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-60 block">
                                Unstandardized Draft (Needs STE)
                              </span>
                              <p className="text-[11px] italic opacity-75">
                                &ldquo;You should probably yank the lever down until you feel it maybe pressurize.&rdquo;
                              </p>
                            </div>
                          )}

                          {activeEvolveStep === 2 && (
                            <div className="p-2.5 rounded-xl inner-tile border flex items-center gap-2 text-[11px] font-semibold opacity-85">
                              <FileText className="w-4 h-4 text-purple-600 shrink-0" />
                              <span>Select the target publication to stamp Operator Manual Rev 1.0 onto the unit schematic.</span>
                            </div>
                          )}

                          <p className="text-xs font-extrabold leading-snug">{q.prompt}</p>

                          <div className="space-y-2">
                            {q.options.map((opt) => {
                              const isChosen = selectedId === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => handleSelectEvolveOption(q.id, opt.id, opt.isCorrect, opt.feedback)}
                                  className={`w-full text-left p-3 rounded-xl border text-[11px] font-bold transition flex items-start justify-between gap-2.5 cursor-pointer ${
                                    isChosen && opt.isCorrect
                                      ? 'border-purple-600 bg-purple-600 text-white shadow-md'
                                      : isChosen && !opt.isCorrect
                                        ? 'border-amber-600 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                                        : 'inner-tile hover:border-purple-500'
                                  }`}
                                >
                                  <span className="leading-relaxed">{opt.label}</span>
                                  {isChosen && opt.isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                                </button>
                              );
                            })}
                          </div>

                          {isStepDone && activeEvolveStep < 2 && (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                setActiveEvolveStep((activeEvolveStep + 1) as 0 | 1 | 2);
                              }}
                              className="w-full py-2 rounded-xl border border-purple-500/35 text-purple-600 text-[11px] font-extrabold hover:bg-purple-500/10 transition flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <span>Next Evolve Step</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    {/* Live Assembled Operator Manual Preview */}
                    <div className="surface-card-light p-3.5 rounded-2xl border space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5" /> Live SOP Sheet Preview
                        </span>
                        <span className="text-[10px] font-mono opacity-65">
                          {deliverableVerified ? 'OPERATOR MANUAL' : 'DRAFT'}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-[11px]">
                        <div
                          className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center gap-2 ${
                            safetyVerified
                              ? 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                              : 'inner-tile opacity-55 border-dashed'
                          }`}
                        >
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {safetyVerified
                              ? 'WARNING: Keep hands clear of reel; verify dry battery bay.'
                              : 'Step 01 Safety Callout pending...'}
                          </span>
                        </div>

                        <div
                          className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center gap-2 ${
                            steVerified
                              ? 'border-purple-500/35 bg-purple-500/10 text-purple-600'
                              : 'inner-tile opacity-55 border-dashed'
                          }`}
                        >
                          <Wrench className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {steVerified
                              ? '02. Pull down the hydraulic priming lever to pressurize the reel.'
                              : 'Step 02 STE standardization pending...'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t space-y-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                    {evolveCompleted ? (
                      <div className="space-y-2.5">
                        <div className="p-3 rounded-xl bg-purple-500/12 border border-purple-500/30 text-xs font-extrabold text-purple-600 flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4" />
                            <span>Operator Manual Rev 1.0 Published</span>
                          </span>
                          <span>+100 PTS Total</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={isPreviewingSop}
                            onClick={runPublishedSopPreview}
                            className="py-2.5 px-3 rounded-xl border border-purple-500/35 text-purple-600 text-xs font-extrabold hover:bg-purple-500/10 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>{isPreviewingSop ? 'Running SOP...' : 'Test Published SOP'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setLabMode('routing');
                            }}
                            className="btn-brand-primary py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <span>Next: Routing Lab</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] opacity-70">
                        Verify Safety, STE Text, and Deliverable Routing to annotate the Harvester schematic and publish the SOP.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          LAB 2: EXISTING LIFECYCLE DELIVERABLE ROUTING & CALLOUT INSPECTION
      ================================================================== */}
      {labMode === 'routing' && (
        <div className="space-y-6">
          {/* Activity 01: Lifecycle Deliverable Routing */}
          <div className="surface-card-light rounded-2xl p-6 sm:p-8">
            <div
              className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5 pb-4 border-b"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
                  Activity 01 • Lifecycle Deliverable Routing
                </span>
                <h2 className="text-xl font-extrabold mt-0.5">Match Lifecycle Phases to Technical Documentation</h2>
                <p className="text-xs sm:text-sm opacity-75 mt-0.5">
                  Select a lifecycle phase and verify the 3 matching technical documentation deliverables.
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-xl border border-purple-500/25 bg-purple-500/[0.06] text-xs font-extrabold text-purple-600 self-start">
                Phases Verified: <span className="tabular-nums">{workbenchCleared.size}</span> / 5
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
              {WORKBENCH_STATIONS.map((st, idx) => {
                const isActive = idx === activeWorkbenchIdx;
                const isCleared = workbenchCleared.has(idx);
                let cls = 'p-3 rounded-xl border text-left transition flex flex-col justify-between gap-1.5 ';
                if (isActive) cls += 'border-purple-600 bg-purple-600 text-white shadow-md';
                else if (isCleared) cls += 'border-purple-500/50 bg-purple-500/[0.08] text-purple-600';
                else cls += 'inner-tile hover:border-purple-400';

                return (
                  <button
                    key={st.station}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveWorkbenchIdx(idx);
                      setWorkbenchFeedback('');
                    }}
                    className={cls}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isActive ? 'text-purple-200' : 'opacity-65'}`}>
                        {st.station}
                      </span>
                      {isCleared ? <Check className="w-3.5 h-3.5 text-purple-600" /> : renderStationIcon(st.icon)}
                    </div>
                    <p className="text-xs font-extrabold leading-tight">{st.role}</p>
                  </button>
                );
              })}
            </div>

            <div className="inner-tile rounded-2xl border p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
                    {activeStation.station} • {activeStation.role}
                  </span>
                  <p className="text-xs sm:text-sm font-bold mt-1">{activeStation.brief}</p>
                </div>
                <span className="px-3 py-1 rounded-lg text-[11px] font-extrabold self-start bg-purple-500/12 text-purple-600">
                  {isStationCleared ? 'Verified ✓' : `Select 3 (${currentStationChoices.length}/3)`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 my-4">
                {activeStation.choices.map((doc) => {
                  const picked = currentStationChoices.includes(doc);
                  return (
                    <button
                      key={doc}
                      type="button"
                      onClick={() => toggleWorkbenchDoc(doc)}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition flex items-center justify-between gap-2 ${
                        picked ? 'border-purple-600 bg-purple-600 text-white shadow-xs' : 'surface-card-light hover:border-purple-500'
                      }`}
                    >
                      <span>{doc}</span>
                      {picked ? <CheckSquare className="w-4 h-4 shrink-0" /> : <Square className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-xs font-semibold opacity-75">
                  {workbenchFeedback ||
                    (isStationCleared
                      ? `Required deliverables verified for ${activeStation.role}.`
                      : 'Select 3 matching documents for this phase, then click Verify.')}
                </p>
                <button
                  type="button"
                  onClick={verifyWorkbenchStation}
                  className="btn-brand-primary px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Verify Phase</span>
                </button>
              </div>
            </div>
          </div>

          {/* Activity 02: Schematic Callout Inspection */}
          <div className="surface-card-light rounded-2xl p-6 sm:p-8">
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
                  Activity 02 • Schematic Callout &amp; Manual Mapping
                </span>
                <h2 className="text-xl font-extrabold mt-0.5">Tractor Callout Inspection (H1–H4)</h2>
                <p className="text-xs sm:text-sm opacity-75 mt-0.5">
                  Click a callout marker on the schematic and pair each operational need with the right document.
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-xl border border-purple-500/25 bg-purple-500/[0.06] text-xs font-extrabold text-purple-600 self-start">
                Callouts Mapped: <span className="tabular-nums">{Object.keys(auditResolved).length}</span> / 4
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 inner-tile rounded-2xl border p-4">
                <div className="flex items-center justify-between text-[11px] font-mono opacity-65 mb-2 px-1">
                  <span>DWG-REF: TRACTOR-GEN-01</span>
                  <span>SCALE 1:10 • SCHEMATIC</span>
                </div>
                <svg viewBox="0 0 420 220" className="w-full h-auto">
                  <line x1="16" y1="194" x2="404" y2="194" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 4" />
                  <path d="M135 52 L210 52 L222 112 L130 112 Z" fill="#8B5CF6" fillOpacity="0.12" stroke="#7C3AED" strokeWidth="2" />
                  <rect x="145" y="62" width="55" height="40" rx="3" fill="none" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 2" />
                  <path d="M222 85 L325 93 L332 142 L222 142 Z" fill="#8B5CF6" fillOpacity="0.18" stroke="#7C3AED" strokeWidth="2" />
                  <rect x="295" y="45" width="9" height="44" rx="2" fill="#475569" />
                  <path d="M295 45 L308 37" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                  <rect x="115" y="132" width="225" height="20" rx="4" fill="#334155" />
                  <circle cx="155" cy="157" r="37" fill="#1E293B" stroke="#475569" strokeWidth="3.5" />
                  <circle cx="155" cy="157" r="15" fill="#7C3AED" />
                  <circle cx="155" cy="157" r="5" fill="#F8FAFC" />
                  <circle cx="310" cy="171" r="23" fill="#1E293B" stroke="#475569" strokeWidth="3" />
                  <circle cx="310" cy="171" r="9" fill="#7C3AED" />
                  <circle cx="310" cy="171" r="3.5" fill="#F8FAFC" />

                  {[
                    { idx: 0, x1: 172, y1: 84, x2: 88, y2: 48, cx: 76, cy: 45, label: 'H1' },
                    { idx: 1, x1: 275, y1: 112, x2: 355, y2: 55, cx: 367, cy: 48, label: 'H2' },
                    { idx: 2, x1: 215, y1: 128, x2: 82, y2: 112, cx: 70, cy: 112, label: 'H3' },
                    { idx: 3, x1: 310, y1: 158, x2: 372, y2: 128, cx: 384, cy: 122, label: 'H4' },
                  ].map((pin) => {
                    const fill = auditResolved[pin.idx]
                      ? '#6D28D9'
                      : activeAuditIdx === pin.idx
                      ? '#8B5CF6'
                      : '#64748B';
                    return (
                      <g
                        key={pin.label}
                        className="cursor-pointer"
                        onClick={() => {
                          soundEngine.playClick();
                          setActiveAuditIdx(pin.idx);
                          setAuditFeedback('');
                        }}
                      >
                        <line x1={pin.x1} y1={pin.y1} x2={pin.x2} y2={pin.y2} stroke="#7C3AED" strokeWidth="1.5" />
                        <circle cx={pin.cx} cy={pin.cy} r="14" fill={fill} />
                        <text x={pin.cx} y={pin.cy + 4.5} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">
                          {pin.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <p className="text-[11px] text-center opacity-65 mt-1">
                  Click callout markers <strong>H1–H4</strong> to inspect &amp; map documentation
                </p>
              </div>

              <div className="lg:col-span-6 inner-tile rounded-2xl border p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase bg-purple-600 text-white">
                    CALLOUT {activeSpot.pin}
                  </span>
                  <span className="text-xs font-extrabold text-purple-600">{isSpotSolved ? 'Mapped ✓' : 'Pending'}</span>
                </div>
                <h3 className="text-base font-extrabold mt-1">{activeSpot.part}</h3>
                <p className="text-xs opacity-80 mt-1 mb-4 leading-relaxed">
                  <strong>Scenario:</strong> {activeSpot.issue}
                </p>

                <p className="text-[11px] font-extrabold uppercase tracking-wider opacity-65 mb-2">
                  Select Matching Manual Deliverable:
                </p>
                <div className="space-y-2">
                  {activeSpot.options.map((opt) => {
                    const chosen = auditResolved[activeAuditIdx] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => resolveAuditHotspot(opt)}
                        className={`w-full text-left p-3 rounded-xl border text-xs font-bold transition flex items-center justify-between ${
                          chosen ? 'border-purple-600 bg-purple-600 text-white' : 'surface-card-light hover:border-purple-500'
                        }`}
                      >
                        <span>{opt}</span>
                        {chosen ? <Check className="w-4 h-4 shrink-0" /> : <ArrowRight className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs font-semibold mt-3 opacity-75">
                  {auditFeedback ||
                    (isSpotSolved
                      ? 'Mapped! Select another callout marker (H1–H4) on the drawing.'
                      : 'Choose the corresponding document above.')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stage 3 Bottom Completion Bar */}
      <div className="surface-card-light rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/12 text-purple-600 flex items-center justify-center shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold">Finished the Stage 3 activities?</p>
            <p className="text-xs opacity-70">Earn +100 Points and proceed to Stage 4: Quiz.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCompleteStage}
          className="btn-brand-primary w-full sm:w-auto px-6 py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
        >
          <span>Complete Stage 3 (+100 PTS) &amp; Next</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
