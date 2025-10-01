
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  Plus,
  Users,
  Clock,
  LogOut,
  Trash2,
  ExternalLink,
  Copy,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface DashboardClientProps {
  rooms: any[];
  user: any;
}

export default function DashboardClient({ rooms, user }: DashboardClientProps) {
  const router = useRouter();
  const [deletingRoomId, setDeletingRoomId] = useState<string | null>(null);

  const handleCreateRoom = () => {
    router.push('/room/create');
  };

  const handleDeleteRoom = async (roomCode: string) => {
    if (!confirm('Are you sure you want to delete this room?')) return;

    setDeletingRoomId(roomCode);
    try {
      const response = await fetch(`/api/rooms/${roomCode}/delete`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete room');
      }

      toast.success('Room deleted successfully');
      router.refresh();
    } catch (error) {
      toast.error('Failed to delete room');
    } finally {
      setDeletingRoomId(null);
    }
  };

  const copyRoomCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    toast.success('Room code copied!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-sm bg-white/70 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">GroupScheduler</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Welcome, {user?.name}!</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: '/login' })}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Top Actions */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Rooms</h1>
            <p className="text-gray-600">Create and manage your scheduling rooms</p>
          </div>
          <Button
            onClick={handleCreateRoom}
            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            size="lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create New Room
          </Button>
        </div>

        {/* Rooms Grid */}
        {rooms?.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center shadow-lg">
            <div className="w-20 h-20 rounded-full bg-gray-100 mx-auto mb-6 flex items-center justify-center">
              <Calendar className="w-10 h-10 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">No rooms yet</h2>
            <p className="text-gray-600 mb-6">
              Create your first scheduling room to get started
            </p>
            <Button
              onClick={handleCreateRoom}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Room
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms?.map((room) => (
              <div
                key={room?.id}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {room?.title}
                    </h3>
                    {room?.description && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                        {room.description}
                      </p>
                    )}
                  </div>
                  {room?.isFinalized && (
                    <Badge className="bg-green-100 text-green-700 border-green-200">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Finalized
                    </Badge>
                  )}
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span>
                      {format(new Date(room?.windowStart ?? new Date()), 'MMM d')} -{' '}
                      {format(new Date(room?.windowEnd ?? new Date()), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Users className="w-4 h-4 text-purple-500" />
                    <span>
                      {room?._count?.participants ?? 0} participant
                      {(room?._count?.participants ?? 0) !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-4">
                  <div>
                    <span className="text-xs text-gray-500">Room Code</span>
                    <p className="text-lg font-bold text-gray-900 tracking-wider">
                      {room?.code}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyRoomCode(room?.code ?? '')}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => router.push(`/room/${room?.code}`)}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open Room
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => handleDeleteRoom(room?.code ?? '')}
                    disabled={deletingRoomId === room?.code}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
