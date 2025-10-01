
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const body = await request.json();
    const { participantId, slots } = body;

    if (!participantId || !Array.isArray(slots)) {
      return NextResponse.json(
        { error: 'Invalid request' },
        { status: 400 }
      );
    }

    const code = params.code;

    const room = await prisma.room.findUnique({
      where: { code },
    });

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    if (room.isFinalized) {
      return NextResponse.json(
        { error: 'Room is already finalized' },
        { status: 400 }
      );
    }

    // Verify participant belongs to this room
    const participant = await prisma.participant.findFirst({
      where: {
        id: participantId,
        roomId: room.id,
      },
    });

    if (!participant) {
      return NextResponse.json(
        { error: 'Participant not found' },
        { status: 404 }
      );
    }

    // Delete existing slots for this participant
    await prisma.availabilitySlot.deleteMany({
      where: {
        participantId,
        roomId: room.id,
      },
    });

    // Create new slots
    if (slots.length > 0) {
      await prisma.availabilitySlot.createMany({
        data: slots.map((slot: any) => ({
          roomId: room.id,
          participantId,
          slotStart: new Date(slot.start),
          slotEnd: new Date(slot.end),
        })),
        skipDuplicates: true,
      });
    }

    return NextResponse.json({ message: 'Availability updated successfully' });
  } catch (error) {
    console.error('Update availability error:', error);
    return NextResponse.json(
      { error: 'Failed to update availability' },
      { status: 500 }
    );
  }
}
