
import React, { useState, useEffect } from 'react';
import { Event } from '../types';
import { getEvents } from '../services/api';
import EventCard from '../components/EventCard';
import Spinner from '../components/Spinner';

const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      const allEvents = await getEvents();
      const publicEvents = allEvents.filter(e => e.status === 'Approved' || e.status === 'Completed');
      setEvents(publicEvents);
      setFilteredEvents(publicEvents);
      setLoading(false);
    };
    fetchEvents();
  }, []);
  
  useEffect(() => {
    let result = events;
    if (searchTerm) {
        result = result.filter(event => 
            event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            event.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    if (categoryFilter !== 'All') {
        result = result.filter(event => event.category === categoryFilter);
    }
    setFilteredEvents(result);
  }, [searchTerm, categoryFilter, events]);


  const categories = ['All', 'Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar'];

  return (
    <div className="container mx-auto">
      <h1 className="text-4xl font-bold text-center mb-8">All Events</h1>
      
      {/* Filters */}
      <div className="bg-surface p-4 rounded-lg shadow-md mb-8 flex flex-col md:flex-row gap-4 items-center">
        <input 
            type="text" 
            placeholder="Search events..." 
            className="w-full md:w-1/3 p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
        />
        <select 
            className="w-full md:w-1/4 p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
        >
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <p className="text-center text-text-secondary">No events found matching your criteria.</p>
      )}
    </div>
  );
};

export default EventsPage;
