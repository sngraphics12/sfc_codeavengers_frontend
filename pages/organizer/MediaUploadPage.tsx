import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getEventsByOrganizer, addMedia } from '../../services/api';
import { Event } from '../../types';
import Spinner from '../../components/Spinner';

const MediaUploadPage: React.FC = () => {
    const { user } = useAuth();
    const [relevantEvents, setRelevantEvents] = useState<Event[]>([]);
    const [selectedEvent, setSelectedEvent] = useState<string>('');
    const [caption, setCaption] = useState('');
    const [selectedFile, setSelectedFile] = useState<string>('');
    const [preview, setPreview] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    
    useEffect(() => {
        const fetchEvents = async () => {
            if (!user) return;
            setLoading(true);
            const allEvents = await getEventsByOrganizer(user.id);
            const eventsToShow = allEvents.filter(e => e.status === 'Completed' || e.status === 'Approved');
            setRelevantEvents(eventsToShow);
            if (eventsToShow.length > 0) {
                setSelectedEvent(eventsToShow[0].id.toString());
            }
            setLoading(false);
        };
        fetchEvents();
    }, [user]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                const result = loadEvent.target?.result as string;
                setSelectedFile(result);
                setPreview(result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !selectedEvent || !caption || !selectedFile) {
            alert('Please select an event, upload a file, and provide a caption.');
            return;
        }
        setUploading(true);
        await addMedia(parseInt(selectedEvent, 10), caption, user.id, selectedFile);
        setUploading(false);
        setCaption('');
        setSelectedFile('');
        setPreview('');
        alert('Media uploaded successfully! It will now appear in the public gallery.');
    };
    
    if (loading) return <Spinner />;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Upload Media to Gallery</h1>
            <div className="bg-surface p-8 rounded-lg shadow-lg max-w-2xl mx-auto">
                <p className="text-text-secondary mb-6">Select one of your completed or approved events and upload photos or videos to share with the college community.</p>
                
                {relevantEvents.length === 0 ? (
                    <p className="text-center text-gray-500">You have no approved or completed events to upload media for.</p>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                         <div>
                            <label htmlFor="event" className="block text-sm font-medium text-text-primary">Select Event</label>
                            <select id="event" value={selectedEvent} onChange={e => setSelectedEvent(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary">
                                {relevantEvents.map(event => (
                                    <option key={event.id} value={event.id}>{event.title} ({event.status})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="media-file" className="block text-sm font-medium text-text-primary">Media File</label>
                            <input type="file" id="media-file" onChange={handleFileChange} accept="image/*" className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" required/>
                            {preview && <img src={preview} alt="Media Preview" className="mt-4 rounded-lg max-h-48" />}
                        </div>
                        <div>
                            <label htmlFor="caption" className="block text-sm font-medium text-text-primary">Caption</label>
                            <input type="text" id="caption" value={caption} onChange={e => setCaption(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" placeholder="e.g., 'Winners of the final match!'" required />
                        </div>
                        <div className="text-right">
                             <button type="submit" disabled={uploading} className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark disabled:bg-gray-400">
                               {uploading ? 'Uploading...' : 'Upload Media'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default MediaUploadPage;