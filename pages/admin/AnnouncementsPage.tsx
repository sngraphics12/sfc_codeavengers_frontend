
import React, { useState, useEffect } from 'react';
import { getAnnouncements, createAnnouncement } from '../../services/api';
import Spinner from '../../components/Spinner';

interface Announcement {
    id: number;
    title: string;
    message: string;
    target: string;
    date: string;
}

const AnnouncementsPage: React.FC = () => {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [target, setTarget] = useState('All');

    const fetchAnnouncements = async () => {
        setLoading(true);
        const data = await getAnnouncements();
        setAnnouncements(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!title || !message) return;
        await createAnnouncement(title, message, target);
        // Reset form and refresh list
        setTitle('');
        setMessage('');
        setTarget('All');
        fetchAnnouncements();
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">System Announcements</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-surface p-6 rounded-lg shadow-lg h-fit">
                    <h2 className="text-xl font-bold mb-4">Create Announcement</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-text-primary">Title</label>
                            <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" required />
                        </div>
                         <div>
                            <label htmlFor="message" className="block text-sm font-medium text-text-primary">Message</label>
                            <textarea id="message" value={message} onChange={e => setMessage(e.target.value)} rows={5} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" required></textarea>
                        </div>
                         <div>
                            <label htmlFor="target" className="block text-sm font-medium text-text-primary">Target Audience</label>
                            <select id="target" value={target} onChange={e => setTarget(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary">
                                <option>All</option>
                                <option>participant</option>
                                <option>organizer</option>
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-dark transition-colors">Send Announcement</button>
                    </form>
                </div>
                <div className="lg:col-span-2 bg-surface p-6 rounded-lg shadow-lg">
                    <h2 className="text-xl font-bold mb-4">Recent Announcements</h2>
                    {loading ? <Spinner /> : (
                        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                            {announcements.map(item => (
                                <div key={item.id} className="border-b pb-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-bold text-lg">{item.title}</h3>
                                        <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full capitalize">{item.target}</span>
                                    </div>
                                    <p className="text-text-secondary mt-1">{item.message}</p>
                                    <p className="text-xs text-gray-400 mt-2">{new Date(item.date).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AnnouncementsPage;
