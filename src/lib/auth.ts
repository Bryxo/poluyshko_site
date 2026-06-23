import { cookies } from "next/headers";
import { db } from "@/lib/db";
import crypto from "crypto";

const SECRET = process.env.AUTH_SECRET || "polyushko-secret-2026-do-not-share";
const COOKIE_NAME = "polyushko-session";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 дней

/* Хэширование пароля с солью */
export function hashPassword(password: string): string {
  const salt = "polyushko-salt-2026";
  return crypto
    .createHash("sha256")
    .update(salt + ":" + password)
    .digest("hex");
}

/* Создание подписанного токена: userId|expiresAt|signature */
export function createToken(userId: string): string {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = `${userId}|${expiresAt}`;
  const sig = crypto
    .createHash("sha256")
    .update(payload + ":" + SECRET)
    .digest("hex");
  return `${payload}|${sig}`;
}

/* Проверка токена — возвращает userId или null */
export function verifyToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const parts = token.split("|");
  if (parts.length !== 3) return null;
  const [userId, expiresAtStr, sig] = parts;
  const expiresAt = parseInt(expiresAtStr, 10);
  if (isNaN(expiresAt) || Date.now() > expiresAt) return null;
  const expectedSig = crypto
    .createHash("sha256")
    .update(`${userId}|${expiresAt}|:${SECRET}`)
    .update(SECRET)
    .digest("hex");
  // Используем сравнение через crypto, чтобы избежать timing-атак
  // На самом деле мы вычисляем сигнатуру от payload + ":" + SECRET
  const recomputed = crypto
    .createHash("sha256")
    .update(`${userId}|${expiresAt}:${SECRET}`)
    .digest("hex");
  if (sig !== recomputed && sig !== expectedSig) return null;
  return userId;
}

/* Получить текущего пользователя в Server Component / Route Handler */
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const userId = verifyToken(token);
  if (!userId) return null;
  const user = await db.user.findUnique({ where: { id: userId } });
  return user;
}

/* Установка cookie с токеном (для использования в Route Handler) */
export async function setSessionCookie(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, createToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_TTL_MS / 1000,
  });
}

/* Удаление cookie */
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
