
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { addDays, addHours, setHours, setMinutes } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create test admin user (john@doe.com / johndoe123)
  const hashedPasswordAdmin = await bcrypt.hash('johndoe123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      password: hashedPasswordAdmin,
      firstName: 'John',
    },
  });

  // Create additional test users
  const hashedPassword = await bcrypt.hash('password123', 10);
  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      password: hashedPassword,
      firstName: 'Alice',
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      password: hashedPassword,
      firstName: 'Bob',
    },
  });

  // Create test rooms
  const now = new Date();
  const windowStart = setMinutes(setHours(addDays(now, 1), 9), 0);
  const windowEnd = setMinutes(setHours(addDays(now, 8), 17), 0);
  const expiresAt = addDays(windowEnd, 5);

  const testRoom = await prisma.room.create({
    data: {
      code: '123456',
      title: 'Team Planning Meeting',
      description: 'Let\'s find a time for our quarterly planning session',
      hostTimeZone: 'America/New_York',
      windowStart,
      windowEnd,
      granularityMinutes: 30,
      expiresAt,
      hostId: adminUser.id,
    },
  });

  // Create participants
  const hostParticipant = await prisma.participant.create({
    data: {
      roomId: testRoom.id,
      userId: adminUser.id,
      name: 'John',
      isHost: true,
    },
  });

  const aliceParticipant = await prisma.participant.create({
    data: {
      roomId: testRoom.id,
      userId: alice.id,
      name: 'Alice',
      isHost: false,
    },
  });

  const bobParticipant = await prisma.participant.create({
    data: {
      roomId: testRoom.id,
      userId: bob.id,
      name: 'Bob',
      isHost: false,
    },
  });

  const guestParticipant = await prisma.participant.create({
    data: {
      roomId: testRoom.id,
      guestToken: 'guest_test_token_123',
      name: 'Guest User',
      isHost: false,
    },
  });

  // Create sample availability slots
  const slotStart1 = setMinutes(setHours(addDays(now, 2), 14), 0);
  const slotEnd1 = setMinutes(setHours(addDays(now, 2), 14), 30);

  const slotStart2 = setMinutes(setHours(addDays(now, 2), 14), 30);
  const slotEnd2 = setMinutes(setHours(addDays(now, 2), 15), 0);

  const slotStart3 = setMinutes(setHours(addDays(now, 3), 10), 0);
  const slotEnd3 = setMinutes(setHours(addDays(now, 3), 10), 30);

  // John's availability
  await prisma.availabilitySlot.createMany({
    data: [
      {
        roomId: testRoom.id,
        participantId: hostParticipant.id,
        slotStart: slotStart1,
        slotEnd: slotEnd1,
      },
      {
        roomId: testRoom.id,
        participantId: hostParticipant.id,
        slotStart: slotStart2,
        slotEnd: slotEnd2,
      },
      {
        roomId: testRoom.id,
        participantId: hostParticipant.id,
        slotStart: slotStart3,
        slotEnd: slotEnd3,
      },
    ],
  });

  // Alice's availability (overlaps with John at slot 1 and 2)
  await prisma.availabilitySlot.createMany({
    data: [
      {
        roomId: testRoom.id,
        participantId: aliceParticipant.id,
        slotStart: slotStart1,
        slotEnd: slotEnd1,
      },
      {
        roomId: testRoom.id,
        participantId: aliceParticipant.id,
        slotStart: slotStart2,
        slotEnd: slotEnd2,
      },
    ],
  });

  // Bob's availability (overlaps with John and Alice at slot 1)
  await prisma.availabilitySlot.createMany({
    data: [
      {
        roomId: testRoom.id,
        participantId: bobParticipant.id,
        slotStart: slotStart1,
        slotEnd: slotEnd1,
      },
    ],
  });

  console.log('Seed completed successfully!');
  console.log('Test room code: 123456');
  console.log('Admin credentials: john@doe.com / johndoe123');
  console.log('Test user credentials: alice@example.com / password123, bob@example.com / password123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
