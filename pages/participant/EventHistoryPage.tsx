
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Event, Registration } from '../../types';
import { getEvents, getRegistrations, submitFeedback } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';

type RegisteredEvent = Registration & { event: Event | undefined };

const EventHistoryPage: React.FC = () => {
    const { user } = useAuth();
    const [pastRegistrations, setPastRegistrations] = useState<RegisteredEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [selectedReg, setSelectedReg] = useState<RegisteredEvent | null>(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const fetchData = async () => {
        if (!user) return;
        setLoading(true);
        // FIX: getRegistrations expects 0 arguments. It gets the current user's registrations from the auth token.
        const [regsData, eventsData] = await Promise.all([
            getRegistrations(),
            getEvents()
        ]);
        
        const pastRegs = regsData
            .map(reg => ({...reg, event: eventsData.find(e => e.id === reg.eventId)}))
            .filter(reg => reg.event && new Date(reg.event.date) < new Date())
            .sort((a,b) => new Date(b.event!.date).getTime() - new Date(a.event!.date).getTime());
        
        setPastRegistrations(pastRegs);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [user]);
    
    const openFeedbackModal = (registration: RegisteredEvent) => {
        setSelectedReg(registration);
        setRating(registration.feedback?.rating || 0);
        setComment(registration.feedback?.comment || '');
        setShowFeedbackModal(true);
    };

    const handleFeedbackSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedReg || rating === 0) {
            alert("Please provide a star rating.");
            return;
        }
        await submitFeedback(selectedReg.registrationId, rating, comment);
        setShowFeedbackModal(false);
        fetchData(); // Refresh data to show updated feedback status
    };

    const StarRating = () => (
        <div className="flex justify-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <svg key={star} onClick={() => setRating(star)} className={`w-8 h-8 cursor-pointer ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            ))}
        </div>
    );

    if (loading) return <Spinner />;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Event History</h1>
            <div className="bg-surface p-6 rounded-lg shadow-lg">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b bg-gray-50"><th className="p-3">Event</th><th className="p-3">Date</th><th className="p-3">Attendance</th><th className="p-3">Feedback</th></tr>
                        </thead>
                        <tbody>
                            {pastRegistrations.map(reg => (
                                <tr key={reg.registrationId} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">
                                         <Link to={`/events/${reg.event!.id}`} className="hover:text-primary hover:underline">
                                            {reg.event!.title}
                                        </Link>
                                    </td>
                                    <td className="p-3">{new Date(reg.event!.date).toLocaleDateString()}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${reg.attended ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {reg.attended ? 'Attended' : 'Not Attended'}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        {reg.attended ? (
                                            reg.feedback ? 
                                            (<span className="text-sm text-green-600 font-medium">Submitted</span>) :
                                            (<button onClick={() => openFeedbackModal(reg)} className="bg-secondary text-white font-bold py-1 px-3 text-sm rounded-md hover:bg-emerald-600 transition-colors">Submit Feedback</button>)
                                        ) : (
                                            <span className="text-sm text-gray-400">-</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Feedback Modal */}
            {showFeedbackModal && selectedReg && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-lg">
                        <h3 className="text-2xl font-bold mb-2 text-center">Feedback for {selectedReg.event!.title}</h3>
                        <p className="text-center text-text-secondary mb-6">Your feedback helps organizers improve!</p>
                        <form onSubmit={handleFeedbackSubmit} className="space-y-6">
                           <StarRating />
                           <div>
                                <label htmlFor="comment" className="block text-sm font-medium text-text-primary mb-1">Comments (optional)</label>
                                <textarea id="comment" value={comment} onChange={e => setComment(e.target.value)} rows={4} className="w-full p-2 border rounded-md"></textarea>
                           </div>
                            <div className="flex justify-end gap-4 pt-4">
                                <button type="button" onClick={() => setShowFeedbackModal(false)} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark">Submit</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EventHistoryPage;
