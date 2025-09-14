import { User, Event, Registration, Media, Role } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

interface ApiRequestOptions extends RequestInit {
  headers?: Record<string, string>;
  body?: any;
}

// A helper function to make authenticated API requests
const apiRequest = async (endpoint: string, options: ApiRequestOptions = {}) => {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If the body is an object, stringify it
  const config: RequestInit = {
    method: options.method || 'GET',
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : null,
  };
  if(config.method === 'GET' || config.method === 'HEAD') {
    delete config.body;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }
  
  // For 204 No Content response
  if (response.status === 204) {
      return null;
  }
  
  return response.json();
};

// --- AUTH ---
export const apiLogin = async (email: string, pass: string): Promise<{ token: string; user: User } | null> => {
  try {
    return await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password: pass },
    });
  } catch (error) {
    console.error("Login failed:", error);
    return null;
  }
};

export const apiRegister = async (name: string, email: string, pass: string, enrollmentNo: string, phone: string, department: string): Promise<{ token: string; user: User } | null> => {
  try {
     return await apiRequest('/auth/register', {
        method: 'POST',
        body: { name, email, password: pass, enrollmentNo, phone, department }
     });
  } catch(error) {
    console.error("Registration failed:", error);
    return null;
  }
};

export const getMe = async (): Promise<User | null> => {
    try {
        return await apiRequest('/auth/me');
    } catch (error) {
        console.error("Failed to fetch user:", error);
        return null;
    }
}


// --- USER ---
export const updateUserProfile = async (userId: number, data: Partial<User> & { currentPassword?: string; newPassword?: string }): Promise<User | null> => {
    return apiRequest(`/users/${userId}/profile`, {
        method: 'PUT',
        body: data
    });
};

export const toggleFavoriteMedia = async (userId: number, mediaId: number): Promise<User | null> => {
    return apiRequest(`/users/favorites/media`, {
        method: 'POST',
        body: { mediaId }
    });
};

export const getFavoriteMedia = async (): Promise<Media[]> => {
    return apiRequest(`/users/favorites/media`);
};

export const toggleFavoriteEvent = async (userId: number, eventId: number): Promise<User | null> => {
    return apiRequest(`/users/favorites/events`, {
        method: 'POST',
        body: { eventId }
    });
};

export const getFavoriteEvents = async (): Promise<Event[]> => {
    return apiRequest(`/users/favorites/events`);
};


// --- EVENTS ---
export const getEvents = async (): Promise<Event[]> => {
    return apiRequest('/events');
};

export const getEventById = async (id: number): Promise<Event | null> => {
    return apiRequest(`/events/${id}`);
};

// FIX: Removed the unused `organizer` parameter. The backend identifies the organizer via the auth token.
export const createEvent = async (eventData: Omit<Event, 'id' | 'status' | 'bookedSeats' | 'organizerName' | 'organizerId'>): Promise<Event> => {
    return apiRequest('/events', {
        method: 'POST',
        body: eventData,
    });
};

export const updateEvent = async (eventId: number, data: Partial<Event>): Promise<Event | null> => {
    return apiRequest(`/events/${eventId}`, {
        method: 'PUT',
        body: data,
    });
};

// --- REGISTRATIONS ---
export const getRegistrations = async (): Promise<Registration[]> => {
    return apiRequest(`/registrations/my-registrations`);
};

export const registerForEvent = async (studentId: number, eventId: number): Promise<Registration> => {
    return apiRequest('/registrations', {
        method: 'POST',
        body: { eventId }
    });
};

export const cancelRegistration = async (registrationId: number): Promise<Registration | null> => {
    return apiRequest(`/registrations/${registrationId}`, {
        method: 'DELETE'
    });
};

export const submitFeedback = async (registrationId: number, rating: number, comment: string): Promise<Registration | null> => {
    return apiRequest(`/registrations/${registrationId}/feedback`, {
        method: 'POST',
        body: { rating, comment }
    });
};

export const payForCertificate = async (registrationId: number): Promise<Registration | null> => {
    return apiRequest(`/registrations/${registrationId}/pay-certificate`, {
        method: 'POST'
    });
};


// --- MEDIA ---
export const getMedia = async (): Promise<Media[]> => {
    return apiRequest('/media');
};

export const addMedia = async (eventId: number, caption: string, uploadedBy: number, fileData: string): Promise<Media> => {
    return apiRequest('/media', {
        method: 'POST',
        body: { eventId, caption, fileData }
    });
}

// --- ANNOUNCEMENTS ---
export const getAnnouncements = async () => {
    return apiRequest('/announcements');
};


// --- ORGANIZER ---
export const getEventsByOrganizer = async (organizerId: number): Promise<Event[]> => {
    return apiRequest(`/events/organizer/${organizerId}`);
};

export const getRegistrationsByEvent = async (eventId: number): Promise<(Registration & { participant: User | undefined })[]> => {
    return apiRequest(`/events/${eventId}/registrations`);
};

export const markAttendance = async(registrationId: number, attended: boolean): Promise<Registration | null> => {
    return apiRequest(`/registrations/${registrationId}/attendance`, {
        method: 'PUT',
        body: { attended }
    });
};


// --- ADMIN ---
export const getAdminDashboardStats = async () => {
    return apiRequest('/admin/stats');
};

export const getUsers = async (): Promise<User[]> => {
    return apiRequest('/admin/users');
};

// FIX: Imported `Role` type to resolve TypeScript error.
export const updateUserRole = async (userId: number, role: Role): Promise<User | null> => {
    return apiRequest(`/admin/users/${userId}/role`, {
        method: 'PUT',
        body: { role }
    });
};

export const deleteUser = async (userId: number): Promise<boolean> => {
    await apiRequest(`/admin/users/${userId}`, { method: 'DELETE' });
    return true; // If no error, assume success
};

export const createOrganizer = async (name: string, email: string, pass: string): Promise<User | null> => {
    return apiRequest('/admin/organizers', {
        method: 'POST',
        body: { name, email, password: pass }
    });
};

export const updateEventStatus = async (eventId: number, status: Event['status']): Promise<Event | null> => {
    return apiRequest(`/admin/events/${eventId}/status`, {
        method: 'PUT',
        body: { status }
    });
};

export const createAnnouncement = async (title: string, message: string, target: string) => {
    return apiRequest('/admin/announcements', {
        method: 'POST',
        body: { title, message, targetRole: target }
    });
};