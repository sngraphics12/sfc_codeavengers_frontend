
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Event } from '../types';
import { getEvents } from '../services/api';
import EventCard from '../components/EventCard';
import Spinner from '../components/Spinner';

const HomePage: React.FC = () => {
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      const allEvents = await getEvents();
      const futureEvents = allEvents
        .filter(e => new Date(e.date) >= new Date() && e.status === 'Approved')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setUpcomingEvents(futureEvents.slice(0, 6));
      setLoading(false);
    };

    fetchEvents();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-primary text-white py-20 px-4 rounded-lg overflow-hidden">
         <div className="absolute inset-0 bg-black opacity-30"></div>
         <div className="container mx-auto text-center relative z-10">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-4 animate-fade-in-down">Discover Your Next Experience</h1>
            <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto animate-fade-in-up">The heart of college life is here. Find, join, and create unforgettable events.</p>
            <Link to="/events" className="bg-white text-primary font-bold py-3 px-8 rounded-full hover:bg-gray-200 transition-transform transform hover:scale-105 inline-block animate-bounce">
                Explore Events
            </Link>
        </div>
      </section>

      {/* Upcoming Events Section */}
      <section className="py-16">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center text-text-primary mb-8">Upcoming Events</h2>
          {loading ? (
            <Spinner />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {upcomingEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
          <div className="text-center mt-12">
            <Link to="/events" className="text-primary font-semibold hover:underline">
              View All Events &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
