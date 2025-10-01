
'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Users, Clock } from 'lucide-react';
import { format, addMinutes } from 'date-fns';

interface DashboardMetricsProps {
  room: any;
  onFinalizeSlot: (slotStart: Date) => void;
  isFinalized: boolean;
}

interface OverlapSlot {
  start: Date;
  end: Date;
  count: number;
  participants: string[];
}

export default function DashboardMetrics({
  room,
  onFinalizeSlot,
  isFinalized,
}: DashboardMetricsProps) {
  // Calculate overlaps
  const calculateOverlaps = (): OverlapSlot[] => {
    if (!room?.availabilitySlots || room.availabilitySlots.length === 0) {
      return [];
    }

    const slotMap = new Map<string, { count: number; participants: Set<string> }>();

    room.availabilitySlots.forEach((slot: any) => {
      const start = new Date(slot.slotStart);
      const key = start.toISOString();

      if (!slotMap.has(key)) {
        slotMap.set(key, { count: 0, participants: new Set() });
      }

      const data = slotMap.get(key);
      if (data) {
        data.count += 1;
        data.participants.add(slot?.participant?.name ?? 'Unknown');
      }
    });

    const overlaps: OverlapSlot[] = [];
    slotMap.forEach((data, key) => {
      const start = new Date(key);
      const end = addMinutes(start, room?.granularityMinutes ?? 30);
      overlaps.push({
        start,
        end,
        count: data.count,
        participants: Array.from(data.participants),
      });
    });

    // Sort by count (descending) and then by time
    overlaps.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.start.getTime() - b.start.getTime();
    });

    return overlaps.slice(0, 10); // Top 10
  };

  const overlaps = calculateOverlaps();

  return (
    <div className="space-y-4">
      {overlaps.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-sm">No availability data yet</p>
          <p className="text-xs mt-1">Participants need to mark their available times</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {overlaps.map((overlap, index) => (
            <div
              key={index}
              className="p-4 rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:shadow-md transition-all bg-white"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      className={`
                        ${overlap.count === room?.participants?.length
                          ? 'bg-green-100 text-green-700 border-green-200'
                          : 'bg-blue-100 text-blue-700 border-blue-200'
                        }
                      `}
                    >
                      {overlap.count} / {room?.participants?.length ?? 0}
                    </Badge>
                    {index === 0 && (
                      <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">
                        Best Match
                      </Badge>
                    )}
                  </div>
                  <p className="font-bold text-gray-900">
                    {format(overlap.start, 'EEEE, MMM d')}
                  </p>
                  <p className="text-sm text-gray-600">
                    {format(overlap.start, 'h:mm a')} -{' '}
                    {format(overlap.end, 'h:mm a')}
                  </p>
                </div>
                {!isFinalized && overlap.count > 0 && (
                  <Button
                    size="sm"
                    onClick={() => onFinalizeSlot(overlap.start)}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1" />
                    Finalize
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500 mt-3 pt-3 border-t">
                <Users className="w-3 h-3" />
                <span className="line-clamp-1">
                  {overlap.participants.join(', ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {isFinalized && room?.finalizedSlot && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-green-800">
            Meeting time has been finalized
          </p>
        </div>
      )}
    </div>
  );
}
