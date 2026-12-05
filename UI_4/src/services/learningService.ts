
const API_URL = (
  import.meta.env.VITE_STUDENT_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '');

const LOCAL_PROGRESS_KEY = 'x2-idoc-learning-progress-v1';

/* =========================================================
   TYPES
========================================================= */

export interface ModuleProgress {
  moduleId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progressPercent: number;
  startedAt: string | null;
  completedAt: string | null;
  updatedAt: string | null;
}

export interface ActivityProgress {
  activityId: string;
  isCompleted: boolean;
  response: Record<string, unknown>;
  score: number | null;
  completedAt: string | null;
  updatedAt: string;
}

export interface RecentLearningActivity {
  moduleId: string;
  moduleTitle: string;
  activityId: string;
  activityTitle: string;
  isCompleted: boolean;
  completedAt: string | null;
  updatedAt: string;
}

export interface ModuleProgressResponse {
  module: ModuleProgress;
  activities: ActivityProgress[];
  source?: 'server' | 'local';
}

export interface LearningProgressResponse {
  modules: ModuleProgress[];
  recentActivity: RecentLearningActivity[];
}

export interface SaveActivityProgressInput {
  isCompleted: boolean;
  response?: Record<string, unknown>;
  score?: number | null;
}

export interface SaveActivityProgressResponse {
  module: ModuleProgress;
  completedCount: number;
  totalCount: number;
  source?: 'server' | 'local';
}

interface LocalModuleProgress {
  moduleId: string;
  activities: Record<string, ActivityProgress>;
  startedAt: string | null;
  updatedAt: string | null;
}

type LocalProgressStore = Record<string, LocalModuleProgress>;

/* =========================================================
   API ERRORS
========================================================= */

export class LearningApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'LearningApiError';
  }
}

export class LearningNetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LearningNetworkError';
  }
}

/* =========================================================
   LOCAL STORAGE
========================================================= */

const readLocalStore = (): LocalProgressStore => {
  if (typeof window === 'undefined') return {};

  try {
    const raw = window.localStorage.getItem(LOCAL_PROGRESS_KEY);

    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {};
    }

    return parsed as LocalProgressStore;
  } catch (error) {
    console.warn('Unable to read local learning progress:', error);
    return {};
  }
};

const writeLocalStore = (store: LocalProgressStore): boolean => {
  if (typeof window === 'undefined') return false;

  try {
    window.localStorage.setItem(
      LOCAL_PROGRESS_KEY,
      JSON.stringify(store)
    );

    return true;
  } catch (error) {
    console.warn('Unable to save local learning progress:', error);
    return false;
  }
};

const getLocalModule = (
  moduleId: string
): LocalModuleProgress => {
  const store = readLocalStore();

  return (
    store[moduleId] ?? {
      moduleId,
      activities: {},
      startedAt: null,
      updatedAt: null,
    }
  );
};

const saveLocalActivity = (
  moduleId: string,
  activityId: string,
  input: SaveActivityProgressInput
): LocalModuleProgress => {
  const store = readLocalStore();
  const existing = store[moduleId] ?? {
    moduleId,
    activities: {},
    startedAt: null,
    updatedAt: null,
  };

  const now = new Date().toISOString();
  const previous = existing.activities[activityId];

  const activity: ActivityProgress = {
    activityId,
    isCompleted: input.isCompleted,
    response: input.response ?? {},
    score: input.score ?? null,
    completedAt: input.isCompleted
      ? previous?.completedAt ?? now
      : null,
    updatedAt: now,
  };

  const updated: LocalModuleProgress = {
    ...existing,
    activities: {
      ...existing.activities,
      [activityId]: activity,
    },
    startedAt: existing.startedAt ?? now,
    updatedAt: now,
  };

  store[moduleId] = updated;
  writeLocalStore(store);

  return updated;
};

