
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getEventById, updateEvent } from '../../services/api';
import { Event } from '../../types';
import Spinner from '../../components/Spinner';

const EditEventPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [eventData, setEventData] = useState<Event | null>(null);

    useEffect(() => {
        const fetchEvent = async () => {
            if (!id) {
                navigate('/organizer/events');
                return;
            }
            setLoading(true);
            const event = await getEventById(parseInt(id, 10));
            if (event && event.organizerId === user?.id) {
                setEventData(event);
            } else {
                setError('Event not found or you do not have permission to edit it.');
            }
            setLoading(false);
        };
        fetchEvent();
    }, [id, user, navigate]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        if (!eventData) return;
        const { name, value } = e.target;
        setEventData({ ...eventData, [name]: name === 'maxSeats' ? parseInt(value, 10) : value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!eventData) return;
        setLoading(true);
        setError('');
        try {
            await updateEvent(eventData.id, eventData);
            alert('Event updated successfully!');
            navigate('/organizer/events');
        } catch (err) {
            setError('Failed to update event. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary";
    
    if (loading || !eventData) return <Spinner />;
    if (error) return <p className="text-red-500">{error}</p>

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Edit Event</h1>
            <div className="bg-surface p-8 rounded-lg shadow-lg">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Form fields are identical to CreateEventPage, but populated with eventData */}
                     <div>
                        <label htmlFor="title" className="block text-sm font-medium text-text-primary">Event Title</label>
                        <input type="text" name="title" id="title" value={eventData.title} onChange={handleChange} className={inputClass} required />
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-text-primary">Description</label>
                        <textarea name="description" id="description" value={eventData.description} onChange={handleChange} rows={4} className={inputClass} required></textarea>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                            <label htmlFor="date" className="block text-sm font-medium text-text-primary">Date</label>
                            <input type="date" name="date" id="date" value={new Date(eventData.date).toISOString().substring(0, 10)} onChange={handleChange} className={inputClass} required />
                        </div>
                        <div>
                            <label htmlFor="time" className="block text-sm font-medium text-text-primary">Time</label>
                            <input type="time" name="time" id="time" value={eventData.time} onChange={handleChange} className={inputClass} required />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                            <label htmlFor="venue" className="block text-sm font-medium text-text-primary">Venue</label>
                            <input type="text" name="venue" id="venue" value={eventData.venue} onChange={handleChange} className={inputClass} required />
                        </div>
                         <div>
                            <label htmlFor="category" className="block text-sm font-medium text-text-primary">Category</label>
                            <select name="category" id="category" value={eventData.category} onChange={handleChange} className={inputClass + ' bg-white'}>
                                <option>Technical</option><option>Cultural</option><option>Sports</option><option>Workshop</option><option>Seminar</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="maxSeats" className="block text-sm font-medium text-text-primary">Maximum Seats</label>
                        <input type="number" name="maxSeats" id="maxSeats" value={eventData.maxSeats} onChange={handleChange} className={inputClass} min="1" required />
                    </div>
                    
                    <div className="text-right">
                        <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark disabled:bg-gray-400">
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditEventPage;
