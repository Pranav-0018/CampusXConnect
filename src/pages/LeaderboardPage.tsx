import React, { useState, useEffect } from 'react';
import { db, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Trophy, Medal, Search, Flame, Star, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Profile } from '../lib/mockSupabase';

export const LeaderboardPage: React.FC = () => {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadLeaderboard = async () => {
    try {
      let profilesList: Profile[] = [];
      if (db.isMock) {
        // Fallback to localStorage mock data
        const localProfiles = localStorage.getItem('cc_profiles');
        if (localProfiles) {
          profilesList = JSON.parse(localProfiles);
        } else {
          // If not initialized yet, use seed profiles
          const seed = [
            {
              id: 'user-stud-1',
              email: 'rahul.verma@student.edu',
              role: 'student',
              full_name: 'Rahul Verma',
              avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
              department: 'Computer Science & Engineering',
              year: '3rd Year',
              points: 480
            },
            {
              id: 'user-stud-2',
              email: 'priya.sharma@student.edu',
              role: 'student',
              full_name: 'Priya Sharma',
              avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
              department: 'Electronics & Communication',
              year: '2nd Year',
              points: 320
            },
            {
              id: 'user-prof-1',
              email: 'alok.mishra@college.edu',
              role: 'teacher',
              full_name: 'Prof. Alok Mishra',
              avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
              department: 'Computer Science',
              points: 150
            }
          ] as Profile[];
          profilesList = seed;
        }
      } else if (supabase) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('points', { ascending: false });
        if (!error && data) {
          profilesList = data as Profile[];
        }
      }

      // Sort by points descending
      const sorted = profilesList.sort((a, b) => (b.points || 0) - (a.points || 0));
      setLeaders(sorted);
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
    // Subscribe to profile changes to dynamically reload points
    const sub = db.subscribe('profiles', loadLeaderboard);
    return () => sub.unsubscribe();
  }, [user]);

  // Filter list by search term
  const filteredLeaders = leaders.filter(l => 
    l.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Top 3 Podium Ranks
  const top1 = leaders[0] || null;
  const top2 = leaders[1] || null;
  const top3 = leaders[2] || null;
  const rest = filteredLeaders.slice(3);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header Widget */}
      <div className="bg-white/40 border border-gray-150 rounded-2xl px-5 py-4 dark:bg-gray-900/30 dark:border-gray-800/30 backdrop-blur-md shadow-sm">
        <h2 className="text-lg font-bold text-gray-850 dark:text-gray-200 font-poppins">
          Campus Contribution Leaderboard
        </h2>
        <p className="text-xs text-gray-400 dark:text-gray-550">
          Compete with fellow students and level up by sharing posts, RSVPing events, showcasing projects, and resolving queries
        </p>
      </div>

      {/* Podium Showcase */}
      {loading ? (
        <div className="h-48 rounded-2xl animate-pulse bg-gray-200 dark:bg-gray-855" />
      ) : leaders.length > 0 ? (
        <div className="flex flex-col sm:flex-row items-end justify-center gap-4 sm:gap-6 pt-6 pb-2">
          
          {/* 2nd Place */}
          {top2 && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm w-full sm:w-44 flex flex-col items-center text-center order-2 sm:order-1 sm:h-48 justify-center"
            >
              <div className="relative mb-2">
                <img
                  src={top2.avatar_url}
                  alt={top2.full_name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-slate-300"
                />
                <span className="absolute -top-1 -right-1 p-1 bg-slate-300 text-slate-800 rounded-full flex items-center justify-center">
                  <Medal className="w-3.5 h-3.5" />
                </span>
              </div>
              <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate max-w-[120px]">
                {top2.full_name}
              </h4>
              <p className="text-[9px] text-gray-450 dark:text-gray-500 mb-2 truncate max-w-[120px]">
                {top2.department || 'Student'}
              </p>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-50 text-slate-700 dark:bg-slate-950/20 dark:text-slate-400 text-[10px] font-bold">
                {top2.points || 0} pts
              </span>
            </motion.div>
          )}

          {/* 1st Place */}
          {top1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/90 border-2 border-amber-300/80 rounded-2xl p-6 dark:bg-gray-900/80 dark:border-amber-500/30 w-full sm:w-48 flex flex-col items-center text-center order-1 sm:order-2 sm:h-52 justify-center shadow-lg relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-1.5 bg-amber-400 text-amber-955 rounded-bl-xl">
                <Trophy className="w-3.5 h-3.5" />
              </div>
              <div className="relative mb-3">
                <img
                  src={top1.avatar_url}
                  alt={top1.full_name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-amber-400"
                />
                <span className="absolute -top-1 -right-1 p-1 bg-amber-400 text-amber-800 rounded-full flex items-center justify-center">
                  <Trophy className="w-4 h-4" />
                </span>
              </div>
              <h4 className="text-xs font-extrabold text-gray-900 dark:text-gray-100 truncate max-w-[140px] font-poppins">
                {top1.full_name}
              </h4>
              <p className="text-[9px] text-gray-500 dark:text-gray-400 mb-2.5 truncate max-w-[140px]">
                {top1.department || 'Student'}
              </p>
              <span className="px-3.5 py-1 rounded-full bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400 text-xs font-extrabold">
                {top1.points || 0} pts
              </span>
            </motion.div>
          )}

          {/* 3rd Place */}
          {top3 && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm w-full sm:w-44 flex flex-col items-center text-center order-3 sm:h-44 justify-center"
            >
              <div className="relative mb-2">
                <img
                  src={top3.avatar_url}
                  alt={top3.full_name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-amber-600/60"
                />
                <span className="absolute -top-1 -right-1 p-1 bg-amber-600 text-amber-100 rounded-full flex items-center justify-center">
                  <Medal className="w-3.5 h-3.5" />
                </span>
              </div>
              <h4 className="text-xs font-bold text-gray-850 dark:text-gray-250 truncate max-w-[120px]">
                {top3.full_name}
              </h4>
              <p className="text-[9px] text-gray-450 dark:text-gray-500 mb-2 truncate max-w-[120px]">
                {top3.department || 'Student'}
              </p>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50/40 text-amber-700 dark:bg-amber-950/20 dark:text-amber-500 text-[10px] font-bold">
                {top3.points || 0} pts
              </span>
            </motion.div>
          )}

        </div>
      ) : (
        <EmptyState title="Empty Standings" description="No students have earned contribution points yet." />
      )}

      {/* Leaderboard Table */}
      <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm flex flex-col gap-4 font-inter text-xs">
        
        {/* Search header row */}
        <div className="flex justify-between items-center gap-4 border-b border-gray-100 dark:border-gray-800/50 pb-3 flex-wrap">
          <span className="font-bold text-gray-700 dark:text-gray-250 uppercase tracking-wider text-[10px]">
            Contribution Rankings
          </span>
          <div className="relative max-w-xs w-full">
            <input
              type="text"
              placeholder="Search by name or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-800 bg-gray-50/50 text-[11px] focus:outline-none focus:ring-1 focus:ring-violet-500 dark:bg-gray-950/40 dark:text-gray-200"
            />
            <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-gray-400" />
          </div>
        </div>

        {/* List Log */}
        {loading ? (
          <Skeleton className="w-full h-24" />
        ) : filteredLeaders.length > 0 ? (
          <div className="flex flex-col gap-2">
            {filteredLeaders.map((leader, idx) => {
              const rank = idx + 1;
              const isCurrentUser = leader.id === user?.id;

              return (
                <div 
                  key={leader.id}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                    isCurrentUser 
                      ? 'border-violet-300 bg-violet-500/5 dark:border-violet-850 dark:bg-violet-950/20' 
                      : 'border-gray-50 bg-gray-50/10 dark:border-gray-850/30'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Rank Badge */}
                    <span className="w-6 font-bold text-gray-400 dark:text-gray-550 text-center">
                      #{rank}
                    </span>
                    <img
                      src={leader.avatar_url}
                      alt={leader.full_name}
                      className="w-9 h-9 rounded-full object-cover border border-violet-100 dark:border-gray-800"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-gray-850 dark:text-gray-250 truncate">
                        {leader.full_name || 'Anonymous User'}
                      </h4>
                      <p className="text-[10px] text-gray-400 dark:text-gray-550 truncate">
                        {leader.department || 'Student'} {leader.year && `• ${leader.year}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-extrabold text-violet-650 dark:text-violet-400 text-xs">
                      {leader.points || 0} pts
                    </span>
                    {rank <= 3 && (
                      <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-4">No student matched "{searchTerm}"</p>
        )}
      </div>

    </div>
  );
};
