import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

/* GET /api/auth/me — получить текущего пользователя */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: true, user: null });
  }
  return NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
    },
  });
}
