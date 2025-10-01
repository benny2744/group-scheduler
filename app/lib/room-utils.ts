
import { addDays } from 'date-fns';

export function generateRoomCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function calculateRoomExpiry(windowEnd: Date): Date {
  return addDays(new Date(windowEnd), 5);
}

export function validateRoomWindow(windowStart: Date, windowEnd: Date): boolean {
  const start = new Date(windowStart);
  const end = new Date(windowEnd);
  const daysDiff = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
  return daysDiff > 0 && daysDiff <= 14;
}

export function generateTimeSlots(
  windowStart: Date,
  windowEnd: Date,
  granularityMinutes: number = 30
): Date[] {
  const slots: Date[] = [];
  let current = new Date(windowStart);
  const end = new Date(windowEnd);

  while (current < end) {
    slots.push(new Date(current));
    current = new Date(current.getTime() + granularityMinutes * 60 * 1000);
  }

  return slots;
}
