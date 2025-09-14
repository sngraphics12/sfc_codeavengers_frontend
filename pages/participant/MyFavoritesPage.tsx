
import React, { useEffect, useState } from 'react';
import { Media } from '../../types';
import { getFavoriteMedia, toggleFavoriteMedia } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../../components/Spinner';
import { ICONS } from '../../constants';
import { Link } from 'react-router-dom';

const MyFavoritesPage: React.FC = () => {
    const { user, updateUser } = useAuth();
    const [favorites, setFavorites] = useState<Media[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        if (!user) {
            setLoading(false);
            return;
        }
        setLoading(true);
        // FIX: getFavoriteMedia expects 0 arguments. It gets the current user's favorites from the auth token.
        const data = await getFavoriteMedia();
        setFavorites(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const handleToggleFavorite = async (mediaId: number) => {
        if (!user) return;
        const updatedUser = await toggleFavoriteMedia(user.id, mediaId);
        if (updatedUser) {
            updateUser(updatedUser);
            // Optimistically remove from view
            setFavorites(prevFavorites => prevFavorites.filter(fav => fav.id !== mediaId));
        }
    };

    if (loading) return <Spinner />;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">My Favorites</h1>
            <p className="text-text-secondary">Your personal collection of saved moments from events.</p>
            
            <div className="bg-surface p-6 rounded-lg shadow-lg">
                {favorites.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {favorites.map(item => (
                            <div key={item.id} className="group relative overflow-hidden rounded-lg shadow-lg">
                                <img src={item.url} alt={item.caption} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"/>
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-end p-4">
                                    <p className="text-white text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">{item.caption}</p>
                                </div>
                                <button 
                                    onClick={() => handleToggleFavorite(item.id)} 
                                    className="absolute top-2 right-2 z-10 p-2 bg-black bg-opacity-30 rounded-full text-white hover:bg-opacity-50 transition-colors"
                                    aria-label="Remove from favorites"
                                >
                                    {React.cloneElement(ICONS.heart_filled, { className: 'h-6 w-6 text-red-500' })}
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <h3 className="text-xl font-semibold text-text-primary">Your favorites collection is empty.</h3>
                        <p className="text-text-secondary mt-2">Browse the <Link to="/gallery" className="text-primary hover:underline">Media Gallery</Link> and click the heart icon to save your favorite moments!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyFavoritesPage;
