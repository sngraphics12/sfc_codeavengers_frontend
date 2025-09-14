
import React, { useEffect, useState } from 'react';
import { Event, Registration } from '../../types';
import { getEvents, getRegistrations, getAnnouncements } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';
import { Link } from 'react-router-dom';
import { ICONS } from '../../constants';

interface Announcement {
    id: number;
    title: string;
    message: string;
    date: string;
}

type RegisteredEvent = Registration & { event: Event | undefined };

const ParticipantDashboardPage: React.FC = () => {
    const { user } = useAuth();
    const [registeredEvents, setRegisteredEvents] = useState<RegisteredEvent[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            setLoading(true);
            // FIX: getRegistrations expects 0 arguments. It gets the current user's registrations from the auth token.
            const [regsData, eventsData, announcementsData] = await Promise.all([
                getRegistrations(),
                getEvents(),
                getAnnouncements()
            ]);
            
            const upcomingRegs = regsData
                .map(reg => ({
                    ...reg,
                    event: eventsData.find(e => e.id === reg.eventId)
                }))
                .filter(reg => reg.event && new Date(reg.event.date) >= new Date() && reg.status === 'confirmed')
                .sort((a,b) => new Date(a.event!.date).getTime() - new Date(b.event!.date).getTime());
            
            setRegisteredEvents(upcomingRegs);
            setAnnouncements(announcementsData.slice(0, 3)); // Show latest 3
            setLoading(false);
        };
        fetchData();
    }, [user]);

    if (loading || !user) return <Spinner />;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">Welcome, {user.name}!</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-surface p-6 rounded-lg shadow-lg">
                    <div className="flex justify-between items-center mb-4">
                         <h2 className="text-xl font-bold">My Upcoming Events</h2>
                         <Link to="/participant/registrations" className="text-primary font-semibold hover:underline text-sm">
                            View All &rarr;
                        </Link>
                    </div>
                    <div className="space-y-4">
                        {registeredEvents.length > 0 ? registeredEvents.map(({event}) => event && (
                            <div key={event.id} className="p-4 border rounded-lg flex items-center justify-between hover:bg-gray-50">
                                <div>
                                    <p className="font-bold text-text-primary">{event.title}</p>
                                    <p className="text-sm text-text-secondary flex items-center mt-1">
                                        {ICONS.calendar} {new Date(event.date).toLocaleDateString()}
                                    </p>
                                </div>
                                <Link to={`/events/${event.id}`} className="px-3 py-1 text-sm bg-primary text-white rounded-md hover:bg-primary-dark">View</Link>
                            </div>
                        )) : (
                             <p className="text-center text-gray-500 py-4">You have no upcoming registered events. <Link to="/events" className="text-primary font-semibold hover:underline">Explore events</Link> now!</p>
                        )}
                    </div>
                </div>
                <div className="lg:col-span-1 bg-surface p-6 rounded-lg shadow-lg h-fit">
                    <h2 className="text-xl font-bold mb-4">Announcements</h2>
                     <div className="space-y-4">
                        {announcements.map(item => (
                            <div key={item.id} className="border-b pb-2">
                                <h3 className="font-semibold text-text-primary">{item.title}</h3>
                                <p className="text-xs text-gray-400 mt-1">{new Date(item.date).toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ParticipantDashboardPage;
