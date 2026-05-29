import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../lib/supabase';
import { Calendar, TrendingUp, Compass, ArrowRight } from 'lucide-react';
import type { Event } from '../../lib/mockSupabase';

export const SidebarRight: React.FC = () => {
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const eventsList = await db.getEvents();
        const events = eventsList || [];
        // Get next 2 upcoming events
        const future = events
          .filter(e => e && e.date && new Date(e.date).getTime() >= Date.now() - 24 * 60 * 60 * 1000)
          .slice(0, 2);
        setUpcomingEvents(future);
      } catch (err) {
        console.error('Failed to load upcoming events on sidebar:', err);
      }
    };

    loadEvents();
    const sub = db.subscribe('events', loadEvents);
    return () => sub.unsubscribe();
  }, []);

  const trendingTags = [
    { tag: 'Hackathon2026', count: '14 posts' },
    { tag: 'ViteWeb', count: '8 posts' },
    { tag: 'IoTTelemetrics', count: '5 posts' },
    { tag: 'TeacherFAQ', count: '11 posts' }
  ];

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Upcoming Events Mini Widget */}
      <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-xs font-semibold text-gray-450 dark:text-gray-500 uppercase tracking-wider">
            Upcoming Workshops
          </h4>
          <Link 
            to="/events" 
            className="text-[11px] font-semibold text-violet-650 hover:text-violet-750 dark:text-violet-400 dark:hover:text-violet-300 flex items-center gap-0.5"
          >
            All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {upcomingEvents.length > 0 ? (
          <div className="flex flex-col gap-3.5">
            {upcomingEvents.map(event => (
              <div 
                key={event.id}
                className="group relative flex flex-col p-3 rounded-xl border border-gray-100/60 dark:border-gray-800/45 bg-gray-50/20 dark:bg-gray-900/10 hover:border-violet-200/50 hover:bg-violet-50/10 dark:hover:bg-violet-950/5 transition-all"
              >
                <div className="flex justify-between items-start gap-2 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                    {event.category}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{event.date}</span>
                  </div>
                </div>
                <h5 className="text-xs font-semibold text-gray-850 dark:text-gray-200 line-clamp-1 mb-1">
                  {event.title}
                </h5>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2">
                  {event.description}
                </p>
                <div className="mt-2.5 flex justify-between items-center text-[10px] text-gray-450 dark:text-gray-500">
                  <span>{event.venue}</span>
                  <span className="font-semibold text-violet-600/80 dark:text-violet-450">{event.seats_remaining} seats left</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-400 text-center py-2">No upcoming campus events scheduled.</p>
        )}
      </div>

      {/* Trending Topics Widget */}
      <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
        <h4 className="text-xs font-semibold text-gray-450 dark:text-gray-500 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-violet-500" />
          <span>Trending on Campus</span>
        </h4>
        <div className="flex flex-col gap-3">
          {trendingTags.map((t, idx) => (
            <Link 
              key={idx}
              to={`/feed?search=${encodeURIComponent(t.tag)}`}
              className="flex justify-between items-center group hover:bg-gray-50 dark:hover:bg-gray-900/30 p-1 -mx-1 rounded-lg transition-colors"
            >
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-gray-750 dark:text-gray-300 group-hover:text-violet-650 dark:group-hover:text-violet-400 truncate">
                  #{t.tag}
                </span>
                <span className="text-[10px] text-gray-400 dark:text-gray-500">{t.count}</span>
              </div>
              <Compass className="w-3.5 h-3.5 text-gray-300 group-hover:text-violet-450 dark:group-hover:text-violet-500 transition-colors" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
