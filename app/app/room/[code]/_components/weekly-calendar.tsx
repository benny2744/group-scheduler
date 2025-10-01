
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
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
import { toZonedTime, formatInTimeZone } from 'date-fns-tz';

interface WeeklyCalendarProps {
  room: any;
  currentParticipant: any;
  isFinalized: boolean;
  userTimeZone: string;
}

interface TimeSlot {
  start: Date;
  end: Date;
}

export default function WeeklyCalendar({
  room,
  currentParticipant,
  isFinalized,
  userTimeZone,
}: WeeklyCalendarProps) {
  const [selectedSlots, setSelectedSlots] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [dragMode, setDragMode] = useState<'add' | 'remove'>('add');
  const [showEarlyMorning, setShowEarlyMorning] = useState(false);
  const [showLateNight, setShowLateNight] = useState(false);
  const dragStartSlot = useRef<string | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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

  // Get time labels (unique times across all days) in 24hr format
  const getTimeLabels = (): string[] => {
    const times = new Set<string>();
    const allSlots = generateTimeSlots();

    allSlots.forEach((slot) => {
      // Convert to user's timezone for display
      const zonedTime = toZonedTime(slot, userTimeZone);
      times.add(format(zonedTime, 'HH:mm'));
    });

    const sortedTimes = Array.from(times).sort();
    
    // Filter out early morning and late night times if not expanded
    return sortedTimes.filter((time) => {
      const [hours] = time.split(':').map(Number);
      if (!showEarlyMorning && hours >= 0 && hours < 6) return false;
      if (!showLateNight && hours >= 22) return false;
      return true;
    });
  };

  const days = getWeekDays();
  const timeLabels = getTimeLabels();
  const allSlots = generateTimeSlots();

  const getSlotKey = (slot: Date): string => {
    return slot.toISOString();
  };

  const getSlotsForDayAndTime = (day: Date, timeLabel: string): Date[] => {
    return allSlots.filter((slot) => {
      // Convert both slot and day to user's timezone
      const zonedSlot = toZonedTime(slot, userTimeZone);
      const zonedDay = toZonedTime(day, userTimeZone);
      return (
        isSameDay(zonedSlot, zonedDay) &&
        format(zonedSlot, 'HH:mm') === timeLabel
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
    console.log('handleMouseDown', { slotKey, isFinalized, currentParticipant, hasParticipant: !!currentParticipant });
    if (isFinalized) {
      console.log('Room is finalized, cannot edit');
      return;
    }
    if (!currentParticipant) {
      console.log('No current participant found');
      return;
    }
    setIsDragging(true);
    dragStartSlot.current = slotKey;

    // Determine if we're adding or removing based on current state
    const mode = selectedSlots.has(slotKey) ? 'remove' : 'add';
    setDragMode(mode);

    const newSelected = new Set(selectedSlots);
    if (mode === 'remove') {
      newSelected.delete(slotKey);
    } else {
      newSelected.add(slotKey);
    }
    setSelectedSlots(newSelected);
  };

  const handleMouseEnter = (slotKey: string) => {
    if (!isDragging || isFinalized || !currentParticipant) return;

    const newSelected = new Set(selectedSlots);
    if (dragMode === 'remove') {
      newSelected.delete(slotKey);
    } else {
      newSelected.add(slotKey);
    }
    setSelectedSlots(newSelected);
  };

  const handleMouseUp = () => {
    if (isDragging) {
      // Trigger auto-save after drag ends
      triggerAutoSave();
    }
    setIsDragging(false);
    dragStartSlot.current = null;
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDragging) {
        triggerAutoSave();
      }
      setIsDragging(false);
      dragStartSlot.current = null;
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [isDragging]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const handleSave = async () => {
    if (!currentParticipant || isFinalized || isSaving) return;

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

      // Only show toast for manual saves, not auto-saves
      // toast.success('Availability saved successfully!');
    } catch (error) {
      toast.error('Failed to save availability');
    } finally {
      setIsSaving(false);
    }
  };

  const triggerAutoSave = () => {
    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout to save after 500ms of inactivity
    saveTimeoutRef.current = setTimeout(() => {
      handleSave();
    }, 500);
  };

  const handleClear = () => {
    if (isFinalized || !currentParticipant) return;
    setSelectedSlots(new Set());
    triggerAutoSave();
  };

  return (
    <div className="space-y-4">
      {/* Actions */}
      {!isFinalized && currentParticipant && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            {isSaving && (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                <span>Saving...</span>
              </>
            )}
            {!isSaving && selectedSlots.size > 0 && (
              <span className="text-green-600">✓ Auto-saved</span>
            )}
          </div>
          <Button
            onClick={handleClear}
            variant="outline"
            size="sm"
            disabled={isSaving || selectedSlots.size === 0}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>
      )}

      {/* Legend and Controls */}
      <div className="flex items-center justify-between pb-2 border-b">
        <div className="flex items-center gap-4 text-xs text-gray-600">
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
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowEarlyMorning(!showEarlyMorning)}
            className="text-xs h-7"
          >
            {showEarlyMorning ? <ChevronUp className="w-3 h-3 mr-1" /> : <ChevronDown className="w-3 h-3 mr-1" />}
            00:00-06:00
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowLateNight(!showLateNight)}
            className="text-xs h-7"
          >
            {showLateNight ? <ChevronUp className="w-3 h-3 mr-1" /> : <ChevronDown className="w-3 h-3 mr-1" />}
            22:00-24:00
          </Button>
        </div>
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
                        relative min-h-[25px] border-r border-b cursor-pointer transition-all select-none
                        ${isSelected ? 'bg-green-500 ring-2 ring-green-600' : heatmapColor}
                        ${isFinalized ? 'bg-yellow-400 ring-2 ring-yellow-600' : ''}
                        ${!currentParticipant ? 'cursor-not-allowed opacity-50' : ''}
                        hover:opacity-90
                      `}
                      onMouseDown={() => slot && handleMouseDown(slotKey)}
                      onMouseEnter={() => slot && handleMouseEnter(slotKey)}
                      onMouseUp={handleMouseUp}
                    >
                      {heatmapIntensity > 0 && !isSelected && !isFinalized && (
                        <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-700 font-medium">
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
