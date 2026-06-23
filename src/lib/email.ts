import nodemailer from "nodemailer";
import { db } from "@/lib/db";

/* Если SMTP-переменные окружения заданы — отправляем реальные письма.
   Если нет — пишем в лог и БД (пользователь видит, что письмо "отправлено"). */

const SMTP_HOST = process.env.SMTP_HOST || "";
const SMTP_PORT = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587;
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const SMTP_FROM = process.env.SMTP_FROM || "СНТ «Полюшко» <noreply@polyushko-snt.ru>";

const hasSmtp = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

let transporter: nodemailer.Transporter | null = null;
if (hasSmtp) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  console.log(`📧 SMTP настроен: ${SMTP_HOST}:${SMTP_PORT} от ${SMTP_FROM}`);
} else {
  console.log("📧 SMTP не настроен — письма будут логироваться (для demo).");
}

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail(msg: EmailMessage): Promise<{ ok: boolean; error?: string }> {
  if (transporter) {
    try {
      await transporter.sendMail({
        from: SMTP_FROM,
        to: msg.to,
        subject: msg.subject,
        text: msg.text,
        html: msg.html || msg.text.replace(/\n/g, "<br>"),
      });
      console.log(`📧 Письмо отправлено: ${msg.to} — ${msg.subject}`);
      return { ok: true };
    } catch (e) {
      const error = e instanceof Error ? e.message : String(e);
      console.error("📧 Ошибка отправки письма:", error);
      return { ok: false, error };
    }
  }

  // Fallback: логируем в консоль
  console.log("════════ EMAIL (demo) ════════");
  console.log("Кому:", msg.to);
  console.log("Тема:", msg.subject);
  console.log("Текст:", msg.text);
  console.log("═════════════════════════════");
  return { ok: true };
}

/* Обработка очереди оповещений */
export async function processEmailQueue(): Promise<{ processed: number; sent: number; failed: number }> {
  const pending = await db.notificationQueue.findMany({
    where: { channel: "email", sent: false },
    take: 20,
    orderBy: { createdAt: "asc" },
  });

  let sent = 0;
  let failed = 0;

  for (const item of pending) {
    const user = await db.user.findUnique({ where: { id: item.userId } });
    if (!user || !user.email || !user.emailNotifications) {
      // Пользователь отключил уведомления или нет e-mail — помечаем как отправленное
      await db.notificationQueue.update({
        where: { id: item.id },
        data: { sent: true, sentAt: new Date(), error: "disabled or no email" },
      });
      continue;
    }

    const result = await sendEmail({
      to: user.email,
      subject: item.subject,
      text: item.body + (item.link ? `\n\nОткрыть на сайте: ${item.link}` : ""),
      html: `<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e4620;">${escapeHtml(item.subject)}</h2>
        <p style="font-size: 16px; line-height: 1.6; color: #2a2a26;">${escapeHtml(item.body).replace(/\n/g, "<br>")}</p>
        ${item.link ? `<p><a href="${item.link}" style="background: #e5a93b; color: #1e4620; padding: 12px 24px; text-decoration: none; border-radius: 12px; font-weight: bold;">Открыть на сайте</a></p>` : ""}
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5dec8;">
        <p style="font-size: 12px; color: #9a9a9a;">Вы получили это письмо, потому что подписаны на уведомления СНТ «Полюшко». Чтобы отписаться — зайдите в профиль на сайте.</p>
      </div>`,
    });

    if (result.ok) {
      sent++;
      await db.notificationQueue.update({
        where: { id: item.id },
        data: { sent: true, sentAt: new Date() },
      });
    } else {
      failed++;
      await db.notificationQueue.update({
        where: { id: item.id },
        data: { error: result.error || "send failed" },
      });
    }
  }

  return { processed: pending.length, sent, failed };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
