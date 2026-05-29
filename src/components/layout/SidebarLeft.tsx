import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/supabase';
import { Award, BookOpen, Layers, Calendar, ChevronRight, User } from 'lucide-react';
import type { Profile } from '../../lib/mockSupabase';

export const SidebarLeft: React.FC = () => {
  const { user } = useAuth();
  const [buddies, setBuddies] = useState<Profile[]>([]);
  const [stats, setStats] = useState({
    postsCount: 0,
    projectsCount: 0,
    eventsCount: 0
  });

  useEffect(() => {
    if (!user) return;

    const loadSidebarData = async () => {
      try {
        // Fetch all classmates (excluding current user)
        const [postsList, projectsList, eventsList] = await Promise.all([
          db.getPosts(),
          db.getProjects(),
          db.getEvents()
        ]);

        const posts = postsList || [];
        const projects = projectsList || [];
        const events = eventsList || [];

        // Filter user posts and projects
        const userPosts = posts.filter(p => p && p.user_id === user.id).length;
        const userProjects = projects.filter(pr => pr && pr.user_id === user.id).length;
        
        // Find registered events count
        let userEvents = 0;
        for (const e of events) {
          if (e && e.id) {
            const registered = await db.isRegisteredForEvent(e.id);
            if (registered) userEvents++;
          }
        }

        setStats({
          postsCount: userPosts,
          projectsCount: userProjects,
          eventsCount: userEvents
        });

        // Seed some mock active buddies
        const buddyIds = ['user-stud-1', 'user-stud-2'].filter(id => id !== user.id);
        const buddyProfiles: Profile[] = [];
        for (const id of buddyIds) {
          const p = await db.getProfileById(id);
          if (p) buddyProfiles.push(p);
        }
        setBuddies(buddyProfiles);
      } catch (err) {
        console.error('Failed to load sidebar metrics:', err);
      }
    };

    loadSidebarData();
    
    // Refresh stats when the storage updates
    const sub = db.subscribe('posts', loadSidebarData);
    return () => sub.unsubscribe();
  }, [user]);

  if (!user) return null;

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Profile Card Widget */}
      <div className="bg-white/70 border border-gray-150 rounded-2xl overflow-hidden dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm transition-all hover:shadow-md">
        {/* Cover Gradient */}
        <div className="h-16 bg-gradient-to-r from-violet-500/20 to-indigo-500/20 dark:from-violet-950/40 dark:to-indigo-950/40 border-b border-gray-100 dark:border-gray-800/40" />
        
        {/* Profile Info */}
        <div className="px-5 pb-5 -mt-8 flex flex-col items-center text-center">
          <Link to={`/profile/${user.id}`} className="group relative block mb-2.5">
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-16 h-16 rounded-full border-2 border-white dark:border-gray-900 shadow-md group-hover:scale-105 transition-transform"
            />
          </Link>
          <Link to={`/profile/${user.id}`} className="hover:text-violet-650 dark:hover:text-violet-400">
            <h3 className="font-semibold text-gray-800 dark:text-gray-150 truncate max-w-[180px]">
              {user.full_name || 'Anonymous User'}
            </h3>
          </Link>
          <p className="text-xs text-gray-400 dark:text-gray-500 capitalize mb-3">
            {user.role} {user.year && `• ${user.year}`}
          </p>

          {/* Gamification Points Widget */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/50 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400 text-xs font-semibold">
            <Award className="w-4 h-4 fill-amber-400 stroke-amber-600 dark:stroke-amber-400 dark:fill-amber-950" />
            <span>{user.points || 0} Contribution Points</span>
          </div>

          {/* User Bio snippet */}
          {user.bio && (
            <p className="text-xs text-gray-500 dark:text-gray-450 mt-4 line-clamp-2 px-1">
              "{user.bio}"
            </p>
          )}
        </div>

        {/* Dynamic Analytics Mini Widget */}
        <div className="border-t border-gray-100 dark:border-gray-800/60 grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-800/60 py-3 bg-gray-50/20 dark:bg-gray-900/10">
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-gray-700 dark:text-gray-250">{stats.postsCount}</span>
            <span className="text-[10px] text-gray-400 uppercase font-medium">Posts</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-gray-700 dark:text-gray-250">{stats.projectsCount}</span>
            <span className="text-[10px] text-gray-400 uppercase font-medium">Projects</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-gray-700 dark:text-gray-250">{stats.eventsCount}</span>
            <span className="text-[10px] text-gray-400 uppercase font-medium">RSVPs</span>
          </div>
        </div>
      </div>

      {/* Online Buddies Widget */}
      <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
        <h4 className="text-xs font-semibold text-gray-450 dark:text-gray-500 uppercase tracking-wider mb-3.5">
          Active Classmates
        </h4>
        {buddies.length > 0 ? (
          <div className="flex flex-col gap-3">
            {buddies.map(buddy => (
              <Link 
                key={buddy.id}
                to={`/profile/${buddy.id}`}
                className="flex items-center gap-3 group hover:bg-gray-50 dark:hover:bg-gray-900/30 p-1.5 -mx-1.5 rounded-xl transition-all"
              >
                <div className="relative">
                  <img
                    src={buddy.avatar_url}
                    alt={buddy.full_name}
                    className="w-8 h-8 rounded-full border border-violet-100 dark:border-gray-800 object-cover"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-gray-900 rounded-full" />
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300 group-hover:text-violet-600 dark:group-hover:text-violet-400 truncate">
                    {buddy.full_name || 'Anonymous classmate'}
                  </p>
                  <p className="text-[10px] text-gray-450 dark:text-gray-500 truncate capitalize">
                    {buddy.department || buddy.role}
                  </p>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 dark:group-hover:text-gray-400 transition-colors" />
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-400 text-center py-2">No active classmates online.</p>
        )}
      </div>

      {/* Quick Navigation Cards */}
      <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
        <h4 className="text-xs font-semibold text-gray-450 dark:text-gray-500 uppercase tracking-wider mb-3.5">
          Quick Links
        </h4>
        <div className="flex flex-col gap-2.5">
          <Link to={`/profile/${user.id}`} className="flex items-center gap-2.5 text-xs text-gray-650 hover:text-violet-650 dark:text-gray-400 dark:hover:text-violet-400 font-medium transition-colors">
            <User className="w-4 h-4 text-violet-400" />
            <span>My Profile</span>
          </Link>
          <Link to="/settings" className="flex items-center gap-2.5 text-xs text-gray-650 hover:text-violet-650 dark:text-gray-400 dark:hover:text-violet-400 font-medium transition-colors">
            <Layers className="w-4 h-4 text-violet-400" />
            <span>Account settings</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
