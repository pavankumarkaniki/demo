import { createHash, randomBytes } from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { db } from './db.js';
import { config } from './config.js';

export const SESSION_COOKIE = 'x2idoc_session';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: string;
}

export function hashSessionToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string, reply: FastifyReply) {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(token);
  const maxAge = config.SESSION_TTL_DAYS * 24 * 60 * 60;

  await db.query(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, NOW() + ($3 * INTERVAL \'1 day\'))',
    [tokenHash, userId, config.SESSION_TTL_DAYS],
  );

  reply.setCookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: config.SESSION_COOKIE_SAME_SITE ?? (config.NODE_ENV === 'production' ? 'none' : 'lax'),
    secure: config.NODE_ENV === 'production',
    path: '/',
    maxAge,
  });
}

export async function getAuthenticatedUser(request: FastifyRequest): Promise<PublicUser | null> {
  const token = request.cookies[SESSION_COOKIE];
  if (!token) return null;

  const result = await db.query<PublicUser>(
    `SELECT u.id, u.name, u.email, u.organization, u.role
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
    [hashSessionToken(token)],
  );

  return result.rows[0] ?? null;
}

export async function clearSession(request: FastifyRequest, reply: FastifyReply) {
  const token = request.cookies[SESSION_COOKIE];
  if (token) await db.query('DELETE FROM sessions WHERE token_hash = $1', [hashSessionToken(token)]);
  reply.clearCookie(SESSION_COOKIE, {
    path: '/',
    sameSite: config.SESSION_COOKIE_SAME_SITE ?? (config.NODE_ENV === 'production' ? 'none' : 'lax'),
    secure: config.NODE_ENV === 'production',
  });
}
