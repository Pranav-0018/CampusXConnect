import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { db } from '../lib/supabase';
import { ProfileSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { 
  Award, Mail, School, Book, Github, Linkedin, Calendar, 
  Layers, Settings, Heart, MessageSquare 
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { Profile, Post, Project } from '../lib/mockSupabase';

export const ProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'projects' | 'bookmarks'>('posts');
  
  // Lists related to profile
  const [posts, setPosts] = useState<Post[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [bookmarks, setBookmarks] = useState<Post[]>([]);
  
  const profileId = id || currentUser?.id;

  const loadProfile = async () => {
    if (!profileId) return;

    setLoading(true);
    try {
      const p = await db.getProfileById(profileId);
      setProfile(p);

      if (p) {
        // Load posts by user
        const allPosts = (await db.getPosts()) || [];
        setPosts(allPosts.filter(post => post && post.user_id === p.id));

        // Load projects by user
        const allProjects = (await db.getProjects()) || [];
        setProjects(allProjects.filter(proj => proj && proj.user_id === p.id));

        // Load bookmarks (only if viewing self)
        if (p.id === currentUser?.id) {
          const bookmarked = (await db.getBookmarkedPosts()) || [];
          setBookmarks(bookmarked);
        }
      }
    } catch (err) {
      console.error('Failed to load profile details:', err);
      showToast('Could not load profile values.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [profileId, currentUser]);

  if (loading) return <ProfileSkeleton />;
  if (!profile) return <div className="text-center py-10 font-bold text-gray-500">Profile not found.</div>;

  const isSelf = profile.id === currentUser?.id;

  return (
    <div className="flex flex-col gap-6">
      
      {/* Profile Card Layout */}
      <div className="bg-white/70 border border-gray-150 rounded-2xl overflow-hidden dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
        {/* Banner Cover */}
        <div className="h-36 bg-gradient-to-r from-violet-500/20 to-indigo-500/20 dark:from-violet-950/40 dark:to-indigo-950/40 border-b border-gray-100 dark:border-gray-800/40 relative" />

        <div className="px-6 pb-6 -mt-14 flex flex-col items-center sm:items-start sm:flex-row gap-5 text-center sm:text-left">
          {/* Avatar */}
          <div className="relative">
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="w-28 h-28 rounded-full border-4 border-white dark:border-gray-900 shadow-md object-cover"
            />
          </div>

          {/* Details */}
          <div className="flex-grow pt-14 sm:pt-4 min-w-0">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
              <h2 className="text-xl font-bold text-gray-850 dark:text-gray-250 font-poppins truncate max-w-sm">
                {profile.full_name || 'Anonymous User'}
              </h2>
              {isSelf && (
                <Link
                  to="/settings"
                  className="px-4 py-1.5 rounded-xl border border-gray-200 dark:border-gray-800 dark:hover:bg-gray-950 text-gray-650 dark:text-gray-400 text-xs font-semibold flex items-center gap-1.5 hover:bg-gray-50 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </Link>
              )}
            </div>
            
            <p className="text-xs text-gray-450 dark:text-gray-500 capitalize mt-1 mb-3">
              {profile.role} {profile.year && `• ${profile.year}`} {profile.section && `• Sec ${profile.section}`}
            </p>

            {/* Contribution Points */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200/50 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400 text-[11px] font-bold rounded-full mb-4">
              <Award className="w-3.5 h-3.5 fill-amber-400 stroke-amber-600 dark:stroke-amber-400" />
              <span>{profile.points || 0} Contribution Points</span>
            </div>

            {/* Social Icons row */}
            <div className="flex justify-center sm:justify-start items-center gap-3.5 text-gray-400 mt-2">
              {profile.linkedin_url && (
                <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                  <Linkedin className="w-4.5 h-4.5" />
                </a>
              )}
              {profile.github_url && (
                <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="hover:text-gray-900 dark:hover:text-white transition-colors">
                  <Github className="w-4.5 h-4.5" />
                </a>
              )}
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Mail className="w-4 h-4 text-violet-400" />
                <span>{profile.email}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Academic Details */}
        <div className="border-t border-gray-100 dark:border-gray-800/60 p-6 flex flex-col gap-4 text-xs font-inter leading-relaxed">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.college_name && (
              <div className="flex items-center gap-2">
                <School className="w-4.5 h-4.5 text-violet-400" />
                <span className="text-gray-550 dark:text-gray-400 font-medium">Campus:</span>
                <span className="font-semibold text-gray-800 dark:text-gray-250 truncate">{profile.college_name}</span>
              </div>
            )}
            {profile.department && (
              <div className="flex items-center gap-2">
                <Book className="w-4.5 h-4.5 text-violet-400" />
                <span className="text-gray-550 dark:text-gray-400 font-medium">
                  {profile.role === 'teacher' ? 'Department:' : 'Major:'}
                </span>
                <span className="font-semibold text-gray-800 dark:text-gray-250 truncate">{profile.department}</span>
              </div>
            )}
            {profile.role === 'teacher' && profile.experience && (
              <div className="flex items-center gap-2">
                <Award className="w-4.5 h-4.5 text-violet-400" />
                <span className="text-gray-550 dark:text-gray-400 font-medium">Experience:</span>
                <span className="font-semibold text-gray-800 dark:text-gray-250 truncate">{profile.experience}</span>
              </div>
            )}
          </div>

          {profile.bio && (
            <div className="border-t border-gray-100 dark:border-gray-800/60 pt-4">
              <span className="font-semibold text-gray-700 dark:text-gray-300 block mb-1">About Me:</span>
              <p className="text-gray-500 dark:text-gray-400">"{profile.bio}"</p>
            </div>
          )}

          {profile.role === 'teacher' && profile.subjects_taught && (
            <div className="border-t border-gray-100 dark:border-gray-800/60 pt-4">
              <span className="font-semibold text-gray-700 dark:text-gray-300 block mb-1">Subjects Taught:</span>
              <p className="text-gray-500 dark:text-gray-400">{profile.subjects_taught}</p>
            </div>
          )}

          {profile.skills && profile.skills.length > 0 && (
            <div className="border-t border-gray-100 dark:border-gray-800/60 pt-4 flex flex-col gap-2">
              <span className="font-semibold text-gray-700 dark:text-gray-300 block">Areas of Interest:</span>
              <div className="flex flex-wrap gap-1">
                {profile.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-violet-50 dark:bg-violet-950/40 border border-violet-100/50 dark:border-violet-900/40 text-[9px] font-bold text-violet-650 dark:text-violet-400 uppercase tracking-wider"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs selectors */}
      <div className="flex border-b border-gray-150 dark:border-gray-800 gap-6 text-xs font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">
        <button
          onClick={() => setActiveTab('posts')}
          className={`pb-2.5 px-1 border-b-2 transition-all ${
            activeTab === 'posts'
              ? 'border-violet-500 text-violet-650 dark:text-violet-400 font-bold'
              : 'border-transparent hover:text-gray-700 dark:hover:text-gray-350'
          }`}
        >
          Posts ({posts.length})
        </button>
        <button
          onClick={() => setActiveTab('projects')}
          className={`pb-2.5 px-1 border-b-2 transition-all ${
            activeTab === 'projects'
              ? 'border-violet-500 text-violet-650 dark:text-violet-400 font-bold'
              : 'border-transparent hover:text-gray-700 dark:hover:text-gray-350'
          }`}
        >
          Projects ({projects.length})
        </button>
        {isSelf && (
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`pb-2.5 px-1 border-b-2 transition-all ${
              activeTab === 'bookmarks'
                ? 'border-violet-500 text-violet-650 dark:text-violet-400 font-bold'
                : 'border-transparent hover:text-gray-700 dark:hover:text-gray-350'
            }`}
          >
            Bookmarks ({bookmarks.length})
          </button>
        )}
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'posts' && (
          <div className="flex flex-col">
            {posts.length > 0 ? (
              posts.map(p => (
                <div key={p.id} className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm mb-4">
                  <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-3 leading-relaxed font-inter">
                    {p.content}
                  </p>
                  {p.image_url && (
                    <img src={p.image_url} alt="Attachment" className="w-full h-auto max-h-64 object-cover rounded-xl mb-3" />
                  )}
                  <div className="flex gap-4 text-[10px] text-gray-400 font-semibold font-inter">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" /> {p.likes_count} likes
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-violet-400" /> {p.comments_count} comments
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No Posts Published" description="This profile hasn't published any discussion posts yet." />
            )}
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {projects.length > 0 ? (
              projects.map(proj => (
                <div key={proj.id} className="bg-white/70 border border-gray-150 rounded-2xl overflow-hidden dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm flex flex-col justify-between">
                  <img src={proj.thumbnail_url} alt={proj.title} className="w-full h-32 object-cover border-b border-gray-100 dark:border-gray-800" />
                  <div className="p-4 flex-grow flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 mb-1">{proj.title}</h4>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{proj.description}</p>
                    </div>
                    <div className="flex justify-between items-center border-t border-gray-50 dark:border-gray-850 pt-3 text-[9px] font-semibold text-gray-400 font-inter">
                      <div className="flex gap-2">
                        {proj.github_url && <a href={proj.github_url} target="_blank" rel="noopener noreferrer" className="hover:text-gray-900 dark:hover:text-white">GitHub</a>}
                        {proj.live_url && <a href={proj.live_url} target="_blank" rel="noopener noreferrer" className="hover:text-violet-600">Preview</a>}
                      </div>
                      <span>{proj.likes_count} Upvotes</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2">
                <EmptyState title="No Projects Showcased" description="This profile hasn't showcased any projects yet." />
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookmarks' && isSelf && (
          <div className="flex flex-col">
            {bookmarks.length > 0 ? (
              bookmarks.map(p => (
                <div key={p.id} className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <img src={p.user?.avatar_url} alt={p.user?.full_name} className="w-7 h-7 rounded-full object-cover" />
                    <div>
                      <h5 className="text-xs font-bold text-gray-850 dark:text-gray-150">{p.user?.full_name}</h5>
                      <span className="text-[9px] text-gray-400">{new Date(p.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-750 dark:text-gray-300 mb-3 whitespace-pre-wrap leading-relaxed font-inter">
                    {p.content}
                  </p>
                  <div className="flex gap-4 text-[10px] text-gray-400 font-semibold font-inter">
                    <span>{p.likes_count} likes</span>
                    <span>{p.comments_count} comments</span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No Bookmarked Posts" description="Save posts by clicking the bookmark banner on feed cards." />
            )}
          </div>
        )}
      </div>

    </div>
  );
};
