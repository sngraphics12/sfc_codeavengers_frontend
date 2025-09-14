
import React, { useEffect, useState } from 'react';
import { Event, Registration } from '../../types';
import { getEvents, getRegistrations } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';
import { Link } from 'react-router-dom';

const ParticipantDashboard: React.FC = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        setLoading(true);
        // FIX: getRegistrations expects 0 arguments. It gets the current user's registrations from the auth token.
        const [regsData, eventsData] = await Promise.all([
            getRegistrations(),
            getEvents()
        ]);
        setRegistrations(regsData);
        setEvents(eventsData);
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);
  
  const getEventDetails = (eventId: number) => events.find(e => e.id === eventId);
  
  if(loading) return <Spinner />;

  if (!user) return null;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold mb-2">Welcome, {user.name}!</h1>
      <p className="text-text-secondary mb-8">Here's your participant dashboard.</p>

      {/* My Registrations */}
      <div className="bg-surface p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">My Registrations</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-2">Event</th>
                <th className="p-2">Date</th>
                <th className="p-2">Status</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.length > 0 ? registrations.map(reg => {
                const event = getEventDetails(reg.eventId);
                if (!event) return null;
                return (
                  <tr key={reg.registrationId} className="border-b hover:bg-gray-50">
                    <td className="p-2 font-medium">{event.title}</td>
                    <td className="p-2">{new Date(event.date).toLocaleDateString()}</td>
                    <td className="p-2 capitalize">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                           {reg.status}
                        </span>
                    </td>
                    <td className="p-2 space-x-2">
                       <Link to={`/events/${event.id}`} className="text-primary hover:underline text-sm">View Event</Link>
                       {reg.status === 'confirmed' && <button className="text-red-500 hover:underline text-sm">Cancel</button>}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                    <td colSpan={4} className="p-4 text-center text-gray-500">You have no event registrations.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ParticipantDashboard;
