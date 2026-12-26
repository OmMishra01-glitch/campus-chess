import { Resend } from 'resend';
import nodemailer from 'nodemailer';

const MAIL_FROM = process.env.MAIL_FROM || 'Campus Chess <onboarding@resend.dev>';

export async function sendVerificationEmail(to, otp) {
  const html = `
    <div style="font-family: Inter, sans-serif; background: #09090b; color: #f4f4f5; padding: 32px; border-radius: 16px; max-width: 480px; margin: auto;">
      <h2 style="color: #10b981; margin-top: 0;">Campus Chess — HBTU Kanpur</h2>
      <p style="font-size: 14px; color: #d4d4d8;">Use the 6-digit verification code below to verify your campus email. It expires in <strong>10 minutes</strong>.</p>
      <div style="font-size: 32px; font-weight: 800; letter-spacing: 8px; text-align: center; padding: 18px; background: #18181b; border: 1px solid #27272a; border-radius: 12px; color: #34d399; margin: 20px 0;">
        ${otp}
      </div>
      <p style="font-size: 12px; color: #71717a;">If you didn't request this, you can safely ignore this email.</p>
    </div>
  `;

  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: MAIL_FROM,
      to,
      subject: `${otp} is your Campus Chess verification code`,
      html,
    });
    return;
  }

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    await transporter.sendMail({
      from: MAIL_FROM,
      to,
      subject: `${otp} is your Campus Chess verification code`,
      html,
    });
    return;
  }

  // Dev fallback when no mail provider is configured
  console.log(`📧 [DEV OTP] Verification code for ${to}: ${otp}`);
}
