import { NextRequest, NextResponse } from "next/server";
import { processEmailQueue } from "@/lib/email";

/* GET/POST /api/cron/process-emails — обработать очередь писем.
   Можно дёргать через cron раз в минуту, либо вызывать вручную. */
export async function GET(_req: NextRequest) {
  const result = await processEmailQueue();
  return NextResponse.json({ ok: true, ...result });
}

export async function POST(_req: NextRequest) {
  const result = await processEmailQueue();
  return NextResponse.json({ ok: true, ...result });
}
