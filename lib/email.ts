import { unstable_noStore as noStore } from 'next/cache';
import { Resend } from 'resend';

// Lazy initialization to prevent client-side errors
let resendInstance: Resend | null = null;

function getResendInstance(): Resend {
  if (!resendInstance) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error('RESEND_API_KEY is not defined');
    }
    resendInstance = new Resend(apiKey);
  }
  return resendInstance;
}

export interface EmailData {
  to: string;
  subject: string;
  body: string;
  replyTo?: string;
  headers?: Record<string, string>;
}

export async function sendEmail({ to, subject, body, replyTo, headers }: EmailData): Promise<boolean> {
  // Next caches fetch calls, so an email identical to an earlier one would be reported as sent and never leave
  noStore();
  try {
    const resend = getResendInstance();
    const message = {
      from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
      to: [to],
      subject: subject,
      html: body,
      replyTo,
      headers,
    };
    let { error } = await resend.emails.send(message);
    // The service allows only a few sends a second: wait and go on instead of losing the email
    for (let i = 0; i < 4 && error?.name === 'rate_limit_exceeded'; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      ({ error } = await resend.emails.send(message));
    }

    if (error) {
      console.error('Email sending error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}
