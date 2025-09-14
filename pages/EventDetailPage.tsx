
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Event, Role } from '../types';
import { getEventById, getRegistrations, registerForEvent, toggleFavoriteEvent } from '../services/api';
import Spinner from '../components/Spinner';
import { useAuth } from '../hooks/useAuth';
import { ICONS } from '../constants';

const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  
  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) return;
      setLoading(true);
      const eventData = await getEventById(parseInt(id, 10));
      setEvent(eventData);

      if(user && user.role === Role.PARTICIPANT) {
        // FIX: The `getRegistrations` function expects 0 arguments. It implicitly uses the logged-in user's context from the auth token.
        const regs = await getRegistrations();
        setIsRegistered(regs.some(r => r.eventId === parseInt(id, 10) && r.status === 'confirmed'));
      }

      setLoading(false);
    };

    fetchEvent();
  }, [id, user]);

  const handleRegister = async () => {
    if (!user) {
        navigate('/login');
        return;
    }
    if(event) {
        await registerForEvent(user.id, event.id);
        setIsRegistered(true);
        // In a real app, you'd also update the booked seats count
        setEvent(prev => prev ? {...prev, bookedSeats: prev.bookedSeats + 1} : null);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user || !event) return;
    const updatedUser = await toggleFavoriteEvent(user.id, event.id);
    if (updatedUser) {
        updateUser(updatedUser);
    }
  };

  if (loading) return <Spinner />;
  if (!event) return <p className="text-center text-red-500">Event not found.</p>;

  const availableSeats = event.maxSeats - event.bookedSeats;
  const isSoldOut = availableSeats <= 0;
  const isFavorite = user?.role === 'participant' && user.favoriteEventIds?.includes(event.id);

  const renderRegistrationButton = () => {
    if (isRegistered) {
        return <button disabled className="w-full md:w-auto bg-green-500 text-white font-bold py-3 px-6 rounded-lg cursor-not-allowed">You are Registered!</button>
    }
    if (isSoldOut) {
        return <button disabled className="w-full md:w-auto bg-gray-400 text-white font-bold py-3 px-6 rounded-lg cursor-not-allowed">Sold Out</button>
    }
    return <button onClick={handleRegister} className="w-full md:w-auto bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-lg transition-colors">Register Now</button>
  }

  return (
    <div className="bg-surface rounded-lg shadow-xl overflow-hidden">
      <img src={event.bannerImage} alt={event.title} className="w-full h-64 md:h-96 object-cover" />
      <div className="p-6 md:p-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <div className="flex items-center gap-4">
                <h1 className="text-3xl md:text-5xl font-extrabold text-text-primary mb-4 md:mb-0">{event.title}</h1>
                {user?.role === 'participant' && (
                    <button 
                        onClick={handleToggleFavorite}
                        className="p-2 text-gray-500 hover:text-yellow-500 transition-colors shrink-0"
                        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                        {isFavorite 
                            ? React.cloneElement(ICONS.star_filled, { className: 'h-8 w-8 text-yellow-400' }) 
                            : React.cloneElement(ICONS.star, { className: 'h-8 w-8' })
                        }
                    </button>
                )}
            </div>
          <span className={`px-4 py-2 text-sm font-semibold rounded-full ${
              event.category === 'Technical' ? 'bg-blue-100 text-blue-800' :
              event.category === 'Cultural' ? 'bg-purple-100 text-purple-800' :
              event.category === 'Sports' ? 'bg-green-100 text-green-800' :
              'bg-yellow-100 text-yellow-800'
          }`}>{event.category}</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-text-secondary mb-8 text-lg">
            <p className="flex items-center font-medium">{ICONS.calendar} {new Date(event.date).toDateString()}, {event.time}</p>
            <p className="flex items-center font-medium">{ICONS.location} {event.venue}</p>
            <p className="flex items-center font-medium">{ICONS.users} Organized by {event.organizerName}</p>
        </div>

        <h2 className="text-2xl font-bold text-text-primary mb-4">About the Event</h2>
        <p className="text-text-secondary leading-relaxed mb-8">{event.description}</p>
        
        <div className="bg-gray-50 rounded-lg p-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
                <h3 className="text-xl font-bold text-primary">{isSoldOut ? 'Event is Full' : `${availableSeats} / ${event.maxSeats} Spots Remaining`}</h3>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
                    <div className="bg-primary h-2.5 rounded-full" style={{ width: `${(event.bookedSeats / event.maxSeats) * 100}%` }}></div>
                </div>
            </div>
            {renderRegistrationButton()}
        </div>

      </div>
    </div>
  );
};

export default EventDetailPage;
