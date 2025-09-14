
import React, { useEffect, useState } from 'react';
import { Event } from '../../types';
import { getFavoriteEvents } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';
import EventCard from '../../components/EventCard';
import { Link } from 'react-router-dom';

const FavoriteEventsPage: React.FC = () => {
    const { user } = useAuth();
    const [favorites, setFavorites] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) {
                setLoading(false);
                return;
            }
            setLoading(true);
            // FIX: getFavoriteEvents expects 0 arguments. It gets the current user's favorites from the auth token.
            const data = await getFavoriteEvents();
            setFavorites(data);
            setLoading(false);
        };
        fetchData();
    }, [user, user?.favoriteEventIds]);

    if (loading) return <Spinner />;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Favorite Events</h1>
            <p className="text-text-secondary">Your personal collection of events you're interested in.</p>
            
            <div className="bg-surface p-6 rounded-lg shadow-lg">
                {favorites.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {favorites.map(event => (
                            <EventCard key={event.id} event={event} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <h3 className="text-xl font-semibold text-text-primary">You haven't favorited any events yet.</h3>
                        <p className="text-text-secondary mt-2">Browse the <Link to="/events" className="text-primary hover:underline">Events Page</Link> and click the star icon to save events you're interested in!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FavoriteEventsPage;
