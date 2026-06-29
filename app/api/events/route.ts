import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const eventSchema = z.object({
  childId: z.string().min(1),
  eventType: z.enum([
    'MEAL_BREAKFAST',
    'MEAL_LUNCH',
    'MEAL_SNACK',
    'NAP_START',
    'NAP_END',
    'POTTY',
    'MOOD',
    'NOTE',
  ]),
  metadata: z.any().optional(),
  note: z.string().optional(),
  loggedBy: z.string().min(1),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = eventSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Invalid input' }, { status: 400 });
  }

  const event = await prisma.dailyEvent.create({
    data: {
      childId: parsed.data.childId,
      eventType: parsed.data.eventType,
      metadata: parsed.data.metadata ?? undefined,
      note: parsed.data.note ?? undefined,
      loggedBy: parsed.data.loggedBy,
    },
  });

  return NextResponse.json({ success: true, event });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const childId = searchParams.get('childId');
  const date = searchParams.get('date');

  if (!childId || !date) {
    return NextResponse.json({ events: [] });
  }

  const start = new Date(`${date}T00:00:00.000Z`);
  const end = new Date(`${date}T23:59:59.999Z`);

  const events = await prisma.dailyEvent.findMany({
    where: {
      childId,
      eventTime: {
        gte: start,
        lte: end,
      },
    },
    orderBy: { eventTime: 'asc' },
  });

  return NextResponse.json({ events });
}
