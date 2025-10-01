
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { generateRoomCode, calculateRoomExpiry, validateRoomWindow } from '@/lib/room-utils';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, hostTimeZone, windowStart, windowEnd } = body;

    if (!title || !hostTimeZone || !windowStart || !windowEnd) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const start = new Date(windowStart);
    const end = new Date(windowEnd);

    if (!validateRoomWindow(start, end)) {
      return NextResponse.json(
        { error: 'Invalid window: must be between 1 and 14 days' },
        { status: 400 }
      );
    }

    // Generate unique room code
    let code = generateRoomCode();
    let existingRoom = await prisma.room.findUnique({ where: { code } });
    while (existingRoom) {
      code = generateRoomCode();
      existingRoom = await prisma.room.findUnique({ where: { code } });
    }

    const expiresAt = calculateRoomExpiry(end);
    const userId = (session.user as any).id;

    const room = await prisma.room.create({
      data: {
        code,
        title,
        description,
        hostTimeZone,
        windowStart: start,
        windowEnd: end,
        expiresAt,
        hostId: userId,
      },
    });

    // Create host participant
    await prisma.participant.create({
      data: {
        roomId: room.id,
        userId: userId,
        name: session.user.name || 'Host',
        isHost: true,
      },
    });

    return NextResponse.json(room, { status: 201 });
  } catch (error) {
    console.error('Create room error:', error);
    return NextResponse.json(
      { error: 'Failed to create room' },
      { status: 500 }
    );
  }
}
