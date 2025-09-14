
import React, { useEffect, useState } from 'react';
import { getMedia, toggleFavoriteMedia } from '../services/api';
import { Media } from '../types';
import Spinner from '../components/Spinner';
import { useAuth } from '../hooks/useAuth';
import { ICONS } from '../constants';

const MediaGalleryPage: React.FC = () => {
    const [media, setMedia] = useState<Media[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, updateUser } = useAuth();

    useEffect(() => {
        const fetchMedia = async () => {
            setLoading(true);
            const mediaData = await getMedia();
            setMedia(mediaData);
            setLoading(false);
        };
        fetchMedia();
    }, []);

    const handleToggleFavorite = async (mediaId: number) => {
        if (!user) return;
        const updatedUser = await toggleFavoriteMedia(user.id, mediaId);
        if (updatedUser) {
            updateUser(updatedUser);
        }
    };

    return (
        <div className="container mx-auto">
            <h1 className="text-4xl font-bold text-center mb-8">Media Gallery</h1>
            <p className="text-center text-text-secondary mb-12">Relive the best moments from our campus events.</p>
            
            {loading ? <Spinner /> : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {media.map(item => {
                        const isFavorite = user?.favoriteMediaIds?.includes(item.id);
                        return (
                             <div key={item.id} className="group relative overflow-hidden rounded-lg shadow-lg">
                                <img src={item.url} alt={item.caption} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"/>
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-end p-4">
                                    <p className="text-white text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">{item.caption}</p>
                                </div>
                                {user && user.role === 'participant' && (
                                    <button 
                                        onClick={() => handleToggleFavorite(item.id)} 
                                        className="absolute top-2 right-2 z-10 p-2 bg-black bg-opacity-30 rounded-full text-white hover:bg-opacity-50 transition-colors"
                                        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                                    >
                                        {isFavorite 
                                            ? React.cloneElement(ICONS.heart_filled, { className: 'h-6 w-6 text-red-500' }) 
                                            : React.cloneElement(ICONS.heart, { className: 'h-6 w-6' })
                                        }
                                    </button>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    );
};

export default MediaGalleryPage;