const buildLocalModuleResponse = (
  local: LocalModuleProgress,
  source: 'server' | 'local'
): ModuleProgressResponse => {
  const activities = Object.values(local.activities);
  const completedCount = activities.filter(
    (activity) => activity.isCompleted
  ).length;

  const totalCount = activities.length;
  const progressPercent =
    totalCount > 0
      ? Math.round((completedCount / totalCount) * 100)
      : 0;

  const allCompleted =
    totalCount > 0 && completedCount === totalCount;

  return {
    module: {
      moduleId: local.moduleId,
      status:
        totalCount === 0
          ? 'not_started'
          : allCompleted
            ? 'completed'
            : 'in_progress',
      progressPercent,
      startedAt: local.startedAt,
      completedAt: allCompleted ? local.updatedAt : null,
      updatedAt: local.updatedAt,
    },
    activities,
    source,
  };
};

/* =========================================================
   API REQUEST
========================================================= */

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options?.body
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...options?.headers,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to connect to the learning server.';

    throw new LearningNetworkError(message);
  }

  if (!response.ok) {
    let message = `Learning request failed (${response.status}).`;

    try {
      const body = (await response.json()) as {
        message?: string;
        error?: string;
      };

      message = body.message || body.error || message;
    } catch {
      // Keep the HTTP status message.
    }

    throw new LearningApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

/* =========================================================
   LEARNING OVERVIEW
========================================================= */

export function getLearningProgress(): Promise<LearningProgressResponse> {
  return request<LearningProgressResponse>('/learning/progress');
}

/* =========================================================
   MODULE PROGRESS
========================================================= */

export async function getModuleProgress(
  moduleId: string
): Promise<ModuleProgressResponse> {
  if (!moduleId?.trim()) {
    throw new Error(
      'A valid module ID is required to restore progress.'
    );
  }

  try {
    const remote = await request<ModuleProgressResponse>(
      `/learning/modules/${encodeURIComponent(moduleId)}/progress`
    );

    const local = getLocalModule(moduleId);

    const remoteActivities = Array.isArray(remote.activities)
      ? remote.activities
      : [];

    const mergedActivities = new Map<string, ActivityProgress>();

    remoteActivities.forEach((activity) => {
      if (activity?.activityId) {
        mergedActivities.set(activity.activityId, activity);
      }
    });

    // Keep locally saved responses that may not have reached the server.
    Object.values(local.activities).forEach((activity) => {
      const remoteActivity = mergedActivities.get(activity.activityId);

      if (
        !remoteActivity ||
        new Date(activity.updatedAt).getTime() >
          new Date(remoteActivity.updatedAt).getTime()
      ) {
        mergedActivities.set(activity.activityId, activity);
      }
    });

    const result: ModuleProgressResponse = {
      ...remote,
      activities: Array.from(mergedActivities.values()),
      source: 'server',
    };

    return result;
  } catch (error) {
    if (!(error instanceof LearningNetworkError)) {
      throw error;
    }

    const local = getLocalModule(moduleId);

    console.warn(
      'Learning backend unavailable. Restoring progress from this device.'
    );

    return buildLocalModuleResponse(local, 'local');
  }
}

/* =========================================================
   SAVE ACTIVITY PROGRESS
========================================================= */

export async function saveActivityProgress(
  moduleId: string,
  activityId: string,
  input: SaveActivityProgressInput
): Promise<SaveActivityProgressResponse> {
  if (!moduleId?.trim()) {
    throw new Error(
      'A valid module ID is required to save progress.'
    );
  }

  if (!activityId?.trim()) {
    throw new Error(
      'A valid activity ID is required to save progress.'
    );
  }

  // Save locally first so a server outage cannot lose the interaction.
  const local = saveLocalActivity(moduleId, activityId, input);

  const localActivities = Object.values(local.activities);
  const completedCount = localActivities.filter(
    (activity) => activity.isCompleted
  ).length;

  try {
    const remote = await request<SaveActivityProgressResponse>(
      `/learning/modules/${encodeURIComponent(moduleId)}/activities/${encodeURIComponent(activityId)}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          isCompleted: input.isCompleted,
          response: input.response ?? {},
          score: input.score ?? null,
        }),
      }
    );

    return {
      ...remote,
      source: 'server',
    };
  } catch (error) {
    if (!(error instanceof LearningNetworkError)) {
      throw error;
    }

    console.warn(
      'Learning backend unavailable. Activity progress was saved on this device.'
    );

    const localResponse = buildLocalModuleResponse(local, 'local');

    return {
      module: localResponse.module,
      completedCount,
      totalCount: localActivities.length,
      source: 'local',
    };
  }
}
