import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateEntry>();

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip: string, now: number): boolean {
  for (const [key, entry] of rateBuckets) {
    if (entry.resetAt <= now) {
      rateBuckets.delete(key);
    }
  }
  const existing = rateBuckets.get(ip);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (existing.count >= RATE_MAX_REQUESTS) {
    return true;
  }
  existing.count += 1;
  return false;
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const now = Date.now();
  const ip = getClientIp(req);
  if (isRateLimited(ip, now)) {
    res.status(429).json({
      ok: false,
      error: 'Too many requests. Please try again in 15 minutes.',
    });
    return;
  }

  let bodyObj: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      const parsed: unknown = JSON.parse(req.body);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        bodyObj = parsed as Record<string, unknown>;
      }
    } catch {
      res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
      return;
    }
  } else if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    bodyObj = req.body as Record<string, unknown>;
  }

  const website = typeof bodyObj.website === 'string' ? bodyObj.website.trim() : '';
  if (website.length > 0) {
    // Honeypot filled — silently accept without dispatching email
    res.status(200).json({ ok: true });
    return;
  }

  const name = typeof bodyObj.name === 'string' ? bodyObj.name.trim() : '';
  const email = typeof bodyObj.email === 'string' ? bodyObj.email.trim() : '';
  const message = typeof bodyObj.message === 'string' ? bodyObj.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    res.status(400).json({ ok: false, error: 'Name must be 2 to 100 characters.' });
    return;
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    res.status(400).json({ ok: false, error: 'Enter a valid email address.' });
    return;
  }
  if (message.length < 10 || message.length > 3000) {
    res.status(400).json({ ok: false, error: 'Message must be 10 to 3000 characters.' });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ ok: false, error: 'Email service not configured.' });
    return;
  }

  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || 'abhed8604@gmail.com';
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    'Portfolio Contact <onboarding@resend.dev>';

  const resend = new Resend(apiKey);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replaceAll('\n', '<br />');

  try {
    const result = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email,
      subject: `Portfolio Inquiry from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html: [
        '<div style="font-family: system-ui, sans-serif; color: #111827; line-height: 1.6;">',
        `<h2 style="margin: 0 0 12px; font-size: 18px;">New Portfolio Inquiry</h2>`,
        `<p style="margin: 0 0 8px;"><strong>Name:</strong> ${safeName}</p>`,
        `<p style="margin: 0 0 16px;"><strong>Email:</strong> ${safeEmail}</p>`,
        `<div style="padding: 12px 16px; border-left: 3px solid #0f766e; background: #f8fafc;">${safeMessage}</div>`,
        '</div>',
      ].join(''),
    });

    if (result.error) {
      res.status(502).json({
        ok: false,
        error: result.error.message || 'Upstream email delivery failed.',
      });
      return;
    }

    res.status(200).json({ ok: true });
  } catch {
    res.status(502).json({
      ok: false,
      error: 'Unable to dispatch message right now.',
    });
  }
}
