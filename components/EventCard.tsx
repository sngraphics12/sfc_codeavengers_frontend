
import React from 'react';
import { Link } from 'react-router-dom';
import { Event } from '../types';
import { ICONS } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { toggleFavoriteEvent } from '../services/api';

interface EventCardProps {
  event: Event;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const { user, updateUser } = useAuth();
  const availableSeats = event.maxSeats - event.bookedSeats;
  const isSoldOut = availableSeats <= 0;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    const updatedUser = await toggleFavoriteEvent(user.id, event.id);
    if (updatedUser) {
        updateUser(updatedUser);
    }
  };

  const isFavorite = user?.role === 'participant' && user.favoriteEventIds?.includes(event.id);

  return (
    <div className="bg-surface rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 flex flex-col relative">
       {user?.role === 'participant' && (
          <button 
              onClick={handleToggleFavorite}
              className="absolute top-2 right-2 z-10 p-2 bg-black bg-opacity-30 rounded-full text-white hover:bg-opacity-50 transition-colors"
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
              {isFavorite 
                  ? React.cloneElement(ICONS.star_filled, { className: 'h-6 w-6 text-yellow-400' }) 
                  : React.cloneElement(ICONS.star, { className: 'h-6 w-6' })
              }
          </button>
      )}
      <img src={event.bannerImage} alt={event.title} className="w-full h-48 object-cover" />
      <div className="p-4 flex flex-col flex-grow">
        <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full mb-2 self-start ${
            event.category === 'Technical' ? 'bg-blue-100 text-blue-800' :
            event.category === 'Cultural' ? 'bg-purple-100 text-purple-800' :
            event.category === 'Sports' ? 'bg-green-100 text-green-800' :
            'bg-yellow-100 text-yellow-800'
        }`}>{event.category}</span>
        <h3 className="text-xl font-bold text-text-primary mb-2 truncate">{event.title}</h3>
        <div className="text-text-secondary text-sm mb-4 space-y-2">
          <p className="flex items-center">{ICONS.calendar} {new Date(event.date).toLocaleDateString()} at {event.time}</p>
          <p className="flex items-center">{ICONS.location} {event.venue}</p>
        </div>
        <div className="mt-auto">
            <div className="flex justify-between items-center mb-4">
                 <span className={`text-sm font-medium ${isSoldOut ? 'text-red-500' : 'text-green-600'}`}>
                    {isSoldOut ? 'Sold Out' : `${availableSeats} seats left`}
                </span>
                <div className="w-1/2 bg-gray-200 rounded-full h-2.5">
                    <div className="bg-primary h-2.5 rounded-full" style={{ width: `${(event.bookedSeats / event.maxSeats) * 100}%` }}></div>
                </div>
            </div>
          <Link to={`/events/${event.id}`} className="w-full block text-center bg-primary text-white font-bold py-2 px-4 rounded hover:bg-primary-dark transition-colors duration-300">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;