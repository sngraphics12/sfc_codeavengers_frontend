
import React, { useEffect, useState } from 'react';
import { Event, Registration } from '../../types';
import { getEvents, getRegistrations, payForCertificate } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';

type RegisteredEvent = Registration & { event: Event | undefined };

const MyCertificatesPage: React.FC = () => {
    const { user } = useAuth();
    const [eligibleEvents, setEligibleEvents] = useState<RegisteredEvent[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        if (!user) return;
        setLoading(true);
        // FIX: getRegistrations expects 0 arguments. It gets the current user's registrations from the auth token.
        const [regsData, eventsData] = await Promise.all([
            getRegistrations(),
            getEvents()
        ]);
        
        const attendedRegs = regsData
            .map(reg => ({...reg, event: eventsData.find(e => e.id === reg.eventId)}))
            .filter(reg => reg.event && reg.attended)
            .sort((a,b) => new Date(b.event!.date).getTime() - new Date(a.event!.date).getTime());
        
        setEligibleEvents(attendedRegs);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const handlePayFee = async (registrationId: number) => {
        setLoading(true); // Use main loader for simplicity
        await payForCertificate(registrationId);
        alert("Payment successful! You can now download your certificate.");
        fetchData(); // Refresh list to update button state
    };
    
    const handleDownload = (eventName: string) => {
        alert(`Downloading certificate for ${eventName} (simulated).`);
    };

    if (loading) return <Spinner />;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">My Certificates</h1>
            <p className="text-text-secondary">Here are the events you attended for which certificates are available.</p>
            <div className="bg-surface p-6 rounded-lg shadow-lg">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b bg-gray-50"><th className="p-3">Event</th><th className="p-3">Date Attended</th><th className="p-3">Certificate Status</th><th className="p-3">Action</th></tr>
                        </thead>
                        <tbody>
                            {eligibleEvents.length > 0 ? eligibleEvents.map(reg => (
                                <tr key={reg.registrationId} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">{reg.event!.title}</td>
                                    <td className="p-3">{new Date(reg.event!.date).toLocaleDateString()}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${reg.certificateFeePaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {reg.certificateFeePaid ? 'Ready' : 'Payment Required'}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        {reg.certificateFeePaid ? (
                                            <button onClick={() => handleDownload(reg.event!.title)} className="bg-secondary text-white font-bold py-1 px-3 text-sm rounded-md hover:bg-emerald-600">Download</button>
                                        ) : (
                                             <button onClick={() => handlePayFee(reg.registrationId)} className="bg-primary text-white font-bold py-1 px-3 text-sm rounded-md hover:bg-primary-dark">Pay Fee</button>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan={4} className="p-4 text-center text-gray-500">You have no certificates available.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default MyCertificatesPage;
