
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Compass,
  Flame,
  LockKeyhole,
  Route,
  Sparkles,
  Trophy,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  X,
} from 'lucide-react';

import { ApplicationTheme } from '../types';
import { UserProfile } from './AuthModal';
import { learningModules, LEARNING_OBJECTIVES } from '../content/learningContent';
import { ALL_TECH_PUBS_MODULES } from '../content/techpubs';
import {
  getModuleProgressPercent,
  getModuleProgressRecord,
  getTotalHeaderPoints,
  MODULES_PROGRESS_UPDATED_EVENT,
  POINTS_UPDATED_EVENT,
} from '../services/moduleProgressService';

import {
  getLearningProgress,
  getModuleProgress,
  type RecentLearningActivity,
} from '../services/learningService';

import Profile from './Profile';

import './StudentDashboard.css';
import AspirellaAssistant from './AspirellaAssistant';

interface StudentDashboardProps {
  theme: ApplicationTheme;
  currentUser: UserProfile | null;
  onBackToLanding: () => void;
  onOpenChapterViewer?: () => void;
  onOpenModule?: (moduleId: string) => void;
  showStudentProfile: boolean;
  onCloseStudentProfile: () => void;
  onLogout: () => void;
}

interface ActivityGroup {
  moduleId: string;
  moduleTitle: string;
  moduleCode: string;
  activities: RecentLearningActivity[];
}

