
import React, { useState, useEffect } from 'react';
import { Event } from '../../types';
import { getEvents, updateEventStatus } from '../../services/api';
import Spinner from '../../components/Spinner';

const EventManagementPage: React.FC = () => {
    const [events, setEvents] = useState<Event[]>([]);
    const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
    const [statusFilter, setStatusFilter] = useState('All');
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        const data = await getEvents();
        setEvents(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (statusFilter === 'All') {
            setFilteredEvents(events);
        } else {
            setFilteredEvents(events.filter(e => e.status === statusFilter));
        }
    }, [statusFilter, events]);
    
    const handleStatusChange = async (eventId: number, status: Event['status']) => {
        await updateEventStatus(eventId, status);
        fetchData();
    };

    const eventStatuses: Event['status'][] = ['Pending Approval', 'Approved', 'Rejected', 'Completed', 'Cancelled'];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Event Management</h1>

            <div className="bg-surface p-6 rounded-lg shadow-lg">
                <div className="flex items-center mb-4">
                    <label htmlFor="statusFilter" className="mr-2 font-medium">Filter by status:</label>
                    <select id="statusFilter" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary">
                        <option value="All">All</option>
                        {eventStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                    </select>
                </div>

                {loading ? <Spinner /> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b bg-gray-50">
                                    <th className="p-3 font-semibold">Event Title</th>
                                    <th className="p-3 font-semibold">Organizer</th>
                                    <th className="p-3 font-semibold">Date</th>
                                    <th className="p-3 font-semibold">Status</th>
                                    <th className="p-3 font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEvents.map(event => (
                                    <tr key={event.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-medium">{event.title}</td>
                                        <td className="p-3">{event.organizerName}</td>
                                        <td className="p-3">{new Date(event.date).toLocaleDateString()}</td>
                                        <td className="p-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                            event.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                            event.status === 'Pending Approval' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-red-100 text-red-800'
                                        }`}>{event.status}</span></td>
                                        <td className="p-3 space-x-2">
                                            {event.status === 'Pending Approval' && (
                                                <>
                                                 <button onClick={() => handleStatusChange(event.id, 'Approved')} className="px-3 py-1 bg-green-500 text-white text-xs rounded-md hover:bg-green-600">Approve</button>
                                                 <button onClick={() => handleStatusChange(event.id, 'Rejected')} className="px-3 py-1 bg-red-500 text-white text-xs rounded-md hover:bg-red-600">Reject</button>
                                                </>
                                            )}
                                             {event.status === 'Approved' && (
                                                <button onClick={() => handleStatusChange(event.id, 'Cancelled')} className="px-3 py-1 bg-gray-500 text-white text-xs rounded-md hover:bg-gray-600">Cancel</button>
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

export default EventManagementPage;
