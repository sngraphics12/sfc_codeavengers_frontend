
export enum Role {
  VISITOR = 'visitor',
  PARTICIPANT = 'participant',
  ORGANIZER = 'organizer',
  ADMIN = 'admin',
}

export interface User {
  id: number;
  email: string;
  role: Role;
  name: string;
  department?: string;
  enrollmentNo?: string;
  phone?: string;
  favoriteMediaIds?: number[];
  favoriteEventIds?: number[];
}

export interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  category: 'Technical' | 'Cultural' | 'Sports' | 'Workshop' | 'Seminar';
  organizerId: number;
  organizerName: string;
  bannerImage: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected' | 'Completed' | 'Cancelled';
  maxSeats: number;
  bookedSeats: number;
  cancellationCutoffDays?: number;
}

export interface Registration {
    registrationId: number;
    eventId: number;
    studentId: number;
    registeredOn: string;
    status: 'confirmed' | 'cancelled' | 'waitlist';
    attended: boolean;
    feedback?: {
        rating: number;
        comment: string;
    };
    certificateFeePaid?: boolean;
}

export interface Media {
    id: number;
    eventId: number;
    type: 'image' | 'video';
    url: string;
    caption: string;
    uploadedBy: number;
}