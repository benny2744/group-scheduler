
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const code = params.code;
    const userId = (session.user as any).id;

    // Verify ownership
    const room = await prisma.room.findUnique({
      where: { code },
    });

    if (!room || room.hostId !== userId) {
      return NextResponse.json(
        { error: 'Room not found or unauthorized' },
        { status: 404 }
      );
    }

    // Delete room (cascades to participants and availability slots)
    await prisma.room.delete({
      where: { id: room.id },
    });

    return NextResponse.json({ message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Delete room error:', error);
    return NextResponse.json(
      { error: 'Failed to delete room' },
      { status: 500 }
    );
  }
}
