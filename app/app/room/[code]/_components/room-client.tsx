
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  Copy,
  Users,
  Clock,
  CheckCircle2,
  ArrowLeft,
  Trophy,
  Share2,
  Globe,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { format } from 'date-fns';
import WeeklyCalendar from './weekly-calendar';
import ParticipantsList from './participants-list';
import DashboardMetrics from './dashboard-metrics';
import { getGuestToken } from '@/lib/guest-token';

interface RoomClientProps {
  room: any;
  currentUserId: string | null;
  isHost: boolean;
}

// Common timezones
const COMMON_TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
];

export default function RoomClient({
  room: initialRoom,
  currentUserId,
  isHost,
}: RoomClientProps) {
  const router = useRouter();
  const [room, setRoom] = useState(initialRoom);
  const [currentParticipant, setCurrentParticipant] = useState<any>(null);
  const [userTimeZone, setUserTimeZone] = useState<string>(() => {
    // Try to get from localStorage first, otherwise use browser timezone
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('userTimeZone');
      return saved || Intl.DateTimeFormat().resolvedOptions().timeZone;
    }
    return 'America/New_York';
  });

  // Save timezone preference
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('userTimeZone', userTimeZone);
    }
  }, [userTimeZone]);

  // Find current participant
  useEffect(() => {
    const guestToken = getGuestToken();
    console.log('Finding participant:', { currentUserId, guestToken, participantsCount: room?.participants?.length });
    const participant = room?.participants?.find((p: any) => {
      console.log('Checking participant:', { 
        participantId: p?.id,
        participantUserId: p?.userId, 
        participantGuestToken: p?.guestToken,
        matchesUserId: p?.userId === currentUserId,
        matchesGuestToken: p?.guestToken === guestToken
      });
      if (currentUserId) {
        return p?.userId === currentUserId;
      }
      return p?.guestToken === guestToken;
    });
    console.log('Found participant:', participant);
    setCurrentParticipant(participant ?? null);
  }, [room, currentUserId]);

  // Polling for real-time updates
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/rooms/${room?.code}/details`);
        if (response.ok) {
          const updatedRoom = await response.json();
          setRoom(updatedRoom);
        }
      } catch (error) {
        console.error('Failed to fetch room updates:', error);
      }
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, [room?.code]);

  const copyRoomCode = () => {
    navigator.clipboard?.writeText(room?.code ?? '');
    toast.success('Room code copied!');
  };

  const shareRoom = async () => {
    const shareData = {
      title: room?.title ?? 'Group Scheduler',
      text: `Join my scheduling room: ${room?.title}. Use code: ${room?.code}`,
      url: window.location.href,
    };

    if (navigator?.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        copyRoomCode();
      }
    } else {
      copyRoomCode();
    }
  };

  const handleFinalizeSlot = async (slotStart: Date) => {
    if (!confirm('Are you sure you want to finalize this time slot? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/rooms/${room?.code}/finalize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotStart: slotStart.toISOString() }),
      });

      if (!response.ok) {
        throw new Error('Failed to finalize room');
      }

      toast.success('Time slot finalized successfully!');
      router.refresh();
    } catch (error) {
      toast.error('Failed to finalize time slot');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-sm bg-white/80 border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(isHost ? '/dashboard' : '/')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {isHost ? 'Dashboard' : 'Home'}
            </Button>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={shareRoom}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              {isHost && (
                <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                  <Trophy className="w-3 h-3 mr-1" />
                  Host
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {room?.title}
                  </h1>
                  {room?.description && (
                    <p className="text-sm text-gray-600 mt-1">
                      {room.description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {room?.isFinalized && (
                <Badge className="bg-green-100 text-green-700 border-green-200">
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Finalized
                </Badge>
              )}
              <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-md border border-gray-200">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Room Code</div>
                  <div className="text-xl font-bold text-gray-900 tracking-wider">
                    {room?.code}
                  </div>
                </div>
                <Button size="sm" variant="ghost" onClick={copyRoomCode}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 mt-3 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <span>
                {format(new Date(room?.windowStart ?? new Date()), 'MMM d')} -{' '}
                {format(new Date(room?.windowEnd ?? new Date()), 'MMM d, yyyy')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-500" />
              <span>
                {room?.participants?.length ?? 0} participant
                {(room?.participants?.length ?? 0) !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-green-500" />
              <Select value={userTimeZone} onValueChange={setUserTimeZone}>
                <SelectTrigger className="h-7 text-xs w-[180px] bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_TIMEZONES.map((tz) => (
                    <SelectItem key={tz} value={tz} className="text-xs">
                      {tz.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {room?.isFinalized && room?.finalizedSlot && (
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-2xl p-6 mb-6 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-1">Meeting Finalized!</h2>
                <p className="text-lg opacity-90">
                  {format(new Date(room.finalizedSlot), 'EEEE, MMMM d, yyyy')} at{' '}
                  {format(new Date(room.finalizedSlot), 'h:mm a')}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendar Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                {isHost ? 'Select Your Availability' : 'Mark Your Available Times'}
              </h2>
              <WeeklyCalendar
                room={room}
                currentParticipant={currentParticipant}
                isFinalized={room?.isFinalized ?? false}
                userTimeZone={userTimeZone}
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Participants */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2 text-purple-500" />
                Participants
              </h2>
              <ParticipantsList participants={room?.participants ?? []} />
            </div>

            {/* Dashboard Metrics */}
            {isHost && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
                  Top Overlaps
                </h2>
                <DashboardMetrics
                  room={room}
                  onFinalizeSlot={handleFinalizeSlot}
                  isFinalized={room?.isFinalized ?? false}
                />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
