
export interface Room {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  hostTimeZone: string;
  windowStart: Date | string;
  windowEnd: Date | string;
  granularityMinutes: number;
  finalizedSlot?: Date | string | null;
  isFinalized: boolean;
  isArchived: boolean;
  hostId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  expiresAt: Date | string;
}

export interface Participant {
  id: string;
  roomId: string;
  userId?: string | null;
  guestToken?: string | null;
  name: string;
  isHost: boolean;
  lastSeenAt: Date | string;
  createdAt: Date | string;
}

export interface AvailabilitySlot {
  id: string;
  roomId: string;
  participantId: string;
  slotStart: Date | string;
  slotEnd: Date | string;
  createdAt: Date | string;
}

export interface TimeSlot {
  start: Date;
  end: Date;
  count: number;
  participants: string[];
}

export interface DashboardMetrics {
  topOverlaps: TimeSlot[];
  totalParticipants: number;
  activeParticipants: number;
  conflicts: {
    slot: Date;
    unavailableParticipants: string[];
  }[];
}

export interface WebSocketMessage {
  type: 'availability_update' | 'participant_joined' | 'participant_left' | 'room_finalized' | 'presence_update';
  roomId: string;
  data: any;
  timestamp: number;
}
