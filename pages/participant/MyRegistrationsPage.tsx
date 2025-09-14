
import React, { useEffect, useState } from 'react';
import { Event, Registration } from '../../types';
import { getEvents, getRegistrations, cancelRegistration } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';
import { Link } from 'react-router-dom';

type RegisteredEvent = Registration & { event: Event | undefined };

const MyRegistrationsPage: React.FC = () => {
    const { user } = useAuth();
    const [allRegistrations, setAllRegistrations] = useState<RegisteredEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);

    const fetchData = async () => {
        if (!user) return;
        setLoading(true);
        // FIX: getRegistrations expects 0 arguments. It gets the current user's registrations from the auth token.
        const [regsData, eventsData] = await Promise.all([
            getRegistrations(),
            getEvents()
        ]);
        
        const combinedData = regsData
            .map(reg => ({
                ...reg,
                event: eventsData.find(e => e.id === reg.eventId)
            }))
            .filter(reg => reg.event) // Ensure event exists
            .sort((a,b) => new Date(b.event!.date).getTime() - new Date(a.event!.date).getTime());
        
        setAllRegistrations(combinedData);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [user]);
    
    const handleCancel = async (registrationId: number) => {
        if (window.confirm('Are you sure you want to cancel this registration?')) {
            await cancelRegistration(registrationId);
            fetchData(); // Refresh the list
        }
    };
    
    const showQrCode = (eventId: number) => {
        // In a real app, this would be a unique URL per registration.
        // Here we use a placeholder service with the event ID as a seed.
        setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=EventSphere-EventID-${eventId}-UserID-${user?.id}`);
    }

    if (loading) return <Spinner />;

    const upcomingRegistrations = allRegistrations.filter(r => new Date(r.event!.date) >= new Date() && r.status === 'confirmed');
    const otherRegistrations = allRegistrations.filter(r => new Date(r.event!.date) < new Date() || r.status !== 'confirmed');

    const canCancelRegistration = (event: Event): boolean => {
        if (typeof event.cancellationCutoffDays !== 'number') {
            return true; // If not set, cancellation is always allowed
        }
        const now = new Date();
        const eventDate = new Date(event.date);
        const cutoffDate = new Date(eventDate);
        cutoffDate.setDate(eventDate.getDate() - event.cancellationCutoffDays);
        
        return now <= cutoffDate;
    };


    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">My Registrations</h1>
            
            {/* Upcoming Registrations */}
            <div className="bg-surface p-6 rounded-lg shadow-lg">
                <h2 className="text-xl font-bold mb-4">Upcoming Events</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b bg-gray-50"><th className="p-3">Event</th><th className="p-3">Date</th><th className="p-3">Venue</th><th className="p-3">Actions</th></tr>
                        </thead>
                        <tbody>
                            {upcomingRegistrations.length > 0 ? upcomingRegistrations.map(reg => {
                                const event = reg.event!;
                                const canCancel = canCancelRegistration(event);
                                return (
                                <tr key={reg.registrationId} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">
                                        <Link to={`/events/${event.id}`} className="hover:text-primary hover:underline">
                                            {event.title}
                                        </Link>
                                    </td>
                                    <td className="p-3">{new Date(event.date).toLocaleDateString()}</td>
                                    <td className="p-3">{event.venue}</td>
                                    <td className="p-3 space-x-3 text-sm">
                                        <button onClick={() => showQrCode(reg.eventId)} className="text-secondary hover:underline font-medium">QR Code</button>
                                        {canCancel ? (
                                            <button onClick={() => handleCancel(reg.registrationId)} className="text-red-600 hover:underline font-medium">Cancel</button>
                                        ) : (
                                            <span className="text-gray-400 cursor-not-allowed" title={`Cancellation was only allowed up to ${event.cancellationCutoffDays} days before the event.`}>Cancellation Closed</span>
                                        )}
                                    </td>
                                </tr>
                            )}) : (
                                <tr><td colSpan={4} className="p-4 text-center text-gray-500">No upcoming registrations.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Past/Cancelled Registrations */}
            <div className="bg-surface p-6 rounded-lg shadow-lg">
                <h2 className="text-xl font-bold mb-4">Other Registrations</h2>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b bg-gray-50"><th className="p-3">Event</th><th className="p-3">Date</th><th className="p-3">Status</th></tr>
                        </thead>
                        <tbody>
                             {otherRegistrations.length > 0 ? otherRegistrations.map(reg => (
                                <tr key={reg.registrationId} className="border-b hover:bg-gray-50 text-gray-500">
                                    <td className="p-3 font-medium">
                                        <Link to={`/events/${reg.event!.id}`} className="hover:text-primary hover:underline">
                                           {reg.event!.title}
                                        </Link>
                                    </td>
                                    <td className="p-3">{new Date(reg.event!.date).toLocaleDateString()}</td>
                                    <td className="p-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${
                                        reg.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                    }`}>{reg.status}</span></td>
                                </tr>
                            )) : (
                                <tr><td colSpan={3} className="p-4 text-center text-gray-500">No other registration history.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            {/* QR Code Modal */}
            {qrCodeUrl && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50" onClick={() => setQrCodeUrl(null)}>
                    <div className="bg-white p-8 rounded-lg shadow-2xl text-center" onClick={e => e.stopPropagation()}>
                        <h3 className="text-2xl font-bold mb-4">Event Check-in</h3>
                        <p className="text-text-secondary mb-4">Show this QR code to the organizer.</p>
                        <img src={qrCodeUrl} alt="Your QR Code" className="mx-auto" />
                         <button onClick={() => setQrCodeUrl(null)} className="mt-6 bg-primary text-white font-bold py-2 px-6 rounded-md hover:bg-primary-dark">Close</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyRegistrationsPage;
