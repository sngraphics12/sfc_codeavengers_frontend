
import React, { useEffect, useState } from 'react';
import { Event, User } from '../../types';
import { getEvents, getUsers, updateEventStatus, updateUserRole } from '../../services/api';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    const usersData = await getUsers();
    const eventsData = await getEvents();
    setUsers(usersData);
    setEvents(eventsData);
    setLoading(false);
  };
  
  useEffect(() => {
    fetchData();
  }, []);

  const handleEventStatusChange = async (eventId: number, status: 'Approved' | 'Rejected') => {
    await updateEventStatus(eventId, status);
    fetchData(); // Refresh data
  };

  const pendingEvents = events.filter(e => e.status === 'Pending Approval');

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface p-6 rounded-lg shadow-md"><h3 className="text-lg font-semibold">Total Users</h3><p className="text-3xl font-bold text-primary">{users.length}</p></div>
        <div className="bg-surface p-6 rounded-lg shadow-md"><h3 className="text-lg font-semibold">Total Events</h3><p className="text-3xl font-bold text-primary">{events.length}</p></div>
        <div className="bg-surface p-6 rounded-lg shadow-md"><h3 className="text-lg font-semibold">Pending Approval</h3><p className="text-3xl font-bold text-yellow-500">{pendingEvents.length}</p></div>
      </div>

      {/* Pending Events */}
      <div className="bg-surface p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">Events Pending Approval</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="border-b"><th className="p-2">Event</th><th className="p-2">Organizer</th><th className="p-2">Date</th><th className="p-2">Actions</th></tr></thead>
            <tbody>
              {pendingEvents.length > 0 ? pendingEvents.map(event => (
                <tr key={event.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">{event.title}</td>
                  <td className="p-2">{event.organizerName}</td>
                  <td className="p-2">{new Date(event.date).toLocaleDateString()}</td>
                  <td className="p-2 space-x-2">
                    <button onClick={() => handleEventStatusChange(event.id, 'Approved')} className="px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600">Approve</button>
                    <button onClick={() => handleEventStatusChange(event.id, 'Rejected')} className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600">Reject</button>
                  </td>
                </tr>
              )) : <tr><td colSpan={4} className="p-4 text-center text-gray-500">No pending events.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      
       {/* User Management */}
      <div className="bg-surface p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">User Management</h3>
         <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead><tr className="border-b"><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Role</th></tr></thead>
                <tbody>
                {users.map(user => (
                    <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{user.name}</td>
                    <td className="p-2">{user.email}</td>
                    <td className="p-2 capitalize">{user.role}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
