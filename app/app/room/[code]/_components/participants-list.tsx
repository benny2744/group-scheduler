
'use client';

import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Crown, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ParticipantsListProps {
  participants: any[];
}

export default function ParticipantsList({ participants }: ParticipantsListProps) {
  const getInitials = (name: string) => {
    return name
      ?.split(' ')
      ?.map((n) => n?.[0])
      ?.join('')
      ?.toUpperCase()
      ?.slice(0, 2) ?? '?';
  };

  const getAvatarColor = (index: number) => {
    const colors = [
      'bg-blue-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-green-500',
      'bg-yellow-500',
      'bg-red-500',
      'bg-indigo-500',
      'bg-teal-500',
    ];
    return colors[index % colors.length];
  };

  const isActive = (lastSeenAt: string) => {
    const lastSeen = new Date(lastSeenAt);
    const now = new Date();
    const diffMinutes = (now.getTime() - lastSeen.getTime()) / (1000 * 60);
    return diffMinutes < 5;
  };

  return (
    <div className="space-y-3">
      {participants?.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-4">No participants yet</p>
      ) : (
        participants?.map((participant, index) => (
          <div
            key={participant?.id}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="relative">
              <div
                className={`w-10 h-10 rounded-full ${getAvatarColor(
                  index
                )} flex items-center justify-center text-white font-bold text-sm`}
              >
                {getInitials(participant?.name ?? 'User')}
              </div>
              {isActive(participant?.lastSeenAt ?? new Date().toISOString()) && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {participant?.name}
                </p>
                {participant?.isHost && (
                  <Crown className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                )}
              </div>
              <p className="text-xs text-gray-500">
                {isActive(participant?.lastSeenAt ?? new Date().toISOString())
                  ? 'Active now'
                  : `Last seen ${formatDistanceToNow(
                      new Date(participant?.lastSeenAt ?? new Date()),
                      { addSuffix: true }
                    )}`}
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
