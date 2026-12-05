import Fastify, { type FastifyReply } from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import { hash, verify } from '@node-rs/argon2';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { config } from './config.js';
import { clearSession, createSession, getAuthenticatedUser, hashSessionToken } from './auth.js';
import { closeDatabase, db } from './db.js';
import { sendAccountSetupEmail } from './email.js';
import { registerLearningRoutes } from './learningRoutes.js';

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: config.FRONTEND_ORIGIN,
  credentials: true,
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
});
await app.register(cookie);
await app.register(registerLearningRoutes);

const credentialsSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128),
});

const registerSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  name: z.string().trim().min(2).max(100),
  organization: z.string().trim().min(2).max(160),
});

const setPasswordSchema = z.object({
  token: z.string().min(32).max(256),
  password: z.string().min(8).max(128),
});

const emailSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
});

function validationError(reply: FastifyReply, issues: z.core.$ZodIssue[]) {
  return reply.code(400).send({ error: 'VALIDATION_ERROR', message: issues[0]?.message ?? 'Invalid request.' });
}

app.get('/', async () => ({
  service: 'X2-iDoc Student API',
  status: 'running',
  health: '/health',
  frontend: config.FRONTEND_ORIGIN,
}));

app.get('/health', async () => {
  await db.query('SELECT 1');
  return { status: 'ok' };
});

async function issueAccountSetupToken(user: { id: string; email: string; name: string }) {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(token);
  await db.query('DELETE FROM account_setup_tokens WHERE user_id = $1 AND used_at IS NULL', [user.id]);
  await db.query(
    `INSERT INTO account_setup_tokens (token_hash, user_id, expires_at)
     VALUES ($1, $2, NOW() + ($3 * INTERVAL '1 minute'))`,
    [tokenHash, user.id, config.ACCOUNT_SETUP_TTL_MINUTES],
  );
  const setupUrl = `${config.FRONTEND_ORIGIN}/set-password?token=${encodeURIComponent(token)}`;
  await sendAccountSetupEmail({ email: user.email, name: user.name, setupUrl });
  return setupUrl;
}

app.post('/auth/register', async (request, reply) => {
  const parsed = registerSchema.safeParse(request.body);
  if (!parsed.success) return validationError(reply, parsed.error.issues);

  const { email, name, organization } = parsed.data;

  try {
    const result = await db.query(
      `INSERT INTO users (email, password_hash, name, organization, account_status)
       VALUES ($1, NULL, $2, $3, 'pending')
       ON CONFLICT (email) DO UPDATE
         SET name = EXCLUDED.name, organization = EXCLUDED.organization, updated_at = NOW()
         WHERE users.account_status = 'pending'
       RETURNING id, name, email`,
      [email, name, organization],
    );
    const user = result.rows[0] as { id: string; name: string; email: string } | undefined;
    let previewSetupUrl: string | undefined;
    if (user) previewSetupUrl = await issueAccountSetupToken(user);
    return reply.code(202).send({
      message: 'If this email can be registered, an account setup link has been sent.',
      ...(config.EMAIL_PROVIDER === 'console' && previewSetupUrl ? { previewSetupUrl } : {}),
    });
  } catch (error) {
    app.log.error(error);
    return reply.code(502).send({ error: 'EMAIL_DELIVERY_FAILED', message: 'We could not send the setup email. Please try again.' });
  }
});

app.post('/auth/resend-invitation', async (request, reply) => {
  const parsed = emailSchema.safeParse(request.body);
  if (!parsed.success) return validationError(reply, parsed.error.issues);
  const result = await db.query(
    `SELECT id, name, email FROM users WHERE email = $1 AND account_status = 'pending'`,
    [parsed.data.email],
  );
  const user = result.rows[0] as { id: string; name: string; email: string } | undefined;
  let previewSetupUrl: string | undefined;
  if (user) previewSetupUrl = await issueAccountSetupToken(user);
  return reply.code(202).send({
    message: 'If a pending account exists, a new setup link has been sent.',
    ...(config.EMAIL_PROVIDER === 'console' && previewSetupUrl ? { previewSetupUrl } : {}),
  });
});

app.post('/auth/set-password', async (request, reply) => {
  const parsed = setPasswordSchema.safeParse(request.body);
  if (!parsed.success) return validationError(reply, parsed.error.issues);
  const passwordHash = await hash(parsed.data.password);
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const tokenResult = await client.query(
      `SELECT t.user_id
       FROM account_setup_tokens t
       JOIN users u ON u.id = t.user_id
       WHERE t.token_hash = $1 AND t.used_at IS NULL AND t.expires_at > NOW() AND u.account_status = 'pending'
       FOR UPDATE`,
      [hashSessionToken(parsed.data.token)],
    );
    const userId = tokenResult.rows[0]?.user_id as string | undefined;
    if (!userId) {
      await client.query('ROLLBACK');
      return reply.code(400).send({ error: 'INVALID_SETUP_TOKEN', message: 'This setup link is invalid or has expired.' });
    }
    const userResult = await client.query(
      `UPDATE users
       SET password_hash = $1, account_status = 'active', email_verified_at = NOW(), updated_at = NOW()
       WHERE id = $2
       RETURNING id, name, email, organization, role`,
      [passwordHash, userId],
    );
    await client.query('UPDATE account_setup_tokens SET used_at = NOW() WHERE token_hash = $1', [hashSessionToken(parsed.data.token)]);
    await client.query('COMMIT');
    await createSession(userId, reply);
    return { user: userResult.rows[0] };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

app.post('/auth/login', async (request, reply) => {
  const parsed = credentialsSchema.safeParse(request.body);
  if (!parsed.success) return validationError(reply, parsed.error.issues);

  const result = await db.query(
    `SELECT id, name, email, organization, role, password_hash, account_status
     FROM users WHERE email = $1`,
    [parsed.data.email],
  );
  const user = result.rows[0];
  if (!user || user.account_status !== 'active' || !user.password_hash || !(await verify(user.password_hash, parsed.data.password))) {
    return reply.code(401).send({ error: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' });
  }

  await createSession(user.id, reply);
  const { password_hash: _passwordHash, account_status: _accountStatus, ...publicUser } = user;
  return { user: publicUser };
});

app.get('/auth/me', async (request, reply) => {
  const user = await getAuthenticatedUser(request);
  if (!user) return reply.send({ user: null });
  return { user };
});

app.post('/auth/logout', async (request, reply) => {
  await clearSession(request, reply);
  return reply.code(204).send();
});

app.setErrorHandler((error, _request, reply) => {
  app.log.error(error);
  const httpError = error as { statusCode?: number; message?: string };
  const statusCode = httpError.statusCode && httpError.statusCode < 500 ? httpError.statusCode : 500;
  reply.code(statusCode).send({
    error: statusCode === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR',
    message: statusCode === 500 ? 'The server could not complete the request.' : httpError.message,
  });
});

const shutdown = async () => {
  await app.close();
  await closeDatabase();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await app.listen({ host: config.HOST, port: config.PORT });
