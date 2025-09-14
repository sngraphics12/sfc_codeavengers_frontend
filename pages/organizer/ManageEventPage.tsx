import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Event, Registration, User } from '../../types';
import { getEventById, getRegistrationsByEvent, markAttendance } from '../../services/api';
import Spinner from '../../components/Spinner';
import { ICONS } from '../../constants';

type RegistrationWithUser = Registration & { participant: User | undefined };

const StarRatingDisplay: React.FC<{ rating: number }> = ({ rating }) => (
    <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
            <svg key={star} className={`w-5 h-5 ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
        ))}
    </div>
);

const ManageEventPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [event, setEvent] = useState<Event | null>(null);
    const [registrations, setRegistrations] = useState<RegistrationWithUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('participants');

    const fetchData = async () => {
        if (!id) return;
        setLoading(true);
        const [eventData, regsData] = await Promise.all([
            getEventById(parseInt(id, 10)),
            getRegistrationsByEvent(parseInt(id, 10)),
        ]);
        setEvent(eventData);
        setRegistrations(regsData);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const handleAttendanceChange = async (regId: number, attended: boolean) => {
        const originalRegistrations = [...registrations];
        // Optimistic UI update
        setRegistrations(regs => regs.map(r => r.registrationId === regId ? {...r, attended} : r));
        const result = await markAttendance(regId, attended);
        if (!result) {
            // Revert on failure
            setRegistrations(originalRegistrations);
            alert('Failed to update attendance.');
        }
    };
    
    if (loading) return <Spinner />;
    if (!event) return <p className="text-red-500">Event not found.</p>;

    const TabButton: React.FC<{tabName: string; children: React.ReactNode}> = ({tabName, children}) => (
         <button onClick={() => setActiveTab(tabName)} className={`px-4 py-2 text-sm font-medium rounded-md flex items-center gap-2 ${activeTab === tabName ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-200'}`}>
            {children}
        </button>
    );

    const renderContent = () => {
        switch(activeTab) {
            case 'participants': return (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead><tr className="border-b bg-gray-50"><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Registered On</th><th className="p-3">Status</th></tr></thead>
                        <tbody>
                            {registrations.map(reg => (
                                <tr key={reg.registrationId} className="border-b hover:bg-gray-50"><td className="p-3">{reg.participant?.name}</td><td className="p-3">{reg.participant?.email}</td><td className="p-3">{new Date(reg.registeredOn).toLocaleDateString()}</td><td className="p-3 capitalize">{reg.status}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
            case 'attendance': return (
                 <div className="overflow-x-auto">
                    <p className="text-sm text-gray-500 mb-4">Click the toggle to mark a participant as attended. Changes are saved automatically.</p>
                    <table className="w-full text-left">
                         <thead><tr className="border-b bg-gray-50"><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3 text-center">Attended</th></tr></thead>
                         <tbody>
                            {registrations.map(reg => (
                                <tr key={reg.registrationId} className="border-b hover:bg-gray-50">
                                    <td className="p-3">{reg.participant?.name}</td>
                                    <td className="p-3">{reg.participant?.email}</td>
                                    <td className="p-3 text-center">
                                        <label htmlFor={`att-${reg.registrationId}`} className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" id={`att-${reg.registrationId}`} className="sr-only peer" checked={reg.attended} onChange={(e) => handleAttendanceChange(reg.registrationId, e.target.checked)} />
                                            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
            );
             case 'feedback': 
                const feedbacks = registrations.filter(r => r.feedback);
                const avgRating = feedbacks.length > 0 ? feedbacks.reduce((acc, curr) => acc + curr.feedback!.rating, 0) / feedbacks.length : 0;
                return (
                    <div>
                        {feedbacks.length > 0 ? (
                            <>
                                <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg mb-6">
                                    <h3 className="font-bold text-lg">Average Rating: {avgRating.toFixed(1)} / 5.0</h3>
                                    <p className="text-sm">Based on {feedbacks.length} submitted review(s).</p>
                                </div>
                                <div className="space-y-4">
                                    {feedbacks.map(fb => (
                                        <div key={fb.registrationId} className="p-4 border rounded-md">
                                            <StarRatingDisplay rating={fb.feedback!.rating} />
                                            <p className="text-text-secondary mt-2 italic">"{fb.feedback!.comment}"</p>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <p className="text-center text-gray-500 py-8">No feedback has been submitted for this event yet.</p>
                        )}
                    </div>
                );
            case 'certificates': return (
                <div>
                    <h3 className="font-semibold text-lg mb-2">Upload Certificates</h3>
                    <p className="text-sm text-gray-500 mb-4">Upload certificate files (e.g., PDF) for participants who attended the event. This feature is simulated.</p>
                    <button className="bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-dark">Upload Files</button>
                </div>
            );
             case 'announcements': return (
                <div>
                    <h3 className="font-semibold text-lg mb-2">Send Announcement to Participants</h3>
                    <p className="text-sm text-gray-500 mb-4">This message will be sent to all confirmed participants of this event.</p>
                    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert('Announcement sent (simulated).')}}>
                        <textarea placeholder="Your message..." rows={5} className="w-full p-2 border rounded-md" required></textarea>
                        <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-dark">Send Message</button>
                    </form>
                </div>
            );
            default: return null;
        }
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Manage: {event.title}</h1>
            <div className="bg-surface p-6 rounded-lg shadow-lg">
                <div className="flex flex-wrap gap-2 border-b pb-4 mb-6">
                    <TabButton tabName="participants">{React.cloneElement(ICONS.users, { className: 'h-5 w-5' })} Participants ({registrations.length})</TabButton>
                    <TabButton tabName="attendance">{React.cloneElement(ICONS.profile, { className: 'h-5 w-5' })} Attendance</TabButton>
                    <TabButton tabName="feedback">{React.cloneElement(ICONS.feedback, { className: 'h-5 w-5' })} Feedback</TabButton>
                    <TabButton tabName="certificates">{React.cloneElement(ICONS.certificate, { className: 'h-5 w-5' })} Certificates</TabButton>
                    <TabButton tabName="announcements">{React.cloneElement(ICONS.admin_announcement, { className: 'h-5 w-5' })} Announcements</TabButton>
                </div>
                <div>{renderContent()}</div>
            </div>
        </div>
    );
};

export default ManageEventPage;