import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const children = await prisma.child.findMany({
    where: { isActive: true },
    select: { id: true, name: true, photoUrl: true },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json({ children });
}
