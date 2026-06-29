import { NextResponse } from 'next/server';
import { z } from 'zod';

const pinSchema = z.object({
  pin: z.string().min(1),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = pinSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ ok: false });
  }

  return NextResponse.json({ ok: parsed.data.pin === process.env.NURSERY_PIN });
}
