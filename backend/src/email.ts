import { Resend } from 'resend';
import { config } from './config.js';

const resend = config.RESEND_API_KEY ? new Resend(config.RESEND_API_KEY) : null;

function escapeHtml(value: string) {
  return value.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character] ?? character);
}

export async function sendAccountSetupEmail(input: { email: string; name: string; setupUrl: string }) {
  if (config.EMAIL_PROVIDER === 'console') {
    console.log(`[email:account-setup] ${input.email} -> ${input.setupUrl}`);
    return;
  }

  const result = await resend!.emails.send({
    from: config.EMAIL_FROM,
    to: input.email,
    subject: 'Set up your X2-iDoc student account',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#172033">
        <h1 style="font-size:24px">Welcome to X2-iDoc</h1>
        <p>Hello ${escapeHtml(input.name)},</p>
        <p>Your student account is ready. Use the secure link below to create your password.</p>
        <p style="margin:28px 0"><a href="${input.setupUrl}" style="background:#7c3aed;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Create my password</a></p>
        <p style="font-size:13px;color:#64748b">This link expires in ${config.ACCOUNT_SETUP_TTL_MINUTES} minutes and can only be used once.</p>
        <p style="font-size:13px;color:#64748b">If you did not request this account, you can ignore this email.</p>
      </div>`,
  });

  if (result.error) throw new Error(`Resend delivery failed: ${result.error.message}`);
}
