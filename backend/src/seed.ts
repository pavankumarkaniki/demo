import { hash } from '@node-rs/argon2';
import { db, closeDatabase } from './db.js';

const DEMO_EMAIL = 'demo.student@x2idoc.com';
const DEMO_PASSWORD = 'Admin@12345';
const DEMO_NAME = 'Demo Student';
const DEMO_ORG = 'X2-iDoc Academy';

async function seed() {
  try {
    const passwordHash = await hash(DEMO_PASSWORD);
    await db.query(
      `INSERT INTO users (email, password_hash, name, organization, role, account_status, email_verified_at)
       VALUES ($1, $2, $3, $4, 'Student', 'active', NOW())
       ON CONFLICT (email) DO UPDATE
         SET password_hash = EXCLUDED.password_hash,
             name = EXCLUDED.name,
             organization = EXCLUDED.organization,
             account_status = 'active',
             email_verified_at = NOW(),
             updated_at = NOW()`,
      [DEMO_EMAIL, passwordHash, DEMO_NAME, DEMO_ORG],
    );
    console.log(`Successfully seeded demo student: ${DEMO_EMAIL} (Password: ${DEMO_PASSWORD})`);
  } catch (err) {
    console.error('Error seeding demo user:', err);
    process.exitCode = 1;
  } finally {
    await closeDatabase();
  }
}

seed();
