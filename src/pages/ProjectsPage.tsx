import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { db } from '../lib/supabase';
import { EmptyState } from '../components/ui/EmptyState';
import { 
  FileCode, Github, ExternalLink, Heart, Plus, X, Loader, 
  Image as ImageIcon, BookOpen, User 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Project } from '../lib/mockSupabase';

export const ProjectsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Project Creator Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStackString, setTechStackString] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = async () => {
    try {
      const allProjects = (await db.getProjects()) || [];
      setProjects(allProjects);
    } catch (err) {
      console.error('Failed to load projects:', err);
      showToast('Could not load portfolio showcases.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
    const sub = db.subscribe('projects', loadProjects);
    return () => sub.unsubscribe();
  }, [user]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Title and description are required!', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const tags = techStackString
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      const defaultThumbnail = thumbnailUrl.trim() || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800';

      await db.addProject({
        title,
        description,
        tech_stack: tags,
        github_url: githubUrl.trim() || undefined,
        live_url: liveUrl.trim() || undefined,
        thumbnail_url: defaultThumbnail
      });

      showToast('Project showcased! +50 Contribution Points', 'success');
      setIsModalOpen(false);
      // Reset form
      setTitle('');
      setDescription('');
      setTechStackString('');
      setGithubUrl('');
      setLiveUrl('');
      setThumbnailUrl('');
      loadProjects();
    } catch (err: any) {
      showToast(err.message || 'Failed to showcase project.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header Panel */}
      <div className="flex justify-between items-center bg-white/40 border border-gray-150 rounded-2xl px-5 py-4 dark:bg-gray-900/30 dark:border-gray-800/30 backdrop-blur-md shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-gray-850 dark:text-gray-200 font-poppins">
            Student Projects Showcase
          </h2>
          <p className="text-xs text-gray-400 dark:text-gray-550">
            Discover student innovations, open-source repositories, and collaborate with creators
          </p>
        </div>

        {/* Show Project Trigger Button (Visible only to students) */}
        {user?.role === 'student' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-750 text-white text-xs font-semibold shadow-sm active:scale-98 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Showcase Project</span>
          </button>
        )}
      </div>

      {/* Grid Showcase */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="h-64 rounded-2xl animate-pulse bg-gray-200 dark:bg-gray-855" />
          <div className="h-64 rounded-2xl animate-pulse bg-gray-200 dark:bg-gray-855" />
        </div>
      ) : projects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {projects.map(proj => (
            <motion.div
              key={proj.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white/70 border border-gray-150 rounded-2xl overflow-hidden dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow"
            >
              {/* Thumbnail preview */}
              <div className="relative h-44 overflow-hidden border-b border-gray-100 dark:border-gray-800/50">
                <img
                  src={proj.thumbnail_url}
                  alt={proj.title}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                />
                
                {/* Overlay Links */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 z-10">
                  {proj.github_url && (
                    <a
                      href={proj.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-full bg-white/90 hover:bg-white text-gray-900 transition-colors shadow-md"
                      title="GitHub Repository"
                    >
                      <Github className="w-5 h-5" />
                    </a>
                  )}
                  {proj.live_url && (
                    <a
                      href={proj.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white transition-colors shadow-md"
                      title="Live Demo"
                    >
                      <ExternalLink className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Showcase details */}
              <div className="p-5 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-850 dark:text-gray-200 mb-2 font-poppins">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-3 mb-4 leading-relaxed font-inter">
                    {proj.description}
                  </p>

                  {/* Skills/Tools tags */}
                  <div className="flex flex-wrap gap-1 mb-5">
                    {proj.tech_stack.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded bg-violet-50 dark:bg-violet-950/40 border border-violet-100/50 dark:border-violet-900/40 text-[9px] font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Creator signature */}
                <div className="flex justify-between items-center border-t border-gray-100 dark:border-gray-800/40 pt-4 text-[10px] text-gray-400 dark:text-gray-500 font-inter">
                  <Link to={`/profile/${proj.user_id}`} className="flex items-center gap-2 hover:text-violet-650 dark:hover:text-violet-400 transition-colors">
                    <img
                      src={proj.creator?.avatar_url}
                      alt={proj.creator?.full_name}
                      className="w-6.5 h-6.5 rounded-full object-cover border border-violet-100 dark:border-gray-800 hover:scale-105 transition-transform"
                    />
                    <span className="font-semibold text-gray-650 dark:text-gray-300">
                      {proj.creator?.full_name}
                    </span>
                  </Link>
                  <div className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    <span>{proj.likes_count || 12} Upvotes</span>
                  </div>
                </div>
              </div>

            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No Projects Showcased"
          description="Be the first to share your prototype, research slides, or coding submissions with the community."
          icon="project"
        />
      )}

      {/* Floating Create Project Modal Box */}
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
                  Showcase Your Project
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-250 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="flex flex-col gap-4 text-xs font-inter">
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CampusXConnect Web App"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-850 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                    Description / Pitch *
                  </label>
                  <textarea
                    required
                    placeholder="Pitch your solution, details about what architecture it utilizes, team details..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-850 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none"
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                    Tech Stack / Tags (comma separated) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. React, Node.js, Arduino, IoT"
                    value={techStackString}
                    onChange={(e) => setTechStackString(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-850 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={submitting}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-500 dark:text-gray-455 mb-1">
                      GitHub Repository link
                    </label>
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-855 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                      disabled={submitting}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-500 dark:text-gray-455 mb-1">
                      Live Preview link
                    </label>
                    <input
                      type="url"
                      placeholder="https://your-preview.vercel.app"
                      value={liveUrl}
                      onChange={(e) => setLiveUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-855 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                      disabled={submitting}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1">
                    Thumbnail Image URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="Paste project snapshot image link"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-250 dark:border-gray-850 bg-gray-50/20 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={submitting}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-3 py-2.8 px-4 rounded-xl bg-violet-600 hover:bg-violet-755 text-white font-semibold transition-all flex items-center justify-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>Submitting Showcase...</span>
                    </>
                  ) : (
                    <>
                      <FileCode className="w-4 h-4" />
                      <span>Publish & Upvote Project</span>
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
