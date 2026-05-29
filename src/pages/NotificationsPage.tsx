import React, { useState, useEffect } from 'react';
import { db } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { EmptyState } from '../components/ui/EmptyState';
import { 
  Heart, MessageSquare, Calendar, HelpCircle, Award, 
  CheckCheck, Clock, Settings, GraduationCap 
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { Notification } from '../lib/mockSupabase';

export const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const list = (await db.getNotifications()) || [];
      setNotifications(list);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    
    // Listen for notification updates
    const sub = db.subscribe('notifications', loadNotifications);
    return () => sub.unsubscribe();
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      await db.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      showToast('All notifications marked as read.', 'success');
      loadNotifications();
    } catch (err) {
      console.error('Mark read failed:', err);
    }
  };

  const getNotifIcon = (type: Notification['action_type']) => {
    const iconClass = "w-4 h-4";
    switch (type) {
      case 'like':
        return <Heart className={`${iconClass} text-rose-500 fill-rose-500`} />;
      case 'comment':
        return <MessageSquare className={`${iconClass} text-violet-500`} />;
      case 'rsvp':
        return <Calendar className={`${iconClass} text-blue-500`} />;
      case 'answer':
        return <HelpCircle className={`${iconClass} text-emerald-500`} />;
      case 'event':
        return <Calendar className={`${iconClass} text-indigo-500`} />;
      default:
        return <Award className={`${iconClass} text-amber-500`} />;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header */}
      <div className="flex justify-between items-center bg-white/40 border border-gray-150 rounded-2xl px-5 py-4 dark:bg-gray-900/30 dark:border-gray-800/30 backdrop-blur-md shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-gray-850 dark:text-gray-200 font-poppins">
            Activity Notifications
          </h2>
          <p className="text-xs text-gray-400 dark:text-gray-550">
            Track engagement on your post questions, project showcases, and event updates
          </p>
        </div>

        {notifications.some(n => !n.read) && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950 text-gray-600 dark:text-gray-450 text-[10px] font-bold uppercase transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark read</span>
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm flex flex-col gap-3 font-inter text-xs">
        {loading ? (
          <div className="h-20 animate-pulse bg-gray-200 dark:bg-gray-800 rounded-xl" />
        ) : notifications.length > 0 ? (
          <div className="flex flex-col gap-2.5">
            {notifications.map(notif => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-start gap-3.5 p-4 rounded-xl border transition-all ${
                  notif.read
                    ? 'border-gray-100/60 bg-gray-50/10 dark:border-gray-850/20'
                    : 'border-violet-300 bg-violet-500/5 dark:border-violet-850 dark:bg-violet-950/15'
                }`}
              >
                {/* Icon indicator */}
                <div className="p-2.5 rounded-xl bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-850 flex-shrink-0">
                  {getNotifIcon(notif.action_type)}
                </div>

                {/* Body Content */}
                <div className="flex-grow min-w-0">
                  <div className="flex justify-between items-start gap-4 flex-wrap mb-1">
                    <p className={`font-medium ${
                      notif.read ? 'text-gray-650 dark:text-gray-300' : 'text-gray-800 dark:text-gray-200 font-semibold'
                    }`}>
                      {notif.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] text-gray-400 dark:text-gray-550">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{new Date(notif.created_at).toLocaleDateString()} at {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="All Caught Up!"
            description="You have no notifications or activity alerts at this time."
          />
        )}
      </div>

    </div>
  );
};
