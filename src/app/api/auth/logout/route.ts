import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

/* POST /api/auth/logout — выйти, очистить cookie */
export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