function renderUniqueModuleVisual(
  moduleId: string,
  visualKind: string,
  title: string,
  accentColor: string
) {
  const gradId = `grad-${moduleId}`;
  const gridId = `grid-${moduleId}`;

  const renderSchematic = () => {
    switch (visualKind) {
      case 'workflow':
        return (
          <>
            <rect x="34" y="42" width="66" height="36" rx="7" fill="rgba(15,23,42,0.65)" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
            <rect x="147" y="42" width="66" height="36" rx="7" fill="rgba(15,23,42,0.65)" stroke={accentColor} strokeWidth="1.8" />
            <rect x="260" y="42" width="66" height="36" rx="7" fill="rgba(15,23,42,0.65)" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
            <path d="M 100 60 L 147 60 M 213 60 L 260 60" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="147" cy="60" r="3.5" fill={accentColor} />
            <circle cx="260" cy="60" r="3.5" fill="#10b981" />
            <line x1="48" y1="56" x2="86" y2="56" stroke="rgba(255,255,255,0.7)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="161" y1="56" x2="199" y2="56" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="274" y1="56" x2="312" y2="56" stroke="rgba(255,255,255,0.7)" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'standards':
        return (
          <>
            <circle cx="245" cy="74" r="46" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" strokeDasharray="5 4" />
            <circle cx="245" cy="74" r="30" fill="rgba(15,23,42,0.6)" stroke={accentColor} strokeWidth="2" />
            <path d="M 233 74 L 241 82 L 258 65" fill="none" stroke="#10b981" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="34" y="34" width="136" height="78" rx="8" fill="rgba(15,23,42,0.6)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.3" />
            <line x1="48" y1="52" x2="112" y2="52" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
            <line x1="48" y1="70" x2="152" y2="70" stroke="rgba(255,255,255,0.55)" strokeWidth="2" strokeLinecap="round" />
            <line x1="48" y1="86" x2="132" y2="86" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'engineering':
        return (
          <>
            <polygon points="240,28 302,56 240,84 178,56" fill="rgba(15,23,42,0.6)" stroke={accentColor} strokeWidth="1.8" />
            <polygon points="178,56 240,84 240,126 178,98" fill="rgba(15,23,42,0.7)" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
            <polygon points="302,56 240,84 240,126 302,98" fill="rgba(15,23,42,0.5)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4" />
            <line x1="42" y1="46" x2="142" y2="46" stroke="rgba(255,255,255,0.7)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="42" y1="64" x2="122" y2="64" stroke="rgba(255,255,255,0.38)" strokeWidth="2" strokeLinecap="round" />
            <line x1="42" y1="82" x2="104" y2="82" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'safety':
        return (
          <>
            <polygon points="255,32 308,118 202,118" fill="rgba(245,158,11,0.14)" stroke="#f59e0b" strokeWidth="2.2" strokeLinejoin="round" />
            <line x1="255" y1="60" x2="255" y2="88" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="255" cy="102" r="2.6" fill="#f59e0b" />
            <rect x="34" y="38" width="134" height="74" rx="8" fill="rgba(15,23,42,0.62)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.3" />
            <rect x="48" y="52" width="54" height="10" rx="3" fill="#ef4444" fillOpacity="0.85" />
            <rect x="48" y="70" width="96" height="8" rx="3" fill="#f59e0b" fillOpacity="0.7" />
            <rect x="48" y="86" width="76" height="8" rx="3" fill="rgba(255,255,255,0.35)" />
          </>
        );
      case 'plm':
        return (
          <>
            <circle cx="72" cy="76" r="14" fill="rgba(15,23,42,0.7)" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
            <circle cx="176" cy="48" r="14" fill="rgba(15,23,42,0.7)" stroke={accentColor} strokeWidth="2.2" />
            <circle cx="176" cy="104" r="14" fill="rgba(15,23,42,0.7)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
            <circle cx="282" cy="48" r="16" fill="rgba(16,185,129,0.18)" stroke="#10b981" strokeWidth="2.2" />
            <path d="M 86 76 C 118 76, 126 48, 162 48" fill="none" stroke={accentColor} strokeWidth="2" />
            <path d="M 86 76 C 118 76, 126 104, 162 104" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" strokeDasharray="4 3" />
            <line x1="190" y1="48" x2="266" y2="48" stroke="#10b981" strokeWidth="2" />
          </>
        );
      case 'ai':
        return (
          <>
            <circle cx="246" cy="74" r="42" fill="none" stroke={accentColor} strokeOpacity="0.45" strokeWidth="1.6" />
            <circle cx="246" cy="74" r="24" fill="rgba(15,23,42,0.7)" stroke={accentColor} strokeWidth="2" />
            <circle cx="246" cy="74" r="6" fill="#38bdf8" />
            <circle cx="192" cy="44" r="6" fill="#fff" fillOpacity="0.8" />
            <circle cx="192" cy="104" r="6" fill="#fff" fillOpacity="0.8" />
            <circle cx="304" cy="74" r="6" fill="#10b981" />
            <line x1="198" y1="47" x2="224" y2="63" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
            <line x1="198" y1="101" x2="224" y2="85" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
            <line x1="270" y1="74" x2="298" y2="74" stroke="#10b981" strokeWidth="1.8" />
            <rect x="34" y="44" width="118" height="58" rx="8" fill="rgba(15,23,42,0.58)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
            <line x1="48" y1="64" x2="124" y2="64" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="48" y1="82" x2="108" y2="82" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'ti-cad':
      case 'ti-tools':
      case 'ti-advanced':
      case 'ti-industry':
      case 'ti-fundamentals':
        return (
          <>
            <ellipse cx="254" cy="74" rx="54" ry="22" fill="none" stroke={accentColor} strokeWidth="1.8" />
            <ellipse cx="254" cy="74" rx="54" ry="22" transform="rotate(60 254 74)" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
            <ellipse cx="254" cy="74" rx="54" ry="22" transform="rotate(-60 254 74)" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
            <circle cx="254" cy="74" r="7" fill={accentColor} />
            <rect x="34" y="38" width="128" height="72" rx="8" fill="rgba(15,23,42,0.58)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
            <line x1="48" y1="58" x2="132" y2="58" stroke="rgba(255,255,255,0.75)" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="48" y1="76" x2="112" y2="76" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" />
          </>
        );
      default:
        return (
          <>
            <rect x="34" y="34" width="144" height="82" rx="8" fill="rgba(15,23,42,0.6)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.3" />
            <line x1="50" y1="54" x2="136" y2="54" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="50" y1="72" x2="156" y2="72" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
            <line x1="50" y1="90" x2="114" y2="90" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
            <rect x="218" y="34" width="106" height="82" rx="8" fill="rgba(15,23,42,0.5)" stroke={accentColor} strokeOpacity="0.65" strokeWidth="1.5" />
            <path d="M 244 64 L 234 75 L 244 86 M 298 64 L 308 75 L 298 86 M 277 58 L 265 92" fill="none" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 360 160"
      className="upcoming-image"
      preserveAspectRatio="xMidYMid slice"
      aria-label={title}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="60%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor={accentColor} stopOpacity="0.85" />
        </linearGradient>
        <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="360" height="160" fill={`url(#${gradId})`} />
      <rect width="360" height="160" fill={`url(#${gridId})`} />
      {renderSchematic()}
    </svg>
  );
}

export default function StudentDashboard({
  theme,
  currentUser,
  onOpenChapterViewer,
  onOpenModule,
  showStudentProfile,
  onCloseStudentProfile,
  onLogout,
}: StudentDashboardProps) {
  const isCad = theme === 'cad-paper';
  const module = learningModules[0];
  const currentStreak: number = 5;

  const [recentActivity, setRecentActivity] =
    useState<RecentLearningActivity[]>([]);

  const [completedActivityCount, setCompletedActivityCount] =
    useState(0);

  const [expandedModules, setExpandedModules] =
    useState<Record<string, boolean>>({});

  const [moduleRefreshTick, setModuleRefreshTick] = useState(0);
  const [totalPoints, setTotalPoints] = useState(() => getTotalHeaderPoints());
  const journeyScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onModulesUpdate = () => {
      setModuleRefreshTick((t) => t + 1);
      setTotalPoints(getTotalHeaderPoints());
    };
    const onPointsUpdate = () => setTotalPoints(getTotalHeaderPoints());
    window.addEventListener(MODULES_PROGRESS_UPDATED_EVENT, onModulesUpdate);
    window.addEventListener(POINTS_UPDATED_EVENT, onPointsUpdate);
    window.addEventListener('storage', onModulesUpdate);
    return () => {
      window.removeEventListener(MODULES_PROGRESS_UPDATED_EVENT, onModulesUpdate);
      window.removeEventListener(POINTS_UPDATED_EVENT, onPointsUpdate);
      window.removeEventListener('storage', onModulesUpdate);
    };
  }, []);

  // ==========================================
  // MASCOT ANIMATION STATE
  // ==========================================

  // Current displayed step of the mascot.
  const [displayedMascotStep, setDisplayedMascotStep] =
    useState(0);

  // Changes every time the mascot moves to another step.
  const [mascotJumpKey, setMascotJumpKey] =
    useState(0);

  // Synced 17-module milestone progression (6 visible by default, hidden horizontal overflow for 7+)
  const activeStepCount = Math.max(module.activities.length, 1);
  const backendMod1Completed = completedActivityCount >= activeStepCount;

  const {
    allSteps,
    completedModulesCount,
    totalModulesCount,
    currentDiscoveryModule,
    currentDiscoveryRecord,
    currentDiscoveryPercent,
    nextPathModules,
  } = useMemo(() => {
    void moduleRefreshTick;
    let completedCount = 0;
    const rawCompleted = ALL_TECH_PUBS_MODULES.map((mod, idx) => {
      const rec = getModuleProgressRecord(mod.id);
      const pct = getModuleProgressPercent(rec);
      const done = pct === 100 || (idx === 0 && backendMod1Completed);
      if (done) completedCount += 1;
      return { mod, rec, done, pct };
    });

    const steps = rawCompleted.map(({ mod, done, pct }, idx) => {
      const isCompleted = done || idx < completedCount;
      const isUnlocked = idx === 0 || isCompleted || idx <= completedCount;
      const isLocked = !isUnlocked;
      return {
        key: mod.id,
        code: mod.code,
        label: `${mod.code}: ${mod.title}`,
        index: idx,
        isCompleted,
        isCurrent: !isCompleted && idx === completedCount,
        isLocked,
        pct,
      };
    });

    const activeEntry =
      rawCompleted.find((e) => !e.done && (e.rec.started || e.rec.completedStages.length > 0)) ??
      rawCompleted.find((e) => !e.done) ??
      rawCompleted[rawCompleted.length - 1];

    const upcomingCandidates = rawCompleted.filter(
      (e) => !e.done && e.mod.id !== activeEntry.mod.id
    );
    const nextPathModules = (
      upcomingCandidates.length > 0
        ? upcomingCandidates
        : rawCompleted.slice(-3)
    ).slice(0, 3);

    return {
      allSteps: steps,
      completedModulesCount: completedCount,
      totalModulesCount: ALL_TECH_PUBS_MODULES.length,
      currentDiscoveryModule: activeEntry.mod,
      currentDiscoveryRecord: activeEntry.rec,
      currentDiscoveryPercent: activeEntry.pct,
      nextPathModules,
    };
  }, [moduleRefreshTick, backendMod1Completed]);

  const stepCount = allSteps.length;
  const completedSteps = completedModulesCount;

  const progressPercent = Math.round(
    (completedSteps / Math.max(totalModulesCount, 1)) * 100
  );

  const isMilestoneAchieved = completedSteps >= 1;
  const isAllMilestonesAchieved = completedSteps >= totalModulesCount;

  const mascotStepIndex = Math.min(
    completedSteps,
    Math.max(stepCount - 1, 0)
  );

  // Smoothly scroll the horizontal staircase when advancing to Module 7+
  useEffect(() => {
    const container = journeyScrollRef.current;
    if (!container || stepCount <= 6) return;
    const stepWidth = container.scrollWidth / stepCount;
    const targetScrollLeft = Math.max(0, (displayedMascotStep - 2) * stepWidth);
    container.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
  }, [displayedMascotStep, stepCount]);

  // MASCOT JUMPS ONE STEP AT A TIME 

  useEffect(() => {
    if (displayedMascotStep === mascotStepIndex) {
      return;
    }

    const direction =
      displayedMascotStep < mascotStepIndex ? 1 : -1;

    const timer = window.setTimeout(() => {
      setDisplayedMascotStep((previous) => previous + direction);

      setMascotJumpKey((previous) => previous + 1);
    }, 450);

    return () => {
      window.clearTimeout(timer);
    };
  }, [displayedMascotStep, mascotStepIndex]);

  // ==========================================
  // CLOSE PROFILE POPUP
  // ==========================================

  const handleCloseProfile = () => {
    onCloseStudentProfile();
  };

  // ==========================================
  // CLOSE PROFILE AND LOG OUT
  // ==========================================

  const handleProfileLogout = () => {
    onCloseStudentProfile();
    onLogout();
  };

  // ==========================================
  // CLOSE PROFILE USING ESCAPE KEY
  // ==========================================

  useEffect(() => {
    if (!showStudentProfile) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseProfile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showStudentProfile, onCloseStudentProfile]);

  // ==========================================
  // REFRESH LEARNING PROGRESS
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const refreshProgress = async () => {
      try {
        // The summary endpoint supplies recent activity and module progress.
        // The module endpoint supplies the full activity completion records.
        // Keep the summary request usable even if the activity endpoint fails.
        const summaryResult = await getLearningProgress();

        let activityResult: Awaited<ReturnType<typeof getModuleProgress>> | null = null;

        try {
          activityResult = await getModuleProgress(String(module.id));
        } catch (activityError) {
          console.warn(
            'Unable to load individual activity progress; using recent activity:',
            activityError
          );
        }

        if (!isMounted) return;

        const totalCount = Math.max(module.activities.length, 1);

        // Count completed activity records that match this module's configured stages.
        const completedActivityIds = new Set(
          (activityResult?.activities ?? [])
            .filter((activity) => activity.isCompleted)
            .map((activity) => String(activity.activityId))
        );

        const completedFromActivityRecords = module.activities.filter((activity) =>
          completedActivityIds.has(String(activity.id))
        ).length;

        // Recent activity is also returned by the backend. In some API versions,
        // this list is fresher than the module summary, so include its completed
        // stages rather than allowing an old percentage to keep the dashboard stale.
        const completedFromRecentActivity = new Set(
          summaryResult.recentActivity
            .filter(
              (activity) =>
                String(activity.moduleId) === String(module.id) &&
                activity.isCompleted
            )
            .map((activity) => String(activity.activityId))
        ).size;

        // Use the highest reliable completed count from the available API results.
        const completedCount = Math.min(
          totalCount,
          Math.max(completedFromActivityRecords, completedFromRecentActivity)
        );

        setCompletedActivityCount(completedCount);

        setRecentActivity(summaryResult.recentActivity);
      } catch (error) {
        console.error(
          'Unable to load learning progress:',
          error
        );
      }
    };

    refreshProgress();

    window.addEventListener('focus', refreshProgress);

    window.addEventListener(
      'learning-progress-updated',
      refreshProgress
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshProgress();
      }
    };

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    );

    return () => {
      isMounted = false;

      window.removeEventListener('focus', refreshProgress);

      window.removeEventListener(
        'learning-progress-updated',
        refreshProgress
      );

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      );
    };
  }, [module.id]);

  // GROUP RECENT ACTIVITIES BY MODULE (Merged Backend + Local Module Progress)

  const groupedRecentActivity: ActivityGroup[] = useMemo(() => {
    void moduleRefreshTick;
    const stageTitles: Record<1 | 2 | 3 | 4, string> = {
      1: 'Stage 1 — Learn',
      2: 'Stage 2 — Tools Used',
      3: 'Stage 3 — Activity',
      4: 'Stage 4 — Quiz',
    };

    const groupsMap = new Map<string, ActivityGroup & { sortTime: number }>();

    // 1. Add all started/completed modules from moduleProgressService
    ALL_TECH_PUBS_MODULES.forEach((mod) => {
      const rec = getModuleProgressRecord(mod.id);
      if (!rec.started && rec.completedStages.length === 0) return;

      const stageActivities: RecentLearningActivity[] = ([1, 2, 3, 4] as const).map((st) => ({
        id: `${mod.id}-stage-${st}`,
        moduleId: mod.id,
        moduleTitle: mod.title,
        activityId: `${mod.id}-stage-${st}`,
        activityTitle: stageTitles[st],
        isCompleted: rec.completedStages.includes(st),
        completedAt: rec.completedStages.includes(st) ? rec.updatedAt : null,
        updatedAt: rec.updatedAt,
      }));

      groupsMap.set(mod.code, {
        moduleId: mod.id,
        moduleTitle: mod.title,
        moduleCode: mod.code,
        activities: stageActivities,
        sortTime: Date.parse(rec.updatedAt) || 0,
      });
    });

    // 2. Merge backend recentActivity if not already covered by moduleProgressService
    const backendByModule = recentActivity.reduce<Record<string, RecentLearningActivity[]>>(
      (acc, act) => {
        const key = String(act.moduleId);
        if (!acc[key]) acc[key] = [];
        acc[key].push(act);
        return acc;
      },
      {}
    );

    Object.entries(backendByModule).forEach(([moduleId, activities]) => {
      const matchingModule =
        learningModules.find((item) => String(item.id) === moduleId) ??
        ALL_TECH_PUBS_MODULES.find((item) => item.id === moduleId);
      const code = matchingModule?.code || moduleId;

      if (!groupsMap.has(code)) {
        const latestTs = activities.reduce((max, a) => {
          const ts = a.completedAt ? Date.parse(a.completedAt) : 0;
          return Math.max(max, Number.isFinite(ts) ? ts : 0);
        }, 0);
        groupsMap.set(code, {
          moduleId,
          moduleTitle: matchingModule?.title || `Module ${moduleId}`,
          moduleCode: code,
          activities,
          sortTime: latestTs,
        });
      }
    });

    return Array.from(groupsMap.values())
      .sort((a, b) => b.sortTime - a.sortTime)
      .map(({ sortTime: _sortTime, ...group }) => group);
  }, [recentActivity, moduleRefreshTick]);

  // ==========================================
  // COLLAPSE MODULES BY DEFAULT
  // ==========================================

  useEffect(() => {
    setExpandedModules((previous) => {
      const next = { ...previous };

      groupedRecentActivity.forEach((group) => {
        if (next[group.moduleId] === undefined) {
          next[group.moduleId] = false;
        }
      });

      return next;
    });
  }, [recentActivity]);

  // ==========================================
  // EXPAND / COLLAPSE MODULE
  // ==========================================

  const toggleModule = (moduleId: string) => {
    setExpandedModules((previous) => ({
      ...previous,
      [moduleId]: !previous[moduleId],
    }));
  };

  return (
    <main
      className={`student-dashboard ${isCad ? 'cad-theme' : 'dark-theme'
        }`}
    >
      <div className="dashboard-container">

        {/* HERO */}

        <section className="dashboard-hero dashboard-surface">
          <div className="hero-glow" />

          <div className="hero-content">
            <div className="hero-intro">

              <div className="student-status">
                <span />
                Student learning space
              </div>

              <h1>
                Welcome {''}
                <span className="student-name-highlight">
                  {Array.from(currentUser?.name || 'Student').map((letter, index) => (
                    <span
                      key={`${letter}-${index}`}
                      className="name-letter"
                      style={{ animationDelay: `${index * 0.15}s` }}
                    >
                      {letter === ' ' ? '\u00A0' : letter}
                    </span>
                  ))}
                </span>
              </h1>

            </div>
          </div>
        </section>

        {/* LEARNING OVERVIEW */}

        <section className="learning-overview">

          {/* LEARNING PROGRESS */}

          <div className="overview-card progress-card dashboard-surface">

            <div className="overview-heading">
              <div>
                <span className="overview-label">
                  YOUR PERFORMANCE
                </span>
                <h2>Learning Progress</h2>
              </div>

              <span className="overview-icon progress-icon">
                <BookOpen size={22} />
              </span>
            </div>

            <div
              className="progress-journey"
              role="group"
              aria-label={`Learning progress: ${progressPercent}% completed`}
            >
              <div className="journey-caption">
                <span>YOUR LEARNING JOURNEY</span>
                <span className="journey-caption-count">
                  {completedSteps} MODULE
                </span>
              </div>

              <div
                ref={journeyScrollRef}
                className="journey-scroll-viewport"
                tabIndex={0}
                aria-label="Scrollable module milestone staircase"
              >
                <div
                  className="journey-graph"
                  style={{
                    '--total-steps': stepCount,
                    '--mascot-step': displayedMascotStep,
                  } as CSSProperties}
                >

                  {/* STUDENT MASCOT */}

                  <div className="progress-mascot">

                    <img
                      key={mascotJumpKey}
                      className="mascot-character mascot-jumping"
                      src="https://res.cloudinary.com/jjazknqs/image/upload/v1793942582/Cheerful_Schoolboy_in_Blue_Uniform.png"
                      alt="Full-body student boy jumping between learning steps"
                      draggable={false}
                    />

                  </div>

                  {/* STAIRCASE STEPS — 6 visible by default, hidden horizontal overflow for 7–17 */}

                  <div className="progress-steps">
                    {allSteps.map(({ key, code, label, index, isCompleted, isCurrent, isLocked }) => {
                      // Staircase height/width progression across visible window
                      const barWidth = `${46 + (index % 6) * 9}%`;

                      return (
                        <div
                          key={key}
                          className={[
                            'progress-step',
                            isCompleted ? 'step-completed' : '',
                            isCurrent ? 'step-current' : '',
                            isLocked ? 'step-locked' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          title={label}
                        >
                          <div
                            className="step-bar"
                            style={{ width: barWidth }}
                          >
                            {isCompleted ? (
                              <CheckCircle2 size={15} />
                            ) : isLocked ? (
                              <LockKeyhole size={13} />
                            ) : (
                              <span>{code.replace('MOD-', 'M')}</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>
              </div>
              {/* DYNAMIC PROGRESS BAR */}

              <div className="learning-progress-bar">

                <div className="learning-progress-track">
                  <div
                    className="learning-progress-fill"
                    style={{
                      width: `${progressPercent}%`,
                    }}
                  />
                </div>

                <div className="learning-progress-labels">
                  <span>START</span>

                  <span>
                    {isAllMilestonesAchieved
                      ? 'COMPLETED'
                      : totalPoints > 0
                        ? `${totalPoints.toLocaleString()} PTS`
                        : 'KEEP GOING'}
                  </span>
                </div>

              </div>

            </div>
          </div>

          {/* CURRENT STREAK */}

          <div className="overview-card streak-card dashboard-surface">

            <div className="overview-heading">
              <div>
                <span className="overview-label">
                  STAY CONSISTENT
                </span>
                <h2>Current Streak</h2>
              </div>

              <span className="overview-icon streak-icon">
                <Flame size={22} />
              </span>
            </div>

            <div className="streak-value">
              <strong>{currentStreak}</strong>
              <span>
                {currentStreak === 1 ? 'Day' : 'Days'}
              </span>
            </div>

            <p className="muted-text">
              {currentStreak === 0
                ? 'Start your learning journey today!'
                : currentStreak < 7
                  ? 'Great consistency! Keep learning.'
                  : 'Excellent! You are building a strong learning habit.'}
            </p>

          </div>

          {/* MILESTONES */}

          <div
            className={`overview-card milestone-card dashboard-surface ${isMilestoneAchieved ? 'is-achieved' : ''
              }`}
          >

            <div className="overview-heading">
              <div>
                <span className="overview-label">
                  YOUR ACHIEVEMENT
                </span>
                <h2>Milestones</h2>
              </div>

              <span className="overview-icon milestone-icon">
                <Trophy size={22} />
              </span>
            </div>

            <div className="milestone-number">
              <span>
                {String(completedSteps).padStart(2, '0')}
              </span>

            </div>

            <p className="milestone-text muted-text">
              {isAllMilestonesAchieved
                ? 'Outstanding! You completed every module in the X2-iDoc curriculum and unlocked all milestones.'
                : isMilestoneAchieved
                  ? `${completedSteps} milestone${completedSteps === 1 ? '' : 's'} unlocked! Complete the next module in your Growth Cycle to unlock Milestone ${String(completedSteps + 1).padStart(2, '0')}.`
                  : 'Your first achievement is waiting! Complete Module 1 to unlock Milestone 01 and advance your journey.'}
            </p>

            <div className="milestone-highlight">
              {isMilestoneAchieved ? (
                <>
                  <CheckCircle2 size={15} />
                  <span>
                    {completedSteps === 1
                      ? 'First milestone unlocked!'
                      : `${completedSteps} milestones unlocked!`}
                  </span>
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  <span>Your first goal awaits</span>
                </>
              )}
            </div>

          </div>

        </section>

        {/* MAIN DASHBOARD LAYOUT */}

        <div className="dashboard-layout">

          <div className="dashboard-main">

            {/* CONTINUE LEARNING */}

            <section className="dashboard-section">

              <div className="section-heading">
                <div>
                  <p className="section-eyebrow">
                    Continue learning
                  </p>
                  <h2>
                    {completedSteps === 0
                      ? 'Your first discovery module'
                      : isAllMilestonesAchieved
                        ? 'All modules completed!'
                        : `Up next: ${currentDiscoveryModule.code}`}
                  </h2>
                </div>

                <span className="module-duration">
                  <Clock3 size={13} />
                  {currentDiscoveryModule.estimatedMinutes ?? 40} MIN
                </span>
              </div>

              <article className="module-card dashboard-surface">

                <div className="module-accent" />

                <div className="module-content">

                  <div className="module-badges">
                    <span className="module-code">
                      {currentDiscoveryModule.code}
                    </span>

                    <span className="ready-badge">
                      {currentDiscoveryPercent === 100
                        ? 'COMPLETED'
                        : currentDiscoveryPercent > 0 || currentDiscoveryRecord.started
                          ? `IN PROGRESS · ${currentDiscoveryRecord.completedStages.length}/4 STAGES`
                          : 'READY TO START'}
                    </span>
                  </div>

                  <div className="module-intro">
                    <span className="module-icon">
                      <Compass size={23} />
                    </span>

                    <div>
                      <h3>{currentDiscoveryModule.title}</h3>
                      <p className="muted-text">
                        {currentDiscoveryModule.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="activity-list">
                    {(currentDiscoveryModule.topics.length > 0
                      ? currentDiscoveryModule.topics.slice(0, 5).map((t) => ({
                          id: t.id,
                          title: t.title,
                        }))
                      : LEARNING_OBJECTIVES.map((o) => ({
                          id: o.badge,
                          title: o.title,
                        }))
                    ).map((item, index) => (
                      <div
                        key={item.id}
                        className="activity-item"
                      >
                        <span className="activity-number">
                          {String(index + 1).padStart(2, '0')}
                        </span>

                        <span>{item.title}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      if (onOpenModule) {
                        onOpenModule(currentDiscoveryModule.id);
                      } else if (onOpenChapterViewer) {
                        onOpenChapterViewer();
                      }
                    }}
                    className="start-module-button"
                    disabled={!onOpenModule && !onOpenChapterViewer}
                  >
                    <BookOpen size={16} />

                    {currentDiscoveryPercent === 100
                      ? `REVIEW ${currentDiscoveryModule.code}`
                      : currentDiscoveryPercent > 0 || currentDiscoveryRecord.started
                        ? `CONTINUE ${currentDiscoveryModule.code}`
                        : `START ${currentDiscoveryModule.code}`}

                    <ArrowRight size={15} />
                  </button>

                </div>
              </article>
            </section>

            {/* UPCOMING MODULES */}

            <section className="dashboard-section">

              <div className="section-heading">
                <div>
                  <p className="section-eyebrow neutral-eyebrow">
                    Learning path
                  </p>
                  <h2>What comes next</h2>
                </div>
              </div>

              <div className="upcoming-grid">
                {nextPathModules.map(({ mod, done, pct, rec }) => {
                  const isStarted = rec.started || rec.completedStages.length > 0 || pct > 0;
                  const isLocked = !done && !isStarted;
                  const statusLabel = done
                    ? 'Completed'
                    : isStarted
                      ? `In Progress · ${pct}%`
                      : 'Upcoming';
                  const accentColor =
                    mod.category === 'illustrator'
                      ? '#0ea5e9'
                      : mod.category === 'author'
                        ? '#10b981'
                        : '#7c3aed';

                  return (
                    <article
                      key={mod.id}
                      className={`upcoming-card dashboard-surface ${!isLocked && onOpenModule ? 'cursor-pointer' : ''}`}
                      onClick={!isLocked && onOpenModule ? () => onOpenModule(mod.id) : undefined}
                    >
                      {/* MODULE ENGINEERING VISUAL */}
                      <div className="upcoming-image-wrapper">
                        {renderUniqueModuleVisual(
                          mod.id,
                          mod.visualKind,
                          mod.title,
                          accentColor
                        )}

                        <div className="upcoming-image-overlay" />

                        <span className="upcoming-image-code">
                          {mod.code}
                        </span>

                        <span className="upcoming-lock">
                          {isLocked ? <LockKeyhole size={15} /> : <ArrowRight size={15} />}
                        </span>
                      </div>

                      {/* MODULE INFORMATION */}
                      <div className="upcoming-content">
                        <h3>{mod.title}</h3>
                        <p className="muted-text">
                          {mod.shortDescription}
                        </p>

                        <div className="upcoming-footer">
                          <span
                            className="upcoming-status-dot"
                            style={
                              done
                                ? { background: '#10b981', boxShadow: '0 0 7px rgba(16, 185, 129, 0.45)' }
                                : isStarted
                                  ? { background: '#8b5cf6', boxShadow: '0 0 7px rgba(139, 92, 246, 0.45)' }
                                  : undefined
                            }
                          />
                          <p
                            className="upcoming-label"
                            style={
                              done
                                ? { color: '#10b981' }
                                : isStarted
                                  ? { color: '#8b5cf6' }
                                  : undefined
                            }
                          >
                            {statusLabel}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

          </div>


          {/* SIDEBAR */}

          <aside className="dashboard-sidebar">

            <section className="sidebar-card dashboard-surface recent-activity-card">

              <div className="sidebar-title">
                <Route size={17} />
                <h2>Recent activity</h2>
              </div>

              {groupedRecentActivity.length === 0 ? (

                <div className="empty-activity">
                  <Sparkles size={21} />
                  <p>Nothing here yet</p>
                  <span className="muted-text">
                    Your completed stages and discoveries
                    will appear here.
                  </span>
                </div>

              ) : (

                <div className="activity-tree">

                  {groupedRecentActivity.map((group) => {

                    const isExpanded =
                      expandedModules[group.moduleId] ?? false;

                    const completedCount =
                      group.activities.filter(
                        (activity) => activity.isCompleted
                      ).length;

                    const totalCount = group.activities.length;

                    const progress =
                      totalCount > 0
                        ? (completedCount / totalCount) * 100
                        : 0;

                    // DISPLAY ACTIVITIES TOP-TO-BOTTOM (Stage 1 -> Stage 4)

                    const reversedActivities = [...group.activities];

                    // FIXED CHAPTER SPACING

                    const rowHeight = 145;

                    const routeHeight =
                      reversedActivities.length * rowHeight;

                    // ALTERNATING ROUTE POINTS

                    const routePoints = reversedActivities.map(
                      (_, index) => ({
                        x: index % 2 === 0 ? 790 : 210,
                        y: index * rowHeight + rowHeight / 2,
                      })
                    );

                    // CREATE SMOOTH SNAKE PATH

                    const routePath =
                      routePoints.reduce<string>(
                        (path, point, index) => {

                          if (index === 0) {
                            return `M ${point.x} ${point.y}`;
                          }

                          const previous = routePoints[index - 1];

                          const direction =
                            point.x > previous.x ? 1 : -1;

                          const curveOffset = 220;

                          const controlX1 =
                            previous.x + direction * curveOffset;

                          const controlX2 =
                            point.x - direction * curveOffset;

                          const middleY =
                            (previous.y + point.y) / 2;

                          return (
                            `${path} C ` +
                            `${controlX1} ${middleY}, ` +
                            `${controlX2} ${middleY}, ` +
                            `${point.x} ${point.y}`
                          );
                        },
                        ''
                      );

                    // STUDENT ANIMATION DURATION

                    const travelDuration = Math.max(
                      20,
                      reversedActivities.length * 6
                    );

                    const directionValues = routePoints.map(
                      (_, index) => {

                        const segmentIndex = Math.min(
                          index,
                          Math.max(0, routePoints.length - 2)
                        );

                        return segmentIndex % 2 === 0
                          ? '-1 1'
                          : '1 1';
                      }
                    );

                    // ANIMATION KEYFRAME POSITIONS

                    const directionKeyTimes = routePoints.map(
                      (_, index) =>
                        routePoints.length > 1
                          ? (
                            index /
                            (routePoints.length - 1)
                          ).toFixed(5)
                          : (index === 0 ? '0' : '1')
                    );

                    return (

                      <div
                        key={group.moduleId}
                        className={`tree-module ${isExpanded ? 'tree-module-expanded' : ''
                          }`}
                      >

                        {/* MODULE HEADER */}

                        <button
                          type="button"
                          className="tree-module-header"
                          onClick={() =>
                            toggleModule(group.moduleId)
                          }
                          aria-expanded={isExpanded}
                        >

                          <span className="tree-toggle">
                            {isExpanded ? (
                              <ChevronDown size={15} />
                            ) : (
                              <ChevronRight size={15} />
                            )}
                          </span>

                          <span className="tree-folder-icon">
                            <FolderOpen size={17} />
                          </span>

                          <span className="tree-module-info">

                            <strong>{group.moduleTitle}</strong>

                            <small>
                              {group.moduleCode} · {completedCount}/
                              {totalCount} completed
                            </small>

                            <span className="tree-progress-track">
                              <span
                                className="tree-progress-fill"
                                style={{
                                  width: `${progress}%`,
                                }}
                              />
                            </span>

                          </span>

                          <span className="tree-module-count">
                            {totalCount}
                          </span>

                        </button>

                        {/* EXPANDABLE JOURNEY */}

                        {isExpanded && (

                          <div
                            className="tree-children snake-journey"
                            style={{
                              height: routeHeight,
                            }}
                          >

                            {/* SVG JOURNEY ROUTE */}

                            {reversedActivities.length > 0 && (

                              <svg
                                className="snake-route-svg"
                                viewBox={`0 0 1000 ${routeHeight}`}
                                preserveAspectRatio="none"
                                aria-hidden="true"
                              >

                                <defs>

                                  <linearGradient
                                    id={`snake-gradient-${group.moduleId}`}
                                    x1="0%"
                                    y1="0%"
                                    x2="100%"
                                    y2="100%"
                                  >

                                    <stop
                                      offset="0%"
                                      stopColor="#A78BFA"
                                    />

                                    <stop
                                      offset="50%"
                                      stopColor="#9333EA"
                                    />

                                    <stop
                                      offset="100%"
                                      stopColor="#10B981"
                                    />

                                  </linearGradient>

                                </defs>

                                {/* MAIN ROUTE */}

                                <path
                                  id={`snake-path-${group.moduleId}`}
                                  d={routePath}
                                  fill="none"
                                  stroke={`url(#snake-gradient-${group.moduleId})`}
                                  strokeWidth="5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="snake-route-line"
                                />

                                {/* FLOWING LIGHT */}

                                <path
                                  d={routePath}
                                  fill="none"
                                  stroke="#E9D5FF"
                                  strokeWidth="3"
                                  strokeDasharray="5 14"
                                  strokeLinecap="round"
                                  className="snake-route-dashes"
                                />

                                {/* CHAPTER NODES */}

                                {routePoints.map((point, index) => (

                                  <g key={`${group.moduleId}-node-${index}`}>

                                    <circle
                                      cx={point.x}
                                      cy={point.y}
                                      r="12"
                                      fill={
                                        reversedActivities[index].isCompleted
                                          ? '#10B981'
                                          : '#9333EA'
                                      }
                                      opacity="0.25"
                                    />

                                    <circle
                                      cx={point.x}
                                      cy={point.y}
                                      r="7"
                                      fill={
                                        reversedActivities[index].isCompleted
                                          ? '#10B981'
                                          : '#A78BFA'
                                      }
                                      stroke="var(--surface)"
                                      strokeWidth="3"
                                    />

                                  </g>

                                ))}

                                {/* WALKING STUDENT */}

                                <g className="snake-student-motion">

                                  {/* MOVE ALONG ROUTE WITHOUT ROTATION */}

                                  <animateMotion
                                    dur={`${travelDuration}s`}
                                    repeatCount="indefinite"
                                    rotate="0"
                                  >

                                    <mpath
                                      href={`#snake-path-${group.moduleId}`}
                                    />

                                  </animateMotion>

                                  {/* HORIZONTAL FACING DIRECTION */}

                                  <image
                                    href="https://res.cloudinary.com/jjazknqs/image/upload/v1794214781/Cheerful_Boy_Walking_Animation.gif"
                                    x="-30"
                                    y="-30"
                                    width="60"
                                    height="60"
                                    preserveAspectRatio="xMidYMid meet"
                                    className="snake-student-mascot"
                                  >

                                    <animateTransform
                                      attributeName="transform"
                                      attributeType="XML"
                                      type="scale"
                                      values={directionValues.join(';')}
                                      keyTimes={directionKeyTimes.join(';')}
                                      calcMode="discrete"
                                      dur={`${travelDuration}s`}
                                      repeatCount="indefinite"
                                    />

                                  </image>

                                </g>

                              </svg>

                            )}

                            {/* CHAPTER CARDS */}

                            {reversedActivities.map((item, index) => (

                              <div
                                key={`${item.moduleId}-${item.activityId}`}
                                className={`tree-topic ${item.isCompleted
                                  ? 'tree-topic-done'
                                  : 'tree-topic-active'
                                  } ${index % 2 === 0
                                    ? 'snake-right'
                                    : 'snake-left'
                                  }`}
                                style={{
                                  '--topic-order': index,
                                  height: `${rowHeight}px`,
                                } as CSSProperties}
                              >

                                <div className="tree-topic-content">

                                  <div className="tree-topic-heading">

                                    <p>{item.activityTitle}</p>

                                    <span className="tree-topic-indicator">

                                      {item.isCompleted ? (
                                        <CheckCircle2 size={14} />
                                      ) : (
                                        <Clock3 size={14} />
                                      )}

                                    </span>

                                  </div>

                                  <span
                                    className={`tree-topic-status ${item.isCompleted
                                      ? 'topic-completed'
                                      : 'topic-progress'
                                      }`}
                                  >

                                    {item.isCompleted
                                      ? 'STAGE COMPLETED'
                                      : 'PROGRESS UPDATED'}

                                  </span>

                                </div>

                              </div>

                            ))}

                          </div>

                        )}

                      </div>

                    );

                  })}

                </div>

              )}

            </section>

          </aside>


        </div>
      </div>

      {/* STUDENT PROFILE POPUP */}

      {showStudentProfile && (

        <div
          className="profile-modal-overlay"
          onClick={handleCloseProfile}
        >

          <div
            className="profile-modal-content"
            role="dialog"
            aria-modal="true"
            aria-label="Student profile"
            onClick={(event) => event.stopPropagation()}
          >

            {/* CLOSE BUTTON */}

            <button
              type="button"
              className="profile-modal-close"
              onClick={handleCloseProfile}
              aria-label="Close profile"
              title="Close profile"
            >
              <X size={20} />
            </button>

            {/* PROFILE CONTENT */}
            <Profile
              theme={theme === 'cad-paper' ? 'cad-paper' : 'tactical-dark'}
              currentUser={currentUser}
              onLogout={onLogout}
              onClose={onCloseStudentProfile}
            />
          </div>

        </div>

      )}


    </main>
  );
}

