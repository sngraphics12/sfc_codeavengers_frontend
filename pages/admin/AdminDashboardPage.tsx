
import React, { useEffect, useState } from 'react';
import { Event, Role } from '../../types';
import { getAdminDashboardStats, getEvents, updateEventStatus } from '../../services/api';
import Spinner from '../../components/Spinner';
import StatCard from '../../components/admin/StatCard';
import { ICONS } from '../../constants';

type Stats = {
    usersByRole: Record<Role, number>;
    eventsByStatus: Record<Event['status'], number>;
};

const AdminDashboardPage: React.FC = () => {
    const [stats, setStats] = useState<Stats | null>(null);
    const [pendingEvents, setPendingEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        const [statsData, allEvents] = await Promise.all([
            getAdminDashboardStats(),
            getEvents()
        ]);
        setStats(statsData);
        setPendingEvents(allEvents.filter(e => e.status === 'Pending Approval'));
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);
    
    const handleEventStatusChange = async (eventId: number, status: 'Approved' | 'Rejected') => {
        await updateEventStatus(eventId, status);
        fetchData(); // Refresh data
    };

    if (loading) return <Spinner />;
    if (!stats) return <p>Could not load dashboard data.</p>;

    const totalUsers = Object.values(stats.usersByRole).reduce((a, b) => a + b, 0);
    const totalEvents = Object.values(stats.eventsByStatus).reduce((a, b) => a + b, 0);

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Users" value={totalUsers} icon={ICONS.admin_users} color="#4f46e5" />
                <StatCard title="Total Events" value={totalEvents} icon={ICONS.admin_events} color="#10b981" />
                <StatCard title="Pending Events" value={stats.eventsByStatus['Pending Approval'] || 0} icon={ICONS.calendar} color="#f59e0b" />
                <StatCard title="Approved Events" value={stats.eventsByStatus['Approved'] || 0} icon={ICONS.calendar} color="#22c55e" />
            </div>

            <div className="bg-surface p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-bold mb-4">Events Pending Approval</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b bg-gray-50"><th className="p-3 font-semibold">Event</th><th className="p-3 font-semibold">Organizer</th><th className="p-3 font-semibold">Date</th><th className="p-3 font-semibold">Actions</th></tr>
                        </thead>
                        <tbody>
                            {pendingEvents.length > 0 ? pendingEvents.map(event => (
                                <tr key={event.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3">{event.title}</td>
                                    <td className="p-3">{event.organizerName}</td>
                                    <td className="p-3">{new Date(event.date).toLocaleDateString()}</td>
                                    <td className="p-3 space-x-2">
                                        <button onClick={() => handleEventStatusChange(event.id, 'Approved')} className="px-3 py-1 bg-green-500 text-white text-xs rounded-md hover:bg-green-600 transition-colors">Approve</button>
                                        <button onClick={() => handleEventStatusChange(event.id, 'Rejected')} className="px-3 py-1 bg-red-500 text-white text-xs rounded-md hover:bg-red-600 transition-colors">Reject</button>
                                    </td>
                                </tr>
                            )) : <tr><td colSpan={4} className="p-4 text-center text-gray-500">No pending events.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboardPage;
