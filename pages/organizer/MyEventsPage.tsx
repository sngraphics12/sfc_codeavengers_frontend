
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Event } from '../../types';
import { getEventsByOrganizer, updateEventStatus } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';

const MyEventsPage: React.FC = () => {
    const { user } = useAuth();
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        if (!user) return;
        setLoading(true);
        const data = await getEventsByOrganizer(user.id);
        setEvents(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const handleCancelEvent = async (eventId: number) => {
        if (window.confirm('Are you sure you want to cancel this event? This will notify participants.')) {
            await updateEventStatus(eventId, 'Cancelled');
            fetchData();
        }
    };
    
    if(loading) return <Spinner />;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">My Events</h1>
                 <Link to="/organizer/events/create" className="bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-dark transition-colors">
                    + Create Event
                </Link>
            </div>

            <div className="bg-surface p-6 rounded-lg shadow-lg">
                 {loading ? <Spinner /> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b bg-gray-50">
                                    <th className="p-3 font-semibold">Event Title</th>
                                    <th className="p-3 font-semibold">Date</th>
                                    <th className="p-3 font-semibold">Status</th>
                                    <th className="p-3 font-semibold">Registrations</th>
                                    <th className="p-3 font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {events.map(event => (
                                    <tr key={event.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-medium">{event.title}</td>
                                        <td className="p-3">{new Date(event.date).toLocaleDateString()}</td>
                                        <td className="p-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                            event.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                            event.status === 'Pending Approval' ? 'bg-yellow-100 text-yellow-800' :
                                            event.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                                            'bg-red-100 text-red-800'
                                        }`}>{event.status}</span></td>
                                        <td className="p-3">{event.bookedSeats} / {event.maxSeats}</td>
                                        <td className="p-3 space-x-3 text-sm">
                                            <Link to={`/organizer/events/manage/${event.id}`} className="text-primary hover:underline font-medium">Manage</Link>
                                            <Link to={`/organizer/events/edit/${event.id}`} className="text-blue-600 hover:underline font-medium">Edit</Link>
                                            {event.status === 'Approved' && (
                                                 <button onClick={() => handleCancelEvent(event.id)} className="text-red-600 hover:underline font-medium">Cancel</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyEventsPage;
