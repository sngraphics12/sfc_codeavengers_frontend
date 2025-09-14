
import React, { useEffect, useState } from 'react';
import { Event } from '../../types';
import { getEventsByOrganizer } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';

const OrganizerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrganizerEvents = async () => {
      if (user) {
        setLoading(true);
        const organizerEvents = await getEventsByOrganizer(user.id);
        setEvents(organizerEvents);
        setLoading(false);
      }
    };
    fetchOrganizerEvents();
  }, [user]);

  if (loading) return <Spinner />;
  
  if (!user) return null;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold mb-2">Welcome, {user.name}!</h1>
      <p className="text-text-secondary mb-8">Here's your organizer dashboard.</p>
      
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Events</h2>
        <button className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded">
          + Create New Event
        </button>
      </div>
      
      <div className="bg-surface p-6 rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-2">Title</th>
                <th className="p-2">Date</th>
                <th className="p-2">Status</th>
                <th className="p-2">Registrations</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.length > 0 ? events.map(event => (
                <tr key={event.id} className="border-b hover:bg-gray-50">
                  <td className="p-2 font-medium">{event.title}</td>
                  <td className="p-2">{new Date(event.date).toLocaleDateString()}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        event.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        event.status === 'Pending Approval' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                    }`}>{event.status}</span>
                  </td>
                  <td className="p-2">{event.bookedSeats} / {event.maxSeats}</td>
                  <td className="p-2 space-x-2">
                    <button className="text-primary hover:underline text-sm">View</button>
                    <button className="text-blue-600 hover:underline text-sm">Edit</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">You haven't created any events yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrganizerDashboard;
