
import React, { useEffect, useState } from 'react';
import { Event } from '../../types';
import { getEventsByOrganizer } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';
import StatCard from '../../components/admin/StatCard';
import { ICONS } from '../../constants';
import { Link } from 'react-router-dom';

const OrganizerDashboardPage: React.FC = () => {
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

  if (loading || !user) return <Spinner />;

  const upcomingEvents = events
    .filter(e => new Date(e.date) >= new Date() && e.status !== 'Completed' && e.status !== 'Cancelled')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);
  
  const stats = {
      totalEvents: events.length,
      pendingEvents: events.filter(e => e.status === 'Pending Approval').length,
      totalRegistrations: events.reduce((acc, event) => acc + event.bookedSeats, 0)
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">Welcome, {user.name}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="My Events" value={stats.totalEvents} icon={ICONS.admin_events} color="#4f46e5" />
        <StatCard title="Total Registrations" value={stats.totalRegistrations} icon={ICONS.admin_users} color="#10b981" />
        <StatCard title="Pending Approval" value={stats.pendingEvents} icon={ICONS.calendar} color="#f59e0b" />
      </div>
      
      <div className="bg-surface p-6 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Upcoming Events</h3>
            <Link to="/organizer/events" className="text-primary font-semibold hover:underline text-sm">
                View All &rarr;
            </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b bg-gray-50"><th className="p-3 font-semibold">Event</th><th className="p-3 font-semibold">Date</th><th className="p-3 font-semibold">Status</th><th className="p-3 font-semibold">Registrations</th></tr>
            </thead>
            <tbody>
              {upcomingEvents.length > 0 ? upcomingEvents.map(event => (
                <tr key={event.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-medium">{event.title}</td>
                  <td className="p-3">{new Date(event.date).toLocaleDateString()}</td>
                  <td className="p-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        event.status === 'Approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>{event.status}</span></td>
                  <td className="p-3">{event.bookedSeats} / {event.maxSeats}</td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="p-4 text-center text-gray-500">You have no upcoming events.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrganizerDashboardPage;
