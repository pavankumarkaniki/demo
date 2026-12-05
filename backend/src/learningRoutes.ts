import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { getAuthenticatedUser, type PublicUser } from './auth.js';
import { db } from './db.js';
import { learningCatalog } from './learningCatalog.js';

const updateActivitySchema = z.object({
  isCompleted: z.boolean().default(true),
  response: z.record(z.string(), z.unknown()).default({}),
  score: z.number().min(0).max(100).nullable().optional(),
});

async function requireUser(request: FastifyRequest, reply: FastifyReply): Promise<PublicUser | null> {
  const user = await getAuthenticatedUser(request);
  if (!user) reply.code(401).send({ error: 'UNAUTHENTICATED', message: 'Sign in is required.' });
  return user;
}

export async function registerLearningRoutes(app: FastifyInstance) {
  app.get('/learning/progress', async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    const modulesResult = await db.query(
      `SELECT module_id, status, progress_percent, started_at, completed_at, updated_at
       FROM module_progress WHERE user_id = $1 ORDER BY updated_at DESC`,
      [user.id],
    );
    const activitiesResult = await db.query(
      `SELECT module_id, activity_id, is_completed, completed_at, updated_at
       FROM activity_progress WHERE user_id = $1 ORDER BY updated_at DESC`,
      [user.id],
    );

    return {
      modules: modulesResult.rows.map(toModuleProgress),
      recentActivity: activitiesResult.rows.slice(0, 8).map((row) => ({
        moduleId: row.module_id,
        moduleTitle: learningCatalog[row.module_id]?.title ?? row.module_id,
        activityId: row.activity_id,
        activityTitle: learningCatalog[row.module_id]?.activities[row.activity_id] ?? row.activity_id,
        isCompleted: row.is_completed,
        completedAt: row.completed_at,
        updatedAt: row.updated_at,
      })),
    };
  });

  app.get<{ Params: { moduleId: string } }>('/learning/modules/:moduleId/progress', async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;
    const catalogModule = learningCatalog[request.params.moduleId];
    if (!catalogModule) return reply.code(404).send({ error: 'MODULE_NOT_FOUND', message: 'Learning module not found.' });

    const moduleResult = await db.query(
      `SELECT module_id, status, progress_percent, started_at, completed_at, updated_at
       FROM module_progress WHERE user_id = $1 AND module_id = $2`,
      [user.id, request.params.moduleId],
    );
    const activitiesResult = await db.query(
      `SELECT activity_id, is_completed, response, score, completed_at, updated_at
       FROM activity_progress WHERE user_id = $1 AND module_id = $2 ORDER BY updated_at`,
      [user.id, request.params.moduleId],
    );

    return {
      module: moduleResult.rows[0] ? toModuleProgress(moduleResult.rows[0]) : emptyModuleProgress(request.params.moduleId),
      activities: activitiesResult.rows.map((row) => ({
        activityId: row.activity_id,
        isCompleted: row.is_completed,
        response: row.response,
        score: row.score === null ? null : Number(row.score),
        completedAt: row.completed_at,
        updatedAt: row.updated_at,
      })),
    };
  });

  app.put<{ Params: { moduleId: string; activityId: string } }>('/learning/modules/:moduleId/activities/:activityId', async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;
    const catalogModule = learningCatalog[request.params.moduleId];
    if (!catalogModule || !catalogModule.activities[request.params.activityId]) {
      return reply.code(404).send({ error: 'ACTIVITY_NOT_FOUND', message: 'Learning activity not found.' });
    }
    const parsed = updateActivitySchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message ?? 'Invalid request.' });

    const client = await db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO activity_progress (user_id, module_id, activity_id, is_completed, response, score, completed_at)
         VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $4 THEN NOW() ELSE NULL END)
         ON CONFLICT (user_id, module_id, activity_id) DO UPDATE SET
           is_completed = EXCLUDED.is_completed,
           response = EXCLUDED.response,
           score = EXCLUDED.score,
           completed_at = CASE WHEN EXCLUDED.is_completed THEN COALESCE(activity_progress.completed_at, NOW()) ELSE NULL END,
           updated_at = NOW()`,
        [user.id, request.params.moduleId, request.params.activityId, parsed.data.isCompleted, JSON.stringify(parsed.data.response), parsed.data.score ?? null],
      );
      await client.query(
        `INSERT INTO activity_attempts (user_id, module_id, activity_id, response, is_completed, score)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [user.id, request.params.moduleId, request.params.activityId, JSON.stringify(parsed.data.response), parsed.data.isCompleted, parsed.data.score ?? null],
      );

      const countResult = await client.query(
        `SELECT COUNT(*)::int AS completed_count
         FROM activity_progress
         WHERE user_id = $1 AND module_id = $2 AND is_completed = TRUE
           AND activity_id = ANY($3::text[])`,
        [user.id, request.params.moduleId, Object.keys(catalogModule.activities)],
      );
      const completedCount = Number(countResult.rows[0]?.completed_count ?? 0);
      const totalCount = Object.keys(catalogModule.activities).length;
      const progressPercent = Math.round((completedCount / totalCount) * 100);
      const status = progressPercent === 100 ? 'completed' : progressPercent > 0 ? 'in_progress' : 'not_started';

      const moduleResult = await client.query(
        `INSERT INTO module_progress (user_id, module_id, status, progress_percent, started_at, completed_at)
         VALUES ($1, $2, $3, $4, CASE WHEN $4 > 0 THEN NOW() ELSE NULL END, CASE WHEN $4 = 100 THEN NOW() ELSE NULL END)
         ON CONFLICT (user_id, module_id) DO UPDATE SET
           status = EXCLUDED.status,
           progress_percent = EXCLUDED.progress_percent,
           started_at = CASE WHEN EXCLUDED.progress_percent > 0 THEN COALESCE(module_progress.started_at, NOW()) ELSE NULL END,
           completed_at = CASE WHEN EXCLUDED.progress_percent = 100 THEN COALESCE(module_progress.completed_at, NOW()) ELSE NULL END,
           updated_at = NOW()
         RETURNING module_id, status, progress_percent, started_at, completed_at, updated_at`,
        [user.id, request.params.moduleId, status, progressPercent],
      );
      await client.query('COMMIT');
      return { module: toModuleProgress(moduleResult.rows[0]), completedCount, totalCount };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  });
}

function toModuleProgress(row: any) {
  return {
    moduleId: row.module_id,
    status: row.status,
    progressPercent: row.progress_percent,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    updatedAt: row.updated_at,
  };
}

function emptyModuleProgress(moduleId: string) {
  return { moduleId, status: 'not_started', progressPercent: 0, startedAt: null, completedAt: null, updatedAt: null };
}
