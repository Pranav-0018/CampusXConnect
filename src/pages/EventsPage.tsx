import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { db } from '../lib/supabase';
import { EventSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { 
  Calendar, MapPin, Users, Plus, X, Globe, Video, Tag, Clock, Trash, Loader 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Event } from '../lib/mockSupabase';

export const EventsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeredMap, setRegisteredMap] = useState<Record<string, boolean>>({});
  
  // Event Creator Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState<'hackathon' | 'workshop' | 'seminar' | 'other'>('workshop');
  const [seatsLimit, setSeatsLimit] = useState(50);
  const [bannerUrl, setBannerUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadEvents = async () => {
    try {
      const allEvents = (await db.getEvents()) || [];
      setEvents(allEvents);

      // Check RSVP state
      const registerState: Record<string, boolean> = {};
      for (const e of allEvents) {
        if (e && e.id) {
          registerState[e.id] = await db.isRegisteredForEvent(e.id);
        }
      }
      setRegisteredMap(registerState);
    } catch (err) {
      console.error('Failed to load events:', err);
      showToast('Could not load campus events.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
    const sub = db.subscribe('events', loadEvents);
    return () => sub.unsubscribe();
  }, [user]);

  const handleRegister = async (eventId: string) => {
    const isRegistered = registeredMap[eventId];
    try {
      const res = await db.registerForEvent(eventId);
      if (res.success) {
        setRegisteredMap(prev => ({ ...prev, [eventId]: !isRegistered }));
        setEvents(prev => prev.map(e => {
          if (e.id === eventId) {
            return { ...e, seats_remaining: res.seatsRemaining };
          }
          return e;
        }));
        showToast(
          isRegistered 
            ? 'Cancelled RSVP registration.' 
            : 'RSVP confirmed! +15 Contribution Points', 
          'success'
        );
      } else {
        showToast('Registration failed. The workshop is fully booked!', 'warning');
      }
    } catch (err) {
      console.error('RSVP toggle failed:', err);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await db.deleteEvent(eventId);
      showToast('Event deleted successfully.', 'info');
      loadEvents();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete event.', 'error');
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !date || !time || !venue) {
      showToast('Please fill out all required fields!', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const defaultBanner = bannerUrl.trim() || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800';
      await db.createEvent({
        title,
        description,
        date,
        time,
        venue,
        category,
        seats_limit: Number(seatsLimit),
        banner_url: defaultBanner
      });

      showToast('Event created successfully! Notification sent to all students.', 'success');
      setIsModalOpen(false);
      // Reset form
      setTitle('');
      setDescription('');
      setDate('');
      setTime('');
      setVenue('');
      setCategory('workshop');
      setSeatsLimit(50);
      setBannerUrl('');
      loadEvents();
    } catch (err: any) {
      showToast(err.message || 'Failed to publish event.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header and Add Button */}
      <div className="flex justify-between items-center bg-white/40 border border-gray-150 rounded-2xl px-5 py-4 dark:bg-gray-900/30 dark:border-gray-800/30 backdrop-blur-md shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-gray-850 dark:text-gray-200 font-poppins">
            Campus Events & Workshops
          </h2>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            RSVP for upcoming technical workshops, webinars, and college hackathons
          </p>
        </div>

        {/* Float Add Button (Visible only to teachers) */}
        {user?.role === 'teacher' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-sm active:scale-98 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Event</span>
          </button>
        )}
      </div>

      {/* Events Grid layout */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <EventSkeleton />
          <EventSkeleton />
        </div>
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {events.map(event => {
            const isRegistered = registeredMap[event.id] || false;
            const isOrganizer = user?.id === event.organizer_id;

            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/70 border border-gray-150 rounded-2xl overflow-hidden dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow"
              >
                {/* Banner Banner */}
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={event.banner_url}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                  {/* Category Tag */}
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-violet-600 text-white shadow-md">
                    {event.category}
                  </span>

                  {/* Delete trigger (Organizers only) */}
                  {isOrganizer && (
                    <button
                      onClick={() => handleDeleteEvent(event.id)}
                      className="absolute top-4 right-4 p-2 rounded-full bg-black/60 hover:bg-rose-600 text-white transition-colors"
                      title="Delete event"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Details Content */}
                <div className="p-5 flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 dark:text-gray-500 mb-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{event.date} • {event.time}</span>
                    </div>
                    <h3 className="text-sm font-bold text-gray-850 dark:text-gray-200 line-clamp-1 mb-2 font-poppins">
                      {event.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-3 mb-4 leading-relaxed font-inter">
                      {event.description}
                    </p>
                  </div>

                  <div>
                    {/* Event Stats Widgets */}
                    <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-gray-100 dark:border-gray-800/50 pt-4 mb-4 text-[10px] font-medium text-gray-450 dark:text-gray-500 font-inter">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-violet-400" />
                        <span>{event.venue}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-violet-400" />
                        <span>{event.seats_remaining} / {event.seats_limit} seats left</span>
                      </div>
                    </div>

                    {/* Registration CTA buttons */}
                    {user?.role === 'student' && (
                      <button
                        onClick={() => handleRegister(event.id)}
                        className={`w-full py-2 px-4 rounded-xl text-xs font-semibold tracking-wide shadow-sm active:scale-98 transition-all ${
                          isRegistered
                            ? 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100/55 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-455'
                            : 'bg-violet-600 hover:bg-violet-750 text-white hover:shadow-violet-500/10'
                        }`}
                      >
                        {isRegistered ? 'Cancel RSVP' : 'Register & Book Seat'}
                      </button>
                    )}
                    
                    {/* Organizer signature */}
                    <div className="mb-3 flex items-center justify-between text-[10px] text-gray-450 dark:text-gray-500 font-inter">
                      <Link to={`/profile/${event.organizer_id}`} className="flex items-center gap-1.5 hover:text-violet-650 dark:hover:text-violet-400 transition-colors">
                        <img
                          src={event.organizer?.avatar_url}
                          alt={event.organizer?.full_name}
                          className="w-5.5 h-5.5 rounded-full object-cover border border-violet-100 dark:border-gray-800"
                        />
                        <span className="font-semibold text-gray-650 dark:text-gray-300">
                          {isOrganizer ? 'Organizer (You)' : `Organized by: ${event.organizer?.full_name || 'Faculty'}`}
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>

              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No Scheduled Events"
          description="There are currently no events, workshops, or hackathons scheduled for the coming weeks."
          icon="event"
        />
      )}

      {/* Floating Create Event Modal Drawer */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 25 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 25 }}
              className="relative w-full max-w-lg bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl p-6 sm:p-7 shadow-2xl backdrop-blur-md z-10"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-gray-850 dark:text-gray-150 font-poppins">
                  Schedule Campus Event
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-250 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateEvent} className="flex flex-col gap-4 text-xs font-inter">
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Modern Web Architectures Workshop"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                    Description *
                  </label>
                  <textarea
                    required
                    placeholder="Provide details about registration topics, target years, pre-requisites..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none"
                    disabled={submitting}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                      Event Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                      disabled={submitting}
                    >
                      <option value="workshop">Workshop</option>
                      <option value="hackathon">Hackathon</option>
                      <option value="seminar">Seminar</option>
                      <option value="other">Other Activity</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                      Attendee Seats Limit *
                    </label>
                    <input
                      type="number"
                      required
                      min={5}
                      max={500}
                      value={seatsLimit}
                      onChange={(e) => setSeatsLimit(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                      disabled={submitting}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                      Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                      disabled={submitting}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                      Time *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 02:00 PM"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                      disabled={submitting}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-500 dark:text-gray-455 mb-1">
                      Venue / Link *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. CSE Seminar Hall 3"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                      disabled={submitting}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-500 dark:text-gray-455 mb-1">
                      Banner Image Link (optional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://unsplash.com/..."
                      value={bannerUrl}
                      onChange={(e) => setBannerUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                      disabled={submitting}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-4 py-2.8 px-4 rounded-xl bg-violet-600 hover:bg-violet-750 text-white font-semibold transition-all flex items-center justify-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4" />
                      <span>Schedule & Publish Event</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
