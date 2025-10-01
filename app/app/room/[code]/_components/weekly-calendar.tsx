
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  format,
  addMinutes,
  startOfWeek,
  addDays,
  isSameDay,
  isWithinInterval,
  parseISO,
} from 'date-fns';

interface WeeklyCalendarProps {
  room: any;
  currentParticipant: any;
  isFinalized: boolean;
}

interface TimeSlot {
  start: Date;
  end: Date;
}

export default function WeeklyCalendar({
  room,
  currentParticipant,
  isFinalized,
}: WeeklyCalendarProps) {
  const [selectedSlots, setSelectedSlots] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const dragStartSlot = useRef<string | null>(null);

  const windowStart = new Date(room?.windowStart ?? new Date());
  const windowEnd = new Date(room?.windowEnd ?? new Date());
  const granularity = room?.granularityMinutes ?? 30;

  // Load current participant's availability
  useEffect(() => {
    if (!currentParticipant) return;

    const slots = room?.availabilitySlots?.filter(
      (slot: any) => slot?.participantId === currentParticipant?.id
    );

    const slotKeys = new Set<string>();
    slots?.forEach((slot: any) => {
      const start = new Date(slot.slotStart);
      const end = new Date(slot.slotEnd);
      const key = `${start.toISOString()}`;
      slotKeys.add(key);
    });

    setSelectedSlots(slotKeys);
  }, [room, currentParticipant]);

  // Generate time slots
  const generateTimeSlots = (): Date[] => {
    const slots: Date[] = [];
    let current = new Date(windowStart);

    while (current < windowEnd) {
      slots.push(new Date(current));
      current = addMinutes(current, granularity);
    }

    return slots;
  };

  // Group slots by day
  const getWeekDays = (): Date[] => {
    const days: Date[] = [];
    let current = new Date(windowStart);
    current.setHours(0, 0, 0, 0);

    while (current < windowEnd) {
      days.push(new Date(current));
      current = addDays(current, 1);
    }

    return days;
  };

  // Get time labels (unique times across all days)
  const getTimeLabels = (): string[] => {
    const times = new Set<string>();
    const allSlots = generateTimeSlots();

    allSlots.forEach((slot) => {
      times.add(format(slot, 'h:mm a'));
    });

    return Array.from(times).sort();
  };

  const days = getWeekDays();
  const timeLabels = getTimeLabels();
  const allSlots = generateTimeSlots();

  const getSlotKey = (slot: Date): string => {
    return slot.toISOString();
  };

  const getSlotsForDayAndTime = (day: Date, timeLabel: string): Date[] => {
    return allSlots.filter((slot) => {
      return (
        isSameDay(slot, day) &&
        format(slot, 'h:mm a') === timeLabel
      );
    });
  };

  const getHeatmapIntensity = (slot: Date): number => {
    if (!room?.availabilitySlots) return 0;

    const slotKey = getSlotKey(slot);
    const count = room.availabilitySlots.filter((avail: any) => {
      const availStart = new Date(avail.slotStart);
      return getSlotKey(availStart) === slotKey;
    }).length;

    const totalParticipants = room?.participants?.length ?? 1;
    return count / totalParticipants;
  };

  const getHeatmapColor = (intensity: number): string => {
    if (intensity === 0) return 'bg-gray-50';
    if (intensity < 0.33) return 'bg-blue-100';
    if (intensity < 0.66) return 'bg-blue-300';
    return 'bg-blue-500';
  };

  const isFinalizedSlot = (slot: Date): boolean => {
    if (!room?.finalizedSlot) return false;
    const finalizedStart = new Date(room.finalizedSlot);
    return getSlotKey(slot) === getSlotKey(finalizedStart);
  };

  const handleMouseDown = (slotKey: string) => {
    if (isFinalized || !currentParticipant) return;
    setIsDragging(true);
    dragStartSlot.current = slotKey;

    const newSelected = new Set(selectedSlots);
    if (newSelected.has(slotKey)) {
      newSelected.delete(slotKey);
    } else {
      newSelected.add(slotKey);
    }
    setSelectedSlots(newSelected);
  };

  const handleMouseEnter = (slotKey: string) => {
    if (!isDragging || isFinalized || !currentParticipant) return;

    const newSelected = new Set(selectedSlots);
    if (dragStartSlot.current) {
      const startSelected = selectedSlots.has(dragStartSlot.current);
      if (startSelected) {
        newSelected.delete(slotKey);
      } else {
        newSelected.add(slotKey);
      }
    }
    setSelectedSlots(newSelected);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dragStartSlot.current = null;
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
      dragStartSlot.current = null;
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  const handleSave = async () => {
    if (!currentParticipant || isFinalized) return;

    setIsSaving(true);

    try {
      const slots = Array.from(selectedSlots).map((key) => {
        const start = new Date(key);
        const end = addMinutes(start, granularity);
        return { start: start.toISOString(), end: end.toISOString() };
      });

      const response = await fetch(`/api/rooms/${room?.code}/availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participantId: currentParticipant.id,
          slots,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save availability');
      }

      toast.success('Availability saved successfully!');
    } catch (error) {
      toast.error('Failed to save availability');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = () => {
    if (isFinalized || !currentParticipant) return;
    setSelectedSlots(new Set());
  };

  if (!currentParticipant && !isFinalized) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>Please join the room to select your availability</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Actions */}
      {!isFinalized && currentParticipant && (
        <div className="flex gap-3">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Availability'
            )}
          </Button>
          <Button
            onClick={handleClear}
            variant="outline"
            disabled={isSaving || selectedSlots.size === 0}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-gray-600 pb-2 border-b">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-500 border border-gray-300"></div>
          <span>Your Selection</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-500 border border-gray-300"></div>
          <span>High Availability</span>
        </div>
        {room?.isFinalized && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-yellow-400 border-2 border-yellow-600"></div>
            <span>Finalized Time</span>
          </div>
        )}
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="grid" style={{ gridTemplateColumns: `80px repeat(${days.length}, minmax(100px, 1fr))` }}>
            {/* Header */}
            <div className="sticky left-0 bg-white z-10"></div>
            {days.map((day, index) => (
              <div
                key={index}
                className="text-center font-semibold text-sm text-gray-700 p-3 border-b-2 border-gray-300"
              >
                <div>{format(day, 'EEE')}</div>
                <div className="text-xs text-gray-500">{format(day, 'MMM d')}</div>
              </div>
            ))}

            {/* Time rows */}
            {timeLabels.map((timeLabel, timeIndex) => (
              <div key={timeIndex} className="contents">
                <div className="sticky left-0 bg-white z-10 text-xs text-gray-600 p-2 border-r border-b flex items-center justify-end pr-2">
                  {timeLabel}
                </div>
                {days.map((day, dayIndex) => {
                  const slotsForCell = getSlotsForDayAndTime(day, timeLabel);
                  const slot = slotsForCell[0];
                  const slotKey = slot ? getSlotKey(slot) : '';
                  const isSelected = slot ? selectedSlots.has(slotKey) : false;
                  const heatmapIntensity = slot ? getHeatmapIntensity(slot) : 0;
                  const heatmapColor = getHeatmapColor(heatmapIntensity);
                  const isFinalized = slot ? isFinalizedSlot(slot) : false;

                  return (
                    <div
                      key={dayIndex}
                      className={`
                        relative min-h-[50px] border-r border-b cursor-pointer transition-all
                        ${isSelected ? 'bg-green-500 ring-2 ring-green-600' : heatmapColor}
                        ${isFinalized ? 'bg-yellow-400 ring-2 ring-yellow-600' : ''}
                        ${!isFinalized && !currentParticipant ? 'cursor-not-allowed' : ''}
                        hover:opacity-90
                      `}
                      onMouseDown={() => slot && handleMouseDown(slotKey)}
                      onMouseEnter={() => slot && handleMouseEnter(slotKey)}
                      onMouseUp={handleMouseUp}
                    >
                      {heatmapIntensity > 0 && !isSelected && !isFinalized && (
                        <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-700 font-medium">
                          {Math.round(heatmapIntensity * (room?.participants?.length ?? 0))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
