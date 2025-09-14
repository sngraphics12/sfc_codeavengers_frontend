import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { createEvent } from '../../services/api';
import { Event } from '../../types';

const CreateEventPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [eventData, setEventData] = useState({
        title: '',
        description: '',
        date: '',
        time: '',
        venue: '',
        category: 'Technical' as Event['category'],
        maxSeats: 50,
        bannerImage: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setEventData(prev => ({ ...prev, [name]: name === 'maxSeats' ? parseInt(value, 10) : value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                setEventData(prev => ({ ...prev, bannerImage: loadEvent.target?.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            setError('You must be logged in to create an event.');
            return;
        }
        if (!eventData.bannerImage) {
            setError('Please upload a banner image for the event.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            await createEvent(eventData);
            alert('Event created successfully! It is now pending admin approval.');
            navigate('/organizer/events');
        } catch (err) {
            setError('Failed to create event. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary";

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Create New Event</h1>
            <div className="bg-surface p-8 rounded-lg shadow-lg">
                <form onSubmit={handleSubmit} className="space-y-6">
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
                            <input type="date" name="date" id="date" value={eventData.date} onChange={handleChange} className={inputClass} required />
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
                     <div>
                        <label htmlFor="bannerImage" className="block text-sm font-medium text-text-primary">Banner Image</label>
                        <input type="file" name="bannerImage" id="bannerImage" onChange={handleFileChange} accept="image/*" className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"/>
                        {eventData.bannerImage && <img src={eventData.bannerImage} alt="Banner Preview" className="mt-4 rounded-lg max-h-48" />}
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <div className="text-right">
                        <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark disabled:bg-gray-400">
                            {loading ? 'Submitting...' : 'Submit for Approval'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateEventPage;