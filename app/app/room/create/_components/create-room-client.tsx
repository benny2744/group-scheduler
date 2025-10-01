
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { addDays, format, setHours, setMinutes } from 'date-fns';

const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Dubai',
  'Australia/Sydney',
  'Pacific/Auckland',
];

export default function CreateRoomClient() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    hostTimeZone: 'America/New_York',
    windowStartDate: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
    windowStartTime: '09:00',
    windowEndDate: format(addDays(new Date(), 8), 'yyyy-MM-dd'),
    windowEndTime: '17:00',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Construct datetime strings
      const windowStart = new Date(`${formData.windowStartDate}T${formData.windowStartTime}:00`);
      const windowEnd = new Date(`${formData.windowEndDate}T${formData.windowEndTime}:00`);

      // Validate dates
      if (windowStart >= windowEnd) {
        toast.error('End date must be after start date');
        setIsLoading(false);
        return;
      }

      const daysDiff = (windowEnd.getTime() - windowStart.getTime()) / (1000 * 60 * 60 * 24);
      if (daysDiff > 14) {
        toast.error('Window cannot exceed 14 days');
        setIsLoading(false);
        return;
      }

      const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          hostTimeZone: formData.hostTimeZone,
          windowStart: windowStart.toISOString(),
          windowEnd: windowEnd.toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Failed to create room');
      }

      toast.success('Room created successfully!');
      router.push(`/room/${data?.code}`);
    } catch (error: any) {
      toast.error(error?.message || 'Failed to create room');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-sm bg-white/70 border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/dashboard')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Create New Room</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Room Details</h1>
            <p className="text-gray-600">
              Set up your scheduling room and share it with participants
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Room Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Team Planning Meeting"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e?.target?.value ?? '' })
                }
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Add details about the meeting..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e?.target?.value ?? '' })
                }
                disabled={isLoading}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Host Time Zone *</Label>
              <Select
                value={formData.hostTimeZone}
                onValueChange={(value) =>
                  setFormData({ ...formData, hostTimeZone: value })
                }
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES?.map((tz) => (
                    <SelectItem key={tz} value={tz}>
                      {tz}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Window Start Date *</Label>
                <Input
                  type="date"
                  value={formData.windowStartDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      windowStartDate: e?.target?.value ?? '',
                    })
                  }
                  required
                  disabled={isLoading}
                  min={format(new Date(), 'yyyy-MM-dd')}
                />
              </div>
              <div className="space-y-2">
                <Label>Start Time *</Label>
                <Input
                  type="time"
                  value={formData.windowStartTime}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      windowStartTime: e?.target?.value ?? '',
                    })
                  }
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Window End Date *</Label>
                <Input
                  type="date"
                  value={formData.windowEndDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      windowEndDate: e?.target?.value ?? '',
                    })
                  }
                  required
                  disabled={isLoading}
                  min={formData.windowStartDate}
                />
              </div>
              <div className="space-y-2">
                <Label>End Time *</Label>
                <Input
                  type="time"
                  value={formData.windowEndTime}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      windowEndTime: e?.target?.value ?? '',
                    })
                  }
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Room window cannot exceed 14 days. The room will
                automatically expire 5 days after the end date.
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/dashboard')}
                disabled={isLoading}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Room'
                )}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
