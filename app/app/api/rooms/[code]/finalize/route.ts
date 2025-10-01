
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { slotStart } = body;

    if (!slotStart) {
      return NextResponse.json(
        { error: 'Slot start time is required' },
        { status: 400 }
      );
    }

    const code = params.code;
    const userId = (session.user as any).id;

    const room = await prisma.room.findUnique({
      where: { code },
    });

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    if (room.hostId !== userId) {
      return NextResponse.json(
        { error: 'Only the host can finalize the room' },
        { status: 403 }
      );
    }

    if (room.isFinalized) {
      return NextResponse.json(
        { error: 'Room is already finalized' },
        { status: 400 }
      );
    }

    // Update room
    await prisma.room.update({
      where: { id: room.id },
      data: {
        finalizedSlot: new Date(slotStart),
        isFinalized: true,
      },
    });

    return NextResponse.json({
      message: 'Room finalized successfully',
      finalizedSlot: slotStart,
    });
  } catch (error) {
    console.error('Finalize room error:', error);
    return NextResponse.json(
      { error: 'Failed to finalize room' },
      { status: 500 }
    );
  }
}
